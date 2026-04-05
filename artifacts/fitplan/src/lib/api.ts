import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export interface Perfil {
  id: number;
  nome: string;
  cor: string;
  objetivo: string;
  diasPorSemana: number;
  criadoEm: string;
}

export interface ExercicioPlano {
  id: number;
  treinoDiaId: number;
  nome: string;
  series: string;
  repeticoes: string;
  carga: string | null;
  imagemUrl: string | null;
  grupoMuscular: string | null;
  ordem: number;
}

export interface TreinoDia {
  id: number;
  perfilId: number;
  letra: string;
  nome: string;
  ordem: number;
  exercicios: ExercicioPlano[];
}

export interface PerfilComTreinos extends Perfil {
  treinosDia: TreinoDia[];
}

export interface TreinoHoje {
  treinoDia: { id: number; letra: string; nome: string; perfilId: number; ordem: number } | null;
  exercicios: ExercicioPlano[];
  concluidos: number[];
  jaFeitoHoje: boolean;
}

export interface Stats {
  totalTreinos: number;
  treinosSemana: number;
  streak: number;
  diasTreinadosSemana: number[];
  historico: string[];
}

export interface Meta {
  id: number;
  perfilId: number;
  titulo: string;
  valorAtual: number;
  valorMeta: number;
  unidade: string;
  categoria: string;
  criadoEm: string;
}

// ─── Queries ────────────────────────────────────────────────────────────────

export const PERFIS_KEY = ["perfis"] as const;
export const perfilKey = (id: number) => ["perfil", id] as const;
export const hojeKey = (id: number) => ["hoje", id] as const;
export const statsKey = (id: number) => ["stats", id] as const;
export const metasKey = (id: number) => ["metas", id] as const;

export function usePerfis() {
  return useQuery({ queryKey: PERFIS_KEY, queryFn: () => req<Perfil[]>("/api/perfis") });
}

export function usePerfil(id: number) {
  return useQuery({
    queryKey: perfilKey(id),
    queryFn: () => req<PerfilComTreinos>(`/api/perfis/${id}`),
    enabled: !!id,
  });
}

export const hojeKeyWithDia = (id: number, diaId?: number) =>
  diaId ? ["hoje", id, diaId] : ["hoje", id];

export function useTreinoHoje(perfilId: number, diaId?: number) {
  const url = diaId
    ? `/api/perfis/${perfilId}/hoje?diaId=${diaId}`
    : `/api/perfis/${perfilId}/hoje`;
  return useQuery({
    queryKey: hojeKeyWithDia(perfilId, diaId),
    queryFn: () => req<TreinoHoje>(url),
    enabled: !!perfilId,
  });
}

export function useStats(perfilId: number) {
  return useQuery({
    queryKey: statsKey(perfilId),
    queryFn: () => req<Stats>(`/api/perfis/${perfilId}/stats`),
    enabled: !!perfilId,
  });
}

export function useMetas(perfilId: number) {
  return useQuery({
    queryKey: metasKey(perfilId),
    queryFn: () => req<Meta[]>(`/api/perfis/${perfilId}/metas`),
    enabled: !!perfilId,
  });
}

// ─── Mutations ──────────────────────────────────────────────────────────────

export function useCriarPerfil() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { nome: string; cor: string; objetivo: string; diasPorSemana: number }) =>
      req<Perfil>("/api/perfis", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: PERFIS_KEY }),
  });
}

export function useConcluirExercicio(perfilId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (exId: number) =>
      req(`/api/perfis/${perfilId}/exercicios/${exId}/concluir`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: hojeKey(perfilId) });
      qc.invalidateQueries({ queryKey: statsKey(perfilId) });
    },
  });
}

export function useDesconcluirExercicio(perfilId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (exId: number) =>
      req(`/api/perfis/${perfilId}/exercicios/${exId}/concluir`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: hojeKey(perfilId) });
      qc.invalidateQueries({ queryKey: statsKey(perfilId) });
    },
  });
}

export function useConcluirTreino(perfilId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (treinoDiaId: number) =>
      req(`/api/perfis/${perfilId}/treino-concluido`, { method: "POST", body: JSON.stringify({ treinoDiaId }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: hojeKey(perfilId) });
      qc.invalidateQueries({ queryKey: statsKey(perfilId) });
    },
  });
}

export function useCriarMeta(perfilId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { titulo: string; valorAtual: number; valorMeta: number; unidade: string; categoria: string }) =>
      req<Meta>(`/api/perfis/${perfilId}/metas`, { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: metasKey(perfilId) }),
  });
}

export function useAtualizarMeta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, valorAtual }: { id: number; valorAtual: number; perfilId: number }) =>
      req<Meta>(`/api/metas/${id}`, { method: "PATCH", body: JSON.stringify({ valorAtual }) }),
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: metasKey(v.perfilId) }),
  });
}

export function useDeletarMeta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, perfilId }: { id: number; perfilId: number }) =>
      req(`/api/metas/${id}`, { method: "DELETE" }),
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: metasKey(v.perfilId) }),
  });
}
