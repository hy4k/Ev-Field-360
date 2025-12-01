
import { GoogleGenAI, Type } from "@google/genai";
import { GroundingResult } from '../types';

// Initialize Gemini Client
const getClient = () => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    console.warn("API_KEY not set in environment");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeCompetitorImage = async (base64Image: string, notes: string) => {
  const client = getClient();
  if (!client) return { error: "API Key missing" };

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: `Analyze this image of an EV charging station and the following notes: "${notes}". 
            Extract the following details in JSON:
            - brand (Guess the brand name if visible, e.g. Tesla, ChargePoint, EVgo, Shell)
            - max_power_kw (Estimated max power in kW based on charger size/type if visible, otherwise null)
            - connectors (Array of likely connector types: CCS, CHAdeMO, Type 2, Tesla)
            - condition (Brief assessment of physical condition)
            - is_competitor (Boolean, true if it looks like a public charging station)`
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            brand: { type: Type.STRING },
            max_power_kw: { type: Type.NUMBER },
            connectors: { type: Type.ARRAY, items: { type: Type.STRING } },
            condition: { type: Type.STRING },
            is_competitor: { type: Type.BOOLEAN },
          },
        },
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { error: "Failed to analyze image." };
  }
};

export const generateDailySummary = async (logs: any[]) => {
  const client = getClient();
  if (!client) return "API Key missing. Cannot generate summary.";

  const logText = logs.map(l => `[${l.timestamp}] ${l.type}: ${l.details}`).join('\n');

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are an AI assistant for a Field Sales Manager. 
      Generate a concise, professional daily summary paragraph based on the following agent activity logs. 
      Highlight key achievements (conversions, new competitors found) and any potential issues (long gaps).
      
      Logs:
      ${logText}`,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Summary Error:", error);
    return "Failed to generate summary.";
  }
};

// New function for Google Maps Grounding
export const searchWithGoogleMaps = async (query: string): Promise<{ text: string, grounding: GroundingResult[] }> => {
    const client = getClient();
    if (!client) return { text: "API Key Missing", grounding: [] };
  
    try {
      const response = await client.models.generateContent({
        model: "gemini-2.5-flash",
        contents: query,
        config: {
          tools: [{ googleMaps: {} }],
        },
      });
  
      const text = response.text || "";
      
      // Extract grounding chunks specifically for Google Maps
      // Structure: response.candidates[0].groundingMetadata.groundingChunks -> array of { web: ... } or { maps: ... }
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      
      const grounding: GroundingResult[] = [];
  
      for (const chunk of chunks) {
          if (chunk.maps) {
              grounding.push({
                  title: chunk.maps.title || "Unknown Place",
                  uri: chunk.maps.uri || "#",
                  placeId: chunk.maps.sourcePlaceId,
                  source: 'Google Maps'
              });
          } else if (chunk.web) {
             // Optionally include web results if relevant, but user asked for Maps
             grounding.push({
                title: chunk.web.title || "Web Result",
                uri: chunk.web.uri || "#",
                source: 'Web'
            });
          }
      }
  
      return { text, grounding };
  
    } catch (error) {
      console.error("Gemini Maps Search Error:", error);
      return { text: "Failed to search.", grounding: [] };
    }
  };
