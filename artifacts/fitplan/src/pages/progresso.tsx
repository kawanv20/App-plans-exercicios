import { useState } from "react";
import { useStats, useMetas, useCriarMeta, useAtualizarMeta, useDeletarMeta } from "@/lib/api";
import BottomNav from "@/components/bottom-nav";
import { Trophy, Flame, Target, Plus, Trash2, X, Check, TrendingUp, Calendar, Dumbbell } from "lucide-react";

const CATS = [
  { id: "forca", label: "Força", color: "#f59e0b" },
  { id: "cardio", label: "Cardio", color: "#3b82f6" },
  { id: "corpo", label: "Corpo", color: "#10b981" },
  { id: "habito", label: "Hábito", color: "#8b5cf6" },
];

function catColor(cat: string) {
  return CATS.find(c => c.id === cat)?.color ?? "#3b82f6";
}

function MetaCard({ meta, perfilId }: { meta: any; perfilId: number }) {
  const atualizar = useAtualizarMeta();
  const deletar = useDeletarMeta();
  const [editValue, setEditValue] = useState<string | null>(null);
  const pct = Math.min(Math.round((meta.valorAtual / meta.valorMeta) * 100), 100);
  const color = catColor(meta.categoria);
  const done = pct >= 100;

  async function salvar() {
    if (editValue === null) return;
    await atualizar.mutateAsync({ id: meta.id, valorAtual: Number(editValue) || 0, perfilId });
    setEditValue(null);
  }

  return (
    <div
      className="rounded-2xl p-5 transition-all duration-300"
      style={{
        background: done ? "rgba(34,197,94,0.07)" : "rgba(255,255,255,0.035)",
        border: `1px solid ${done ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.07)"}`,
        boxShadow: done ? "0 0 20px rgba(34,197,94,0.08)" : "none",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-lg" style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>
              {CATS.find(c => c.id === meta.categoria)?.label ?? meta.categoria}
            </span>
            {done && <Check className="w-3.5 h-3.5 text-green-400" />}
          </div>
          <h3 className="font-semibold text-white/85 text-sm">{meta.titulo}</h3>
        </div>
        <button
          onClick={() => deletar.mutate({ id: meta.id, perfilId })}
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ml-2 transition-colors"
          style={{ color: "rgba(255,255,255,0.2)" }}
          onMouseEnter={e => (e.currentTarget.style.color = "#f87171")}
          onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.2)")}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between mb-2">
        {editValue !== null ? (
          <div className="flex items-center gap-2 flex-1">
            <input
              type="number"
              value={editValue}
              onChange={e => setEditValue(e.target.value)}
              onKeyDown={e => e.key === "Enter" && salvar()}
              className="w-20 h-8 rounded-lg px-2 text-sm font-bold text-white text-center"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", outline: "none" }}
              autoFocus
            />
            <span className="text-white/50 text-sm">{meta.unidade}</span>
            <button onClick={salvar} className="ml-1 text-green-400">
              <Check className="w-4 h-4" />
            </button>
            <button onClick={() => setEditValue(null)} className="text-white/30">
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button onClick={() => setEditValue(String(meta.valorAtual))} className="text-left">
            <span className="text-2xl font-display font-bold" style={{ color }}>{meta.valorAtual}</span>
            <span className="text-white/40 text-sm font-normal"> / {meta.valorMeta} {meta.unidade}</span>
          </button>
        )}
        <span className="text-lg font-display font-bold ml-2" style={{ color: done ? "#22c55e" : color }}>{pct}%</span>
      </div>

      <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: done ? "#22c55e" : `linear-gradient(90deg, ${color}99, ${color})`, boxShadow: `0 0 8px ${color}60` }}
        />
      </div>
    </div>
  );
}

function AddMetaModal({ perfilId, onClose }: { perfilId: number; onClose: () => void }) {
  const criar = useCriarMeta(perfilId);
  const [titulo, setTitulo] = useState("");
  const [valorAtual, setValorAtual] = useState("0");
  const [valorMeta, setValorMeta] = useState("");
  const [unidade, setUnidade] = useState("");
  const [categoria, setCategoria] = useState("forca");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo.trim() || !valorMeta) return;
    await criar.mutateAsync({ titulo: titulo.trim(), valorAtual: Number(valorAtual) || 0, valorMeta: Number(valorMeta), unidade: unidade.trim(), categoria });
    onClose();
  }

  const inputStyle = {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px", color: "rgba(255,255,255,0.9)", padding: "10px 14px",
    width: "100%", fontSize: "14px", outline: "none",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}>
      <div className="w-full max-w-sm rounded-3xl p-6 space-y-4 animate-slide-up" style={{ background: "hsl(220,35%,9%)", border: "1px solid rgba(255,255,255,0.1)" }}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-display font-bold uppercase text-white">Nova Meta</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.06)" }}>
            <X className="w-4 h-4 text-white/50" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] uppercase tracking-widest text-white/35 font-semibold">Meta</label>
            <input value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="Ex: Agachar 100kg" style={inputStyle} required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] uppercase tracking-widest text-white/35 font-semibold">Valor atual</label>
              <input type="number" value={valorAtual} onChange={e => setValorAtual(e.target.value)} style={inputStyle} />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] uppercase tracking-widest text-white/35 font-semibold">Objetivo</label>
              <input type="number" value={valorMeta} onChange={e => setValorMeta(e.target.value)} placeholder="100" style={inputStyle} required />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] uppercase tracking-widest text-white/35 font-semibold">Unidade (opcional)</label>
            <input value={unidade} onChange={e => setUnidade(e.target.value)} placeholder="kg, km, min..." style={inputStyle} />
          </div>
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-widest text-white/35 font-semibold">Categoria</label>
            <div className="grid grid-cols-2 gap-2">
              {CATS.map(c => (
                <button type="button" key={c.id} onClick={() => setCategoria(c.id)}
                  className="py-2 rounded-xl text-xs font-bold transition-all"
                  style={{
                    background: categoria === c.id ? `${c.color}20` : "rgba(255,255,255,0.04)",
                    border: `1px solid ${categoria === c.id ? `${c.color}50` : "rgba(255,255,255,0.07)"}`,
                    color: categoria === c.id ? c.color : "rgba(255,255,255,0.4)",
                  }}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={criar.isPending}
            className="w-full py-3 rounded-2xl text-sm font-bold text-white btn-blue">
            {criar.isPending ? "Salvando..." : "Adicionar Meta"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Progresso({ perfilId }: { perfilId: number }) {
  const { data: stats, isLoading: loadingStats } = useStats(perfilId);
  const { data: metas, isLoading: loadingMetas } = useMetas(perfilId);
  const [showAddMeta, setShowAddMeta] = useState(false);

  const streak = stats?.streak ?? 0;
  const total = stats?.totalTreinos ?? 0;
  const semana = stats?.treinosSemana ?? 0;
  const historico = stats?.historico ?? [];

  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().split("T")[0];
  });

  return (
    <div className="min-h-[100dvh] mesh-bg pb-28">
      <div className="px-5 pt-14 pb-4">
        <p className="text-[11px] uppercase tracking-widest text-white/30 mb-1">Seus resultados</p>
        <h1 className="text-4xl font-display font-bold uppercase text-white tracking-tight leading-none">
          Progresso
        </h1>
      </div>

      <div className="px-5 max-w-lg mx-auto space-y-5">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 animate-slide-up">
          {[
            { label: "Sequência", value: streak, suffix: streak === 1 ? "dia" : "dias", icon: Flame, color: "#f59e0b", glow: "rgba(245,158,11,0.2)" },
            { label: "Total", value: total, suffix: "treinos", icon: Trophy, color: "#60a5fa", glow: "rgba(59,130,246,0.2)" },
            { label: "Semana", value: semana, suffix: "treinos", icon: TrendingUp, color: "#10b981", glow: "rgba(16,185,129,0.2)" },
          ].map(({ label, value, suffix, icon: Icon, color, glow }) => (
            <div key={label} className="rounded-2xl p-4 text-center" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", boxShadow: `0 0 20px ${glow}` }}>
              <Icon className="w-4 h-4 mx-auto mb-2" style={{ color }} />
              <p className="text-2xl font-display font-bold" style={{ color }}>{loadingStats ? "–" : value}</p>
              <p className="text-[10px] text-white/30 mt-0.5 leading-tight">{suffix}</p>
              <p className="text-[9px] text-white/20">{label}</p>
            </div>
          ))}
        </div>

        {/* Activity heatmap - last 30 days */}
        <div className="rounded-2xl p-5 slide-delay-1" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-blue-400" />
            <p className="text-xs uppercase tracking-widest font-semibold text-white/40">Últimos 30 dias</p>
          </div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: "repeat(10, 1fr)" }}>
            {last30.map(d => {
              const treinouNesseDia = historico.includes(d);
              const isHoje = d === new Date().toISOString().split("T")[0];
              return (
                <div
                  key={d}
                  title={d}
                  className="aspect-square rounded-md transition-all"
                  style={{
                    background: treinouNesseDia
                      ? "linear-gradient(135deg, #2563eb, #60a5fa)"
                      : isHoje ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)",
                    boxShadow: treinouNesseDia ? "0 0 8px rgba(59,130,246,0.4)" : "none",
                    border: isHoje && !treinouNesseDia ? "1px solid rgba(255,255,255,0.2)" : "none",
                  }}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-3">
            <div className="w-3 h-3 rounded-sm" style={{ background: "rgba(255,255,255,0.05)" }} />
            <span className="text-[10px] text-white/25">Sem treino</span>
            <div className="w-3 h-3 rounded-sm ml-2" style={{ background: "linear-gradient(135deg,#2563eb,#60a5fa)" }} />
            <span className="text-[10px] text-white/25">Treinado</span>
          </div>
        </div>

        {/* Metas */}
        <div className="slide-delay-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-blue-400" />
              <p className="text-xs uppercase tracking-widest font-semibold text-white/40">Metas</p>
            </div>
            <button
              onClick={() => setShowAddMeta(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
              style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", color: "#60a5fa" }}
            >
              <Plus className="w-3.5 h-3.5" /> Nova Meta
            </button>
          </div>

          {loadingMetas ? (
            <div className="h-24 rounded-2xl shimmer" style={{ background: "rgba(255,255,255,0.04)" }} />
          ) : metas?.length === 0 ? (
            <div className="rounded-2xl p-8 text-center" style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.08)" }}>
              <Target className="w-8 h-8 mx-auto mb-2 text-white/15" />
              <p className="text-white/35 text-sm">Nenhuma meta ainda.</p>
              <p className="text-white/20 text-xs mt-1">Defina objetivos para acompanhar seu progresso!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {metas?.map(m => <MetaCard key={m.id} meta={m} perfilId={perfilId} />)}
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="slide-delay-3">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <p className="text-xs uppercase tracking-widest font-semibold text-white/40">Conquistas</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { title: "Primeiro Treino", desc: "Complete seu 1° treino", done: total >= 1, icon: "🏋️" },
              { title: "Semana Completa", desc: "Treine 7 dias seguidos", done: streak >= 7, icon: "🔥" },
              { title: "Consistente", desc: "10 treinos completados", done: total >= 10, icon: "⚡" },
              { title: "Mês Épico", desc: "20 treinos em 30 dias", done: total >= 20, icon: "🏆" },
              { title: "Dedicado", desc: "Sequência de 14 dias", done: streak >= 14, icon: "💪" },
              { title: "Máquina", desc: "50 treinos completados", done: total >= 50, icon: "🤖" },
            ].map(a => (
              <div
                key={a.title}
                className="rounded-2xl p-3 text-center transition-all"
                style={{
                  background: a.done ? "rgba(251,191,36,0.1)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${a.done ? "rgba(251,191,36,0.25)" : "rgba(255,255,255,0.06)"}`,
                  boxShadow: a.done ? "0 0 15px rgba(251,191,36,0.1)" : "none",
                  opacity: a.done ? 1 : 0.45,
                }}
              >
                <div className="text-2xl mb-1">{a.icon}</div>
                <p className="text-[10px] font-bold text-white/80 leading-tight">{a.title}</p>
                <p className="text-[9px] text-white/35 mt-0.5 leading-tight">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showAddMeta && <AddMetaModal perfilId={perfilId} onClose={() => setShowAddMeta(false)} />}
      <BottomNav perfilId={perfilId} />
    </div>
  );
}
