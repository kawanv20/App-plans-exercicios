import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCriarAluno, useCriarTreino, getListarAlunosQueryKey, getBuscarStatsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, ArrowLeft, Save, Sparkles, Loader2, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExercicioForm {
  nome: string; series: string; repeticoes: string; carga: string; observacao: string; videoUrl: string;
}
interface TreinoForm { nome: string; exercicios: ExercicioForm[]; }

const defaultExercicio = (): ExercicioForm => ({ nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" });
const defaultTreino = (nome = "Treino A"): TreinoForm => ({ nome, exercicios: [defaultExercicio()] });

const cardStyle = {
  background: "rgba(255,255,255,0.025)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: "16px",
};

const inputStyle = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "rgba(255,255,255,0.85)",
};

const labelStyle = { color: "rgba(255,255,255,0.45)", fontSize: "11px", textTransform: "uppercase" as const, letterSpacing: "0.08em", fontWeight: "600" };

export default function NovoAluno() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const criarAluno = useCriarAluno();
  const criarTreino = useCriarTreino();

  const [nome, setNome] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [treinos, setTreinos] = useState<TreinoForm[]>([defaultTreino("Treino A")]);
  const [treinoAtivo, setTreinoAtivo] = useState(0);
  const [iaOpen, setIaOpen] = useState(false);
  const [nivel, setNivel] = useState("Intermediario");
  const [diasPorSemana, setDiasPorSemana] = useState("3");
  const [equipamentos, setEquipamentos] = useState("Academia completa");
  const [gerando, setGerando] = useState(false);

  function addTreino() {
    const letras = ["A", "B", "C", "D", "E"];
    const prox = letras[treinos.length] ?? String(treinos.length + 1);
    setTreinos([...treinos, defaultTreino(`Treino ${prox}`)]);
    setTreinoAtivo(treinos.length);
  }
  function removeTreino(index: number) {
    if (treinos.length === 1) return;
    const updated = treinos.filter((_, i) => i !== index);
    setTreinos(updated);
    setTreinoAtivo(Math.min(treinoAtivo, updated.length - 1));
  }
  function updateTreinoNome(index: number, nome: string) {
    const updated = [...treinos]; updated[index] = { ...updated[index], nome }; setTreinos(updated);
  }
  function addExercicio(ti: number) {
    const updated = [...treinos]; updated[ti] = { ...updated[ti], exercicios: [...updated[ti].exercicios, defaultExercicio()] }; setTreinos(updated);
  }
  function removeExercicio(ti: number, ei: number) {
    const updated = [...treinos]; updated[ti] = { ...updated[ti], exercicios: updated[ti].exercicios.filter((_, i) => i !== ei) }; setTreinos(updated);
  }
  function updateExercicio(ti: number, ei: number, field: keyof ExercicioForm, value: string) {
    const updated = [...treinos]; const exs = [...updated[ti].exercicios]; exs[ei] = { ...exs[ei], [field]: value }; updated[ti] = { ...updated[ti], exercicios: exs }; setTreinos(updated);
  }

  async function gerarComIA() {
    if (!objetivo.trim()) { toast({ title: "Informe o objetivo do aluno antes de gerar com IA.", variant: "destructive" }); return; }
    setGerando(true);
    try {
      const res = await fetch("/api/gerar-treino", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nome.trim() || "Aluno", objetivo: objetivo.trim(), observacoes: observacoes.trim(), nivel, diasPorSemana: Number(diasPorSemana), equipamentos }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json() as { treinos?: Array<{ nome: string; exercicios: Array<{ nome: string; series: string; repeticoes: string; carga: string; observacao: string; videoUrl: string }> }> };
      if (!data.treinos?.length) throw new Error();
      const gerados: TreinoForm[] = data.treinos.map(t => ({ nome: t.nome, exercicios: t.exercicios.map(ex => ({ nome: ex.nome ?? "", series: ex.series ?? "3", repeticoes: ex.repeticoes ?? "12", carga: ex.carga ?? "", observacao: ex.observacao ?? "", videoUrl: ex.videoUrl ?? "" })) }));
      setTreinos(gerados); setTreinoAtivo(0); setIaOpen(false);
      toast({ title: `${gerados.length} treino(s) gerado(s) com sucesso`, description: "Revise e edite se necessario." });
    } catch {
      toast({ title: "Erro ao gerar treino", description: "Verifique o objetivo e tente novamente.", variant: "destructive" });
    } finally { setGerando(false); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    try {
      const aluno = await criarAluno.mutateAsync({ data: { nome: nome.trim(), objetivo: objetivo.trim() || "Sem objetivo definido", observacoes: observacoes.trim() || null } });
      for (let i = 0; i < treinos.length; i++) {
        const t = treinos[i]; const exsValidos = t.exercicios.filter(ex => ex.nome.trim());
        if (exsValidos.length > 0 || t.nome.trim()) {
          await criarTreino.mutateAsync({ data: { alunoId: aluno.id, nome: t.nome.trim() || `Treino ${String.fromCharCode(65 + i)}`, exercicios: exsValidos.map((ex, idx) => ({ nome: ex.nome.trim(), series: ex.series || "3", repeticoes: ex.repeticoes || "12", carga: ex.carga.trim() || null, observacao: ex.observacao.trim() || null, videoUrl: ex.videoUrl.trim() || null, ordem: idx + 1 })) } });
        }
      }
      queryClient.invalidateQueries({ queryKey: getListarAlunosQueryKey() });
      queryClient.invalidateQueries({ queryKey: getBuscarStatsQueryKey() });
      toast({ title: "Aluno cadastrado!", description: `${aluno.nome} — código: ${aluno.codigo}` });
      setLocation("/admin");
    } catch { toast({ title: "Erro ao cadastrar", description: "Tente novamente.", variant: "destructive" }); }
  }

  const isPending = criarAluno.isPending || criarTreino.isPending;
  const treinoAtual = treinos[treinoAtivo];

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-10">
          <button
            onClick={() => setLocation("/admin")}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            data-testid="btn-voltar"
          >
            <ArrowLeft className="w-4 h-4 text-white/60" />
          </button>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-white/30 mb-0.5">Cadastro</p>
            <h1 className="text-3xl font-display font-bold uppercase tracking-tight text-white">Novo Aluno</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Student info */}
          <div style={cardStyle} className="p-6">
            <p className="text-xs uppercase tracking-widest font-semibold mb-5" style={{ color: "rgba(255,107,0,0.7)" }}>Dados do Aluno</p>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label style={labelStyle}>Nome completo</label>
                <Input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: João Silva" required style={inputStyle} data-testid="input-nome" className="placeholder:text-white/20" />
              </div>
              <div className="space-y-1.5">
                <label style={labelStyle}>Objetivo</label>
                <Input value={objetivo} onChange={e => setObjetivo(e.target.value)} placeholder="Ex: Ganho de massa muscular" style={inputStyle} data-testid="input-objetivo" className="placeholder:text-white/20" />
              </div>
              <div className="space-y-1.5">
                <label style={labelStyle}>Observações / Restrições <span className="normal-case font-normal opacity-50">(opcional)</span></label>
                <Textarea value={observacoes} onChange={e => setObservacoes(e.target.value)} placeholder="Ex: Joelho operado, evitar agachamento profundo..." className="resize-none placeholder:text-white/20" rows={2} style={inputStyle} data-testid="input-observacoes" />
              </div>
            </div>
          </div>

          {/* Treino */}
          <div style={cardStyle} className="p-6">
            <div className="flex items-center justify-between mb-5">
              <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: "rgba(255,107,0,0.7)" }}>Ficha de Treino</p>
              <button
                type="button"
                onClick={() => setIaOpen(!iaOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: iaOpen ? "rgba(255,107,0,0.15)" : "rgba(255,107,0,0.08)",
                  border: "1px solid rgba(255,107,0,0.25)",
                  color: "#ff8533",
                }}
                data-testid="btn-toggle-ia"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Gerar com IA
                <ChevronDown className={`w-3 h-3 transition-transform ${iaOpen ? "rotate-180" : ""}`} />
              </button>
            </div>

            {iaOpen && (
              <div
                className="rounded-xl p-4 mb-5 space-y-4"
                style={{ background: "rgba(255,107,0,0.05)", border: "1px solid rgba(255,107,0,0.15)" }}
                data-testid="ia-panel"
              >
                <p className="text-xs text-white/40">A IA cria um plano completo com exercícios, séries, cargas e dicas de execução automaticamente.</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label style={labelStyle}>Nível</label>
                    <select value={nivel} onChange={e => setNivel(e.target.value)} className="w-full h-9 rounded-lg px-3 text-sm" style={inputStyle} data-testid="select-nivel">
                      <option>Iniciante</option><option>Intermediario</option><option>Avancado</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label style={labelStyle}>Dias/semana</label>
                    <select value={diasPorSemana} onChange={e => setDiasPorSemana(e.target.value)} className="w-full h-9 rounded-lg px-3 text-sm" style={inputStyle} data-testid="select-dias">
                      {["2", "3", "4", "5"].map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label style={labelStyle}>Equipamentos</label>
                    <Input value={equipamentos} onChange={e => setEquipamentos(e.target.value)} placeholder="Academia..." className="h-9 text-sm placeholder:text-white/20" style={inputStyle} data-testid="input-equipamentos" />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={gerarComIA}
                  disabled={gerando}
                  className="w-full py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all"
                  style={{
                    background: gerando ? "rgba(255,107,0,0.4)" : "linear-gradient(135deg,#ff6b00,#ff9a00)",
                    boxShadow: gerando ? "none" : "0 0 20px rgba(255,107,0,0.3)",
                  }}
                  data-testid="btn-gerar-ia"
                >
                  {gerando ? <><Loader2 className="w-4 h-4 animate-spin" /> Gerando treino...</> : <><Sparkles className="w-4 h-4" /> Gerar Plano Completo com IA</>}
                </button>
              </div>
            )}

            {/* Treino tabs */}
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1 -mx-1 px-1">
              {treinos.map((t, i) => (
                <button
                  key={i} type="button" onClick={() => setTreinoAtivo(i)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm font-semibold flex-shrink-0 transition-all"
                  style={{
                    background: i === treinoAtivo ? "linear-gradient(135deg,#ff6b00,#ff9a00)" : "rgba(255,255,255,0.05)",
                    color: i === treinoAtivo ? "white" : "rgba(255,255,255,0.4)",
                    border: `1px solid ${i === treinoAtivo ? "rgba(255,107,0,0.4)" : "rgba(255,255,255,0.07)"}`,
                    boxShadow: i === treinoAtivo ? "0 0 16px rgba(255,107,0,0.2)" : "none",
                  }}
                  data-testid={`tab-treino-${i}`}
                >
                  {t.nome || `Treino ${String.fromCharCode(65 + i)}`}
                  {treinos.length > 1 && (
                    <span
                      onClick={ev => { ev.stopPropagation(); removeTreino(i); }}
                      className="w-4 h-4 rounded-full hover:bg-black/30 flex items-center justify-center text-[10px] leading-none"
                      role="button" data-testid={`btn-remover-treino-${i}`}
                    >×</span>
                  )}
                </button>
              ))}
              <button
                type="button" onClick={addTreino}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs text-white/30 flex-shrink-0 transition-colors hover:text-orange-400"
                style={{ border: "1px dashed rgba(255,255,255,0.1)" }}
                data-testid="btn-add-treino"
              >
                <Plus className="w-3.5 h-3.5" /> Treino
              </button>
            </div>

            {treinoAtual && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label style={labelStyle}>Nome do treino</label>
                  <Input value={treinoAtual.nome} onChange={e => updateTreinoNome(treinoAtivo, e.target.value)} placeholder="Ex: Treino A – Peito e Tríceps" style={inputStyle} className="placeholder:text-white/20" data-testid="input-nome-treino" />
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-2 text-[10px] font-semibold uppercase tracking-widest px-1" style={{ color: "rgba(255,255,255,0.25)" }}>
                    <span className="col-span-5">Exercício</span>
                    <span className="col-span-2 text-center">Séries</span>
                    <span className="col-span-2 text-center">Reps</span>
                    <span className="col-span-2 text-center">Carga</span>
                    <span className="col-span-1" />
                  </div>
                  {treinoAtual.exercicios.map((ex, i) => (
                    <div key={i} className="space-y-1.5" data-testid={`exercicio-row-${i}`}>
                      <div className="grid grid-cols-12 gap-2 items-center">
                        <Input className="col-span-5 placeholder:text-white/20" value={ex.nome} onChange={e => updateExercicio(treinoAtivo, i, "nome", e.target.value)} placeholder={`Exercício ${i + 1}`} style={inputStyle} data-testid={`input-exercicio-nome-${i}`} />
                        <Input className="col-span-2 text-center placeholder:text-white/20" value={ex.series} onChange={e => updateExercicio(treinoAtivo, i, "series", e.target.value)} placeholder="3" style={inputStyle} data-testid={`input-exercicio-series-${i}`} />
                        <Input className="col-span-2 text-center placeholder:text-white/20" value={ex.repeticoes} onChange={e => updateExercicio(treinoAtivo, i, "repeticoes", e.target.value)} placeholder="12" style={inputStyle} data-testid={`input-exercicio-reps-${i}`} />
                        <Input className="col-span-2 text-center placeholder:text-white/20" value={ex.carga} onChange={e => updateExercicio(treinoAtivo, i, "carga", e.target.value)} placeholder="20kg" style={inputStyle} data-testid={`input-exercicio-carga-${i}`} />
                        <button
                          type="button"
                          onClick={() => removeExercicio(treinoAtivo, i)}
                          className="col-span-1 w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
                          style={{ color: "rgba(255,255,255,0.2)" }}
                          onMouseEnter={e => (e.currentTarget.style.color = "#f87171")}
                          onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.2)")}
                          data-testid={`btn-remover-exercicio-${i}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input className="text-xs h-8 placeholder:text-white/15" value={ex.observacao} onChange={e => updateExercicio(treinoAtivo, i, "observacao", e.target.value)} placeholder="Dica de execução" style={inputStyle} data-testid={`input-exercicio-obs-${i}`} />
                        <Input className="text-xs h-8 placeholder:text-white/15" value={ex.videoUrl} onChange={e => updateExercicio(treinoAtivo, i, "videoUrl", e.target.value)} placeholder="Link do vídeo" style={inputStyle} data-testid={`input-exercicio-video-${i}`} />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addExercicio(treinoAtivo)}
                    className="w-full h-10 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
                    style={{ border: "1px dashed rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,107,0,0.3)"; (e.currentTarget as HTMLElement).style.color = "#ff8533"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)"; }}
                    data-testid="btn-add-exercicio"
                  >
                    <Plus className="w-4 h-4" /> Adicionar Exercício
                  </button>
                </div>
              </div>
            )}
          </div>

          {treinos.length > 1 && (
            <div
              className="flex items-center gap-2 flex-wrap px-4 py-3 rounded-xl text-xs"
              style={{ background: "rgba(255,107,0,0.06)", border: "1px solid rgba(255,107,0,0.15)", color: "rgba(255,255,255,0.4)" }}
            >
              <span className="font-bold text-orange-400">{treinos.length} treinos</span> serão criados:
              {treinos.map((t, i) => <span key={i} className="px-2 py-0.5 rounded-md text-white/50" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}>{t.nome}</span>)}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all"
            style={{
              background: isPending ? "rgba(255,107,0,0.5)" : "linear-gradient(135deg,#ff6b00 0%,#ff9a00 100%)",
              boxShadow: isPending ? "none" : "0 0 25px rgba(255,107,0,0.3), 0 4px 16px rgba(255,107,0,0.15)",
            }}
            data-testid="btn-salvar"
          >
            <Save className="w-4 h-4" />
            {isPending ? "Salvando..." : `Salvar Aluno${treinos.length > 1 ? ` e ${treinos.length} Treinos` : " e Treino"}`}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
