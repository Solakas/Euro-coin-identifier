import { GoogleGenAI, Type } from "@google/genai";
import { CoinInfo } from '../types';

// Custom Error classes for more specific error handling in the UI
export class NetworkError extends Error {
  constructor(message = "A network error occurred. Please check your connection.") {
    super(message);
    this.name = 'NetworkError';
  }
}

export class GeminiApiError extends Error {
  constructor(message = "The AI model failed to process the request.") {
    super(message);
    this.name = 'GeminiApiError';
  }
}

export class InvalidResponseError extends Error {
  constructor(message = "The AI returned an invalid response format.") {
    super(message);
    this.name = 'InvalidResponseError';
  }
}

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const coinInfoSchema = {
  type: Type.OBJECT,
  properties: {
    country: {
      type: Type.STRING,
      description: "The country of origin for the coin.",
    },
    year: {
      type: Type.STRING,
      description: "The year the coin was minted/published.",
    },
    publishOrder: {
      type: Type.STRING,
      description: "The chronological publishing order number of this commemorative 2 Euro coin, starting with Greece 2004 Olympic Games as #1. Format as '#<number>'.",
    },
    rarity: {
      type: Type.STRING,
      description: "The rarity of the coin (e.g., 'Common', 'Uncommon', 'Rare', 'Very Rare').",
    },
    theme: {
      type: Type.STRING,
      description: "The theme and a brief description of the design on the national side of the coin.",
    },
    marketValue: {
      type: Type.STRING,
      description: "An estimated current market value for collectors in circulated condition, in Euros (e.g., '€3 - €5'). State 'Face value' if it has no significant collector value.",
    },
  },
  required: ["country", "year", "publishOrder", "rarity", "theme", "marketValue"],
};


export const identifyCoin = async (base64Image: string, mimeType: string, language: string): Promise<CoinInfo> => {
  const prompt = `
    You are a world-class numismatist specializing in commemorative 2 Euro coins, with deep knowledge from the book by Ioannis Solakidis.
    Analyze the provided image of a 2 Euro commemorative coin. Your entire response must be in ${language}.
    Provide the following information in the specified JSON format:
    1.  'country': The country of origin.
    2.  'year': The year of publication/mintage.
    3.  'publishOrder': The chronological publishing order amongst all commemorative 2 Euro coins. The first one was from Greece for the 2004 Olympic Games, which is #1. Format this as '#<number>'.
    4.  'rarity': The rarity of the coin (e.g., Common, Uncommon, Rare, Very Rare). Base this on mintage numbers and collector demand.
    5.  'theme': The theme and a detailed description of the design on the national side.
    6.  'marketValue': The current estimated market value for a collector for a coin in circulated condition.

    If any information is unclear or cannot be determined from the image, please indicate that in the relevant field (e.g., "Cannot be identified from the image").
  `;
    
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: coinInfoSchema,
      },
    });

    const jsonText = response.text.trim();
     if (!jsonText) {
      throw new InvalidResponseError("The AI returned an empty response.");
    }

    try {
      const parsedJson = JSON.parse(jsonText);
      return parsedJson as CoinInfo;
    } catch (e) {
      console.error("Failed to parse JSON response:", jsonText);
      throw new InvalidResponseError();
    }
  } catch (err: any) {
    console.error("Error during coin identification:", err);

    if (err instanceof InvalidResponseError) {
        throw err;
    }

    if (err instanceof TypeError && err.message.toLowerCase().includes('fetch')) {
        throw new NetworkError();
    }

    if (err.message) {
       throw new GeminiApiError(err.message);
    }
    
    throw new GeminiApiError("An unknown error occurred while contacting the AI service.");
  }
};
