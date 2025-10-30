import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_KEY; // Store your OpenAI key in Render environment variables

// Root route for testing
app.get("/", (req, res) => {
  res.json({ status: "Server running ✅" });
});

// Main AI route (called by Arduino)
app.post("/", async (req, res) => {
  try {
    const { temperature, water_level } = req.body;

    console.log("📩 Received from Arduino:", req.body);

    const prompt = `You are an AI assistant for a smart hydroponic system.
Current readings: Temperature = ${temperature}°C, Water level = ${water_level}%.
Give one short recommendation and briefly explain why.`;

    // Call OpenAI API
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

    // Extract AI recommendation safely
    let recommendation = "No recommendation available.";
    if (data.choices && data.choices.length > 0) {
      recommendation = data.choices[0].message.content.trim();
    }

    // Log the actual text output (so we can see it in Render logs)
    console.log("💬 AI Recommendation:", recommendation);

    // Send back to Arduino
    res.json({ recommendation });

  } catch (error) {
    console.error("❌ Error handling request:", error);
    res.status(500).json({ error: "AI processing failed." });
  }
});

// Start server
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
