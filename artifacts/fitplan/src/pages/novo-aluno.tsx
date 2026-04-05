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
import { Plus, Trash2, ArrowLeft, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExercicioForm {
  nome: string;
  series: string;
  repeticoes: string;
  carga: string;
  observacao: string;
  videoUrl: string;
}

export default function NovoAluno() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const criarAluno = useCriarAluno();
  const criarTreino = useCriarTreino();

  const [nome, setNome] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [nomeTreino, setNomeTreino] = useState("Treino A");
  const [exercicios, setExercicios] = useState<ExercicioForm[]>([
    { nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" },
  ]);

  function addExercicio() {
    setExercicios([...exercicios, { nome: "", series: "3", repeticoes: "12", carga: "", observacao: "", videoUrl: "" }]);
  }

  function removeExercicio(index: number) {
    setExercicios(exercicios.filter((_, i) => i !== index));
  }

  function updateExercicio(index: number, field: keyof ExercicioForm, value: string) {
    const updated = [...exercicios];
    updated[index] = { ...updated[index], [field]: value };
    setExercicios(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !nomeTreino.trim()) return;

    try {
      const aluno = await criarAluno.mutateAsync({
        data: {
          nome: nome.trim(),
          objetivo: objetivo.trim() || "Sem objetivo definido",
          observacoes: observacoes.trim() || null,
        },
      });

      const exerciciosValidos = exercicios.filter(ex => ex.nome.trim());
      if (exerciciosValidos.length > 0) {
        await criarTreino.mutateAsync({
          data: {
            alunoId: aluno.id,
            nome: nomeTreino.trim(),
            exercicios: exerciciosValidos.map((ex, i) => ({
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
                <Textarea id="observacoes" value={observacoes} onChange={e => setObservacoes(e.target.value)} placeholder="Ex: Joelho direito operado, evitar agachamento profundo..." className="resize-none" rows={3} data-testid="input-observacoes" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-display uppercase tracking-wider">Ficha de Treino</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nomeTreino">Nome do treino</Label>
                <Input id="nomeTreino" value={nomeTreino} onChange={e => setNomeTreino(e.target.value)} placeholder="Ex: Treino A - Peito e Triceps" data-testid="input-nome-treino" />
              </div>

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
                    <div className="grid grid-cols-12 gap-2 items-center" data-testid={`exercicio-row-${i}`}>
                      <Input className="col-span-5" value={ex.nome} onChange={e => updateExercicio(i, "nome", e.target.value)} placeholder={`Exercicio ${i + 1}`} data-testid={`input-exercicio-nome-${i}`} />
                      <Input className="col-span-2 text-center" value={ex.series} onChange={e => updateExercicio(i, "series", e.target.value)} placeholder="3" data-testid={`input-exercicio-series-${i}`} />
                      <Input className="col-span-2 text-center" value={ex.repeticoes} onChange={e => updateExercicio(i, "repeticoes", e.target.value)} placeholder="12" data-testid={`input-exercicio-reps-${i}`} />
                      <Input className="col-span-2 text-center" value={ex.carga} onChange={e => updateExercicio(i, "carga", e.target.value)} placeholder="20kg" data-testid={`input-exercicio-carga-${i}`} />
                      <Button type="button" variant="ghost" size="icon" className="col-span-1 text-muted-foreground hover:text-destructive h-9 w-9" onClick={() => removeExercicio(i)} data-testid={`btn-remover-exercicio-${i}`}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input className="text-xs h-8" value={ex.observacao} onChange={e => updateExercicio(i, "observacao", e.target.value)} placeholder="Observacao do exercicio (opcional)" data-testid={`input-exercicio-obs-${i}`} />
                      <Input className="text-xs h-8" value={ex.videoUrl} onChange={e => updateExercicio(i, "videoUrl", e.target.value)} placeholder="Link do video (opcional)" data-testid={`input-exercicio-video-${i}`} />
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" className="w-full border-dashed" onClick={addExercicio} data-testid="btn-add-exercicio">
                  <Plus className="w-4 h-4 mr-2" /> Adicionar Exercicio
                </Button>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={isPending} data-testid="btn-salvar">
            <Save className="w-4 h-4 mr-2" />
            {isPending ? "Salvando..." : "Salvar Aluno e Treino"}
          </Button>
        </form>
      </div>
    </AdminLayout>
  );
}
