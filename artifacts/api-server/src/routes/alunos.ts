import { Router, type IRouter } from "express";
import { db, alunosTable, treinosTable, exerciciosTable, conclusoesTable } from "@workspace/db";
import { eq, sql, inArray } from "drizzle-orm";
import {
  CriarAlunoBody,
  BuscarAlunoParams,
  BuscarAlunoPorCodigoParams,
} from "@workspace/api-zod";
import { randomBytes } from "crypto";

const router: IRouter = Router();

function gerarCodigo(): string {
  return randomBytes(3).toString("hex").toUpperCase();
}

async function getTodosOsTreinos(alunoId: number, today: string) {
  const treinos = await db.select().from(treinosTable).where(eq(treinosTable.alunoId, alunoId)).orderBy(treinosTable.criadoEm);
  if (treinos.length === 0) return [];

  const treinoIds = treinos.map(t => t.id);
  const exercicios = await db.select().from(exerciciosTable).where(inArray(exerciciosTable.treinoId, treinoIds));
  const conclusoes = await db.select().from(conclusoesTable).where(sql`${conclusoesTable.data} = ${today}`);
  const conclusoesIds = new Set(conclusoes.map(c => c.exercicioId));

  return treinos.map(treino => ({
    id: treino.id,
    alunoId: treino.alunoId,
    nome: treino.nome,
    ativo: treino.ativo,
    criadoEm: treino.criadoEm.toISOString(),
    exercicios: exercicios
      .filter(ex => ex.treinoId === treino.id)
      .sort((a, b) => a.ordem - b.ordem)
      .map(ex => ({
        id: ex.id,
        treinoId: ex.treinoId,
        nome: ex.nome,
        series: ex.series,
        repeticoes: ex.repeticoes,
        carga: ex.carga ?? null,
        observacao: ex.observacao ?? null,
        videoUrl: ex.videoUrl ?? null,
        ordem: ex.ordem,
        concluidoHoje: conclusoesIds.has(ex.id),
      })),
  }));
}

router.get("/alunos", async (req, res) => {
  const alunos = await db.select().from(alunosTable).orderBy(alunosTable.criadoEm);
  res.json(alunos.map(a => ({ ...a, criadoEm: a.criadoEm.toISOString() })));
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
  const [aluno] = await db.insert(alunosTable).values({
    nome: body.nome,
    objetivo: body.objetivo,
    observacoes: body.observacoes ?? null,
    codigo,
  }).returning();
  res.status(201).json({ ...aluno, criadoEm: aluno.criadoEm.toISOString() });
});

router.get("/alunos/codigo/:codigo", async (req, res) => {
  const { codigo } = BuscarAlunoPorCodigoParams.parse(req.params);
  const [aluno] = await db.select().from(alunosTable).where(eq(alunosTable.codigo, codigo.toUpperCase()));
  if (!aluno) {
    res.status(404).json({ error: "Código inválido" });
    return;
  }
  const today = new Date().toISOString().split("T")[0];
  const treinos = await getTodosOsTreinos(aluno.id, today);
  res.json({ ...aluno, criadoEm: aluno.criadoEm.toISOString(), treinos });
});

router.get("/alunos/:id", async (req, res) => {
  const { id } = BuscarAlunoParams.parse({ id: Number(req.params.id) });
  const [aluno] = await db.select().from(alunosTable).where(eq(alunosTable.id, id));
  if (!aluno) {
    res.status(404).json({ error: "Aluno não encontrado" });
    return;
  }
  const today = new Date().toISOString().split("T")[0];
  const treinos = await getTodosOsTreinos(aluno.id, today);
  res.json({ ...aluno, criadoEm: aluno.criadoEm.toISOString(), treinos });
});

router.get("/stats", async (_req, res) => {
  const [{ totalAlunos }] = await db.select({ totalAlunos: sql<number>`count(*)::int` }).from(alunosTable);
  const [{ totalTreinos }] = await db.select({ totalTreinos: sql<number>`count(*)::int` }).from(treinosTable);
  const today = new Date().toISOString().split("T")[0];
  const [{ exerciciosConcluidos }] = await db.select({ exerciciosConcluidos: sql<number>`count(*)::int` }).from(conclusoesTable).where(sql`${conclusoesTable.data} = ${today}`);

  const alunosQueTrainaramHoje = await db
    .select({
      id: alunosTable.id,
      nome: alunosTable.nome,
      codigo: alunosTable.codigo,
      exerciciosConcluidos: sql<number>`count(${conclusoesTable.id})::int`,
    })
    .from(alunosTable)
    .innerJoin(treinosTable, eq(treinosTable.alunoId, alunosTable.id))
    .innerJoin(exerciciosTable, eq(exerciciosTable.treinoId, treinosTable.id))
    .innerJoin(conclusoesTable, sql`${conclusoesTable.exercicioId} = ${exerciciosTable.id} AND ${conclusoesTable.data} = ${today}`)
    .groupBy(alunosTable.id, alunosTable.nome, alunosTable.codigo);

  res.json({ totalAlunos, totalTreinos, exerciciosConcluidos, alunosQueTrainaramHoje });
});

export default router;
