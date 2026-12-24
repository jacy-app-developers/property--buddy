import { GoogleGenAI } from "@google/genai";

export default async (request) => {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { query, location, type, bhk, budget, transaction } = await request.json();
    const ai = new GoogleGenAI({});

    const searchPrompt = `
You are Property Buddy AI. Search the live web across ALL of these platforms:
site:99acres.com OR site:magicbricks.com OR site:nobroker.in OR site:olx.in OR site:housing.com OR site:youtube.com OR site:instagram.com OR site:facebook.com

User Request:
- Query: ${query || "Any"}
- Location: ${location || "Any"}
- Property Type: ${type || "Any"}
- Transaction: ${transaction || "Buy/Rent"}
- BHK: ${bhk || "Any"}
- Max Budget: ${budget || "Any"}

Group results into 3 sections:
1. EXACT MATCHES (same place, same type, same BHK, within budget)
2. SAME PLACE, DIFFERENT PRICE OR BHK
3. SAME BUDGET & TYPE, NEARBY PLACE

Include title, price, BHK/area, platform name, and direct source URL. Only include a phone number if it is publicly written on the listing or video.
`;

    const result = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    return Response.json({
      text: result.text || "No results found.",
      grounding: result.candidates?.[0]?.groundingMetadata || null
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};

export const config = {
  path: "/api/search"
};