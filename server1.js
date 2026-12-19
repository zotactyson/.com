
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const userMessage = req.body.message;
    const apiKey = process.env.OPENROUTER_API_KEY;
    
    if (!userMessage) {
      return res.status(400).json({ error: 'Message is required' });
    }
    if (!apiKey) {
      return res.status(503).json({ error: 'Chat service is not configured' });
    }

    // Make request to OpenRouter API
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo', // You can change this to any model supported by OpenRouter
        messages: [
          {
            role: 'system',
            content: 'You are ZAIS.ai, a helpful AI assistant. Provide concise and helpful responses.'
          },
          {
            role: 'user',
            content: userMessage
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://vercel.com',
          'X-Title': 'ZAIS.ai Chatbot'
        }
      }
    );

    // Extract the AI response
    const aiResponse = response.data.choices[0].message.content;
    
    // Return the response
    res.json({ response: aiResponse });
  } catch (error) {
    console.error('OpenRouter API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to get response from AI' });
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});