export interface Restaurant {
  name: string;
  uri: string;
  rating?: number;
  category: string;
  address?: string;
  websiteUri?: string;
}

export interface Category {
  name: string;
  query: string;
  code: string;
  label: string;
}

export interface LoadingStates {
    [key:string]: boolean;
}

// Simplified type for Gemini API grounding chunks
export interface GroundingChunk {
    maps?: {
        // FIX: Made `uri` and `title` optional to align with the Gemini API's GroundingChunk type.
        // This resolves a type error in `services/geminiService.ts` where the response type
        // was not assignable to this custom type.
        uri?: string;
        title?: string;
        placeAnswerSources?: {
            // FIX: The type for reviewSnippets was too restrictive and caused a type error.
            // Changed to Record<string, any>[] to correctly type the API response.
            reviewSnippets?: Record<string, any>[];
            address?: string;
            websiteUri?: string;
        };
    };
}