import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());

app.post("/", async (req, res) => {
  const { temperature, water_level } = req.body;

  const prompt = `You are an AI assistant for a smart hydroponic system.
Current readings: Temperature=${temperature}°C, Water level=${water_level}%.
Give one short recommendation and briefly explain why.`;

  try {
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await openaiResponse.json();
    const aiReply = data.choices?.[0]?.message?.content || "AI response unavailable.";
    res.send(aiReply);
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send("Error connecting to OpenAI");
  }
});

app.get("/", (req, res) => res.send("✅ Hydroponic relay running"));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
