import { pgTable, serial, text, integer, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const perfisTable = pgTable("perfis", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  cor: text("cor").notNull().default("blue"),
  objetivo: text("objetivo").notNull().default(""),
  diasPorSemana: integer("dias_por_semana").notNull().default(3),
  criadoEm: timestamp("criado_em").notNull().defaultNow(),
});

export const treinosDiaTable = pgTable("treinos_dia", {
  id: serial("id").primaryKey(),
  perfilId: integer("perfil_id").notNull().references(() => perfisTable.id, { onDelete: "cascade" }),
  letra: text("letra").notNull(),
  nome: text("nome").notNull(),
  ordem: integer("ordem").notNull().default(0),
});

export const exerciciosPlanTable = pgTable("exercicios_plano", {
  id: serial("id").primaryKey(),
  treinoDiaId: integer("treino_dia_id").notNull().references(() => treinosDiaTable.id, { onDelete: "cascade" }),
  nome: text("nome").notNull(),
  series: text("series").notNull().default("3"),
  repeticoes: text("repeticoes").notNull().default("12"),
  carga: text("carga"),
  imagemUrl: text("imagem_url"),
  grupoMuscular: text("grupo_muscular"),
  ordem: integer("ordem").notNull().default(0),
});

export const exerciciosConcluidos = pgTable("exercicios_concluidos", {
  id: serial("id").primaryKey(),
  perfilId: integer("perfil_id").notNull().references(() => perfisTable.id, { onDelete: "cascade" }),
  exercicioId: integer("exercicio_id").notNull().references(() => exerciciosPlanTable.id, { onDelete: "cascade" }),
  data: date("data").notNull(),
});

export const treinosConcluidos = pgTable("treinos_concluidos", {
  id: serial("id").primaryKey(),
  perfilId: integer("perfil_id").notNull().references(() => perfisTable.id, { onDelete: "cascade" }),
  treinoDiaId: integer("treino_dia_id").notNull().references(() => treinosDiaTable.id, { onDelete: "cascade" }),
  data: date("data").notNull(),
});

export const metasTable = pgTable("metas", {
  id: serial("id").primaryKey(),
  perfilId: integer("perfil_id").notNull().references(() => perfisTable.id, { onDelete: "cascade" }),
  titulo: text("titulo").notNull(),
  valorAtual: integer("valor_atual").notNull().default(0),
  valorMeta: integer("valor_meta").notNull(),
  unidade: text("unidade").notNull().default(""),
  categoria: text("categoria").notNull().default("forca"),
  criadoEm: timestamp("criado_em").notNull().defaultNow(),
});

export const insertPerfilSchema = createInsertSchema(perfisTable).omit({ id: true, criadoEm: true });
export const insertTreinoDiaSchema = createInsertSchema(treinosDiaTable).omit({ id: true });
export const insertExercicioPlanoSchema = createInsertSchema(exerciciosPlanTable).omit({ id: true });
export const insertMetaSchema = createInsertSchema(metasTable).omit({ id: true, criadoEm: true });

export type Perfil = typeof perfisTable.$inferSelect;
export type InsertPerfil = z.infer<typeof insertPerfilSchema>;
export type TreinoDia = typeof treinosDiaTable.$inferSelect;
export type ExercicioPlano = typeof exerciciosPlanTable.$inferSelect;
export type Meta = typeof metasTable.$inferSelect;
