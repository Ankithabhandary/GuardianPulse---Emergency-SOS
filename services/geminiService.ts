
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Hospital } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini 2.5 Flash with Google Maps grounding to find nearby hospitals.
 */
export const findNearbyHospitals = async (lat: number, lng: number): Promise<Hospital[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Find the 5 closest hospitals or emergency medical centers near my current location. List their names and official address/link.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const hospitals: Hospital[] = chunks
      .filter((chunk: any) => chunk.maps)
      .map((chunk: any) => ({
        name: chunk.maps.title || "Medical Center",
        address: chunk.maps.uri || "Unknown Address",
        uri: chunk.maps.uri || "#"
      }));

    return hospitals;
  } catch (error) {
    console.error("Error finding hospitals:", error);
    return [];
  }
};

/**
 * Gets immediate first aid advice while waiting for help.
 */
export const getFirstAidAdvice = async (situation: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `EMERGENCY SITUATION: ${situation}. Provide 3-5 immediate, life-saving steps to take while waiting for an ambulance. Be concise and use bullet points. Always end with 'STAY CALM, HELP IS ON THE WAY'.`,
      config: {
        systemInstruction: "You are an emergency medical dispatcher. Provide clear, urgent, and accurate first aid advice."
      }
    });
    return response.text || "Stay calm and keep the person warm. Help is being notified.";
  } catch (error) {
    return "Error getting medical advice. Please stay calm and check for breathing.";
  }
};
