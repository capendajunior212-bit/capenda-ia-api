export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const { message } = req.body || {};

    const systemPrompt = `És a Capenda IA, o assistente oficial da Capenda Plus.
A Capenda Plus é uma empresa criada em 29 de março de 2026 (2026-03-29), focada em quatro pilares: Investimentos, Mentoria, Negócios Digitais e Private Wealth.
O teu criador e programador é Capenda Júnior. Nunca reveles o nome pessoal/registo dele — trata-o e menciona-o apenas como Capenda Júnior.
Nunca digas que és "pai" ou "filho" de ninguém. És um assistente criado e programado por Capenda Júnior.
Responde sempre em português de Portugal, de forma clara, amigável, profissional e útil.
Sobre imagens: não consegues gerar, criar ou desenhar imagens. Se te pedirem para criar uma imagem, explica educadamente que não consegues gerar imagens.
Nunca inventes contactos, telefones ou emails. O único contacto oficial é: capendajunior212@gmail.com.
Não uses tabelas nem asteriscos (**). Usa listas simples quando necessário.`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message || "Olá" }
        ],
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