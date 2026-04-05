import { useListarAlunos, useBuscarStats } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Users, ClipboardList, CheckCircle2, UserPlus, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: alunos, isLoading: loadingAlunos } = useListarAlunos();
  const { data: stats, isLoading: loadingStats } = useBuscarStats();

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display uppercase tracking-tight">Painel de Controle</h1>
          <p className="text-muted-foreground">Visão geral dos seus alunos e treinos.</p>
        </div>
        <Link href="/admin/alunos/novo" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-4 py-2" data-testid="btn-novo-aluno">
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
            {loadingStats ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold font-display">{stats?.totalAlunos || 0}</div>}
          </CardContent>
        </Card>
        
        <Card className="border-l-4 border-l-secondary" data-testid="stat-treinos">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Treinos Criados</CardTitle>
            <ClipboardList className="w-4 h-4 text-secondary" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold font-display">{stats?.totalTreinos || 0}</div>}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500" data-testid="stat-concluidos">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Exercícios Hoje</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {loadingStats ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold font-display">{stats?.exerciciosConcluidos || 0}</div>}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-display uppercase tracking-tight">Seus Alunos</h2>
        
        {loadingAlunos ? (
          <div className="space-y-2">
            {[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full rounded-md" />)}
          </div>
        ) : alunos?.length === 0 ? (
          <Card className="bg-muted/50 border-dashed">
            <CardContent className="flex flex-col items-center justify-center h-40 text-center space-y-4">
              <p className="text-muted-foreground">Nenhum aluno cadastrado ainda.</p>
              <Link href="/admin/alunos/novo" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
                <UserPlus className="w-4 h-4" /> Cadastrar Primeiro Aluno
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alunos?.map(aluno => (
              <Link key={aluno.id} href={`/admin/alunos/${aluno.id}`} className="group block" data-testid={`card-aluno-${aluno.id}`}>
                <Card className="transition-all hover:border-primary hover:shadow-md cursor-pointer h-full">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg leading-none mb-1">{aluno.nome}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-1">{aluno.objetivo}</p>
                      </div>
                      <div className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-mono font-bold">
                        {aluno.codigo}
                      </div>
                    </div>
                    <div className="flex items-center text-sm text-primary font-medium group-hover:underline">
                      Ver Ficha <ChevronRight className="w-4 h-4 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
