const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.post("/api/descripcion-emocion", async (req, res) => {
  const { emocion } = req.body;

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: `Describe brevemente (en 120 caracteres) y con empatía en español la emoción llamada "${emocion}".`,
          },
        ],
        temperature: 0.7,
        max_tokens: 60,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
        },
      }
    );

    const descripcion = response.data.choices?.[0]?.message?.content?.trim() || "Descripción no generada";
    res.json({ descripcion });
  } catch (error) {
    console.error("Error al generar descripción:", error.response?.data || error.message);
    res.status(500).json({ error: "No se pudo generar la descripción." });
  }
});

app.listen(port, () => {
  console.log(`✅ Servidor IA con OpenRouter corriendo en http://localhost:${port}`);
});
