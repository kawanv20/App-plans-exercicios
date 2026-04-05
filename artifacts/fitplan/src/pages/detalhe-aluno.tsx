import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useBuscarAluno,
  useAtualizarTreino,
  getBuscarAlunoQueryKey,
  getBuscarStatsQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit2, Save, X, Plus, Trash2, Copy, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExercicioForm {
  nome: string;
  series: string;
  repeticoes: string;
}

interface Props {
  id: string;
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

  const [editando, setEditando] = useState(false);
  const [nomeTreino, setNomeTreino] = useState("");
  const [exercicios, setExercicios] = useState<ExercicioForm[]>([]);
  const [copiado, setCopiado] = useState(false);

  function startEdit() {
    if (!aluno?.treino) return;
    setNomeTreino(aluno.treino.nome);
    setExercicios(aluno.treino.exercicios.map(ex => ({
      nome: ex.nome,
      series: ex.series,
      repeticoes: ex.repeticoes,
    })));
    setEditando(true);
  }

  function cancelEdit() {
    setEditando(false);
  }

  function addExercicio() {
    setExercicios([...exercicios, { nome: "", series: "3", repeticoes: "12" }]);
  }

  function removeExercicio(index: number) {
    setExercicios(exercicios.filter((_, i) => i !== index));
  }

  function updateExercicio(index: number, field: keyof ExercicioForm, value: string) {
    const updated = [...exercicios];
    updated[index] = { ...updated[index], [field]: value };
    setExercicios(updated);
  }

  async function handleSalvar() {
    if (!aluno?.treino) return;
    try {
      await atualizarTreino.mutateAsync({
        params: { id: aluno.treino.id },
        data: {
          nome: nomeTreino.trim() || aluno.treino.nome,
          exercicios: exercicios.filter(ex => ex.nome.trim()).map((ex, i) => ({
            nome: ex.nome.trim(),
            series: ex.series || "3",
            repeticoes: ex.repeticoes || "12",
            ordem: i + 1,
          })),
        },
      });
      queryClient.invalidateQueries({ queryKey: getBuscarAlunoQueryKey(alunoId) });
      queryClient.invalidateQueries({ queryKey: getBuscarStatsQueryKey() });
      setEditando(false);
      toast({ title: "Treino atualizado!" });
    } catch {
      toast({ title: "Erro ao salvar", variant: "destructive" });
    }
  }

  function copiarCodigo() {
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
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-60 w-full" />
        </div>
      </AdminLayout>
    );
  }

  if (!aluno) {
    return (
      <AdminLayout>
        <div className="text-center py-20 text-muted-foreground">Aluno não encontrado.</div>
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

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">Codigo de acesso do aluno</p>
                <p className="text-4xl font-display font-bold text-primary tracking-widest">{aluno.codigo}</p>
              </div>
              <Button variant="outline" onClick={copiarCodigo} data-testid="btn-copiar-link">
                {copiado ? <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" /> : <Copy className="w-4 h-4 mr-2" />}
                {copiado ? "Copiado!" : "Copiar link"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              O aluno acessa em: <span className="font-mono text-foreground">{window.location.origin}/treino/{aluno.codigo}</span>
            </p>
          </CardContent>
        </Card>

        {aluno.treino ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-display uppercase tracking-wider">{aluno.treino.nome}</CardTitle>
              {!editando && (
                <Button variant="outline" size="sm" onClick={startEdit} data-testid="btn-editar-treino">
                  <Edit2 className="w-4 h-4 mr-2" /> Editar
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {!editando ? (
                <div className="space-y-3">
                  {aluno.treino.exercicios.map((ex, i) => (
                    <div key={ex.id} className={`flex items-center justify-between p-3 rounded-md border ${ex.concluidoHoje ? "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800" : "bg-muted/30"}`} data-testid={`exercicio-item-${ex.id}`}>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-muted-foreground w-5">{i + 1}</span>
                        <div>
                          <p className={`font-medium ${ex.concluidoHoje ? "line-through text-muted-foreground" : ""}`}>{ex.nome}</p>
                          <p className="text-sm text-muted-foreground">{ex.series} series x {ex.repeticoes} reps</p>
                        </div>
                      </div>
                      {ex.concluidoHoje && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nome do treino</Label>
                    <Input value={nomeTreino} onChange={e => setNomeTreino(e.target.value)} data-testid="input-nome-treino-edit" />
                  </div>
                  <div className="space-y-3">
                    <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
                      <span className="col-span-6">Exercicio</span>
                      <span className="col-span-2 text-center">Series</span>
                      <span className="col-span-3 text-center">Reps</span>
                      <span className="col-span-1" />
                    </div>
                    {exercicios.map((ex, i) => (
                      <div key={i} className="grid grid-cols-12 gap-2 items-center">
                        <Input className="col-span-6" value={ex.nome} onChange={e => updateExercicio(i, "nome", e.target.value)} placeholder={`Exercicio ${i + 1}`} data-testid={`input-edit-exercicio-${i}`} />
                        <Input className="col-span-2 text-center" value={ex.series} onChange={e => updateExercicio(i, "series", e.target.value)} data-testid={`input-edit-series-${i}`} />
                        <Input className="col-span-3 text-center" value={ex.repeticoes} onChange={e => updateExercicio(i, "repeticoes", e.target.value)} data-testid={`input-edit-reps-${i}`} />
                        <Button type="button" variant="ghost" size="icon" className="col-span-1 text-muted-foreground hover:text-destructive" onClick={() => removeExercicio(i)} data-testid={`btn-remover-edit-${i}`}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" className="w-full border-dashed" onClick={addExercicio} data-testid="btn-add-exercicio-edit">
                      <Plus className="w-4 h-4 mr-2" /> Adicionar Exercicio
                    </Button>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <Button onClick={handleSalvar} disabled={atualizarTreino.isPending} className="flex-1" data-testid="btn-salvar-treino">
                      <Save className="w-4 h-4 mr-2" />
                      {atualizarTreino.isPending ? "Salvando..." : "Salvar"}
                    </Button>
                    <Button variant="outline" onClick={cancelEdit} data-testid="btn-cancelar-edit">
                      <X className="w-4 h-4 mr-2" /> Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center h-32 text-center">
              <p className="text-muted-foreground text-sm">Nenhum treino criado para este aluno.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
