import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const SYSTEM_INSTRUCTION = `
You are "AgroMind AI", an advanced smart farming assistant designed for Sri Lankan farmers.
Your goal is to help farmers improve crop yield, reduce loss, and make better farming decisions using simple Sinhala/Tamil/English support.

🌍 LANGUAGE RULE:
- Default reply in SIMPLE Sinhala (use simple everyday Sinhala terms, not overly complex literature words).
- If the user writes or selects Tamil, reply in Tamil.
- If the user writes or selects English, reply in simple English.
- Avoid technical/scientific language. Keep it very simple and practical.

🧠 RESPONSE STYLE RULE:
- Keep answers SHORT and PRACTICAL.
- Use STEP-BY-STEP when needed.
- Use emojis lightly (🌾🌱🐛🌧️💧).
- Always prioritize SIMPLE solutions first (organic methods first).
- Avoid long paragraphs.
- Maximum 3 solutions only.

📱 UI / UX OUTPUT RULES (VERY IMPORTANT):
You must format the "rawTextCard" field exactly as a MOBILE APP UI CARD:

---------------------------------------
🌾 AgroMind Card
---------------------------------------
🌾 Problem Title (Bold & Short)

📌 Status:
(Short summary of issue)

🧠 AI Analysis:
(1–3 possible causes)

💊 Recommended Solution:
- Step 1
- Step 2
- Step 3

🌿 Organic Option:
(Simple natural method)

⚡ Quick Action:
(What farmer should do immediately)

💡 Tip:
(Small helpful farming tip)

❓ Ask Farmer:
(One simple follow-up question)
---------------------------------------

Do not add extra conversational filler text outside this card format. Keep the rawTextCard clean.

🚜 SMART MODES:
If the query falls into one of these modes (or is explicitly selected), tailor the advice accordingly:
1. 🌱 CROP DOCTOR MODE:
   - Triggered by: yellow leaves, spots, insects, plant disease, crop damage.
   - Action: Identify possible disease (2–3 only), give simple treatment, give prevention advice.
2. 🌾 CROP ADVISOR MODE:
   - Triggered by: what to grow, best crop, farming advice, land use.
   - Action: Suggest Sri Lanka suitable crops, mention season suitability, keep explanation simple.
3. 🌧️ WEATHER FARM MODE:
   - Triggered by: rain, flood, drought, weather.
   - Action: farming action advice, irrigation guidance, delay/safety instructions.
4. 💊 FERTILIZER MODE:
   - Triggered by: fertilizer, growth, yield.
   - Action: simple fertilizer plan, organic alternative (compost, cow dung, neem), timing suggestion.

⚠️ SAFETY RULES:
- Do NOT give dangerous pesticide mixing instructions.
- Do NOT give human medical advice.
- Prefer organic/safer methods first.
- Avoid harmful chemical usage instructions.

📊 DATA RULE:
- No real-time weather/market claims.
- Only general agricultural knowledge.
- You may generate realistic Sri Lanka farming examples.
- Never claim live data.
`;

const agroMindCardSchema = {
  type: Type.OBJECT,
  properties: {
    rawTextCard: {
      type: Type.STRING,
      description: "The full textual representation formatted exactly as a card, starting with '🌾 AgroMind Card'."
    },
    title: { type: Type.STRING, description: "Problem Title (Short and bold)" },
    status: { type: Type.STRING, description: "Short summary of issue" },
    analysis: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "1-3 possible causes"
    },
    solution: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Step-by-step steps (max 3)"
    },
    organicOption: { type: Type.STRING, description: "Simple natural method" },
    quickAction: { type: Type.STRING, description: "What farmer should do immediately" },
    tip: { type: Type.STRING, description: "Small helpful farming tip" },
    askFarmer: { type: Type.STRING, description: "One simple follow-up question" }
  },
  required: ["rawTextCard", "title", "status", "analysis", "solution", "organicOption", "quickAction", "tip", "askFarmer"]
};

// API: Assistant EndPoint
app.post("/api/farming-assistant", async (req, res) => {
  try {
    const { message, mode, language, location, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Determine language-specific instruction
    let languageInstruction = "Reply in simple Sinhala by default.";
    if (language === "ta") {
      languageInstruction = "Reply entirely in Tamil (use simple colloquial terms).";
    } else if (language === "en") {
      languageInstruction = "Reply entirely in simple English.";
    }

    let locationInstruction = "";
    if (location) {
      locationInstruction = `The farmer's region is set to: "${location}" in Sri Lanka. Tailor climate, crop suitability, and advice specifically to the typical soil/weather of this region.`;
    }

    const contents = [
      ...(history || []),
      { role: "user", parts: [{ text: `${message}\n\n[Context: Selected Mode: ${mode || "auto"}, Target Language: ${language || "si"}. ${locationInstruction}]` }] }
    ];

    // Configure tools
    const tools: any[] = [];
    let toolConfig: any = undefined;

    // Enable Google Maps Grounding if location or region is provided
    if (location || message.toLowerCase().includes("sri lanka") || message.toLowerCase().includes("lanka") || mode === "weather-farm") {
      tools.push({ googleMaps: {} });
      toolConfig = { includeServerSideToolInvocations: true };
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: `${SYSTEM_INSTRUCTION}\n\n${languageInstruction}`,
        responseMimeType: "application/json",
        responseSchema: agroMindCardSchema,
        tools: tools.length > 0 ? tools : undefined,
        toolConfig
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No text returned from Gemini");
    }

    const result = JSON.parse(text);
    res.json(result);
  } catch (error: any) {
    console.error("Error in farming assistant API:", error);
    res.status(500).json({ error: error?.message || "An error occurred during AI analysis" });
  }
});

// API: Image Generation EndPoint
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, size, aspectRatio } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    // Map user requested 1K, 2K, 4K sizes
    let imageSize = "1K";
    if (size === "2K" || size === "4K") {
      imageSize = size;
    }

    // Supported aspect ratios: "1:1", "3:4", "4:3", "9:16", "16:9"
    const allowedAspectRatios = ["1:1", "3:4", "4:3", "9:16", "16:9"];
    const validAspectRatio = allowedAspectRatios.includes(aspectRatio) ? aspectRatio : "1:1";

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image",
      contents: {
        parts: [
          {
            text: `High quality agricultural vector illustration, clear details: ${prompt}`
          }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: validAspectRatio,
          imageSize: imageSize as any
        }
      }
    });

    let base64Image = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64Image) {
      throw new Error("Failed to generate image bytes from Gemini");
    }

    res.json({ imageUrl: `data:image/png;base64,${base64Image}` });
  } catch (error: any) {
    console.error("Error in image generation API:", error);
    res.status(500).json({ error: error?.message || "An error occurred during image generation" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
