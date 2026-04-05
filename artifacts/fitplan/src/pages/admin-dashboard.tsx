import { useState } from "react";
import { useListarAlunos, useBuscarStats } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Users, ClipboardList, Zap, UserPlus, ChevronRight, Search, CheckCircle2 } from "lucide-react";

function StatCard({ label, value, icon: Icon, color, loading }: {
  label: string; value: number | undefined; icon: React.ElementType;
  color: "orange" | "blue" | "green"; loading: boolean;
}) {
  const colorMap = {
    orange: { glow: "rgba(255,107,0,0.15)", accent: "#ff6b00", border: "rgba(255,107,0,0.2)", bg: "rgba(255,107,0,0.08)" },
    blue: { glow: "rgba(100,150,255,0.15)", accent: "#6496ff", border: "rgba(100,150,255,0.2)", bg: "rgba(100,150,255,0.08)" },
    green: { glow: "rgba(34,197,94,0.15)", accent: "#22c55e", border: "rgba(34,197,94,0.2)", bg: "rgba(34,197,94,0.08)" },
  }[color];

  return (
    <div
      className="relative rounded-2xl overflow-hidden p-6 animate-slide-up"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${colorMap.border}`,
        boxShadow: `0 0 40px ${colorMap.glow}, inset 0 1px 0 rgba(255,255,255,0.06)`,
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-xs uppercase tracking-widest font-semibold" style={{ color: "rgba(255,255,255,0.4)" }}>{label}</p>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: colorMap.bg, border: `1px solid ${colorMap.border}` }}>
          <Icon className="w-4.5 h-4.5" style={{ color: colorMap.accent }} />
        </div>
      </div>
      {loading ? (
        <div className="h-10 w-20 rounded-lg shimmer" style={{ background: "rgba(255,255,255,0.06)" }} />
      ) : (
        <div className="font-display text-5xl font-bold leading-none" style={{ color: colorMap.accent }}>
          {value ?? 0}
        </div>
      )}
      <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, transparent, ${colorMap.accent}, transparent)`, opacity: 0.4 }} />
    </div>
  );
}

function AlunoCard({ aluno, treinouHoje }: { aluno: { id: number; nome: string; objetivo: string; codigo: string }; treinouHoje: boolean }) {
  const initials = aluno.nome.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();

  return (
    <Link href={`/admin/alunos/${aluno.id}`} className="group block" data-testid={`card-aluno-${aluno.id}`}>
      <div
        className="relative rounded-2xl p-5 transition-all duration-300 cursor-pointer overflow-hidden"
        style={{
          background: treinouHoje ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.03)",
          border: `1px solid ${treinouHoje ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.07)"}`,
          boxShadow: treinouHoje ? "0 0 30px rgba(34,197,94,0.08)" : "none",
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.borderColor = treinouHoje ? "rgba(34,197,94,0.35)" : "rgba(255,107,0,0.25)";
          (e.currentTarget as HTMLElement).style.background = treinouHoje ? "rgba(34,197,94,0.09)" : "rgba(255,107,0,0.05)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
          (e.currentTarget as HTMLElement).style.boxShadow = treinouHoje ? "0 0 40px rgba(34,197,94,0.12), 0 8px 30px rgba(0,0,0,0.2)" : "0 0 40px rgba(255,107,0,0.08), 0 8px 30px rgba(0,0,0,0.2)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.borderColor = treinouHoje ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.07)";
          (e.currentTarget as HTMLElement).style.background = treinouHoje ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.03)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
          (e.currentTarget as HTMLElement).style.boxShadow = treinouHoje ? "0 0 30px rgba(34,197,94,0.08)" : "none";
        }}
      >
        <div className="flex items-start gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{
              background: treinouHoje
                ? "linear-gradient(135deg, rgba(34,197,94,0.3), rgba(34,197,94,0.15))"
                : "linear-gradient(135deg, rgba(255,107,0,0.25), rgba(255,107,0,0.1))",
              color: treinouHoje ? "#22c55e" : "#ff6b00",
              border: `1px solid ${treinouHoje ? "rgba(34,197,94,0.3)" : "rgba(255,107,0,0.2)"}`,
            }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-base leading-tight text-white/90">{aluno.nome}</h3>
              {treinouHoje && <CheckCircle2 className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />}
            </div>
            <p className="text-sm text-white/40 line-clamp-1 mt-0.5">{aluno.objetivo}</p>
          </div>
          <div
            className="text-xs font-mono font-bold px-2 py-1 rounded-lg flex-shrink-0"
            style={{ background: "rgba(255,107,0,0.1)", color: "#ff6b00", border: "1px solid rgba(255,107,0,0.15)" }}
          >
            {aluno.codigo}
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs font-medium" style={{ color: "#ff6b00" }}>
          Ver ficha completa
          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}

export default function AdminDashboard() {
  const { data: alunos, isLoading: loadingAlunos } = useListarAlunos();
  const { data: stats, isLoading: loadingStats } = useBuscarStats();
  const [busca, setBusca] = useState("");

  const alunosFiltrados = alunos?.filter(a =>
    a.nome.toLowerCase().includes(busca.toLowerCase()) ||
    a.codigo.toLowerCase().includes(busca.toLowerCase())
  ) ?? [];

  return (
    <AdminLayout>
      <div className="flex items-start justify-between mb-10 gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-white/30 mb-1">Bem-vindo de volta</p>
          <h1 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-tight leading-none text-white">
            Painel de<br />
            <span className="gradient-text">Controle</span>
          </h1>
        </div>
        <Link
          href="/admin/alunos/novo"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 flex-shrink-0"
          style={{
            background: "linear-gradient(135deg, #ff6b00 0%, #ff9a00 100%)",
            boxShadow: "0 0 20px rgba(255,107,0,0.3), 0 4px 12px rgba(255,107,0,0.2)",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 0 30px rgba(255,107,0,0.4), 0 8px 20px rgba(255,107,0,0.25)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 0 20px rgba(255,107,0,0.3), 0 4px 12px rgba(255,107,0,0.2)"; }}
          data-testid="btn-novo-aluno"
        >
          <UserPlus className="w-4 h-4" />
          Novo Aluno
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <StatCard label="Total de Alunos" value={stats?.totalAlunos} icon={Users} color="orange" loading={loadingStats} />
        <StatCard label="Fichas Criadas" value={stats?.totalTreinos} icon={ClipboardList} color="blue" loading={loadingStats} />
        <StatCard label="Exercicios Hoje" value={stats?.exerciciosConcluidos} icon={Zap} color="green" loading={loadingStats} />
      </div>

      {!loadingStats && stats?.alunosQueTrainaramHoje && stats.alunosQueTrainaramHoje.length > 0 && (
        <div className="mb-10">
          <p className="text-xs uppercase tracking-widest text-white/30 mb-3">Treinando Hoje</p>
          <div className="flex flex-wrap gap-2">
            {stats.alunosQueTrainaramHoje.map(a => (
              <Link key={a.id} href={`/admin/alunos/${a.id}`} data-testid={`ativo-${a.id}`}>
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all"
                  style={{
                    background: "rgba(34,197,94,0.08)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    boxShadow: "0 0 20px rgba(34,197,94,0.08)",
                  }}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-glow" />
                  <span className="font-medium text-green-300">{a.nome}</span>
                  <span className="text-xs text-green-500/70 font-mono">{a.exerciciosConcluidos}ex</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/30 mb-0.5">Gerenciar</p>
            <h2 className="text-xl font-display font-bold uppercase tracking-tight text-white">Seus Alunos</h2>
          </div>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
            <Input
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar..."
              className="pl-9 h-9 text-sm"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.8)" }}
              data-testid="input-busca"
            />
          </div>
        </div>

        {loadingAlunos ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-28 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="shimmer w-full h-full rounded-2xl" />
              </div>
            ))}
          </div>
        ) : alunosFiltrados.length === 0 && busca ? (
          <div
            className="rounded-2xl p-8 text-center"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderStyle: "dashed" }}
          >
            <p className="text-white/40 text-sm">Nenhum aluno encontrado para "{busca}".</p>
          </div>
        ) : alunos?.length === 0 ? (
          <div
            className="rounded-2xl p-12 text-center"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderStyle: "dashed" }}
          >
            <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(255,107,0,0.1)", border: "1px solid rgba(255,107,0,0.15)" }}>
              <Users className="w-7 h-7 text-orange-400/60" />
            </div>
            <p className="text-white/40 mb-4">Nenhum aluno cadastrado ainda.</p>
            <Link
              href="/admin/alunos/novo"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
              style={{ background: "linear-gradient(135deg,#ff6b00,#ff9a00)", boxShadow: "0 0 16px rgba(255,107,0,0.25)" }}
            >
              <UserPlus className="w-4 h-4" /> Cadastrar Primeiro Aluno
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alunosFiltrados.map(aluno => {
              const treinouHoje = stats?.alunosQueTrainaramHoje?.some(a => a.id === aluno.id) ?? false;
              return <AlunoCard key={aluno.id} aluno={aluno} treinouHoje={treinouHoje} />;
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
