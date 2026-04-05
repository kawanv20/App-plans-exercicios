import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AdminDashboard from "@/pages/admin-dashboard";
import NovoAluno from "@/pages/novo-aluno";
import DetalheAluno from "@/pages/detalhe-aluno";
import TreinoAluno from "@/pages/treino-aluno";
import Suporte from "@/pages/suporte";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Redirect to="/admin" />
      </Route>
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/alunos/novo" component={NovoAluno} />
      <Route path="/admin/alunos/:id">
        {(params) => <DetalheAluno id={params.id} />}
      </Route>
      <Route path="/treino/:codigo">
        {(params) => <TreinoAluno codigo={params.codigo} />}
      </Route>
      <Route path="/suporte" component={Suporte} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
