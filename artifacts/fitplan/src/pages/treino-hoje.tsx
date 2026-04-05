import { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import {
  useTreinoHoje, useConcluirExercicio, useDesconcluirExercicio,
  useConcluirTreino, useStats, type ExercicioPlano
} from "@/lib/api";
import BottomNav from "@/components/bottom-nav";
import { ArrowLeft, CheckCircle2, Circle, Trophy, Dumbbell, Sparkles, Zap } from "lucide-react";

/* ─── Utils ─────────────────────────────────────────────────── */
const GRUPO_EMOJI: Record<string, string> = {
  Peito: "🏋️", Costas: "💪", Pernas: "🦵", Ombros: "🎯", Bíceps: "💪", Tríceps: "🔥",
};

/* ─── Progress Ring ─────────────────────────────────────────── */
function ProgressRing({ done, total, size = 100 }: { done: number; total: number; size?: number }) {
  const [animated, setAnimated] = useState(0);
  const progress = total > 0 ? done / total : 0;
  const stroke = 8;
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const isComplete = done === total && total > 0;
  const color = isComplete ? "#22c55e" : "#3b82f6";

  useEffect(() => {
    const t = setTimeout(() => setAnimated(progress), 100);
    return () => clearTimeout(t);
  }, [progress]);

  const offset = circ - animated * circ;

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{
          transition: "stroke-dashoffset 0.7s cubic-bezier(0.4,0,0.2,1), stroke 0.4s ease",
          filter: `drop-shadow(0 0 ${isComplete ? "10" : "6"}px ${color}80)`,
        }}
      />
    </svg>
  );
}

/* ─── Confetti Burst ────────────────────────────────────────── */
function ConfettiBurst() {
  const colors = ["#3b82f6", "#60a5fa", "#22c55e", "#fbbf24", "#a78bfa", "#f43f5e"];
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {Array.from({ length: 40 }).map((_, i) => {
        const color = colors[i % colors.length];
        const left = 20 + Math.random() * 60;
        const delay = Math.random() * 0.5;
        const duration = 1.2 + Math.random() * 0.8;
        const size = 6 + Math.random() * 8;
        return (
          <div key={i} style={{
            position: "absolute", left: `${left}%`, top: "40%",
            width: size, height: size, borderRadius: Math.random() > 0.5 ? "50%" : "2px",
            background: color, opacity: 0,
            animation: `confetti-fall ${duration}s ease-out ${delay}s forwards`,
          }} />
        );
      })}
      <style>{`
        @keyframes confetti-fall {
          0% { opacity: 1; transform: translateY(0) rotate(0deg) scale(1); }
          100% { opacity: 0; transform: translateY(300px) rotate(720deg) scale(0.3); }
        }
      `}</style>
    </div>
  );
}

/* ─── Muscle group color palette ────────────────────────────── */
const GRUPO_COLOR: Record<string, { bg: string; glow: string; accent: string }> = {
  Peito:    { bg: "rgba(239,68,68,0.12)",    glow: "rgba(239,68,68,0.25)",  accent: "#ef4444" },
  Costas:   { bg: "rgba(59,130,246,0.12)",   glow: "rgba(59,130,246,0.25)", accent: "#3b82f6" },
  Pernas:   { bg: "rgba(34,197,94,0.12)",    glow: "rgba(34,197,94,0.25)",  accent: "#22c55e" },
  Ombros:   { bg: "rgba(245,158,11,0.12)",   glow: "rgba(245,158,11,0.25)", accent: "#f59e0b" },
  Bíceps:   { bg: "rgba(168,85,247,0.12)",   glow: "rgba(168,85,247,0.25)", accent: "#a855f7" },
  Tríceps:  { bg: "rgba(249,115,22,0.12)",   glow: "rgba(249,115,22,0.25)", accent: "#f97316" },
};

/* ─── Exercise Card ─────────────────────────────────────────── */
function ExCard({ ex, done, onToggle, disabled, index }: {
  ex: ExercicioPlano; done: boolean;
  onToggle: (id: number, done: boolean) => void;
  disabled: boolean; index: number;
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [justChecked, setJustChecked] = useState(false);
  const isSvg = ex.imagemUrl?.endsWith(".svg");
  const isGif = ex.imagemUrl?.endsWith(".gif");
  const isLocal = ex.imagemUrl?.startsWith("/exercises/");
  const grupo = ex.grupoMuscular ?? "";
  const grupoColor = GRUPO_COLOR[grupo] ?? GRUPO_COLOR["Costas"];

  async function handleToggle() {
    if (!done) {
      setJustChecked(true);
      setTimeout(() => setJustChecked(false), 600);
    }
    onToggle(ex.id, done);
  }

  return (
    <div
      className="rounded-3xl overflow-hidden"
      style={{
        background: done ? "rgba(34,197,94,0.07)" : "rgba(255,255,255,0.03)",
        border: `1px solid ${done ? "rgba(34,197,94,0.25)" : "rgba(255,255,255,0.07)"}`,
        boxShadow: done ? "0 0 30px rgba(34,197,94,0.1)" : "none",
        transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
        animation: `slide-up 0.35s ease-out ${index * 0.06 + 0.05}s both`,
      }}
    >
      {/* Anatomical-style card (for exercises with muscle-*.svg or no specific image) */}
      {(isSvg || (!ex.imagemUrl && !imgError)) && (
        <div className="relative overflow-hidden px-5 flex items-center"
          style={{
            height: 140,
            background: `linear-gradient(135deg, ${grupoColor.bg} 0%, rgba(0,0,0,0) 60%)`,
          }}>
          {/* Decorative abstract rings */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <div className="absolute w-28 h-28 rounded-full border opacity-10"
              style={{ borderColor: grupoColor.accent, top: -14, left: -14 }} />
            <div className="absolute w-20 h-20 rounded-full border opacity-15"
              style={{ borderColor: grupoColor.accent, top: -2, left: -2 }} />
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
              style={{ background: grupoColor.bg, border: `1px solid ${grupoColor.accent}30` }}>
              {GRUPO_EMOJI[grupo] ?? "💪"}
            </div>
          </div>
          {/* Content */}
          <div className="z-10 flex-1 pr-32">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold font-mono flex-shrink-0"
                style={{ background: grupoColor.bg, border: `1px solid ${grupoColor.accent}40`, color: grupoColor.accent }}>
                {ex.ordem + 1}
              </div>
              <span className="text-[10px] uppercase tracking-widest font-bold"
                style={{ color: grupoColor.accent }}>
                {grupo}
              </span>
            </div>
            <h3 className="text-xl font-display font-bold uppercase leading-tight"
              style={{
                color: done ? "rgba(255,255,255,0.3)" : "white",
                textDecoration: done ? "line-through" : "none",
                transition: "all 0.3s ease",
              }}>
              {ex.nome}
            </h3>
          </div>
          {/* Glow line */}
          <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full"
            style={{ background: grupoColor.accent, boxShadow: `0 0 8px ${grupoColor.accent}` }} />
        </div>
      )}

      {/* GIF / Photo image */}
      {ex.imagemUrl && !imgError && !isSvg && (
        <div className="relative overflow-hidden"
          style={{ height: isGif ? 220 : 200 }}>
          {!imgLoaded && (
            <div className="absolute inset-0 shimmer" style={{ background: "rgba(255,255,255,0.04)" }} />
          )}
          <img
            src={ex.imagemUrl} alt={ex.nome}
            className="w-full h-full"
            style={{
              objectFit: isGif ? "contain" : "cover",
              objectPosition: "center",
              filter: done ? "grayscale(0.5) brightness(0.5)" : isGif ? "brightness(1)" : "brightness(0.7)",
              opacity: imgLoaded ? 1 : 0,
              transition: "opacity 0.5s ease, filter 0.4s ease",
              background: isGif ? "rgba(10,15,30,0.95)" : "transparent",
              padding: isGif ? "8px" : "0",
            }}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
          />
          {!isGif && (
            <div className="absolute inset-0"
              style={{ background: "linear-gradient(180deg, transparent 20%, rgba(7,11,20,0.95) 100%)" }} />
          )}
          <div className="absolute bottom-0 left-0 right-0 px-4 pb-3"
            style={{ background: isGif ? "linear-gradient(0deg,rgba(7,11,20,0.9) 0%,transparent 100%)" : "none" }}>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold mb-0.5"
                  style={{ color: "rgba(255,255,255,0.5)" }}>
                  {grupo} {GRUPO_EMOJI[grupo] ?? ""}
                </p>
                <h3 className="text-lg font-display font-bold uppercase text-white leading-tight"
                  style={{ textDecoration: done ? "line-through" : "none", opacity: done ? 0.5 : 1 }}>
                  {ex.nome}
                </h3>
              </div>
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold font-mono ml-3 flex-shrink-0"
                style={{ background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" }}>
                {ex.ordem + 1}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fallback — only for GIF/photo that failed to load */}
      {!isSvg && imgError && (
        <div className="px-5 pt-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: grupoColor.bg, border: `1px solid ${grupoColor.accent}33` }}>
            <Dumbbell className="w-5 h-5" style={{ color: grupoColor.accent }} />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: grupoColor.accent }}>
              {grupo} {GRUPO_EMOJI[grupo] ?? ""}
            </p>
            <p className="font-semibold text-white/85 font-display text-lg uppercase">{ex.nome}</p>
          </div>
        </div>
      )}

      {/* Stats + check */}
      <div className="px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-5">
          {[
            { label: "SÉRIES", value: ex.series },
            { label: "REPS", value: ex.repeticoes },
            ...(ex.carga ? [{ label: "CARGA", value: ex.carga }] : []),
          ].map(({ label, value }, i) => (
            <div key={i} className="text-center">
              <p className="text-2xl font-display font-bold leading-none"
                style={{ color: done ? "rgba(255,255,255,0.3)" : "white", transition: "color 0.3s ease" }}>
                {value}
              </p>
              <p className="text-[9px] uppercase tracking-widest mt-0.5"
                style={{ color: "rgba(255,255,255,0.25)" }}>{label}</p>
            </div>
          ))}
        </div>

        <button onClick={handleToggle} disabled={disabled}
          className="relative w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-200 active:scale-90 select-none"
          style={{
            background: done ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)",
            border: `1px solid ${done ? "rgba(34,197,94,0.35)" : "rgba(255,255,255,0.1)"}`,
            boxShadow: done ? "0 0 25px rgba(34,197,94,0.25)" : "none",
            transform: justChecked ? "scale(1.3)" : "scale(1)",
            transition: "transform 0.2s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease, box-shadow 0.3s ease",
          }}>
          {done
            ? <CheckCircle2 className="w-7 h-7 text-green-400"
                style={{ filter: "drop-shadow(0 0 6px rgba(34,197,94,0.6))" }} />
            : <Circle className="w-7 h-7" style={{ color: "rgba(255,255,255,0.2)" }} />}
        </button>
      </div>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────── */
export default function TreinoHoje({ perfilId }: { perfilId: number }) {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const diaId = params.get("dia") ? Number(params.get("dia")) : undefined;
  const isSpecific = !!diaId;

  const { data, isLoading } = useTreinoHoje(perfilId, diaId);
  const concluirEx = useConcluirExercicio(perfilId);
  const desconcluirEx = useDesconcluirExercicio(perfilId);
  const concluirTreino = useConcluirTreino(perfilId);

  const exercicios = data?.exercicios ?? [];
  const concluidos = data?.concluidos ?? [];
  const treinoDia = data?.treinoDia;
  const totalDone = concluidos.length;
  const totalEx = exercicios.length;
  const tudo = totalEx > 0 && totalDone === totalEx;

  const [showConfetti, setShowConfetti] = useState(false);
  const prevDone = useRef(totalDone);

  useEffect(() => {
    if (tudo && totalDone > prevDone.current) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
    }
    prevDone.current = totalDone;
  }, [totalDone, tudo]);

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
        <div className="space-y-3 w-full px-5 max-w-lg mx-auto">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-56 rounded-3xl shimmer"
              style={{ background: "rgba(255,255,255,0.04)", animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      </div>
    );
  }

  const progresso = totalEx > 0 ? Math.round((totalDone / totalEx) * 100) : 0;

  return (
    <div className="min-h-[100dvh] mesh-bg pb-28">
      {showConfetti && <ConfettiBurst />}

      {/* Sticky header */}
      <div className="sticky top-0 z-40 px-5 h-16 flex items-center justify-between"
        style={{
          background: "rgba(7,11,20,0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}>
        <button onClick={() => setLocation(`/perfil/${perfilId}`)}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-90"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <ArrowLeft className="w-4 h-4 text-white/60" />
        </button>
        <div className="text-center">
          <p className="text-[10px] text-white/30 uppercase tracking-widest">
            {isSpecific ? "Treino Selecionado" : "Treino de Hoje"}
          </p>
          {treinoDia && <p className="text-sm font-semibold text-white leading-tight">{treinoDia.nome}</p>}
        </div>
        <div className="text-right">
          <p className="text-sm font-display font-bold leading-none"
            style={{ color: tudo ? "#22c55e" : "#60a5fa" }}>{progresso}%</p>
          <p className="text-[9px] text-white/25 mt-0.5">concluído</p>
        </div>
      </div>

      <div className="px-5 pt-4 max-w-lg mx-auto space-y-4">
        {/* Hero card */}
        <div className="rounded-3xl p-5 flex items-center gap-5 animate-slide-up"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="relative flex-shrink-0">
            <ProgressRing done={totalDone} total={totalEx} size={90} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-display font-bold leading-none"
                style={{ color: tudo ? "#22c55e" : "#3b82f6" }}>{totalDone}</span>
              <span className="text-[10px] text-white/30 leading-none">/{totalEx}</span>
            </div>
          </div>
          <div>
            {treinoDia && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl mb-2"
                style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
                <Zap className="w-3 h-3 text-blue-400" />
                <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                  Treino {treinoDia.letra}
                </span>
              </div>
            )}
            <h1 className="text-2xl font-display font-bold uppercase text-white tracking-tight leading-none">
              {treinoDia?.nome ?? "Nenhum treino"}
            </h1>
            <p className="text-sm text-white/35 mt-1">
              {totalEx} exercícios {totalDone > 0 && `· ${totalDone} concluídos`}
            </p>
          </div>
        </div>

        {/* Celebration */}
        {tudo && (
          <div className="rounded-3xl p-5 text-center relative overflow-hidden slide-delay-1"
            style={{
              background: "rgba(34,197,94,0.08)",
              border: "1px solid rgba(34,197,94,0.25)",
              boxShadow: "0 0 50px rgba(34,197,94,0.1)",
            }}>
            <div className="absolute inset-0"
              style={{ background: "radial-gradient(ellipse at 50% 0%,rgba(34,197,94,0.15) 0%,transparent 70%)" }} />
            <Trophy className="w-10 h-10 mx-auto mb-2 text-yellow-400 animate-float"
              style={{ filter: "drop-shadow(0 0 12px rgba(250,204,21,0.6))" }} />
            <p className="font-display text-2xl font-bold uppercase text-green-300">Treino Concluído!</p>
            <p className="text-sm mt-1" style={{ color: "rgba(74,222,128,0.6)" }}>
              Parabéns! Mais um dia de evolução! 💪
            </p>
          </div>
        )}

        {/* Exercise cards */}
        {exercicios.length > 0 ? (
          exercicios.map((ex, i) => (
            <ExCard key={ex.id} ex={ex} done={concluidos.includes(ex.id)}
              onToggle={toggle}
              disabled={concluirEx.isPending || desconcluirEx.isPending}
              index={i}
            />
          ))
        ) : (
          <div className="text-center py-16">
            <Dumbbell className="w-10 h-10 mx-auto mb-3 text-white/15" />
            <p className="text-white/35">Nenhum exercício encontrado.</p>
          </div>
        )}
      </div>

      <BottomNav perfilId={perfilId} />
    </div>
  );
}
