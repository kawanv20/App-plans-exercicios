import { Router, type IRouter } from "express";
import { db, alunosTable, treinosTable, exerciciosTable, conclusoesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  CriarAlunoBody,
  BuscarAlunoParams,
  BuscarAlunoPorCodigoParams,
  ListarAlunosResponseItem,
  ListarAlunosResponse,
  BuscarAlunoResponse,
  BuscarAlunoPorCodigoResponse,
  BuscarStatsResponse,
} from "@workspace/api-zod";
import { randomBytes } from "crypto";

const router: IRouter = Router();

function gerarCodigo(): string {
  return randomBytes(3).toString("hex").toUpperCase();
}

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

router.get("/alunos", async (req, res) => {
  const alunos = await db.select().from(alunosTable).orderBy(alunosTable.criadoEm);
  const data = ListarAlunosResponse.parse(alunos.map(a => ({
    ...a,
    criadoEm: a.criadoEm.toISOString(),
  })));
  res.json(data);
});

router.post("/alunos", async (req, res) => {
  const body = CriarAlunoBody.parse(req.body);
  let codigo = gerarCodigo();
  let tentativas = 0;
  while (tentativas < 10) {
    const existing = await db.select().from(alunosTable).where(eq(alunosTable.codigo, codigo));
    if (existing.length === 0) break;
    codigo = gerarCodigo();
    tentativas++;
  }
  const [aluno] = await db.insert(alunosTable).values({ ...body, codigo }).returning();
  res.status(201).json({
    ...aluno,
    criadoEm: aluno.criadoEm.toISOString(),
  });
});

router.get("/alunos/codigo/:codigo", async (req, res) => {
  const { codigo } = BuscarAlunoPorCodigoParams.parse(req.params);
  const [aluno] = await db.select().from(alunosTable).where(eq(alunosTable.codigo, codigo));
  if (!aluno) {
    res.status(404).json({ error: "Código inválido" });
    return;
  }
  const today = new Date().toISOString().split("T")[0];
  const [treino] = await db.select().from(treinosTable).where(eq(treinosTable.alunoId, aluno.id));
  const treinoComExercicios = treino ? await getTreinoComExercicios(treino.id, today) : null;

  const data = BuscarAlunoPorCodigoResponse.parse({
    ...aluno,
    criadoEm: aluno.criadoEm.toISOString(),
    treino: treinoComExercicios,
  });
  res.json(data);
});

router.get("/alunos/:id", async (req, res) => {
  const { id } = BuscarAlunoParams.parse({ id: Number(req.params.id) });
  const [aluno] = await db.select().from(alunosTable).where(eq(alunosTable.id, id));
  if (!aluno) {
    res.status(404).json({ error: "Aluno não encontrado" });
    return;
  }
  const today = new Date().toISOString().split("T")[0];
  const [treino] = await db.select().from(treinosTable).where(eq(treinosTable.alunoId, aluno.id));
  const treinoComExercicios = treino ? await getTreinoComExercicios(treino.id, today) : null;

  const data = BuscarAlunoResponse.parse({
    ...aluno,
    criadoEm: aluno.criadoEm.toISOString(),
    treino: treinoComExercicios,
  });
  res.json(data);
});

router.get("/stats", async (_req, res) => {
  const [{ totalAlunos }] = await db.select({ totalAlunos: sql<number>`count(*)::int` }).from(alunosTable);
  const [{ totalTreinos }] = await db.select({ totalTreinos: sql<number>`count(*)::int` }).from(treinosTable);
  const today = new Date().toISOString().split("T")[0];
  const [{ exerciciosConcluidos }] = await db.select({ exerciciosConcluidos: sql<number>`count(*)::int` }).from(conclusoesTable).where(sql`${conclusoesTable.data} = ${today}`);

  const data = BuscarStatsResponse.parse({ totalAlunos, totalTreinos, exerciciosConcluidos });
  res.json(data);
});

export default router;
