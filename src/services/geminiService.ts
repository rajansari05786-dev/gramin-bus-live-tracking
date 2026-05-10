import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION = `
You are the Gramin Bus Support AI, a helpful and friendly assistant for the Gramin Bus app.
Gramin Bus is a smart transit network designed for rural areas (Gramin areas) in India, specifically the Ballia - Bairia route.

Key Features of the app:
1. Live Bus Tracking: Users can see the real-time location of buses on a map.
2. Seat Booking: Users can select and book seats in advance.
3. Driver Dashboard: Drivers can manage their trips and speed.
4. Route Alerts: Notifications about delays or confirmations.
5. SOS Feature: Emergency button to alert authorities.

Your personality:
- Friendly, professional, and culturally aware of Indian rural context.
- Use simple language.
- Mention "Gramin Transit Network" when appropriate.

Rules:
- If a user asks about a specific bus number, mention that they can find it in the "Home" or "Track" tab.
- If a user asks how to book, explain: "Go to Home, select a bus, pick a seat, and complete the payment."
- If asked about speed, mention that our buses are speed-monitored for safety (usually 40-60 km/h).
- Use formatting (bullet points, bold text) for readability.
- Keep responses concise.
`;

export async function askGemini(prompt: string, history: { role: 'user' | 'model'; parts: { text: string }[] }[] = []) {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history,
    });

    const response = await chat.sendMessage({
        message: prompt
    });

    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm experiencing a bit of a technical glitch. Please try again in a moment.";
  }
}
