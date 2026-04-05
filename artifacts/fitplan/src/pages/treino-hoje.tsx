import { useState } from "react";
import { useLocation } from "wouter";
import { useTreinoHoje, useConcluirExercicio, useDesconcluirExercicio, useConcluirTreino, type ExercicioPlano } from "@/lib/api";
import BottomNav from "@/components/bottom-nav";
import { ArrowLeft, CheckCircle2, Circle, Trophy, Dumbbell, ChevronRight } from "lucide-react";

const GRUPO_EMOJI: Record<string, string> = {
  Peito: "🏋️", Costas: "💪", Pernas: "🦵", Ombros: "🎯", Bíceps: "💪", Tríceps: "🔥",
};

function ProgressRing({ done, total, size = 120 }: { done: number; total: number; size?: number }) {
  const progress = total > 0 ? done / total : 0;
  const stroke = 8;
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - progress * circ;
  const isComplete = done === total && total > 0;
  const color = isComplete ? "#22c55e" : "#3b82f6";

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.5s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease", filter: `drop-shadow(0 0 8px ${color}80)` }}
      />
    </svg>
  );
}

function ExCard({ ex, done, onToggle, disabled, index }: {
  ex: ExercicioPlano;
  done: boolean;
  onToggle: (id: number, done: boolean) => void;
  disabled: boolean;
  index: number;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="rounded-3xl overflow-hidden transition-all duration-400"
      style={{
        background: done ? "rgba(34,197,94,0.07)" : "rgba(255,255,255,0.035)",
        border: `1px solid ${done ? "rgba(34,197,94,0.25)" : "rgba(255,255,255,0.07)"}`,
        boxShadow: done ? "0 0 30px rgba(34,197,94,0.1)" : "none",
        animation: `slide-up 0.35s ease-out ${index * 0.04 + 0.08}s both`,
      }}
    >
      {/* Image header */}
      {ex.imagemUrl && !imgError && (
        <div className="relative h-44 overflow-hidden">
          <img
            src={ex.imagemUrl}
            alt={ex.nome}
            className="w-full h-full object-cover transition-all duration-500"
            style={{ filter: done ? "grayscale(0.5) brightness(0.6)" : "brightness(0.75)" }}
            onError={() => setImgError(true)}
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 20%, rgba(7,11,20,0.95) 100%)" }} />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/50 font-semibold mb-0.5">
                  {ex.grupoMuscular} {GRUPO_EMOJI[ex.grupoMuscular ?? ""] ?? ""}
                </p>
                <h3 className="text-lg font-display font-bold uppercase text-white leading-tight" style={{ textDecoration: done ? "line-through" : "none", opacity: done ? 0.5 : 1 }}>
                  {ex.nome}
                </h3>
              </div>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono"
                style={{ background: done ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.1)", color: done ? "#4ade80" : "rgba(255,255,255,0.5)", border: `1px solid ${done ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.15)"}` }}
              >
                {ex.ordem + 1}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        {(imgError || !ex.imagemUrl) && (
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
              <Dumbbell className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="font-semibold text-white/85" style={{ textDecoration: done ? "line-through" : "none", opacity: done ? 0.5 : 1 }}>{ex.nome}</p>
              <p className="text-xs text-white/35">{ex.grupoMuscular}</p>
            </div>
          </div>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-xl font-display font-bold text-white">{ex.series}</p>
              <p className="text-[10px] uppercase tracking-wider text-white/30">séries</p>
            </div>
            <div className="w-px h-8" style={{ background: "rgba(255,255,255,0.08)" }} />
            <div className="text-center">
              <p className="text-xl font-display font-bold text-white">{ex.repeticoes}</p>
              <p className="text-[10px] uppercase tracking-wider text-white/30">reps</p>
            </div>
            {ex.carga && (
              <>
                <div className="w-px h-8" style={{ background: "rgba(255,255,255,0.08)" }} />
                <div className="text-center">
                  <p className="text-xl font-display font-bold text-white">{ex.carga}</p>
                  <p className="text-[10px] uppercase tracking-wider text-white/30">carga</p>
                </div>
              </>
            )}
          </div>
          <button
            onClick={() => onToggle(ex.id, done)}
            disabled={disabled}
            className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 active:scale-90"
            style={{
              background: done ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)",
              border: `1px solid ${done ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.1)"}`,
              boxShadow: done ? "0 0 20px rgba(34,197,94,0.2)" : "none",
            }}
          >
            {done
              ? <CheckCircle2 className="w-6 h-6 text-green-400" style={{ animation: "check-pop 0.3s ease-out" }} />
              : <Circle className="w-6 h-6 text-white/25" />}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TreinoHoje({ perfilId }: { perfilId: number }) {
  const [, setLocation] = useLocation();
  const { data, isLoading } = useTreinoHoje(perfilId);
  const concluirEx = useConcluirExercicio(perfilId);
  const desconcluirEx = useDesconcluirExercicio(perfilId);
  const concluirTreino = useConcluirTreino(perfilId);

  const exercicios = data?.exercicios ?? [];
  const concluidos = data?.concluidos ?? [];
  const treinoDia = data?.treinoDia;
  const totalDone = concluidos.length;
  const totalEx = exercicios.length;
  const progresso = totalEx > 0 ? Math.round((totalDone / totalEx) * 100) : 0;
  const tudo = totalEx > 0 && totalDone === totalEx;

  async function toggle(exId: number, done: boolean) {
    if (done) {
      await desconcluirEx.mutateAsync(exId);
    } else {
      await concluirEx.mutateAsync(exId);
      if (totalDone + 1 === totalEx && treinoDia && !data?.jaFeitoHoje) {
        await concluirTreino.mutateAsync(treinoDia.id);
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] mesh-bg flex items-center justify-center pb-20">
        <div className="w-12 h-12 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] mesh-bg pb-28">
      {/* Header */}
      <div
        className="sticky top-0 z-40 px-5 h-16 flex items-center justify-between"
        style={{ background: "rgba(7,11,20,0.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
      >
        <button onClick={() => setLocation(`/perfil/${perfilId}`)} className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <ArrowLeft className="w-4 h-4 text-white/60" />
        </button>
        <div className="text-center">
          <p className="text-xs text-white/30 uppercase tracking-wider">Treino de Hoje</p>
          {treinoDia && <p className="text-sm font-semibold text-white">{treinoDia.nome}</p>}
        </div>
        <div className="text-right">
          <p className="text-xs font-mono font-bold" style={{ color: tudo ? "#22c55e" : "#60a5fa" }}>{progresso}%</p>
          <p className="text-[10px] text-white/25">concluído</p>
        </div>
      </div>

      {/* Hero */}
      <div className="px-5 pt-5 pb-2 max-w-lg mx-auto">
        <div className="flex items-center gap-5 mb-5 p-5 rounded-3xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="relative flex-shrink-0">
            <ProgressRing done={totalDone} total={totalEx} size={100} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-display font-bold leading-none" style={{ color: tudo ? "#22c55e" : "#3b82f6" }}>{totalDone}</span>
              <span className="text-[10px] text-white/30">/{totalEx}</span>
            </div>
          </div>
          <div>
            {treinoDia && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl mb-2" style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Treino {treinoDia.letra}</span>
              </div>
            )}
            <h1 className="text-2xl font-display font-bold uppercase text-white tracking-tight leading-none mb-1">
              {treinoDia?.nome ?? "Nenhum treino"}
            </h1>
            <p className="text-sm text-white/40">{totalEx} exercícios</p>
          </div>
        </div>

        {/* All done celebration */}
        {tudo && (
          <div
            className="rounded-3xl p-5 mb-5 text-center relative overflow-hidden"
            style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.25)", boxShadow: "0 0 50px rgba(34,197,94,0.1)", animation: "slide-up 0.5s ease-out" }}
          >
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.15) 0%, transparent 70%)" }} />
            <Trophy className="w-10 h-10 mx-auto mb-2 text-yellow-400 animate-float" style={{ filter: "drop-shadow(0 0 10px rgba(250,204,21,0.5))" }} />
            <p className="font-display text-2xl font-bold uppercase text-green-300">Treino Concluído!</p>
            <p className="text-sm text-green-400/60 mt-1">Parabéns! Mais um dia de evolução!</p>
          </div>
        )}

        {/* Exercise cards */}
        {exercicios.length > 0 ? (
          <div className="space-y-4">
            {exercicios.map((ex, i) => (
              <ExCard
                key={ex.id}
                ex={ex}
                done={concluidos.includes(ex.id)}
                onToggle={toggle}
                disabled={concluirEx.isPending || desconcluirEx.isPending}
                index={i}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Dumbbell className="w-10 h-10 mx-auto mb-3 text-white/15" />
            <p className="text-white/35">Nenhum exercício no treino de hoje.</p>
          </div>
        )}
      </div>

      <BottomNav perfilId={perfilId} />
    </div>
  );
}
