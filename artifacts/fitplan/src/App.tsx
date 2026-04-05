import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import PerfilHome from "@/pages/perfil-home";
import TreinoHoje from "@/pages/treino-hoje";
import Progresso from "@/pages/progresso";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 30, retry: 1 } },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/perfil/:id">
        {(p) => <PerfilHome id={Number(p.id)} />}
      </Route>
      <Route path="/perfil/:id/treino">
        {(p) => <TreinoHoje perfilId={Number(p.id)} />}
      </Route>
      <Route path="/perfil/:id/progresso">
        {(p) => <Progresso perfilId={Number(p.id)} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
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
