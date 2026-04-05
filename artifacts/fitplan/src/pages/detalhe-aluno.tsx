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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit2, Save, X, Plus, Trash2, Copy, CheckCircle2, Dumbbell, Star, Youtube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExercicioForm {
  nome: string;
  series: string;
  repeticoes: string;
  carga: string;
  observacao: string;
  videoUrl: string;
}

interface Props { id: string; }

function TreinoCard({
  treino,
  onEdit,
  onDelete,
  onAtivar,
}: {
  treino: TreinoComExercicios;
  onEdit: (t: TreinoComExercicios) => void;
  onDelete: (id: number) => void;
  onAtivar: (id: number) => void;
}) {
  return (
    <Card className={`${treino.ativo ? "border-primary ring-1 ring-primary" : ""}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          {treino.ativo && <Star className="w-4 h-4 text-primary fill-primary flex-shrink-0" />}
          <CardTitle className="text-base font-display uppercase tracking-wider">{treino.nome}</CardTitle>
          {treino.ativo && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded font-medium">Ativo</span>}
        </div>
        <div className="flex items-center gap-1">
          {!treino.ativo && (
            <Button variant="ghost" size="sm" onClick={() => onAtivar(treino.id)} className="text-xs h-7" data-testid={`btn-ativar-${treino.id}`}>
              <Star className="w-3 h-3 mr-1" /> Ativar
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(treino)} data-testid={`btn-editar-${treino.id}`}>
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => onDelete(treino.id)} data-testid={`btn-deletar-${treino.id}`}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {treino.exercicios.map((ex, i) => (
            <div key={ex.id} className={`flex items-start gap-3 p-2.5 rounded-md ${ex.concluidoHoje ? "bg-green-50 dark:bg-green-950/20" : "bg-muted/30"}`} data-testid={`ex-${ex.id}`}>
              <span className="text-xs font-mono text-muted-foreground w-4 flex-shrink-0 mt-0.5">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm leading-tight">{ex.nome}</p>
                <p className="text-xs text-muted-foreground">{ex.series} series x {ex.repeticoes} reps{ex.carga ? ` — ${ex.carga}` : ""}</p>
                {ex.observacao && <p className="text-xs text-muted-foreground italic mt-0.5">{ex.observacao}</p>}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {ex.videoUrl && <a href={ex.videoUrl} target="_blank" rel="noopener noreferrer" className="text-red-500 hover:text-red-600"><Youtube className="w-3.5 h-3.5" /></a>}
                {ex.concluidoHoje && <CheckCircle2 className="w-4 h-4 text-green-500" />}
              </div>
            </div>
          ))}
          {treino.exercicios.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhum exercicio ainda.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function FormExercicios({
  exercicios,
  onChange,
}: {
  exercicios: ExercicioForm[];
  onChange: (exs: ExercicioForm[]) => void;
}) {
  function add() { onChange([...exercicios, { nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" }]); }
  function remove(i: number) { onChange(exercicios.filter((_, idx) => idx !== i)); }
  function update(i: number, field: keyof ExercicioForm, val: string) {
    const u = [...exercicios]; u[i] = { ...u[i], [field]: val }; onChange(u);
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
        <span className="col-span-5">Exercicio</span>
        <span className="col-span-2 text-center">Series</span>
        <span className="col-span-2 text-center">Reps</span>
        <span className="col-span-2 text-center">Carga</span>
        <span className="col-span-1" />
      </div>
      {exercicios.map((ex, i) => (
        <div key={i} className="space-y-1.5">
          <div className="grid grid-cols-12 gap-2 items-center">
            <Input className="col-span-5" value={ex.nome} onChange={e => update(i, "nome", e.target.value)} placeholder={`Exercicio ${i + 1}`} data-testid={`input-ex-nome-${i}`} />
            <Input className="col-span-2 text-center" value={ex.series} onChange={e => update(i, "series", e.target.value)} placeholder="3" data-testid={`input-ex-series-${i}`} />
            <Input className="col-span-2 text-center" value={ex.repeticoes} onChange={e => update(i, "repeticoes", e.target.value)} placeholder="12" data-testid={`input-ex-reps-${i}`} />
            <Input className="col-span-2 text-center" value={ex.carga} onChange={e => update(i, "carga", e.target.value)} placeholder="20kg" data-testid={`input-ex-carga-${i}`} />
            <Button type="button" variant="ghost" size="icon" className="col-span-1 text-muted-foreground hover:text-destructive h-9 w-9" onClick={() => remove(i)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 pl-0">
            <Input className="text-xs h-8" value={ex.observacao} onChange={e => update(i, "observacao", e.target.value)} placeholder="Observacao (opcional)" data-testid={`input-ex-obs-${i}`} />
            <Input className="text-xs h-8" value={ex.videoUrl} onChange={e => update(i, "videoUrl", e.target.value)} placeholder="Link do video (opcional)" data-testid={`input-ex-video-${i}`} />
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" className="w-full border-dashed" onClick={add} data-testid="btn-add-exercicio">
        <Plus className="w-4 h-4 mr-2" /> Adicionar Exercicio
      </Button>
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
  const [novosExercicios, setNovosExercicios] = useState<ExercicioForm[]>([
    { nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" },
  ]);

  const [copiado, setCopiado] = useState(false);

  function invalidar() {
    queryClient.invalidateQueries({ queryKey: getBuscarAlunoQueryKey(alunoId) });
    queryClient.invalidateQueries({ queryKey: getBuscarStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListarAlunosQueryKey() });
  }

  function startEdit(t: TreinoComExercicios) {
    setEditandoTreino(t);
    setNomeEdit(t.nome);
    setExerciciosEdit(t.exercicios.map(ex => ({
      nome: ex.nome,
      series: ex.series,
      repeticoes: ex.repeticoes,
      carga: ex.carga ?? "",
      observacao: ex.observacao ?? "",
      videoUrl: ex.videoUrl ?? "",
    })));
  }

  async function handleSalvarEdit() {
    if (!editandoTreino) return;
    try {
      await atualizarTreino.mutateAsync({
        params: { id: editandoTreino.id },
        data: {
          nome: nomeEdit || editandoTreino.nome,
          exercicios: exerciciosEdit.filter(ex => ex.nome.trim()).map((ex, i) => ({
            nome: ex.nome.trim(),
            series: ex.series || "3",
            repeticoes: ex.repeticoes || "12",
            carga: ex.carga.trim() || null,
            observacao: ex.observacao.trim() || null,
            videoUrl: ex.videoUrl.trim() || null,
            ordem: i + 1,
          })),
        },
      });
      invalidar();
      setEditandoTreino(null);
      toast({ title: "Treino atualizado!" });
    } catch {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    }
  }

  async function handleNovoTreino() {
    if (!novoNome.trim()) return;
    try {
      await criarTreino.mutateAsync({
        data: {
          alunoId,
          nome: novoNome.trim(),
          exercicios: novosExercicios.filter(ex => ex.nome.trim()).map((ex, i) => ({
            nome: ex.nome.trim(),
            series: ex.series || "3",
            repeticoes: ex.repeticoes || "12",
            carga: ex.carga.trim() || null,
            observacao: ex.observacao.trim() || null,
            videoUrl: ex.videoUrl.trim() || null,
            ordem: i + 1,
          })),
        },
      });
      invalidar();
      setAdicionandoTreino(false);
      setNovoNome("");
      setNovosExercicios([{ nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" }]);
      toast({ title: "Treino adicionado!" });
    } catch {
      toast({ title: "Erro ao criar treino", variant: "destructive" });
    }
  }

  async function handleDeletar(treinoId: number) {
    try {
      await deletarTreino.mutateAsync({ params: { id: treinoId } });
      invalidar();
      toast({ title: "Treino removido." });
    } catch {
      toast({ title: "Erro ao remover treino", variant: "destructive" });
    }
  }

  async function handleAtivar(treinoId: number) {
    try {
      await ativarTreino.mutateAsync({ params: { id: treinoId } });
      invalidar();
      toast({ title: "Treino ativo atualizado!" });
    } catch {
      toast({ title: "Erro ao ativar treino", variant: "destructive" });
    }
  }

  function copiarLink() {
    if (!aluno) return;
    const link = `${window.location.origin}/treino/${aluno.codigo}`;
    navigator.clipboard.writeText(link);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
    toast({ title: "Link copiado!", description: "Mande para o aluno acessar o treino." });
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="max-w-2xl mx-auto space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-60 w-full" />
        </div>
      </AdminLayout>
    );
  }

  if (!aluno) {
    return (
      <AdminLayout>
        <div className="text-center py-20 text-muted-foreground">Aluno nao encontrado.</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/admin")} data-testid="btn-voltar">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-display uppercase tracking-tight">{aluno.nome}</h1>
            <p className="text-muted-foreground">{aluno.objetivo}</p>
          </div>
        </div>

        {aluno.observacoes && (
          <Card className="mb-5 border-yellow-300 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-950/20">
            <CardContent className="p-4">
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-1">Observacoes / Restricoes</p>
              <p className="text-sm text-yellow-700 dark:text-yellow-400">{aluno.observacoes}</p>
            </CardContent>
          </Card>
        )}

        <Card className="mb-6">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Codigo de acesso</p>
                <p className="text-4xl font-display font-bold text-primary tracking-widest">{aluno.codigo}</p>
              </div>
              <Button variant="outline" onClick={copiarLink} data-testid="btn-copiar-link">
                {copiado ? <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
                {copiado ? "Copiado!" : "Copiar link"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">{window.location.origin}/treino/{aluno.codigo}</p>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display uppercase tracking-tight flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-primary" />
              Fichas de Treino ({aluno.treinos?.length ?? 0})
            </h2>
            {!adicionandoTreino && (
              <Button variant="outline" size="sm" onClick={() => setAdicionandoTreino(true)} data-testid="btn-add-treino">
                <Plus className="w-4 h-4 mr-1" /> Novo Treino
              </Button>
            )}
          </div>

          {adicionandoTreino && (
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="text-base font-display uppercase">Novo Treino</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <Label>Nome do treino</Label>
                  <Input value={novoNome} onChange={e => setNovoNome(e.target.value)} placeholder="Ex: Treino B - Costas e Biceps" data-testid="input-novo-nome-treino" />
                </div>
                <FormExercicios exercicios={novosExercicios} onChange={setNovosExercicios} />
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleNovoTreino} disabled={criarTreino.isPending || !novoNome.trim()} className="flex-1" data-testid="btn-salvar-novo-treino">
                    <Save className="w-4 h-4 mr-2" />
                    {criarTreino.isPending ? "Salvando..." : "Salvar Treino"}
                  </Button>
                  <Button variant="outline" onClick={() => { setAdicionandoTreino(false); setNovoNome(""); }} data-testid="btn-cancelar-novo-treino">
                    <X className="w-4 h-4 mr-1" /> Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {editandoTreino && (
            <Card className="border-primary ring-1 ring-primary">
              <CardHeader>
                <CardTitle className="text-base font-display uppercase">Editando: {editandoTreino.nome}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <Label>Nome do treino</Label>
                  <Input value={nomeEdit} onChange={e => setNomeEdit(e.target.value)} data-testid="input-nome-treino-edit" />
                </div>
                <FormExercicios exercicios={exerciciosEdit} onChange={setExerciciosEdit} />
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleSalvarEdit} disabled={atualizarTreino.isPending} className="flex-1" data-testid="btn-salvar-treino">
                    <Save className="w-4 h-4 mr-2" />
                    {atualizarTreino.isPending ? "Salvando..." : "Salvar"}
                  </Button>
                  <Button variant="outline" onClick={() => setEditandoTreino(null)} data-testid="btn-cancelar-edit">
                    <X className="w-4 h-4 mr-1" /> Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {aluno.treinos?.length === 0 && !adicionandoTreino && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center h-32 text-center gap-2">
                <p className="text-muted-foreground text-sm">Nenhum treino criado.</p>
                <Button size="sm" variant="outline" onClick={() => setAdicionandoTreino(true)}>
                  <Plus className="w-4 h-4 mr-1" /> Criar primeiro treino
                </Button>
              </CardContent>
            </Card>
          )}

          {aluno.treinos?.filter(t => !editandoTreino || t.id !== editandoTreino.id).map(treino => (
            <TreinoCard
              key={treino.id}
              treino={treino}
              onEdit={startEdit}
              onDelete={handleDeletar}
              onAtivar={handleAtivar}
            />
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
