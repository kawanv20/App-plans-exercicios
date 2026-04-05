import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useBuscarAlunoPorCodigo,
  useConcluirExercicio,
  useDesconcluirExercicio,
  getBuscarAlunoPorCodigoQueryKey,
  type TreinoComExercicios,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dumbbell, CheckCircle2, Circle, Trophy, Youtube, ChevronRight, ChevronLeft, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props { codigo: string; }

export default function TreinoAluno({ codigo }: Props) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: aluno, isLoading } = useBuscarAlunoPorCodigo(codigo, {
    query: { enabled: !!codigo, queryKey: getBuscarAlunoPorCodigoQueryKey(codigo) },
  });

  const concluir = useConcluirExercicio();
  const desconcluir = useDesconcluirExercicio();

  // Selecionar treino: preferir o ativo, ou o primeiro
  const treinos = aluno?.treinos ?? [];
  const treinoAtivo = treinos.find(t => t.ativo) ?? treinos[0];
  const [treinoSelecionado, setTreinoSelecionado] = useState<TreinoComExercicios | null>(null);

  const treino = treinoSelecionado ?? treinoAtivo ?? null;

  async function toggleExercicio(id: number, concluidoHoje: boolean) {
    try {
      if (concluidoHoje) {
        await desconcluir.mutateAsync({ params: { id } });
      } else {
        await concluir.mutateAsync({ params: { id } });
        toast({ title: "Exercicio concluido!" });
      }
      queryClient.invalidateQueries({ queryKey: getBuscarAlunoPorCodigoQueryKey(codigo) });
    } catch {
      toast({ title: "Erro ao registrar", variant: "destructive" });
    }
  }

  const totalExercicios = treino?.exercicios?.length ?? 0;
  const concluidos = treino?.exercicios?.filter(ex => ex.concluidoHoje).length ?? 0;
  const tudo = totalExercicios > 0 && concluidos === totalExercicios;
  const progresso = totalExercicios > 0 ? Math.round((concluidos / totalExercicios) * 100) : 0;

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col">
        <header className="border-b bg-card px-4 h-16 flex items-center">
          <div className="flex items-center gap-2 font-display text-2xl uppercase tracking-wider">
            <Dumbbell className="w-6 h-6 text-primary" />
            Fit<span className="text-primary">Plan</span>
          </div>
        </header>
        <div className="flex-1 px-4 py-6 space-y-4 max-w-lg mx-auto w-full">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-4 w-full" />
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!aluno) {
    return (
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center px-4 text-center">
        <Dumbbell className="w-12 h-12 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-display uppercase tracking-tight mb-2">Codigo invalido</h1>
        <p className="text-muted-foreground">Verifique o codigo com seu treinador.</p>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col" data-testid="treino-page">
      <header className="border-b bg-card px-4 h-16 flex items-center">
        <div className="flex items-center gap-2 font-display text-2xl uppercase tracking-wider">
          <Dumbbell className="w-6 h-6 text-primary" />
          Fit<span className="text-primary">Plan</span>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 max-w-lg mx-auto w-full">
        <div className="mb-5">
          <p className="text-sm text-muted-foreground uppercase tracking-wider">Ola,</p>
          <h1 className="text-3xl font-display font-bold uppercase tracking-tight">{aluno.nome}</h1>
        </div>

        {treinos.length > 1 && (
          <div className="mb-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Escolher treino</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {treinos.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTreinoSelecionado(t)}
                  className={`flex-shrink-0 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                    (treinoSelecionado?.id ?? treinoAtivo?.id) === t.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card border-border text-foreground hover:border-primary/50"
                  }`}
                  data-testid={`tab-treino-${t.id}`}
                >
                  {t.nome}
                  {t.ativo && <span className="ml-1 text-xs opacity-70">(ativo)</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {treino && totalExercicios > 0 && (
          <>
            <div className="mb-5">
              <p className="font-medium text-base mb-3">{treino.nome}</p>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">{concluidos} de {totalExercicios} exercicios</span>
                <span className="font-medium text-primary">{progresso}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2.5">
                <div
                  className="bg-primary h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${progresso}%` }}
                  data-testid="barra-progresso"
                />
              </div>
            </div>

            {tudo && (
              <div className="mb-5 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-center gap-3" data-testid="msg-concluido">
                <Trophy className="w-7 h-7 text-green-500 flex-shrink-0" />
                <div>
                  <p className="font-bold text-green-700 dark:text-green-400">Treino completo!</p>
                  <p className="text-sm text-green-600 dark:text-green-500">Excelente trabalho hoje, {aluno.nome.split(" ")[0]}!</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {treino.exercicios.map((ex) => (
                <div key={ex.id} className={`rounded-xl border transition-all ${ex.concluidoHoje ? "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800" : "bg-card border-border"}`} data-testid={`exercicio-${ex.id}`}>
                  <button
                    onClick={() => toggleExercicio(ex.id, ex.concluidoHoje)}
                    disabled={concluir.isPending || desconcluir.isPending}
                    className="w-full text-left flex items-center gap-4 p-4 active:scale-[0.98] transition-transform"
                    data-testid={`btn-exercicio-${ex.id}`}
                  >
                    {ex.concluidoHoje ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                    ) : (
                      <Circle className="w-6 h-6 text-muted-foreground flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold leading-tight ${ex.concluidoHoje ? "line-through text-muted-foreground" : ""}`}>
                        {ex.nome}
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {ex.series} series x {ex.repeticoes} reps{ex.carga ? ` — ${ex.carga}` : ""}
                      </p>
                    </div>
                    <span className={`text-xs font-mono px-2 py-1 rounded font-bold flex-shrink-0 ${ex.concluidoHoje ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" : "bg-muted text-muted-foreground"}`}>
                      {ex.ordem}
                    </span>
                  </button>

                  {(ex.observacao || ex.videoUrl) && (
                    <div className="px-4 pb-3 flex items-center gap-3 border-t border-current/5 mt-0 pt-2">
                      {ex.observacao && (
                        <div className="flex items-start gap-1.5 text-xs text-muted-foreground flex-1">
                          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          <span>{ex.observacao}</span>
                        </div>
                      )}
                      {ex.videoUrl && (
                        <a
                          href={ex.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium flex-shrink-0"
                          onClick={e => e.stopPropagation()}
                          data-testid={`video-link-${ex.id}`}
                        >
                          <Youtube className="w-4 h-4" />
                          Ver video
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {!treino && (
          <div className="text-center py-16 text-muted-foreground">
            <Dumbbell className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Nenhum treino criado ainda.</p>
            <p className="text-sm">Fale com seu treinador.</p>
          </div>
        )}
      </div>
    </div>
  );
}
