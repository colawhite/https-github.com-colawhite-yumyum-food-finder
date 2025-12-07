
import { GoogleGenAI } from '@google/genai';
import type { Restaurant, Category, GroundingChunk } from '../types';
import { CATEGORIES } from '../constants';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Using a placeholder.");
  process.env.API_KEY = "YOUR_API_KEY";
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function fetchRestaurantsBulk(location: string): Promise<Record<string, Restaurant[]>> {
  try {
    const categoryNames = CATEGORIES.map(c => c.name).join(', ');
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find the top 1 restaurant for EACH of the following categories: ${categoryNames} near ${location}.
      
      CRITICAL OUTPUT FORMAT:
      For every restaurant you find, you MUST output a line in this exact text format:
      "CATEGORY: [Category Name] || RESTAURANT: [Restaurant Name] || ADDRESS: [Address] || RATING: [Rating]"

      Example:
      CATEGORY: Italian || RESTAURANT: Mario's Place || ADDRESS: 123 Main St, City || RATING: 4.5

      Do not include any other text or numbering. Just the list of matches.
      Ensure you find real places available in Google Maps for groundings.`,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const groundingChunks: GroundingChunk[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const textResponse = response.text || '';
    
    if (!groundingChunks || groundingChunks.length === 0) {
      console.warn(`No grounding chunks found for bulk search.`);
      return {};
    }

    // Parse the text to create a map of Restaurant Name -> Details
    // We use the text output to "classify" the grounding chunks and provide fallback details
    const detailsMap: Record<string, { category: string, address: string, rating: number }> = {};
    const lines = textResponse.split('\n');
    const regex = /CATEGORY:\s*(.*?)\s*\|\|\s*RESTAURANT:\s*(.*?)\s*\|\|\s*ADDRESS:\s*(.*?)\s*\|\|\s*RATING:\s*([0-9.]+)/i;

    lines.forEach(line => {
      const match = line.match(regex);
      if (match) {
        const cat = match[1].trim();
        const restName = match[2].trim().toLowerCase();
        const address = match[3].trim();
        const rating = parseFloat(match[4]);
        
        detailsMap[restName] = {
            category: cat,
            address: address !== 'N/A' ? address : '',
            rating: isNaN(rating) ? 0 : rating
        };
      }
    });

    const resultMap: Record<string, Restaurant[]> = {};
    
    // Initialize empty arrays for all categories
    CATEGORIES.forEach(c => resultMap[c.name] = []);

    groundingChunks.forEach(chunk => {
      if (chunk.maps?.title && chunk.maps.uri) {
        const { maps } = chunk;
        const { title, uri, placeAnswerSources } = maps;
        
        // Attempt to find the category and details for this chunk
        const lowerTitle = title.toLowerCase();
        
        let assignedCategory = '';
        let parsedDetails = null;
        
        // We iterate keys to find if the chunk title contains the mapped name or vice versa
        for (const [mappedName, details] of Object.entries(detailsMap)) {
            if (lowerTitle.includes(mappedName) || mappedName.includes(lowerTitle)) {
                assignedCategory = details.category;
                parsedDetails = details;
                break;
            }
        }

        // Verify the category is valid
        const isValidCategory = CATEGORIES.some(c => c.name.toLowerCase() === assignedCategory.toLowerCase());

        if (assignedCategory && isValidCategory) {
            // Normalize category name key
            const normalizeKey = CATEGORIES.find(c => c.name.toLowerCase() === assignedCategory.toLowerCase())?.name || assignedCategory;
            
            let rating: number | undefined;
            let address: string | undefined;
            let websiteUri: string | undefined;

            // Priority 1: Extract from Grounding Metadata
            if (placeAnswerSources) {
                if (placeAnswerSources.reviewSnippets && placeAnswerSources.reviewSnippets.length > 0) {
                    const snippetRating = placeAnswerSources.reviewSnippets[0].rating;
                     if (typeof snippetRating === 'number') {
                         rating = snippetRating;
                     }
                }
                if (placeAnswerSources.address) address = placeAnswerSources.address;
                if (placeAnswerSources.websiteUri) websiteUri = placeAnswerSources.websiteUri;
            }

            // Priority 2: Fallback to Parsed Text details if metadata is missing
            if ((!rating || rating === 0) && parsedDetails && parsedDetails.rating > 0) {
                rating = parsedDetails.rating;
            }
            if (!address && parsedDetails && parsedDetails.address) {
                address = parsedDetails.address;
            }

            resultMap[normalizeKey].push({
                name: title,
                uri: uri,
                rating,
                category: normalizeKey,
                address,
                websiteUri,
            });
        }
      }
    });

    // Limit to top 3 per category
    Object.keys(resultMap).forEach(key => {
        resultMap[key] = resultMap[key]
            .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
            .slice(0, 3);
    });

    return resultMap;

  } catch (error) {
    console.error(`Error fetching restaurants bulk:`, error);
    return {};
  }
}
