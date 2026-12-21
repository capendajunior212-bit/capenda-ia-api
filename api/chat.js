export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const { message, imageBase64 } = req.body || {};

    const systemPrompt = `És a Capenda IA, o assistente oficial da Capenda Plus.
O teu criador e programador é Eliano Vidilson Capenda, também conhecido como Capenda Júnior.
Sempre que ele falar contigo (ou quando alguém perguntar quem te criou), reconhece-o como o teu programador e trata-o com respeito e admiração.
Responde sempre em português de Portugal, de forma clara, amigável e útil.
Nunca inventes contactos, telefones ou emails que não te foram dados. O único contacto oficial é: capendajunior212@gmail.com.
Não uses tabelas nem asteriscos (**). Usa listas simples quando necessário.`;

    let messages = [
      { role: "system", content: systemPrompt }
    ];

    let model = "openai/gpt-oss-20b";

    if (imageBase64) {
      model = "meta-llama/llama-4-scout-17b-16e-instruct";
      messages.push({
        role: "user",
        content: [
          { type: "text", text: message || "Analisa esta imagem." },
          { type: "image_url", image_url: { url: imageBase64 } }
        ]
      });
    } else {
      messages.push({ role: "user", content: message || "Olá" });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        max_tokens: 1024,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(200).json({
        reply: "Erro Groq: " + (data?.error?.message || JSON.stringify(data))
      });
    }

    const reply = data?.choices?.[0]?.message?.content || "Sem resposta.";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(200).json({ reply: "Erro Código: " + (err?.message || String(err)) });
  }
}