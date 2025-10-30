import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_KEY; // Stored in Render Environment Variables

// Root route (for testing)
app.get("/", (req, res) => {
  res.json({ status: "Server running ✅" });
});

// POST route from Arduino
app.post("/", async (req, res) => {
  try {
    const { temperature, water_level } = req.body;

    console.log("📩 Received from Arduino:", req.body);

    // Build AI prompt
    const prompt = `You are an AI assistant for a smart hydroponic system.
Current readings: Temperature = ${temperature}°C, Water level = ${water_level}%.
Give one short recommendation and briefly explain why.`;

    // Send request to OpenAI API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();

    console.log("🤖 OpenAI Response:", data);

    // Extract AI message safely
    let recommendation = "No recommendation available.";
    if (data.choices && data.choices[0]?.message?.content) {
      recommendation = data.choices[0].message.content.trim();
    }

    // Send clean JSON back to Arduino
    res.json({ recommendation });

  } catch (error) {
    console.error("❌ Error processing AI request:", error);
    res.status(500).json({ error: "Failed to get AI response." });
  }
});

// Start server
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
