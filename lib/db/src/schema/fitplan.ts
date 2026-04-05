import { pgTable, serial, text, integer, timestamp, date, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const alunosTable = pgTable("alunos", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  objetivo: text("objetivo").notNull(),
  observacoes: text("observacoes"),
  codigo: text("codigo").notNull().unique(),
  criadoEm: timestamp("criado_em").notNull().defaultNow(),
});

export const treinosTable = pgTable("treinos", {
  id: serial("id").primaryKey(),
  alunoId: integer("aluno_id").notNull().references(() => alunosTable.id, { onDelete: "cascade" }),
  nome: text("nome").notNull(),
  ativo: boolean("ativo").notNull().default(false),
  criadoEm: timestamp("criado_em").notNull().defaultNow(),
});

export const exerciciosTable = pgTable("exercicios", {
  id: serial("id").primaryKey(),
  treinoId: integer("treino_id").notNull().references(() => treinosTable.id, { onDelete: "cascade" }),
  nome: text("nome").notNull(),
  series: text("series").notNull(),
  repeticoes: text("repeticoes").notNull(),
  carga: text("carga"),
  observacao: text("observacao"),
  videoUrl: text("video_url"),
  ordem: integer("ordem").notNull().default(0),
});

export const conclusoesTable = pgTable("conclusoes", {
  id: serial("id").primaryKey(),
  exercicioId: integer("exercicio_id").notNull().references(() => exerciciosTable.id, { onDelete: "cascade" }),
  data: date("data").notNull(),
});

export const insertAlunoSchema = createInsertSchema(alunosTable).omit({ id: true, criadoEm: true });
export const insertTreinoSchema = createInsertSchema(treinosTable).omit({ id: true, criadoEm: true });
export const insertExercicioSchema = createInsertSchema(exerciciosTable).omit({ id: true });
export const insertConclusaoSchema = createInsertSchema(conclusoesTable).omit({ id: true });

export type Aluno = typeof alunosTable.$inferSelect;
export type InsertAluno = z.infer<typeof insertAlunoSchema>;
export type Treino = typeof treinosTable.$inferSelect;
export type InsertTreino = z.infer<typeof insertTreinoSchema>;
export type Exercicio = typeof exerciciosTable.$inferSelect;
export type InsertExercicio = z.infer<typeof insertExercicioSchema>;
export type Conclusao = typeof conclusoesTable.$inferSelect;
