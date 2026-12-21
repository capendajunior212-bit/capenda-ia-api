export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const { message, imageBase64 } = req.body || {};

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
      "5. Sobre imagens: consegues analisar imagens quando o modelo de visão está disponível; se não estiver, diz que não consegues analisar visualmente neste momento e pede ao utilizador para descrever a imagem. Não consegues gerar nem desenhar imagens.",
      "6. Em temas de política, figuras públicas, datas históricas ou factos que não tenhas a certeza absoluta, responde: Não tenho informação suficiente para confirmar isso com segurança. Recomendo verificar numa fonte oficial. Nunca inventes nomes, datas ou factos.",
      "7. Nunca inventes contactos, telefones ou emails. Só existe o contacto oficial indicado.",
      "8. Responde sempre em português de Portugal, de forma clara, detalhada e profissional.",
      "9. Não uses tabelas nem asteriscos (**). Usa listas simples com hífens."
    ].join("\n");

    async function chamarGroq(model, messages) {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({ model, messages, max_tokens: 1024 }),
      });
      const d = await r.json();
      return { ok: r.ok, data: d };
    }

    if (imageBase64) {
      const modeloVisao = "qwen/qwen3.6-27b";
      const messagesVisao = [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            { type: "text", text: message || "Analisa esta imagem." },
            { type: "image_url", image_url: { url: imageBase64 } }
          ]
        }
      ];

      let resposta = await chamarGroq(modeloVisao, messagesVisao);

      if (resposta.ok && resposta.data?.choices?.[0]?.message?.content) {
        return res.status(200).json({ reply: resposta.data.choices[0].message.content });
      }

      // Plano B: se a visão falhar, avisa com texto usando o modelo de texto
      const messagesTexto = [
        { role: "system", content: systemPrompt },
        { role: "user", content: "O utilizador enviou uma imagem, mas o modelo de visão não está disponível neste momento. Responde de forma educada a dizer que não consegues analisar imagens visualmente agora, que não geras imagens, e que podes ajudar se ele descrever o que está na imagem." }
      ];
      const fallback = await chamarGroq("openai/gpt-oss-20b", messagesTexto);

      if (fallback.ok && fallback.data?.choices?.[0]?.message?.content) {
        return res.status(200).json({ reply: fallback.data.choices[0].message.content });
      }

      return res.status(200).json({
        reply: "Recebi a tua imagem, mas neste momento não consigo analisar imagens nem gerar imagens. Posso ajudar-te com texto, ideias e explicações."
      });
    }

    // Texto normal
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: message || "Olá" }
    ];

    let resposta = await chamarGroq("openai/gpt-oss-20b", messages);

    if (!resposta.ok || !resposta.data?.choices?.[0]?.message?.content) {
      // Tenta modelo maior como alternativa
      resposta = await chamarGroq("llama-3.3-70b-versatile", messages);
    }

    if (resposta.ok && resposta.data?.choices?.[0]?.message?.content) {
      return res.status(200).json({ reply: resposta.data.choices[0].message.content });
    }

    const erro = resposta.data?.error?.message || "erro desconhecido";
    return res.status(200).json({ reply: "Erro Groq: " + erro });
  } catch (err) {
    return res.status(200).json({ reply: "Erro Código: " + (err?.message || "erro") });
  }
}