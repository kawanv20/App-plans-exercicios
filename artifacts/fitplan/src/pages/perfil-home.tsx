import { useState } from "react";
import { useLocation } from "wouter";
import { usePerfil, useTreinoHoje, useStats, type TreinoDia } from "@/lib/api";
import BottomNav from "@/components/bottom-nav";
import { Dumbbell, Flame, ChevronRight, Trophy, ArrowLeft, Calendar, Zap } from "lucide-react";

const DIAS_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const COR_GRADIENT: Record<string, string> = {
  blue: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
  violet: "linear-gradient(135deg, #6d28d9, #8b5cf6)",
  emerald: "linear-gradient(135deg, #047857, #10b981)",
  rose: "linear-gradient(135deg, #be123c, #f43f5e)",
};
const COR_GLOW: Record<string, string> = {
  blue: "rgba(59,130,246,0.25)",
  violet: "rgba(139,92,246,0.25)",
  emerald: "rgba(16,185,129,0.25)",
  rose: "rgba(244,63,94,0.25)",
};

function ProgressRing({ value, max, size = 80, color = "#3b82f6" }: { value: number; max: number; size?: number; color?: string }) {
  const stroke = 6;
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(value, max) / max) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${color})` }}
      />
    </svg>
  );
}

/* ─── Clickable Workout Day Card ─────────────────────────────── */
function WorkoutDayCard({
  t, grad, glow, isHoje, index, onClick
}: {
  t: TreinoDia; grad: string; glow: string;
  isHoje: boolean; index: number; onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={() => setPressed(false)}
      className="w-full text-left"
      style={{
        animation: `slide-up 0.3s ease-out ${index * 0.05 + 0.1}s both`,
      }}
    >
      <div
        className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
        style={{
          background: isHoje
            ? "rgba(59,130,246,0.1)"
            : hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)",
          border: `1px solid ${isHoje ? "rgba(59,130,246,0.25)" : hovered ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)"}`,
          boxShadow: isHoje ? `0 0 20px ${glow}` : hovered ? "0 4px 20px rgba(0,0,0,0.3)" : "none",
          transform: pressed ? "scale(0.98)" : hovered ? "scale(1.01) translateX(2px)" : "scale(1)",
          transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        {/* Letter badge */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 font-display"
          style={{
            background: grad, color: "white",
            boxShadow: hovered || isHoje ? `0 0 16px ${glow}` : "none",
            transition: "box-shadow 0.2s ease",
          }}
        >
          {t.letra}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-tight"
            style={{ color: isHoje ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.75)" }}>
            {t.nome}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.28)" }}>
              {t.exercicios.length} exercícios
            </p>
            {isHoje && (
              <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider"
                style={{ background: "rgba(59,130,246,0.2)", color: "#60a5fa" }}>
                <Zap className="w-2.5 h-2.5" /> Hoje
              </span>
            )}
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight className="w-4 h-4 flex-shrink-0"
          style={{
            color: isHoje ? "#60a5fa" : "rgba(255,255,255,0.2)",
            transform: hovered ? "translateX(3px)" : "translateX(0)",
            transition: "transform 0.2s ease",
          }}
        />
      </div>
    </button>
  );
}

export default function PerfilHome({ id }: { id: number }) {
  const [, setLocation] = useLocation();
  const { data: perfil, isLoading: loadingPerfil } = usePerfil(id);
  const { data: hoje } = useTreinoHoje(id);
  const { data: stats } = useStats(id);

  if (loadingPerfil) {
    return (
      <div className="min-h-[100dvh] mesh-bg flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!perfil) return null;

  const grad = COR_GRADIENT[perfil.cor] ?? COR_GRADIENT.blue;
  const glow = COR_GLOW[perfil.cor] ?? COR_GLOW.blue;
  const initials = perfil.nome.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const hora = new Date().getHours();
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
  const primeiroNome = perfil.nome.split(" ")[0];

  const treinosSemana = stats?.diasTreinadosSemana ?? [];
  const totalMeta = perfil.diasPorSemana;
  const totalFeitos = stats?.treinosSemana ?? 0;
  const streak = stats?.streak ?? 0;

  const dias = Array.from({ length: 7 }, (_, i) => i);

  return (
    <div className="min-h-[100dvh] mesh-bg pb-28">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 flex items-center justify-between">
        <button onClick={() => setLocation("/")} className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <ArrowLeft className="w-4 h-4 text-white/50" />
        </button>
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white" style={{ background: grad, boxShadow: `0 0 16px ${glow}` }}>
          {initials}
        </div>
      </div>

      <div className="px-5 max-w-lg mx-auto space-y-5">
        {/* Greeting */}
        <div className="animate-slide-up">
          <p className="text-white/40 text-sm">{saudacao},</p>
          <h1 className="text-4xl font-display font-bold uppercase tracking-tight text-white leading-none">{primeiroNome}</h1>
          {perfil.objetivo && <p className="text-sm text-white/35 mt-1">{perfil.objetivo}</p>}
        </div>

        {/* Streak + Week progress */}
        <div className="grid grid-cols-2 gap-3 slide-delay-1">
          <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "rgba(251,191,36,0.15)", border: "1px solid rgba(251,191,36,0.25)" }}>
              <Flame className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/30 font-semibold">Sequência</p>
              <p className="text-3xl font-display font-bold text-white leading-none">{streak}</p>
              <p className="text-xs text-white/30">{streak === 1 ? "dia" : "dias"}</p>
            </div>
          </div>
          <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <p className="text-[10px] uppercase tracking-widest text-white/30 font-semibold mb-3">Esta semana</p>
            <div className="flex items-center justify-between">
              {dias.map(d => {
                const treinouNesseDia = treinosSemana.includes(d);
                const isHoje = d === new Date().getDay();
                return (
                  <div key={d} className="flex flex-col items-center gap-1">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold transition-all"
                      style={{
                        background: treinouNesseDia ? grad : isHoje ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.04)",
                        boxShadow: treinouNesseDia ? `0 0 10px ${glow}` : "none",
                        border: isHoje && !treinouNesseDia ? "1px solid rgba(255,255,255,0.2)" : "none",
                        color: treinouNesseDia ? "white" : "rgba(255,255,255,0.3)",
                      }}
                    >
                      {DIAS_PT[d][0]}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 stat-bar">
              <div className="stat-bar-fill progress-bar" style={{ width: `${(totalFeitos / totalMeta) * 100}%` }} />
            </div>
            <p className="text-xs text-white/30 mt-1">{totalFeitos}/{totalMeta} treinos</p>
          </div>
        </div>

        {/* Today's workout CTA */}
        <div className="slide-delay-2">
          {hoje?.treinoDia ? (
            <button
              onClick={() => setLocation(`/perfil/${id}/treino`)}
              className="w-full rounded-3xl overflow-hidden relative text-left group"
              style={{ background: grad, boxShadow: `0 0 50px ${glow}, 0 8px 30px rgba(0,0,0,0.3)` }}
            >
              <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%)" }} />
              <div className="relative p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-white/70 text-xs uppercase tracking-widest font-semibold mb-1">
                      {hoje.jaFeitoHoje ? "Treino de Hoje — Concluído" : "Treino de Hoje"}
                    </p>
                    <h2 className="text-3xl font-display font-bold uppercase text-white tracking-tight leading-none">
                      Treino {hoje.treinoDia.letra}
                    </h2>
                    <p className="text-white/70 text-sm mt-1">{hoje.treinoDia.nome}</p>
                  </div>
                  <div className="relative w-16 h-16">
                    <ProgressRing
                      value={hoje.concluidos.length}
                      max={hoje.exercicios.length || 1}
                      size={64}
                      color={hoje.jaFeitoHoje ? "#22c55e" : "rgba(255,255,255,0.9)"}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-white">
                        {hoje.exercicios.length > 0 ? Math.round((hoje.concluidos.length / hoje.exercicios.length) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-white/60 text-sm">{hoje.exercicios.length} exercícios · {hoje.concluidos.length} feitos</p>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white group-hover:translate-x-1 transition-transform">
                    {hoje.jaFeitoHoje ? "Ver treino" : "Iniciar treino"}
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
              {hoje.jaFeitoHoje && (
                <div className="absolute top-4 right-4">
                  <Trophy className="w-5 h-5 text-yellow-300" style={{ filter: "drop-shadow(0 0 6px rgba(250,204,21,0.6))" }} />
                </div>
              )}
            </button>
          ) : (
            <div className="rounded-3xl p-6 text-center" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderStyle: "dashed" }}>
              <Calendar className="w-8 h-8 mx-auto mb-2 text-white/20" />
              <p className="text-white/40">Nenhum treino configurado</p>
            </div>
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 slide-delay-3">
          {[
            { label: "Total de Treinos", value: stats?.totalTreinos ?? 0, suffix: "" },
            { label: "Esta Semana", value: stats?.treinosSemana ?? 0, suffix: "" },
            { label: "Frequência", value: perfil.diasPorSemana, suffix: "×/sem" },
          ].map(({ label, value, suffix }) => (
            <div key={label} className="rounded-2xl p-4 text-center" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <p className="text-2xl font-display font-bold text-white">{value}<span className="text-sm font-sans font-normal text-white/40">{suffix}</span></p>
              <p className="text-[10px] text-white/30 mt-0.5 leading-tight">{label}</p>
            </div>
          ))}
        </div>

        {/* Plano de treino — CLICÁVEL */}
        {perfil.treinosDia && perfil.treinosDia.length > 0 && (
          <div className="slide-delay-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs uppercase tracking-widest text-white/30 font-semibold">Plano de Treino</p>
              <span className="text-[10px] text-white/25">{perfil.diasPorSemana}× por semana</span>
            </div>
            <div className="space-y-2">
              {perfil.treinosDia.map((t, idx) => {
                const isHoje = hoje?.treinoDia?.id === t.id;
                return (
                  <WorkoutDayCard
                    key={t.id} t={t} grad={grad} glow={glow}
                    isHoje={isHoje} index={idx}
                    onClick={() => setLocation(`/perfil/${id}/treino?dia=${t.id}`)}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      <BottomNav perfilId={id} />
    </div>
  );
}
