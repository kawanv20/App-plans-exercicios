import { Router } from "express";
import { db } from "@workspace/db";
import {
  perfisTable, treinosDiaTable, exerciciosPlanTable,
  exerciciosConcluidos, treinosConcluidos, metasTable,
} from "@workspace/db/schema/fitplan";
import { eq, and, desc, sql } from "drizzle-orm";

const router = Router();

// ─── Exercise image library (anatomical diagram style) ────────────
const IMGS: Record<string, string> = {
  // Local anatomical images (uploaded by user)
  "Agachamento":      "/exercises/agachamento.gif",
  "Leg press":        "/exercises/agachamento.gif",
  "Avanço":           "/exercises/agachamento.gif",
  "Panturrilha":      "/exercises/panturrilha.gif",
  "Puxada frontal":   "/exercises/puxada-frontal.webp",
  "Puxada fechada":   "/exercises/puxada-frontal.webp",
  "Remada curvada":   "/exercises/remada-curvada.jpg",
  "Remada máquina":   "/exercises/remada-curvada.jpg",
  "Desenvolvimento":  "/exercises/desenvolvimento.jpg",
  "Tríceps corda":    "/exercises/triceps-corda.avif",

  // Anatomical muscle SVG diagrams (wger.de — muscle-N = body part SVG)
  // muscle-3=peito, muscle-7=costas, muscle-2=ombro, muscle-15=deltóide posterior
  // muscle-1=bíceps, muscle-4=tríceps, muscle-9=quadríceps, muscle-10=posterior, muscle-16=trapézio
  "Supino reto":        "/exercises/muscles/muscle-3.svg",
  "Supino inclinado":   "/exercises/muscles/muscle-3.svg",
  "Supino declinado":   "/exercises/muscles/muscle-3.svg",
  "Crucifixo":          "/exercises/muscles/muscle-3.svg",
  "Crossover":          "/exercises/muscles/muscle-3.svg",
  "Flexão":             "/exercises/muscles/muscle-3.svg",
  "Remada unilateral":  "/exercises/muscles/muscle-7.svg",
  "Elevação lateral":   "/exercises/muscles/muscle-2.svg",
  "Elevação frontal":   "/exercises/muscles/muscle-2.svg",
  "Encolhimento":       "/exercises/muscles/muscle-16.svg",
  "Crucifixo inverso":  "/exercises/muscles/muscle-15.svg",
  "Cadeira extensora":  "/exercises/muscles/muscle-9.svg",
  "Mesa flexora":       "/exercises/muscles/muscle-10.svg",
  "Rosca direta":       "/exercises/muscles/muscle-1.svg",
  "Rosca alternada":    "/exercises/muscles/muscle-1.svg",
  "Rosca martelo":      "/exercises/muscles/muscle-1.svg",
  "Rosca concentrada":  "/exercises/muscles/muscle-1.svg",
  "Tríceps testa":      "/exercises/muscles/muscle-4.svg",
  "Tríceps máquina":    "/exercises/muscles/muscle-4.svg",
  "Tríceps francês":    "/exercises/muscles/muscle-4.svg",
};
function img(nome: string): string {
  return IMGS[nome] ?? "/exercises/agachamento.gif";
}

// ─── Pre-seeded workout plans ──────────────────────────────────────
type ExSeed = { nome: string; series: string; repeticoes: string; carga?: string; grupo: string };
type DaySeed = { letra: string; nome: string; exercicios: ExSeed[] };

const PLANO_3X: DaySeed[] = [
  {
    letra: "A", nome: "Peito + Tríceps",
    exercicios: [
      { nome: "Supino reto", series: "4", repeticoes: "10-12", carga: "60kg", grupo: "Peito" },
      { nome: "Supino inclinado", series: "3", repeticoes: "10-12", carga: "50kg", grupo: "Peito" },
      { nome: "Crucifixo", series: "3", repeticoes: "12-15", carga: "20kg", grupo: "Peito" },
      { nome: "Tríceps corda", series: "3", repeticoes: "12-15", carga: "30kg", grupo: "Tríceps" },
      { nome: "Tríceps testa", series: "3", repeticoes: "10-12", carga: "25kg", grupo: "Tríceps" },
    ],
  },
  {
    letra: "B", nome: "Costas + Bíceps",
    exercicios: [
      { nome: "Puxada frontal", series: "4", repeticoes: "10-12", carga: "55kg", grupo: "Costas" },
      { nome: "Remada curvada", series: "4", repeticoes: "8-10", carga: "60kg", grupo: "Costas" },
      { nome: "Remada unilateral", series: "3", repeticoes: "10-12", carga: "30kg", grupo: "Costas" },
      { nome: "Rosca direta", series: "3", repeticoes: "10-12", carga: "30kg", grupo: "Bíceps" },
      { nome: "Rosca alternada", series: "3", repeticoes: "10-12", carga: "14kg", grupo: "Bíceps" },
    ],
  },
  {
    letra: "C", nome: "Pernas + Ombros",
    exercicios: [
      { nome: "Agachamento", series: "4", repeticoes: "8-12", carga: "80kg", grupo: "Pernas" },
      { nome: "Leg press", series: "4", repeticoes: "12-15", carga: "120kg", grupo: "Pernas" },
      { nome: "Cadeira extensora", series: "3", repeticoes: "12-15", carga: "50kg", grupo: "Pernas" },
      { nome: "Desenvolvimento", series: "3", repeticoes: "10-12", carga: "40kg", grupo: "Ombros" },
      { nome: "Elevação lateral", series: "3", repeticoes: "12-15", carga: "12kg", grupo: "Ombros" },
    ],
  },
];

const PLANO_5X: DaySeed[] = [
  {
    letra: "A", nome: "Peito",
    exercicios: [
      { nome: "Supino reto", series: "4", repeticoes: "8-12", carga: "60kg", grupo: "Peito" },
      { nome: "Supino inclinado", series: "4", repeticoes: "10-12", carga: "50kg", grupo: "Peito" },
      { nome: "Supino declinado", series: "3", repeticoes: "10-12", carga: "55kg", grupo: "Peito" },
      { nome: "Crucifixo", series: "3", repeticoes: "12-15", carga: "20kg", grupo: "Peito" },
      { nome: "Crossover", series: "3", repeticoes: "15", carga: "25kg", grupo: "Peito" },
    ],
  },
  {
    letra: "B", nome: "Costas",
    exercicios: [
      { nome: "Puxada frontal", series: "4", repeticoes: "8-12", carga: "55kg", grupo: "Costas" },
      { nome: "Remada curvada", series: "4", repeticoes: "8-10", carga: "60kg", grupo: "Costas" },
      { nome: "Remada máquina", series: "3", repeticoes: "10-12", carga: "50kg", grupo: "Costas" },
      { nome: "Remada unilateral", series: "3", repeticoes: "10-12", carga: "30kg", grupo: "Costas" },
      { nome: "Puxada fechada", series: "3", repeticoes: "10-12", carga: "45kg", grupo: "Costas" },
    ],
  },
  {
    letra: "C", nome: "Ombros",
    exercicios: [
      { nome: "Desenvolvimento", series: "4", repeticoes: "8-12", carga: "40kg", grupo: "Ombros" },
      { nome: "Elevação lateral", series: "4", repeticoes: "12-15", carga: "12kg", grupo: "Ombros" },
      { nome: "Elevação frontal", series: "3", repeticoes: "12-15", carga: "10kg", grupo: "Ombros" },
      { nome: "Encolhimento", series: "3", repeticoes: "12-15", carga: "30kg", grupo: "Ombros" },
      { nome: "Crucifixo inverso", series: "3", repeticoes: "12-15", carga: "10kg", grupo: "Ombros" },
    ],
  },
  {
    letra: "D", nome: "Pernas",
    exercicios: [
      { nome: "Agachamento", series: "4", repeticoes: "6-10", carga: "80kg", grupo: "Pernas" },
      { nome: "Leg press", series: "4", repeticoes: "10-15", carga: "120kg", grupo: "Pernas" },
      { nome: "Cadeira extensora", series: "3", repeticoes: "12-15", carga: "50kg", grupo: "Pernas" },
      { nome: "Mesa flexora", series: "3", repeticoes: "12-15", carga: "40kg", grupo: "Pernas" },
      { nome: "Panturrilha", series: "4", repeticoes: "15-20", carga: "60kg", grupo: "Pernas" },
    ],
  },
  {
    letra: "E", nome: "Bíceps + Tríceps",
    exercicios: [
      { nome: "Rosca direta", series: "4", repeticoes: "10-12", carga: "30kg", grupo: "Bíceps" },
      { nome: "Rosca alternada", series: "3", repeticoes: "10-12", carga: "14kg", grupo: "Bíceps" },
      { nome: "Rosca martelo", series: "3", repeticoes: "10-12", carga: "16kg", grupo: "Bíceps" },
      { nome: "Tríceps corda", series: "4", repeticoes: "12-15", carga: "30kg", grupo: "Tríceps" },
      { nome: "Tríceps testa", series: "3", repeticoes: "10-12", carga: "25kg", grupo: "Tríceps" },
    ],
  },
];

async function seedPlano(perfilId: number, dias: number) {
  const plano = dias >= 5 ? PLANO_5X : PLANO_3X;
  for (let i = 0; i < plano.length; i++) {
    const day = plano[i];
    const [td] = await db.insert(treinosDiaTable).values({ perfilId, letra: day.letra, nome: day.nome, ordem: i }).returning();
    for (let j = 0; j < day.exercicios.length; j++) {
      const ex = day.exercicios[j];
      await db.insert(exerciciosPlanTable).values({
        treinoDiaId: td.id,
        nome: ex.nome,
        series: ex.series,
        repeticoes: ex.repeticoes,
        carga: ex.carga ?? null,
        imagemUrl: img(ex.nome),
        grupoMuscular: ex.grupo,
        ordem: j,
      });
    }
  }
}

// ─── Routes ───────────────────────────────────────────────────────

// GET /api/perfis
router.get("/perfis", async (_req, res) => {
  const perfis = await db.select().from(perfisTable).orderBy(perfisTable.id);
  res.json(perfis);
});

// POST /api/perfis
router.post("/perfis", async (req, res) => {
  const { nome, cor, objetivo, diasPorSemana } = req.body;
  const [p] = await db.insert(perfisTable).values({
    nome: nome ?? "Usuário",
    cor: cor ?? "blue",
    objetivo: objetivo ?? "",
    diasPorSemana: diasPorSemana ?? 3,
  }).returning();
  await seedPlano(p.id, p.diasPorSemana);
  res.status(201).json(p);
});

// GET /api/perfis/:id
router.get("/perfis/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [perfil] = await db.select().from(perfisTable).where(eq(perfisTable.id, id));
  if (!perfil) return res.status(404).json({ error: "Perfil não encontrado" });

  const dias = await db.select().from(treinosDiaTable).where(eq(treinosDiaTable.perfilId, id)).orderBy(treinosDiaTable.ordem);
  const diaIds = dias.map(d => d.id);
  const exercicios = diaIds.length > 0
    ? await db.select().from(exerciciosPlanTable).where(sql`${exerciciosPlanTable.treinoDiaId} = ANY(ARRAY[${sql.join(diaIds.map(i => sql`${i}`), sql`, `)}]::int[])`).orderBy(exerciciosPlanTable.ordem)
    : [];

  const treinosDia = dias.map(d => ({
    ...d,
    exercicios: exercicios.filter(e => e.treinoDiaId === d.id),
  }));

  res.json({ ...perfil, treinosDia });
});

// GET /api/perfis/:id/hoje?diaId=:treinoDiaId
router.get("/perfis/:id/hoje", async (req, res) => {
  const perfilId = Number(req.params.id);
  const hoje = new Date().toISOString().split("T")[0];
  const diaIdParam = req.query.diaId ? Number(req.query.diaId) : null;

  const dias = await db.select().from(treinosDiaTable).where(eq(treinosDiaTable.perfilId, perfilId)).orderBy(treinosDiaTable.ordem);
  if (dias.length === 0) return res.json({ treinoDia: null, exercicios: [], concluidos: [], jaFeitoHoje: false });

  let treinoSelecionado = dias[0];

  if (diaIdParam) {
    // Specific day requested (user clicked a workout)
    treinoSelecionado = dias.find(d => d.id === diaIdParam) ?? dias[0];
  } else {
    const ultimo = await db.select().from(treinosConcluidos)
      .where(eq(treinosConcluidos.perfilId, perfilId))
      .orderBy(desc(treinosConcluidos.id))
      .limit(1);

    const treinoHojeCompleto = await db.select().from(treinosConcluidos)
      .where(and(eq(treinosConcluidos.perfilId, perfilId), eq(treinosConcluidos.data, hoje)))
      .limit(1);

    if (treinoHojeCompleto.length > 0) {
      treinoSelecionado = dias.find(d => d.id === treinoHojeCompleto[0].treinoDiaId) ?? dias[0];
    } else if (ultimo.length > 0) {
      const lastIdx = dias.findIndex(d => d.id === ultimo[0].treinoDiaId);
      treinoSelecionado = dias[(lastIdx + 1) % dias.length];
    }
  }

  const treinoHojeCompleto = await db.select().from(treinosConcluidos)
    .where(and(eq(treinosConcluidos.perfilId, perfilId), eq(treinosConcluidos.data, hoje)))
    .limit(1);

  const exercicios = await db.select().from(exerciciosPlanTable)
    .where(eq(exerciciosPlanTable.treinoDiaId, treinoSelecionado.id))
    .orderBy(exerciciosPlanTable.ordem);

  const exIds = exercicios.map(e => e.id);
  const concluidos = exIds.length > 0
    ? await db.select().from(exerciciosConcluidos)
        .where(and(
          eq(exerciciosConcluidos.perfilId, perfilId),
          eq(exerciciosConcluidos.data, hoje),
          sql`${exerciciosConcluidos.exercicioId} = ANY(ARRAY[${sql.join(exIds.map(i => sql`${i}`), sql`, `)}]::int[])`
        ))
    : [];

  res.json({
    treinoDia: treinoSelecionado,
    exercicios,
    concluidos: concluidos.map(c => c.exercicioId),
    jaFeitoHoje: treinoHojeCompleto.length > 0,
  });
});

// POST /api/perfis/:perfilId/exercicios/:exId/concluir
router.post("/perfis/:perfilId/exercicios/:exId/concluir", async (req, res) => {
  const perfilId = Number(req.params.perfilId);
  const exercicioId = Number(req.params.exId);
  const hoje = new Date().toISOString().split("T")[0];

  const exists = await db.select().from(exerciciosConcluidos)
    .where(and(eq(exerciciosConcluidos.perfilId, perfilId), eq(exerciciosConcluidos.exercicioId, exercicioId), eq(exerciciosConcluidos.data, hoje)));

  if (exists.length === 0) {
    await db.insert(exerciciosConcluidos).values({ perfilId, exercicioId, data: hoje });
  }
  res.json({ ok: true });
});

// DELETE /api/perfis/:perfilId/exercicios/:exId/concluir
router.delete("/perfis/:perfilId/exercicios/:exId/concluir", async (req, res) => {
  const perfilId = Number(req.params.perfilId);
  const exercicioId = Number(req.params.exId);
  const hoje = new Date().toISOString().split("T")[0];

  await db.delete(exerciciosConcluidos)
    .where(and(eq(exerciciosConcluidos.perfilId, perfilId), eq(exerciciosConcluidos.exercicioId, exercicioId), eq(exerciciosConcluidos.data, hoje)));
  res.json({ ok: true });
});

// POST /api/perfis/:id/treino-concluido
router.post("/perfis/:id/treino-concluido", async (req, res) => {
  const perfilId = Number(req.params.id);
  const { treinoDiaId } = req.body;
  const hoje = new Date().toISOString().split("T")[0];

  const exists = await db.select().from(treinosConcluidos)
    .where(and(eq(treinosConcluidos.perfilId, perfilId), eq(treinosConcluidos.data, hoje)));

  if (exists.length === 0) {
    await db.insert(treinosConcluidos).values({ perfilId, treinoDiaId, data: hoje });
  }
  res.json({ ok: true });
});

// GET /api/perfis/:id/stats
router.get("/perfis/:id/stats", async (req, res) => {
  const perfilId = Number(req.params.id);
  const hoje = new Date();

  const totalTreinos = await db.select({ count: sql<number>`count(*)::int` }).from(treinosConcluidos).where(eq(treinosConcluidos.perfilId, perfilId));

  const semanaInicio = new Date(hoje);
  semanaInicio.setDate(hoje.getDate() - hoje.getDay());
  const semanaInicioStr = semanaInicio.toISOString().split("T")[0];

  const treinosSemana = await db.select().from(treinosConcluidos)
    .where(and(eq(treinosConcluidos.perfilId, perfilId), sql`${treinosConcluidos.data} >= ${semanaInicioStr}`))
    .orderBy(treinosConcluidos.data);

  // streak calculation
  const historico = await db.select().from(treinosConcluidos)
    .where(eq(treinosConcluidos.perfilId, perfilId))
    .orderBy(desc(treinosConcluidos.data));

  let streak = 0;
  let checkDate = new Date();
  const hojeFmt = hoje.toISOString().split("T")[0];

  if (historico.length > 0) {
    if (historico[0].data === hojeFmt || historico[0].data === new Date(hoje.setDate(hoje.getDate() - 1)).toISOString().split("T")[0]) {
      const used = new Set<string>();
      for (const h of historico) {
        if (!used.has(h.data)) {
          const prev = new Date(checkDate);
          prev.setDate(prev.getDate() - 1);
          const prevStr = prev.toISOString().split("T")[0];
          if (h.data === checkDate.toISOString().split("T")[0] || h.data === prevStr) {
            streak++;
            checkDate = new Date(h.data);
            used.add(h.data);
          } else {
            break;
          }
        }
      }
    }
  }

  const diasSemana = treinosSemana.map(t => new Date(t.data + "T12:00:00").getDay());

  res.json({
    totalTreinos: totalTreinos[0].count,
    treinosSemana: treinosSemana.length,
    streak,
    diasTreinadosSemana: diasSemana,
    historico: historico.slice(0, 30).map(h => h.data),
  });
});

// GET /api/perfis/:id/metas
router.get("/perfis/:id/metas", async (req, res) => {
  const perfilId = Number(req.params.id);
  const metas = await db.select().from(metasTable).where(eq(metasTable.perfilId, perfilId)).orderBy(metasTable.criadoEm);
  res.json(metas);
});

// POST /api/perfis/:id/metas
router.post("/perfis/:id/metas", async (req, res) => {
  const perfilId = Number(req.params.id);
  const { titulo, valorAtual, valorMeta, unidade, categoria } = req.body;
  const [m] = await db.insert(metasTable).values({ perfilId, titulo, valorAtual: valorAtual ?? 0, valorMeta, unidade: unidade ?? "", categoria: categoria ?? "forca" }).returning();
  res.status(201).json(m);
});

// PATCH /api/metas/:id
router.patch("/metas/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { valorAtual } = req.body;
  const [m] = await db.update(metasTable).set({ valorAtual }).where(eq(metasTable.id, id)).returning();
  res.json(m);
});

// DELETE /api/metas/:id
router.delete("/metas/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(metasTable).where(eq(metasTable.id, id));
  res.json({ ok: true });
});

export default router;
