module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const message = req.body && req.body.message;
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Chat service is not configured" });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vercel.com",
        "X-Title": "Zotactyson"
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-r1-0528-qwen3-8b:free",
        messages: [{ role: "user", content: message.trim() }]
      })
    });

    if (!response.ok) {
      console.error("OpenRouter request failed with status", response.status);
      return res.status(502).json({ error: "Failed to get response from AI" });
    }

    const data = await response.json();
    const reply = data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : null;

    if (typeof reply !== "string" || !reply) {
      console.error("OpenRouter returned no chat response");
      return res.status(502).json({ error: "Failed to get response from AI" });
    }

    return res.status(200).json({ response: reply });
  } catch (error) {
    console.error("OpenRouter request failed", error);
    return res.status(502).json({ error: "Failed to get response from AI" });
  }
};
