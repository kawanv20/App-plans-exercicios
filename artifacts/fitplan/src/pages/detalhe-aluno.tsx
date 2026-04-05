import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useBuscarAluno,
  useAtualizarTreino,
  useCriarTreino,
  useDeletarTreino,
  useAtivarTreino,
  getBuscarAlunoQueryKey,
  getBuscarStatsQueryKey,
  getListarAlunosQueryKey,
  type TreinoComExercicios,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Edit2, Save, X, Plus, Trash2, Copy, CheckCircle2, Dumbbell, Star, Youtube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExercicioForm {
  nome: string; series: string; repeticoes: string; carga: string; observacao: string; videoUrl: string;
}
interface Props { id: string; }

const cardStyle = { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px" };
const inputStyle = { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.85)" };
const labelStyle = { color: "rgba(255,255,255,0.4)", fontSize: "11px", textTransform: "uppercase" as const, letterSpacing: "0.08em", fontWeight: "600" };

function FormExercicios({ exercicios, onChange }: { exercicios: ExercicioForm[]; onChange: (exs: ExercicioForm[]) => void }) {
  function add() { onChange([...exercicios, { nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" }]); }
  function remove(i: number) { onChange(exercicios.filter((_, idx) => idx !== i)); }
  function update(i: number, field: keyof ExercicioForm, val: string) {
    const u = [...exercicios]; u[i] = { ...u[i], [field]: val }; onChange(u);
  }
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-12 gap-2 text-[10px] font-semibold uppercase tracking-widest px-1" style={{ color: "rgba(255,255,255,0.25)" }}>
        <span className="col-span-5">Exercício</span>
        <span className="col-span-2 text-center">Séries</span>
        <span className="col-span-2 text-center">Reps</span>
        <span className="col-span-2 text-center">Carga</span>
        <span className="col-span-1" />
      </div>
      {exercicios.map((ex, i) => (
        <div key={i} className="space-y-1.5">
          <div className="grid grid-cols-12 gap-2 items-center">
            <Input className="col-span-5 placeholder:text-white/20" value={ex.nome} onChange={e => update(i, "nome", e.target.value)} placeholder={`Exercício ${i + 1}`} style={inputStyle} data-testid={`input-ex-nome-${i}`} />
            <Input className="col-span-2 text-center placeholder:text-white/20" value={ex.series} onChange={e => update(i, "series", e.target.value)} placeholder="3" style={inputStyle} data-testid={`input-ex-series-${i}`} />
            <Input className="col-span-2 text-center placeholder:text-white/20" value={ex.repeticoes} onChange={e => update(i, "repeticoes", e.target.value)} placeholder="12" style={inputStyle} data-testid={`input-ex-reps-${i}`} />
            <Input className="col-span-2 text-center placeholder:text-white/20" value={ex.carga} onChange={e => update(i, "carga", e.target.value)} placeholder="20kg" style={inputStyle} data-testid={`input-ex-carga-${i}`} />
            <button type="button" onClick={() => remove(i)} className="col-span-1 w-9 h-9 rounded-lg flex items-center justify-center" style={{ color: "rgba(255,255,255,0.2)" }} onMouseEnter={e => (e.currentTarget.style.color = "#f87171")} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.2)")}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input className="text-xs h-8 placeholder:text-white/15" value={ex.observacao} onChange={e => update(i, "observacao", e.target.value)} placeholder="Dica de execução" style={inputStyle} data-testid={`input-ex-obs-${i}`} />
            <Input className="text-xs h-8 placeholder:text-white/15" value={ex.videoUrl} onChange={e => update(i, "videoUrl", e.target.value)} placeholder="Link do vídeo" style={inputStyle} data-testid={`input-ex-video-${i}`} />
          </div>
        </div>
      ))}
      <button
        type="button" onClick={add}
        className="w-full h-10 rounded-xl flex items-center justify-center gap-2 text-sm transition-colors"
        style={{ border: "1px dashed rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)" }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,107,0,0.3)"; (e.currentTarget as HTMLElement).style.color = "#ff8533"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)"; }}
        data-testid="btn-add-exercicio"
      >
        <Plus className="w-4 h-4" /> Adicionar Exercício
      </button>
    </div>
  );
}

function TreinoCard({ treino, onEdit, onDelete, onAtivar }: { treino: TreinoComExercicios; onEdit: (t: TreinoComExercicios) => void; onDelete: (id: number) => void; onAtivar: (id: number) => void }) {
  return (
    <div
      style={{
        ...cardStyle,
        borderColor: treino.ativo ? "rgba(255,107,0,0.3)" : "rgba(255,255,255,0.07)",
        boxShadow: treino.ativo ? "0 0 30px rgba(255,107,0,0.08)" : "none",
      }}
      className="p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {treino.ativo && <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />}
          <h3 className="font-display text-base font-bold uppercase tracking-wider text-white/90">{treino.nome}</h3>
          {treino.ativo && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider" style={{ background: "rgba(255,107,0,0.12)", color: "#ff8533", border: "1px solid rgba(255,107,0,0.2)" }}>Ativo</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {!treino.ativo && (
            <button
              onClick={() => onAtivar(treino.id)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
              style={{ color: "rgba(255,255,255,0.35)", border: "1px solid rgba(255,255,255,0.08)" }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#ff8533"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,107,0,0.25)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.35)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; }}
              data-testid={`btn-ativar-${treino.id}`}
            >
              <Star className="w-3 h-3 mr-1" /> Ativar
            </button>
          )}
          <button onClick={() => onEdit(treino)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors" style={{ color: "rgba(255,255,255,0.3)" }} onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.3)")} data-testid={`btn-editar-${treino.id}`}>
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => onDelete(treino.id)} className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors" style={{ color: "rgba(255,255,255,0.2)" }} onMouseEnter={e => (e.currentTarget.style.color = "#f87171")} onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.2)")} data-testid={`btn-deletar-${treino.id}`}>
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="space-y-1.5">
        {treino.exercicios.map((ex, i) => (
          <div
            key={ex.id}
            className="flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors"
            style={{ background: ex.concluidoHoje ? "rgba(34,197,94,0.07)" : "rgba(255,255,255,0.03)", border: `1px solid ${ex.concluidoHoje ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.05)"}` }}
            data-testid={`ex-${ex.id}`}
          >
            <span className="text-[10px] font-mono text-white/25 w-4 flex-shrink-0 mt-0.5">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-white/80 leading-tight">{ex.nome}</p>
              <p className="text-xs text-white/35 mt-0.5">{ex.series}s × {ex.repeticoes}r{ex.carga ? ` · ${ex.carga}` : ""}</p>
              {ex.observacao && <p className="text-xs text-white/25 italic mt-0.5">{ex.observacao}</p>}
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {ex.videoUrl && <a href={ex.videoUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#cc3333" }}><Youtube className="w-3.5 h-3.5" /></a>}
              {ex.concluidoHoje && <CheckCircle2 className="w-4 h-4 text-green-400" />}
            </div>
          </div>
        ))}
        {treino.exercicios.length === 0 && (
          <p className="text-sm text-center py-3" style={{ color: "rgba(255,255,255,0.2)" }}>Nenhum exercício adicionado.</p>
        )}
      </div>
    </div>
  );
}

export default function DetalheAluno({ id }: Props) {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const alunoId = Number(id);

  const { data: aluno, isLoading } = useBuscarAluno(alunoId, {
    query: { enabled: !!alunoId, queryKey: getBuscarAlunoQueryKey(alunoId) },
  });
  const atualizarTreino = useAtualizarTreino();
  const criarTreino = useCriarTreino();
  const deletarTreino = useDeletarTreino();
  const ativarTreino = useAtivarTreino();

  const [editandoTreino, setEditandoTreino] = useState<TreinoComExercicios | null>(null);
  const [nomeEdit, setNomeEdit] = useState("");
  const [exerciciosEdit, setExerciciosEdit] = useState<ExercicioForm[]>([]);
  const [adicionandoTreino, setAdicionandoTreino] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [novosExercicios, setNovosExercicios] = useState<ExercicioForm[]>([{ nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" }]);
  const [copiado, setCopiado] = useState(false);

  function invalidar() {
    queryClient.invalidateQueries({ queryKey: getBuscarAlunoQueryKey(alunoId) });
    queryClient.invalidateQueries({ queryKey: getBuscarStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListarAlunosQueryKey() });
  }
  function startEdit(t: TreinoComExercicios) {
    setEditandoTreino(t); setNomeEdit(t.nome);
    setExerciciosEdit(t.exercicios.map(ex => ({ nome: ex.nome, series: ex.series, repeticoes: ex.repeticoes, carga: ex.carga ?? "", observacao: ex.observacao ?? "", videoUrl: ex.videoUrl ?? "" })));
  }
  async function handleSalvarEdit() {
    if (!editandoTreino) return;
    try {
      await atualizarTreino.mutateAsync({ params: { id: editandoTreino.id }, data: { nome: nomeEdit || editandoTreino.nome, exercicios: exerciciosEdit.filter(ex => ex.nome.trim()).map((ex, i) => ({ nome: ex.nome.trim(), series: ex.series || "3", repeticoes: ex.repeticoes || "12", carga: ex.carga.trim() || null, observacao: ex.observacao.trim() || null, videoUrl: ex.videoUrl.trim() || null, ordem: i + 1 })) } });
      invalidar(); setEditandoTreino(null); toast({ title: "Treino atualizado!" });
    } catch { toast({ title: "Erro ao salvar", variant: "destructive" }); }
  }
  async function handleNovoTreino() {
    if (!novoNome.trim()) return;
    try {
      await criarTreino.mutateAsync({ data: { alunoId, nome: novoNome.trim(), exercicios: novosExercicios.filter(ex => ex.nome.trim()).map((ex, i) => ({ nome: ex.nome.trim(), series: ex.series || "3", repeticoes: ex.repeticoes || "12", carga: ex.carga.trim() || null, observacao: ex.observacao.trim() || null, videoUrl: ex.videoUrl.trim() || null, ordem: i + 1 })) } });
      invalidar(); setAdicionandoTreino(false); setNovoNome(""); setNovosExercicios([{ nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" }]); toast({ title: "Treino adicionado!" });
    } catch { toast({ title: "Erro ao criar treino", variant: "destructive" }); }
  }
  async function handleDeletar(treinoId: number) {
    try { await deletarTreino.mutateAsync({ params: { id: treinoId } }); invalidar(); toast({ title: "Treino removido." }); }
    catch { toast({ title: "Erro ao remover treino", variant: "destructive" }); }
  }
  async function handleAtivar(treinoId: number) {
    try { await ativarTreino.mutateAsync({ params: { id: treinoId } }); invalidar(); toast({ title: "Treino ativo atualizado!" }); }
    catch { toast({ title: "Erro ao ativar treino", variant: "destructive" }); }
  }
  function copiarLink() {
    if (!aluno) return;
    const link = `${window.location.origin}/treino/${aluno.codigo}`;
    navigator.clipboard.writeText(link); setCopiado(true); setTimeout(() => setCopiado(false), 2000);
    toast({ title: "Link copiado!", description: "Mande para o aluno acessar o treino." });
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="max-w-2xl mx-auto space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-32 rounded-2xl shimmer" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }} />)}
        </div>
      </AdminLayout>
    );
  }

  if (!aluno) {
    return (
      <AdminLayout>
        <div className="text-center py-20" style={{ color: "rgba(255,255,255,0.3)" }}>Aluno não encontrado.</div>
      </AdminLayout>
    );
  }

  const initials = aluno.nome.split(" ").slice(0, 2).map((w: string) => w[0]).join("").toUpperCase();

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => setLocation("/admin")}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            data-testid="btn-voltar"
          >
            <ArrowLeft className="w-4 h-4 text-white/60" />
          </button>
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-base font-bold"
            style={{ background: "linear-gradient(135deg, rgba(255,107,0,0.25), rgba(255,107,0,0.1))", color: "#ff6b00", border: "1px solid rgba(255,107,0,0.2)" }}
          >
            {initials}
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold uppercase tracking-tight text-white leading-none">{aluno.nome}</h1>
            <p className="text-sm text-white/40 mt-0.5">{aluno.objetivo}</p>
          </div>
        </div>

        {/* Observations alert */}
        {aluno.observacoes && (
          <div
            className="rounded-2xl p-4 mb-5"
            style={{ background: "rgba(234,179,8,0.07)", border: "1px solid rgba(234,179,8,0.2)" }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "rgba(234,179,8,0.8)" }}>Observações / Restrições</p>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{aluno.observacoes}</p>
          </div>
        )}

        {/* Access code */}
        <div style={cardStyle} className="p-5 mb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.3)" }}>Código de acesso</p>
              <p className="font-display text-5xl font-bold tracking-[0.15em] leading-none" style={{ color: "#ff6b00" }}>{aluno.codigo}</p>
              <p className="text-[11px] font-mono mt-2" style={{ color: "rgba(255,255,255,0.2)" }}>{typeof window !== "undefined" ? window.location.origin : ""}/treino/{aluno.codigo}</p>
            </div>
            <button
              onClick={copiarLink}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{
                background: copiado ? "rgba(34,197,94,0.12)" : "rgba(255,107,0,0.1)",
                border: `1px solid ${copiado ? "rgba(34,197,94,0.25)" : "rgba(255,107,0,0.2)"}`,
                color: copiado ? "#4ade80" : "#ff8533",
              }}
              data-testid="btn-copiar-link"
            >
              {copiado ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiado ? "Copiado!" : "Copiar link"}
            </button>
          </div>
        </div>

        {/* Treinos */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/30 mb-0.5">Roteiro de Treino</p>
              <h2 className="font-display text-xl font-bold uppercase tracking-tight text-white flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-orange-400" />
                Fichas ({aluno.treinos?.length ?? 0})
              </h2>
            </div>
            {!adicionandoTreino && (
              <button
                onClick={() => setAdicionandoTreino(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = "#ff8533"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,107,0,0.25)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)"; (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; }}
                data-testid="btn-add-treino"
              >
                <Plus className="w-4 h-4" /> Novo Treino
              </button>
            )}
          </div>

          {adicionandoTreino && (
            <div style={{ ...cardStyle, borderColor: "rgba(255,107,0,0.2)", boxShadow: "0 0 20px rgba(255,107,0,0.06)" }} className="p-5 space-y-4">
              <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: "#ff8533" }}>Novo Treino</p>
              <div className="space-y-1.5">
                <label style={labelStyle}>Nome do treino</label>
                <Input value={novoNome} onChange={e => setNovoNome(e.target.value)} placeholder="Ex: Treino B – Costas e Bíceps" style={inputStyle} className="placeholder:text-white/20" data-testid="input-novo-nome-treino" />
              </div>
              <FormExercicios exercicios={novosExercicios} onChange={setNovosExercicios} />
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleNovoTreino}
                  disabled={criarTreino.isPending || !novoNome.trim()}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all"
                  style={{ background: "linear-gradient(135deg,#ff6b00,#ff9a00)", boxShadow: "0 0 20px rgba(255,107,0,0.2)" }}
                  data-testid="btn-salvar-novo-treino"
                >
                  <Save className="w-4 h-4" />
                  {criarTreino.isPending ? "Salvando..." : "Salvar Treino"}
                </button>
                <button onClick={() => { setAdicionandoTreino(false); setNovoNome(""); }} className="px-4 py-2.5 rounded-xl text-sm font-medium" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }} data-testid="btn-cancelar-novo-treino">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {editandoTreino && (
            <div style={{ ...cardStyle, borderColor: "rgba(255,107,0,0.35)", boxShadow: "0 0 30px rgba(255,107,0,0.08)" }} className="p-5 space-y-4">
              <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: "#ff8533" }}>Editando: {editandoTreino.nome}</p>
              <div className="space-y-1.5">
                <label style={labelStyle}>Nome do treino</label>
                <Input value={nomeEdit} onChange={e => setNomeEdit(e.target.value)} style={inputStyle} className="placeholder:text-white/20" data-testid="input-nome-treino-edit" />
              </div>
              <FormExercicios exercicios={exerciciosEdit} onChange={setExerciciosEdit} />
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleSalvarEdit}
                  disabled={atualizarTreino.isPending}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(135deg,#ff6b00,#ff9a00)", boxShadow: "0 0 20px rgba(255,107,0,0.2)" }}
                  data-testid="btn-salvar-treino"
                >
                  <Save className="w-4 h-4" />
                  {atualizarTreino.isPending ? "Salvando..." : "Salvar"}
                </button>
                <button onClick={() => setEditandoTreino(null)} className="px-4 py-2.5 rounded-xl text-sm font-medium" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }} data-testid="btn-cancelar-edit">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {aluno.treinos?.length === 0 && !adicionandoTreino && (
            <div className="rounded-2xl p-10 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.07)" }}>
              <p className="text-white/30 text-sm mb-3">Nenhum treino criado ainda.</p>
              <button onClick={() => setAdicionandoTreino(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium mx-auto" style={{ background: "rgba(255,107,0,0.1)", border: "1px solid rgba(255,107,0,0.2)", color: "#ff8533" }}>
                <Plus className="w-4 h-4" /> Criar primeiro treino
              </button>
            </div>
          )}

          {aluno.treinos?.filter((t: TreinoComExercicios) => !editandoTreino || t.id !== editandoTreino.id).map((treino: TreinoComExercicios) => (
            <TreinoCard key={treino.id} treino={treino} onEdit={startEdit} onDelete={handleDeletar} onAtivar={handleAtivar} />
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
