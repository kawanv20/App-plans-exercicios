import { Router, type IRouter } from "express";
import { db, treinosTable, exerciciosTable, conclusoesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CriarTreinoBody,
  BuscarTreinoParams,
  AtualizarTreinoParams,
  AtualizarTreinoBody,
  ConcluirExercicioParams,
  DesconcluirExercicioParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getTreinoComExercicios(treinoId: number, today: string) {
  const [treino] = await db.select().from(treinosTable).where(eq(treinosTable.id, treinoId));
  if (!treino) return null;

  const exercicios = await db.select().from(exerciciosTable).where(eq(exerciciosTable.treinoId, treinoId));
  const conclusoes = await db.select().from(conclusoesTable)
    .where(sql`${conclusoesTable.data} = ${today}`);

  const conclusoesIds = new Set(conclusoes.map(c => c.exercicioId));

  return {
    id: treino.id,
    alunoId: treino.alunoId,
    nome: treino.nome,
    criadoEm: treino.criadoEm.toISOString(),
    exercicios: exercicios
      .sort((a, b) => a.ordem - b.ordem)
      .map(ex => ({
        id: ex.id,
        treinoId: ex.treinoId,
        nome: ex.nome,
        series: ex.series,
        repeticoes: ex.repeticoes,
        ordem: ex.ordem,
        concluidoHoje: conclusoesIds.has(ex.id),
      })),
  };
}

router.post("/treinos", async (req, res) => {
  const body = CriarTreinoBody.parse(req.body);
  const [treino] = await db.insert(treinosTable).values({
    alunoId: body.alunoId,
    nome: body.nome,
  }).returning();

  if (body.exercicios.length > 0) {
    await db.insert(exerciciosTable).values(
      body.exercicios.map(ex => ({
        treinoId: treino.id,
        nome: ex.nome,
        series: ex.series,
        repeticoes: ex.repeticoes,
        ordem: ex.ordem,
      }))
    );
  }

  const today = new Date().toISOString().split("T")[0];
  const result = await getTreinoComExercicios(treino.id, today);
  res.status(201).json(result);
});

router.get("/treinos/:id", async (req, res) => {
  const { id } = BuscarTreinoParams.parse({ id: Number(req.params.id) });
  const today = new Date().toISOString().split("T")[0];
  const result = await getTreinoComExercicios(id, today);
  if (!result) {
    res.status(404).json({ error: "Treino não encontrado" });
    return;
  }
  res.json(result);
});

router.put("/treinos/:id", async (req, res) => {
  const { id } = AtualizarTreinoParams.parse({ id: Number(req.params.id) });
  const body = AtualizarTreinoBody.parse(req.body);

  await db.update(treinosTable).set({ nome: body.nome }).where(eq(treinosTable.id, id));
  await db.delete(exerciciosTable).where(eq(exerciciosTable.treinoId, id));

  if (body.exercicios.length > 0) {
    await db.insert(exerciciosTable).values(
      body.exercicios.map(ex => ({
        treinoId: id,
        nome: ex.nome,
        series: ex.series,
        repeticoes: ex.repeticoes,
        ordem: ex.ordem,
      }))
    );
  }

  const today = new Date().toISOString().split("T")[0];
  const result = await getTreinoComExercicios(id, today);
  res.json(result);
});

router.post("/exercicios/:id/concluir", async (req, res) => {
  const { id } = ConcluirExercicioParams.parse({ id: Number(req.params.id) });
  const today = new Date().toISOString().split("T")[0];

  const existing = await db.select().from(conclusoesTable)
    .where(sql`${conclusoesTable.exercicioId} = ${id} AND ${conclusoesTable.data} = ${today}`);

  if (existing.length === 0) {
    await db.insert(conclusoesTable).values({ exercicioId: id, data: today });
  }

  const [ex] = await db.select().from(exerciciosTable).where(eq(exerciciosTable.id, id));
  res.json({ ...ex, concluidoHoje: true });
});

router.post("/exercicios/:id/desconcluir", async (req, res) => {
  const { id } = DesconcluirExercicioParams.parse({ id: Number(req.params.id) });
  const today = new Date().toISOString().split("T")[0];

  await db.delete(conclusoesTable)
    .where(sql`${conclusoesTable.exercicioId} = ${id} AND ${conclusoesTable.data} = ${today}`);

  const [ex] = await db.select().from(exerciciosTable).where(eq(exerciciosTable.id, id));
  res.json({ ...ex, concluidoHoje: false });
});

export default router;
