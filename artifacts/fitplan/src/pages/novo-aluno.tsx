import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCriarAluno, useCriarTreino, getListarAlunosQueryKey, getBuscarStatsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, ArrowLeft, Save, Sparkles, Loader2, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExercicioForm {
  nome: string;
  series: string;
  repeticoes: string;
  carga: string;
  observacao: string;
  videoUrl: string;
}

interface TreinoForm {
  nome: string;
  exercicios: ExercicioForm[];
}

const defaultExercicio = (): ExercicioForm => ({
  nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "",
});

const defaultTreino = (nome = "Treino A"): TreinoForm => ({
  nome,
  exercicios: [defaultExercicio()],
});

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
    const proxLetra = letras[treinos.length] ?? treinos.length + 1;
    setTreinos([...treinos, defaultTreino(`Treino ${proxLetra}`)]);
    setTreinoAtivo(treinos.length);
  }

  function removeTreino(index: number) {
    if (treinos.length === 1) return;
    const updated = treinos.filter((_, i) => i !== index);
    setTreinos(updated);
    setTreinoAtivo(Math.min(treinoAtivo, updated.length - 1));
  }

  function updateTreinoNome(index: number, nome: string) {
    const updated = [...treinos];
    updated[index] = { ...updated[index], nome };
    setTreinos(updated);
  }

  function addExercicio(treinoIndex: number) {
    const updated = [...treinos];
    updated[treinoIndex] = { ...updated[treinoIndex], exercicios: [...updated[treinoIndex].exercicios, defaultExercicio()] };
    setTreinos(updated);
  }

  function removeExercicio(treinoIndex: number, exIndex: number) {
    const updated = [...treinos];
    updated[treinoIndex] = { ...updated[treinoIndex], exercicios: updated[treinoIndex].exercicios.filter((_, i) => i !== exIndex) };
    setTreinos(updated);
  }

  function updateExercicio(treinoIndex: number, exIndex: number, field: keyof ExercicioForm, value: string) {
    const updated = [...treinos];
    const exs = [...updated[treinoIndex].exercicios];
    exs[exIndex] = { ...exs[exIndex], [field]: value };
    updated[treinoIndex] = { ...updated[treinoIndex], exercicios: exs };
    setTreinos(updated);
  }

  async function gerarComIA() {
    if (!objetivo.trim()) {
      toast({ title: "Informe o objetivo do aluno antes de gerar com IA.", variant: "destructive" });
      return;
    }

    setGerando(true);
    try {
      const res = await fetch("/api/gerar-treino", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim() || "Aluno",
          objetivo: objetivo.trim(),
          observacoes: observacoes.trim(),
          nivel,
          diasPorSemana: Number(diasPorSemana),
          equipamentos,
        }),
      });

      if (!res.ok) throw new Error("Erro na API");

      const data = await res.json() as { treinos?: Array<{ nome: string; exercicios: Array<{ nome: string; series: string; repeticoes: string; carga: string; observacao: string; videoUrl: string }> }> };

      if (!data.treinos || data.treinos.length === 0) throw new Error("IA nao retornou treinos");

      const treinosGerados: TreinoForm[] = data.treinos.map(t => ({
        nome: t.nome,
        exercicios: t.exercicios.map(ex => ({
          nome: ex.nome ?? "",
          series: ex.series ?? "3",
          repeticoes: ex.repeticoes ?? "12",
          carga: ex.carga ?? "",
          observacao: ex.observacao ?? "",
          videoUrl: ex.videoUrl ?? "",
        })),
      }));

      setTreinos(treinosGerados);
      setTreinoAtivo(0);
      setIaOpen(false);

      toast({ title: `${treinosGerados.length} treino(s) gerado(s) pela IA`, description: "Revise e edite conforme necessario." });
    } catch {
      toast({ title: "Erro ao gerar treino com IA", description: "Verifique o objetivo e tente novamente.", variant: "destructive" });
    } finally {
      setGerando(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;

    try {
      const aluno = await criarAluno.mutateAsync({
        data: {
          nome: nome.trim(),
          objetivo: objetivo.trim() || "Sem objetivo definido",
          observacoes: observacoes.trim() || null,
        },
      });

      for (let i = 0; i < treinos.length; i++) {
        const t = treinos[i];
        const exerciciosValidos = t.exercicios.filter(ex => ex.nome.trim());
        if (exerciciosValidos.length > 0 || t.nome.trim()) {
          await criarTreino.mutateAsync({
            data: {
              alunoId: aluno.id,
              nome: t.nome.trim() || `Treino ${String.fromCharCode(65 + i)}`,
              exercicios: exerciciosValidos.map((ex, idx) => ({
                nome: ex.nome.trim(),
                series: ex.series || "3",
                repeticoes: ex.repeticoes || "12",
                carga: ex.carga.trim() || null,
                observacao: ex.observacao.trim() || null,
                videoUrl: ex.videoUrl.trim() || null,
                ordem: idx + 1,
              })),
            },
          });
        }
      }

      queryClient.invalidateQueries({ queryKey: getListarAlunosQueryKey() });
      queryClient.invalidateQueries({ queryKey: getBuscarStatsQueryKey() });

      toast({ title: "Aluno cadastrado!", description: `${aluno.nome} — codigo: ${aluno.codigo}` });
      setLocation("/admin");
    } catch {
      toast({ title: "Erro ao cadastrar", description: "Tente novamente.", variant: "destructive" });
    }
  }

  const isPending = criarAluno.isPending || criarTreino.isPending;
  const treinoAtual = treinos[treinoAtivo];

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/admin")} data-testid="btn-voltar">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-display uppercase tracking-tight">Novo Aluno</h1>
            <p className="text-muted-foreground">Cadastre o aluno e monte a ficha de treino.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-display uppercase tracking-wider">Dados do Aluno</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome completo</Label>
                <Input id="nome" value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: Joao Silva" required data-testid="input-nome" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="objetivo">Objetivo</Label>
                <Input id="objetivo" value={objetivo} onChange={e => setObjetivo(e.target.value)} placeholder="Ex: Ganho de massa muscular" data-testid="input-objetivo" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="observacoes">Observacoes / Restricoes <span className="text-muted-foreground text-xs">(opcional)</span></Label>
                <Textarea id="observacoes" value={observacoes} onChange={e => setObservacoes(e.target.value)} placeholder="Ex: Joelho direito operado, evitar agachamento profundo..." className="resize-none" rows={2} data-testid="input-observacoes" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-display uppercase tracking-wider">Ficha de Treino</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
                  onClick={() => setIaOpen(!iaOpen)}
                  data-testid="btn-toggle-ia"
                >
                  <Sparkles className="w-4 h-4" />
                  Gerar com IA
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${iaOpen ? "rotate-180" : ""}`} />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {iaOpen && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-4" data-testid="ia-panel">
                  <p className="text-sm text-muted-foreground">
                    A IA cria um plano completo com exercicios, series, repeticoes e dicas de execucao.
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Nivel</Label>
                      <select
                        value={nivel}
                        onChange={e => setNivel(e.target.value)}
                        className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                        data-testid="select-nivel"
                      >
                        <option>Iniciante</option>
                        <option>Intermediario</option>
                        <option>Avancado</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Dias/semana</Label>
                      <select
                        value={diasPorSemana}
                        onChange={e => setDiasPorSemana(e.target.value)}
                        className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                        data-testid="select-dias"
                      >
                        {["2", "3", "4", "5"].map(d => <option key={d}>{d}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Equipamentos</Label>
                      <Input
                        value={equipamentos}
                        onChange={e => setEquipamentos(e.target.value)}
                        placeholder="Academia, halteres..."
                        className="h-9 text-sm"
                        data-testid="input-equipamentos"
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    className="w-full gap-2"
                    onClick={gerarComIA}
                    disabled={gerando}
                    data-testid="btn-gerar-ia"
                  >
                    {gerando ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Gerando treino com IA...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Gerar Plano Completo com IA
                      </>
                    )}
                  </Button>
                </div>
              )}

              <div className="flex items-center gap-2 flex-wrap">
                {treinos.map((t, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTreinoAtivo(i)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                      i === treinoAtivo
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/40"
                    }`}
                    data-testid={`tab-treino-${i}`}
                  >
                    {t.nome || `Treino ${String.fromCharCode(65 + i)}`}
                    {treinos.length > 1 && (
                      <span
                        onClick={(e) => { e.stopPropagation(); removeTreino(i); }}
                        className="ml-1 rounded-full hover:bg-black/20 w-4 h-4 flex items-center justify-center text-xs leading-none"
                        role="button"
                        data-testid={`btn-remover-treino-${i}`}
                      >
                        &times;
                      </span>
                    )}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={addTreino}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm text-muted-foreground border border-dashed border-border hover:border-primary hover:text-primary transition-colors"
                  data-testid="btn-add-treino"
                >
                  <Plus className="w-3.5 h-3.5" /> Treino
                </button>
              </div>

              {treinoAtual && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nomeTreino">Nome do treino</Label>
                    <Input
                      id="nomeTreino"
                      value={treinoAtual.nome}
                      onChange={e => updateTreinoNome(treinoAtivo, e.target.value)}
                      placeholder="Ex: Treino A - Peito e Triceps"
                      data-testid="input-nome-treino"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
                      <span className="col-span-5">Exercicio</span>
                      <span className="col-span-2 text-center">Series</span>
                      <span className="col-span-2 text-center">Reps</span>
                      <span className="col-span-2 text-center">Carga</span>
                      <span className="col-span-1" />
                    </div>
                    {treinoAtual.exercicios.map((ex, i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="grid grid-cols-12 gap-2 items-center" data-testid={`exercicio-row-${i}`}>
                          <Input className="col-span-5" value={ex.nome} onChange={e => updateExercicio(treinoAtivo, i, "nome", e.target.value)} placeholder={`Exercicio ${i + 1}`} data-testid={`input-exercicio-nome-${i}`} />
                          <Input className="col-span-2 text-center" value={ex.series} onChange={e => updateExercicio(treinoAtivo, i, "series", e.target.value)} placeholder="3" data-testid={`input-exercicio-series-${i}`} />
                          <Input className="col-span-2 text-center" value={ex.repeticoes} onChange={e => updateExercicio(treinoAtivo, i, "repeticoes", e.target.value)} placeholder="12" data-testid={`input-exercicio-reps-${i}`} />
                          <Input className="col-span-2 text-center" value={ex.carga} onChange={e => updateExercicio(treinoAtivo, i, "carga", e.target.value)} placeholder="20kg" data-testid={`input-exercicio-carga-${i}`} />
                          <Button type="button" variant="ghost" size="icon" className="col-span-1 text-muted-foreground hover:text-destructive h-9 w-9" onClick={() => removeExercicio(treinoAtivo, i)} data-testid={`btn-remover-exercicio-${i}`}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Input className="text-xs h-8" value={ex.observacao} onChange={e => updateExercicio(treinoAtivo, i, "observacao", e.target.value)} placeholder="Dica de execucao (opcional)" data-testid={`input-exercicio-obs-${i}`} />
                          <Input className="text-xs h-8" value={ex.videoUrl} onChange={e => updateExercicio(treinoAtivo, i, "videoUrl", e.target.value)} placeholder="Link do video (opcional)" data-testid={`input-exercicio-video-${i}`} />
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" className="w-full border-dashed" onClick={() => addExercicio(treinoAtivo)} data-testid="btn-add-exercicio">
                      <Plus className="w-4 h-4 mr-2" /> Adicionar Exercicio
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {treinos.length > 1 && (
            <div className="flex items-center gap-2 flex-wrap text-sm text-muted-foreground bg-muted/30 rounded-lg p-3 border border-border/50">
              <Badge variant="secondary" className="font-mono">{treinos.length}</Badge>
              treinos serao criados:
              {treinos.map((t, i) => (
                <Badge key={i} variant="outline" className="font-normal">{t.nome}</Badge>
              ))}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isPending} data-testid="btn-salvar">
            <Save className="w-4 h-4 mr-2" />
            {isPending ? "Salvando..." : `Salvar Aluno${treinos.length > 1 ? ` e ${treinos.length} Treinos` : " e Treino"}`}
          </Button>
        </form>
      </div>
    </AdminLayout>
  );
}
