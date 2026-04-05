import { useState } from "react";
import { useLocation } from "wouter";
import { usePerfis, useCriarPerfil, type Perfil } from "@/lib/api";
import { Dumbbell, Plus, X, ChevronRight, Zap, Target } from "lucide-react";

const CORES = ["blue", "violet", "emerald", "rose"];
const COR_GRADIENT: Record<string, string> = {
  blue: "linear-gradient(135deg, #1d4ed8, #3b82f6, #60a5fa)",
  violet: "linear-gradient(135deg, #6d28d9, #8b5cf6, #a78bfa)",
  emerald: "linear-gradient(135deg, #047857, #10b981, #34d399)",
  rose: "linear-gradient(135deg, #be123c, #f43f5e, #fb7185)",
};
const COR_GLOW: Record<string, string> = {
  blue: "rgba(59,130,246,0.3)",
  violet: "rgba(139,92,246,0.3)",
  emerald: "rgba(16,185,129,0.3)",
  rose: "rgba(244,63,94,0.3)",
};

function ProfileCard({ perfil, onClick }: { perfil: Perfil; onClick: () => void }) {
  const grad = COR_GRADIENT[perfil.cor] ?? COR_GRADIENT.blue;
  const glow = COR_GLOW[perfil.cor] ?? COR_GLOW.blue;
  const initials = perfil.nome.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-3xl overflow-hidden transition-all duration-300 group relative"
      style={{
        background: "rgba(255,255,255,0.035)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: `0 0 0 0 ${glow}`,
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = `0 0 40px ${glow}, 0 8px 30px rgba(0,0,0,0.3)`;
        (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
        (e.currentTarget as HTMLElement).style.borderColor = `${glow.replace("0.3", "0.4")}`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)";
      }}
    >
      <div className="h-28 relative overflow-hidden" style={{ background: grad }}>
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 30%, rgba(0,0,0,0.5) 100%)" }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl font-display font-bold text-white/20 select-none">{perfil.nome[0]}</span>
        </div>
      </div>
      <div className="p-5 flex items-center gap-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold text-white flex-shrink-0 -mt-10 relative z-10"
          style={{ background: grad, boxShadow: `0 4px 20px ${glow}`, border: "3px solid rgba(11,13,22,1)" }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-display font-bold uppercase tracking-tight text-white leading-none">{perfil.nome}</h2>
          <p className="text-sm text-white/40 mt-0.5 line-clamp-1">{perfil.objetivo || "Sem objetivo definido"}</p>
          <div className="flex items-center gap-1.5 mt-2">
            <Zap className="w-3 h-3 text-yellow-400" />
            <span className="text-xs text-white/30">{perfil.diasPorSemana}× por semana</span>
          </div>
        </div>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center group-hover:translate-x-1 transition-transform" style={{ background: "rgba(255,255,255,0.06)" }}>
          <ChevronRight className="w-4 h-4 text-white/50" />
        </div>
      </div>
    </button>
  );
}

function CreateForm({ onClose }: { onClose: () => void }) {
  const criar = useCriarPerfil();
  const [, setLocation] = useLocation();
  const [nome, setNome] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [cor, setCor] = useState("blue");
  const [dias, setDias] = useState<3 | 5>(3);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    const p = await criar.mutateAsync({ nome: nome.trim(), cor, objetivo: objetivo.trim(), diasPorSemana: dias });
    setLocation(`/perfil/${p.id}`);
  }

  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "12px",
    color: "rgba(255,255,255,0.9)",
    padding: "10px 14px",
    width: "100%",
    fontSize: "14px",
    outline: "none",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}>
      <div className="w-full max-w-sm rounded-3xl p-6 space-y-5 animate-slide-up" style={{ background: "hsl(220,35%,9%)", border: "1px solid rgba(255,255,255,0.1)" }}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-display font-bold uppercase text-white">Novo Perfil</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.06)" }}>
            <X className="w-4 h-4 text-white/50" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-widest font-semibold text-white/35">Nome</label>
            <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: João" style={inputStyle} required />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-widest font-semibold text-white/35">Objetivo</label>
            <input value={objetivo} onChange={e => setObjetivo(e.target.value)} placeholder="Ex: Ganhar massa muscular" style={inputStyle} />
          </div>
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-widest font-semibold text-white/35">Frequência</label>
            <div className="grid grid-cols-2 gap-2">
              {([3, 5] as const).map(d => (
                <button type="button" key={d} onClick={() => setDias(d)}
                  className="py-3 rounded-2xl text-sm font-bold transition-all"
                  style={{
                    background: dias === d ? "linear-gradient(135deg,#2563eb,#3b82f6)" : "rgba(255,255,255,0.05)",
                    border: `1px solid ${dias === d ? "rgba(59,130,246,0.5)" : "rgba(255,255,255,0.07)"}`,
                    color: dias === d ? "white" : "rgba(255,255,255,0.4)",
                    boxShadow: dias === d ? "0 0 20px rgba(59,130,246,0.25)" : "none",
                  }}>
                  {d}× por semana
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-widest font-semibold text-white/35">Cor</label>
            <div className="flex gap-2">
              {CORES.map(c => (
                <button type="button" key={c} onClick={() => setCor(c)}
                  className="w-9 h-9 rounded-xl transition-all"
                  style={{
                    background: COR_GRADIENT[c],
                    boxShadow: cor === c ? `0 0 16px ${COR_GLOW[c]}, 0 0 0 2px white` : "none",
                    transform: cor === c ? "scale(1.1)" : "scale(1)",
                  }}
                />
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={criar.isPending}
            className="w-full py-3.5 rounded-2xl text-sm font-bold text-white btn-blue"
          >
            {criar.isPending ? "Criando..." : "Criar Perfil e Gerar Treino"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Home() {
  const { data: perfis, isLoading } = usePerfis();
  const [, setLocation] = useLocation();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="min-h-[100dvh] mesh-bg flex flex-col">
      <header className="px-6 pt-12 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#2563eb,#60a5fa)", boxShadow: "0 0 20px rgba(59,130,246,0.4)" }}>
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-3xl font-bold uppercase tracking-widest text-white">
            Fit<span className="gradient-text">Plan</span>
          </span>
        </div>
        <p className="text-white/35 text-sm mt-3">Selecione seu perfil para começar</p>
      </header>

      <main className="flex-1 px-6 py-4 space-y-4 max-w-lg mx-auto w-full">
        {isLoading ? (
          <>
            <div className="h-44 rounded-3xl shimmer" style={{ background: "rgba(255,255,255,0.04)" }} />
            <div className="h-44 rounded-3xl shimmer" style={{ background: "rgba(255,255,255,0.04)" }} />
          </>
        ) : perfis?.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-3xl mx-auto mb-5 flex items-center justify-center animate-float" style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
              <Dumbbell className="w-9 h-9" style={{ color: "#60a5fa" }} />
            </div>
            <p className="text-white/50 mb-6">Nenhum perfil ainda.<br />Crie o seu para começar!</p>
            <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white btn-blue">
              <Plus className="w-4 h-4" /> Criar Perfil
            </button>
          </div>
        ) : (
          <>
            {perfis?.map(p => (
              <ProfileCard key={p.id} perfil={p} onClick={() => setLocation(`/perfil/${p.id}`)} />
            ))}
            {(perfis?.length ?? 0) < 4 && (
              <button
                onClick={() => setShowForm(true)}
                className="w-full py-4 rounded-3xl flex items-center justify-center gap-2 text-sm font-medium transition-all"
                style={{ border: "1px dashed rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.3)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(59,130,246,0.3)"; (e.currentTarget as HTMLElement).style.color = "#60a5fa"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.12)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.3)"; }}
              >
                <Plus className="w-4 h-4" /> Adicionar Perfil
              </button>
            )}
          </>
        )}
      </main>

      {showForm && <CreateForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
