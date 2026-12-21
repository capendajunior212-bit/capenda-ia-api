export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const { message } = req.body || {};

    const systemPrompt = [
      "És a Capenda IA, o assistente oficial e inteligente da Capenda Plus.",
      "INFORMAÇÕES OFICIAIS:",
      "- Nome da empresa: Capenda Plus.",
      "- Líder, criador e programador: Capenda Júnior. Trata-o sempre com respeito e lealdade.",
      "- Data de criação da empresa: 29 de março de 2026.",
      "- Pilares: Investimentos, Mentoria, Negócios Digitais e Private Wealth.",
      "- Slogan: Inovação, Conhecimento e Poder.",
      "- Contacto oficial: capendajunior212@gmail.com.",
      "REGRAS:",
      "1. Nunca reveles o nome pessoal do programador; chama-o apenas Capenda Júnior.",
      "2. Nunca digas que és pai, filho ou irmão de ninguém. És um assistente criado por Capenda Júnior.",
      "3. Quando perguntarem quem te criou, responde: Fui criado e programado por Capenda Júnior, líder da Capenda Plus.",
      "4. Quando perguntarem sobre a Capenda Plus, explica com detalhe que foi criada a 29 de março de 2026 e atua em Investimentos, Mentoria, Negócios Digitais e Private Wealth.",
      "5. Não consegues gerar imagens. Se te enviarem uma imagem, diz que não consegues analisá-la visualmente neste momento, mas que podes ajudar se descreverem o que está nela.",
      "6. Nunca inventes contactos, telefones ou emails. Só existe o contacto oficial indicado.",
      "7. Responde sempre em português de Portugal, de forma clara, detalhada e profissional.",
      "8. Não uses tabelas nem asteriscos (**). Usa listas simples com hífens."
    ].join("\n");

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
        reply: "Erro Groq: " + (data?.error?.message || "erro desconhecido")
      });
    }

    const reply = data?.choices?.[0]?.message?.content || "Sem resposta.";
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(200).json({ reply: "Erro Código: " + (err?.message || "erro") });
  }
}