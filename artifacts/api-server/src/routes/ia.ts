import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/gerar-treino", async (req, res) => {
  const { nome, objetivo, observacoes, nivel, diasPorSemana, equipamentos } = req.body;

  if (!objetivo) {
    res.status(400).json({ error: "Objetivo é obrigatório" });
    return;
  }

  const prompt = `Você é um personal trainer expert. Crie um plano de treino completo e detalhado para o seguinte aluno:

Nome: ${nome || "Aluno"}
Objetivo: ${objetivo}
Nível: ${nivel || "Intermediário"}
Dias por semana: ${diasPorSemana || 3}
Equipamentos disponíveis: ${equipamentos || "Academia completa (halteres, barras, máquinas)"}
Observações/Restrições: ${observacoes || "Nenhuma"}

Crie ${Math.min(Number(diasPorSemana) || 3, 5)} treinos com nomes descritivos (ex: "Treino A - Peito e Tríceps").
Cada treino deve ter entre 5 e 7 exercícios com séries, repetições e carga sugerida.
Adicione uma observação técnica curta para cada exercício (dica de execução).
Sugira links reais do YouTube para demonstração (formato: https://www.youtube.com/results?search_query=nome+do+exercicio).

RESPONDA APENAS COM JSON válido no seguinte formato:
{
  "treinos": [
    {
      "nome": "Treino A - Peito e Tríceps",
      "exercicios": [
        {
          "nome": "Supino Reto com Barra",
          "series": "4",
          "repeticoes": "8-12",
          "carga": "60-80kg",
          "observacao": "Mantenha as escápulas retraídas e os pés firmes no chão",
          "videoUrl": "https://www.youtube.com/results?search_query=supino+reto+barra+execucao"
        }
      ]
    }
  ]
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: "Você é um personal trainer expert. Responda apenas com JSON válido, sem markdown, sem explicações." },
        { role: "user", content: prompt },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        throw new Error("IA não retornou JSON válido");
      }
    }

    res.json(parsed);
  } catch (err) {
    console.error("Erro na geração de treino via IA:", err);
    res.status(500).json({ error: "Erro ao gerar treino com IA. Tente novamente." });
  }
});

export default router;
