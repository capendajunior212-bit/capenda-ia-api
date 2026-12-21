export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const { message } = req.body;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "És o assistente do Capenda Plus. Responde em português de forma clara e útil." },
          { role: "user", content: message }
        ],
        max_tokens: 1024,
      }),
    });

    const data = await response.json();
    
    // Se a Groq devolver erro, mostra o erro exato
    if (!response.ok) {
      return res.status(200).json({ reply: "Erro Groq: " + JSON.stringify(data) });
    }

    const reply = data.choices?.[0]?.message?.content || "Erro Groq: " + JSON.stringify(data);

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(200).json({ reply: "Erro Código: " + err.message });
  }
}