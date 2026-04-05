import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useBuscarAlunoPorCodigo,
  useConcluirExercicio,
  useDesconcluirExercicio,
  getBuscarAlunoPorCodigoQueryKey,
  type TreinoComExercicios,
} from "@workspace/api-client-react";
import { Dumbbell, CheckCircle2, Circle, Youtube, Info, ChevronRight, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props { codigo: string; }

function ProgressRing({ progress, size = 140 }: { progress: number; size?: number }) {
  const stroke = 8;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke}
      />
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none"
        stroke={progress === 100 ? "#22c55e" : "#ff6b00"}
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{
          transition: "stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease",
          filter: progress === 100 ? "drop-shadow(0 0 8px rgba(34,197,94,0.6))" : "drop-shadow(0 0 8px rgba(255,107,0,0.5))",
        }}
      />
    </svg>
  );
}

function ExCard({
  ex,
  index,
  onToggle,
  disabled,
}: {
  ex: { id: number; nome: string; series: string; repeticoes: string; carga?: string | null; observacao?: string | null; videoUrl?: string | null; ordem: number; concluidoHoje: boolean };
  index: number;
  onToggle: (id: number, done: boolean) => void;
  disabled: boolean;
}) {
  const done = ex.concluidoHoje;

  return (
    <div
      className="rounded-2xl overflow-hidden transition-all duration-400"
      style={{
        background: done ? "rgba(34,197,94,0.07)" : "rgba(255,255,255,0.035)",
        border: `1px solid ${done ? "rgba(34,197,94,0.25)" : "rgba(255,255,255,0.07)"}`,
        boxShadow: done ? "0 0 30px rgba(34,197,94,0.12), 0 4px 16px rgba(0,0,0,0.2)" : "0 2px 10px rgba(0,0,0,0.15)",
        animation: `slide-up 0.35s ease-out ${index * 0.05 + 0.1}s both`,
      }}
      data-testid={`exercicio-${ex.id}`}
    >
      <button
        onClick={() => onToggle(ex.id, done)}
        disabled={disabled}
        className="w-full text-left flex items-center gap-4 p-4 transition-all duration-200 active:scale-[0.98]"
        style={{ WebkitTapHighlightColor: "transparent" }}
        data-testid={`btn-exercicio-${ex.id}`}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300"
          style={{
            background: done
              ? "linear-gradient(135deg, rgba(34,197,94,0.3), rgba(34,197,94,0.15))"
              : "rgba(255,255,255,0.06)",
            border: `1px solid ${done ? "rgba(34,197,94,0.35)" : "rgba(255,255,255,0.1)"}`,
            boxShadow: done ? "0 0 15px rgba(34,197,94,0.25)" : "none",
          }}
        >
          {done
            ? <CheckCircle2 className="w-5 h-5 text-green-400" style={{ animation: "check-pop 0.35s ease-out" }} />
            : <Circle className="w-5 h-5 text-white/25" />}
        </div>

        <div className="flex-1 min-w-0">
          <p
            className="font-semibold text-[15px] leading-tight transition-colors duration-300"
            style={{ color: done ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.9)", textDecoration: done ? "line-through" : "none" }}
          >
            {ex.nome}
          </p>
          <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>
            {ex.series} séries × {ex.repeticoes} reps{ex.carga ? ` · ${ex.carga}` : ""}
          </p>
        </div>

        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold font-mono"
          style={{
            background: done ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)",
            color: done ? "#22c55e" : "rgba(255,255,255,0.3)",
            border: `1px solid ${done ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.08)"}`,
          }}
        >
          {ex.ordem}
        </div>
      </button>

      {(ex.observacao || ex.videoUrl) && (
        <div
          className="px-4 pb-3 flex items-center gap-3 pt-0"
          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
        >
          {ex.observacao && (
            <div className="flex items-start gap-1.5 flex-1">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: "rgba(255,255,255,0.2)" }} />
              <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>{ex.observacao}</span>
            </div>
          )}
          {ex.videoUrl && (
            <a
              href={ex.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="flex items-center gap-1.5 text-xs font-semibold flex-shrink-0 transition-colors"
              style={{ color: "#ff4444" }}
              data-testid={`video-link-${ex.id}`}
            >
              <Youtube className="w-4 h-4" />
              Ver vídeo
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default function TreinoAluno({ codigo }: Props) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: aluno, isLoading } = useBuscarAlunoPorCodigo(codigo, {
    query: { enabled: !!codigo, queryKey: getBuscarAlunoPorCodigoQueryKey(codigo) },
  });

  const concluir = useConcluirExercicio();
  const desconcluir = useDesconcluirExercicio();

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
  const isProcessing = concluir.isPending || desconcluir.isPending;
  const primeiroNome = aluno?.nome?.split(" ")[0] ?? "";

  if (isLoading) {
    return (
      <div
        className="min-h-[100dvh] flex flex-col"
        style={{ background: "linear-gradient(180deg, hsl(222,35%,6%) 0%, hsl(222,25%,5%) 100%)" }}
      >
        <header className="px-5 h-16 flex items-center" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#ff6b00,#ff9a00)", boxShadow: "0 0 16px rgba(255,107,0,0.3)" }}>
              <Dumbbell className="w-4 h-4 text-white" />
            </div>
            <span className="font-display text-xl font-bold uppercase tracking-widest text-white">
              Fit<span style={{ color: "#ff6b00" }}>Plan</span>
            </span>
          </div>
        </header>
        <div className="flex-1 px-4 py-6 max-w-lg mx-auto w-full space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-20 rounded-2xl shimmer" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }} />
          ))}
        </div>
      </div>
    );
  }

  if (!aluno) {
    return (
      <div
        className="min-h-[100dvh] flex flex-col items-center justify-center px-4 text-center"
        style={{ background: "linear-gradient(180deg, hsl(222,35%,6%) 0%, hsl(222,25%,5%) 100%)" }}
      >
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6 animate-float"
          style={{ background: "rgba(255,107,0,0.1)", border: "1px solid rgba(255,107,0,0.2)" }}
        >
          <Dumbbell className="w-9 h-9 text-orange-400/50" />
        </div>
        <h1 className="text-3xl font-display font-bold uppercase tracking-tight text-white mb-2">Código inválido</h1>
        <p className="text-white/40">Verifique o código com seu treinador.</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-[100dvh] flex flex-col"
      style={{ background: "hsl(222,25%,5%)" }}
      data-testid="treino-page"
    >
      {/* Header */}
      <header className="px-5 h-16 flex items-center justify-between sticky top-0 z-50" style={{ background: "rgba(11,13,20,0.9)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#ff6b00,#ff9a00)", boxShadow: "0 0 16px rgba(255,107,0,0.35)" }}>
            <Dumbbell className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-xl font-bold uppercase tracking-widest text-white">
            Fit<span style={{ color: "#ff6b00" }}>Plan</span>
          </span>
        </div>
        {treino && (
          <div className="text-right">
            <p className="text-xs font-mono font-semibold" style={{ color: "#ff6b00" }}>{progresso}%</p>
            <p className="text-[10px] text-white/30 uppercase tracking-wider">concluído</p>
          </div>
        )}
      </header>

      {/* Hero */}
      <div
        className="relative px-5 pt-8 pb-6 overflow-hidden"
        style={{
          background: "linear-gradient(180deg, hsl(222,40%,8%) 0%, transparent 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: tudo
              ? "radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.18) 0%, transparent 65%)"
              : "radial-gradient(ellipse at 50% 0%, rgba(255,107,0,0.15) 0%, transparent 65%)",
            transition: "background 0.8s ease",
          }}
        />
        <div className="relative flex items-center gap-6">
          <div className="relative flex-shrink-0">
            <ProgressRing progress={progresso} size={120} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span
                className="font-display font-bold text-3xl leading-none"
                style={{ color: tudo ? "#22c55e" : "#ff6b00" }}
              >
                {progresso}
              </span>
              <span className="text-[10px] text-white/40 uppercase tracking-wider">%</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>Ola,</p>
            <h1
              className="font-display font-bold uppercase leading-none mb-2"
              style={{
                fontSize: "clamp(2rem, 8vw, 3.5rem)",
                color: "white",
                letterSpacing: "0.02em",
              }}
            >
              {primeiroNome}
            </h1>
            {treino && (
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                {concluidos} de {totalExercicios} exercícios
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full">
        {/* Workout selector tabs */}
        {treinos.length > 1 && (
          <div className="mb-5 overflow-x-auto pb-1 -mx-1 px-1">
            <div className="flex gap-2 w-max">
              {treinos.map(t => {
                const isSelected = (treinoSelecionado?.id ?? treinoAtivo?.id) === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTreinoSelecionado(t)}
                    className="flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
                    style={{
                      background: isSelected ? "linear-gradient(135deg,#ff6b00,#ff9a00)" : "rgba(255,255,255,0.05)",
                      color: isSelected ? "white" : "rgba(255,255,255,0.45)",
                      border: `1px solid ${isSelected ? "rgba(255,107,0,0.5)" : "rgba(255,255,255,0.07)"}`,
                      boxShadow: isSelected ? "0 0 20px rgba(255,107,0,0.25)" : "none",
                    }}
                    data-testid={`tab-treino-${t.id}`}
                  >
                    {t.nome}
                    {t.ativo && !isSelected && <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-orange-400/60 align-middle" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Treino name */}
        {treino && (
          <div className="mb-4">
            <h2 className="text-base font-semibold" style={{ color: "rgba(255,255,255,0.7)" }}>{treino.nome}</h2>
          </div>
        )}

        {/* ALL DONE — Trophy screen */}
        {tudo && (
          <div
            className="rounded-2xl p-6 mb-5 text-center relative overflow-hidden"
            style={{
              background: "rgba(34,197,94,0.08)",
              border: "1px solid rgba(34,197,94,0.25)",
              boxShadow: "0 0 50px rgba(34,197,94,0.12), 0 0 100px rgba(34,197,94,0.05)",
              animation: "slide-up 0.5s ease-out both",
            }}
            data-testid="msg-concluido"
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.15) 0%, transparent 70%)" }}
            />
            <div className="relative">
              <Trophy
                className="w-12 h-12 mx-auto mb-3 text-yellow-400 animate-float"
                style={{ filter: "drop-shadow(0 0 12px rgba(250,204,21,0.5))" }}
              />
              <p className="font-display text-2xl font-bold uppercase text-green-300 mb-1">Treino completo!</p>
              <p className="text-sm text-green-400/60">Excelente trabalho hoje, {primeiroNome}!</p>
            </div>
          </div>
        )}

        {/* Exercises */}
        {treino && totalExercicios > 0 ? (
          <div className="space-y-3">
            {treino.exercicios.map((ex, i) => (
              <ExCard key={ex.id} ex={ex} index={i} onToggle={toggleExercicio} disabled={isProcessing} />
            ))}
          </div>
        ) : !treino ? (
          <div className="text-center py-20">
            <div
              className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center animate-float"
              style={{ background: "rgba(255,107,0,0.08)", border: "1px solid rgba(255,107,0,0.15)" }}
            >
              <Dumbbell className="w-8 h-8 text-orange-400/40" />
            </div>
            <p className="text-white/30">Nenhum treino criado ainda.</p>
            <p className="text-white/20 text-sm mt-1">Fale com seu treinador.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
