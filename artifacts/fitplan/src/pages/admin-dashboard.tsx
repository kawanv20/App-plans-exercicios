import { useState } from "react";
import { useListarAlunos, useBuscarStats } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Users, ClipboardList, Zap, UserPlus, ChevronRight, Search, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-tight">Painel de Controle</h1>
          <p className="text-muted-foreground">Visao geral dos seus alunos e treinos.</p>
        </div>
        <Link href="/admin/alunos/novo" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-4 py-2" data-testid="btn-novo-aluno">
          <UserPlus className="w-4 h-4" />
          Novo Aluno
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="border-l-4 border-l-primary" data-testid="stat-alunos">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total de Alunos</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold font-display">{stats?.totalAlunos ?? 0}</div>}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-secondary" data-testid="stat-treinos">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Fichas Criadas</CardTitle>
            <ClipboardList className="w-4 h-4 text-secondary" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold font-display">{stats?.totalTreinos ?? 0}</div>}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500" data-testid="stat-concluidos">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Exercicios Hoje</CardTitle>
            <Zap className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold font-display">{stats?.exerciciosConcluidos ?? 0}</div>}
          </CardContent>
        </Card>
      </div>

      {!loadingStats && stats?.alunosQueTrainaramHoje && stats.alunosQueTrainaramHoje.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-display uppercase tracking-tight mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            Treinando Hoje
          </h2>
          <div className="flex flex-wrap gap-2">
            {stats.alunosQueTrainaramHoje.map(a => (
              <Link key={a.id} href={`/admin/alunos/${a.id}`}>
                <div className="flex items-center gap-2 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-full px-3 py-1.5 text-sm" data-testid={`ativo-${a.id}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                  <span className="font-medium text-green-800 dark:text-green-300">{a.nome}</span>
                  <span className="text-xs text-green-600 dark:text-green-500">{a.exerciciosConcluidos} ex</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-display uppercase tracking-tight flex-shrink-0">Seus Alunos</h2>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={busca}
              onChange={e => setBusca(e.target.value)}
              placeholder="Buscar por nome ou codigo..."
              className="pl-9"
              data-testid="input-busca"
            />
          </div>
        </div>

        {loadingAlunos ? (
          <div className="space-y-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-md" />)}
          </div>
        ) : alunosFiltrados.length === 0 && busca ? (
          <Card className="bg-muted/50 border-dashed">
            <CardContent className="flex flex-col items-center justify-center h-24 text-center">
              <p className="text-muted-foreground text-sm">Nenhum aluno encontrado para "{busca}".</p>
            </CardContent>
          </Card>
        ) : alunos?.length === 0 ? (
          <Card className="bg-muted/50 border-dashed">
            <CardContent className="flex flex-col items-center justify-center h-40 text-center space-y-4">
              <p className="text-muted-foreground">Nenhum aluno cadastrado ainda.</p>
              <Link href="/admin/alunos/novo" className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
                <UserPlus className="w-4 h-4" /> Cadastrar Primeiro Aluno
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alunosFiltrados.map(aluno => {
              const treinouHoje = stats?.alunosQueTrainaramHoje?.some(a => a.id === aluno.id);
              return (
                <Link key={aluno.id} href={`/admin/alunos/${aluno.id}`} className="group block" data-testid={`card-aluno-${aluno.id}`}>
                  <Card className={`transition-all hover:border-primary hover:shadow-md cursor-pointer h-full ${treinouHoje ? "border-green-300 dark:border-green-700" : ""}`}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-lg leading-none mb-1">{aluno.nome}</h3>
                            {treinouHoje && <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-1">{aluno.objetivo}</p>
                        </div>
                        <div className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-mono font-bold flex-shrink-0">
                          {aluno.codigo}
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-primary font-medium group-hover:underline">
                        Ver Ficha <ChevronRight className="w-4 h-4 ml-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
