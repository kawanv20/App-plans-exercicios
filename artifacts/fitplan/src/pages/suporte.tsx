import { AdminLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, MessageCircle, Dumbbell, Zap, Users, QrCode } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    categoria: "Alunos",
    icon: Users,
    perguntas: [
      {
        q: "Como cadastrar um novo aluno?",
        a: 'Acesse o painel de controle e clique em "Novo Aluno". Preencha o nome, objetivo e observacoes do aluno. Voce pode montar a ficha de treino manualmente ou usar o botao "Gerar com IA" para que a inteligencia artificial crie um plano completo automaticamente.',
      },
      {
        q: "Como o aluno acessa o treino dele?",
        a: "Cada aluno recebe um codigo unico de 6 caracteres. Ele deve acessar o site e digitar esse codigo na tela inicial. Voce tambem pode compartilhar o link direto no formato: seusite.com/treino/CODIGO.",
      },
      {
        q: "Posso ter varios treinos (A, B, C) para o mesmo aluno?",
        a: "Sim. Na ficha do aluno voce pode criar multiplos treinos (Treino A, Treino B, Treino C...). O aluno verá abas para alternar entre eles. Voce escolhe qual treino fica ativo clicando na estrela.",
      },
    ],
  },
  {
    categoria: "Treinos com IA",
    icon: Zap,
    perguntas: [
      {
        q: "Como funciona a geracao de treino com IA?",
        a: 'Ao cadastrar um novo aluno, clique em "Gerar com IA" na secao de treino. Preencha o nivel do aluno, quantos dias por semana ele pode treinar e quais equipamentos estao disponiveis. A IA cria um plano completo com exercicios, series, repeticoes, cargas sugeridas e dicas de execucao.',
      },
      {
        q: "A IA gera mais de um treino (A/B/C)?",
        a: "Sim. Se o aluno treina 3 dias por semana, a IA gera 3 treinos (A, B, C). Se treina 4 dias, gera 4 treinos (A, B, C, D). Todos sao importados de uma vez para a ficha do aluno.",
      },
      {
        q: "Posso editar os treinos gerados pela IA?",
        a: "Claro. Apos a geracao, todos os exercicios ficam editaveis nos campos do formulario. Voce tem controle total para ajustar ou remover qualquer exercicio antes de salvar.",
      },
    ],
  },
  {
    categoria: "Exercicios",
    icon: Dumbbell,
    perguntas: [
      {
        q: "Como adicionar um video ao exercicio?",
        a: "Em cada exercicio ha um campo para link de video (YouTube, Instagram ou qualquer URL). Quando o aluno ver o treino no celular, aparecera um botao para abrir o video direto no navegador.",
      },
      {
        q: "O aluno consegue marcar os exercicios como concluidos?",
        a: "Sim. Na tela de treino do aluno, cada exercicio tem um botao para marcar como feito. Exercicios concluidos ficam marcados visualmente. O progresso e registrado e voce ve no painel quantos exercicios foram feitos hoje.",
      },
    ],
  },
  {
    categoria: "Acesso e Codigos",
    icon: QrCode,
    perguntas: [
      {
        q: "O codigo do aluno pode ser mudado?",
        a: "O codigo e gerado automaticamente no cadastro e nao pode ser alterado para garantir que os links compartilhados continuem funcionando.",
      },
      {
        q: "O aluno precisa criar uma conta ou senha?",
        a: "Nao. O acesso e feito apenas pelo codigo. Isso elimina fricao — o aluno abre o link e ja ve o treino, sem precisar de login ou senha.",
      },
    ],
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border/50 last:border-0">
      <button
        className="w-full flex items-center justify-between py-4 text-left text-sm font-medium hover:text-primary transition-colors gap-4"
        onClick={() => setOpen(!open)}
        data-testid="faq-item"
      >
        <span>{q}</span>
        <ChevronDown className={`w-4 h-4 flex-shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</p>
      )}
    </div>
  );
}

export default function Suporte() {
  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-display uppercase tracking-tight mb-2">Central de Suporte</h1>
          <p className="text-muted-foreground">Tire suas duvidas sobre o FitPlan. Se nao encontrar o que precisa, fale direto pelo WhatsApp.</p>
        </div>

        <div className="space-y-6 mb-10">
          {faqs.map(({ categoria, icon: Icon, perguntas }) => (
            <Card key={categoria}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-display uppercase tracking-wider flex items-center gap-2">
                  <Icon className="w-4 h-4 text-primary" />
                  {categoria}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {perguntas.map((item) => (
                  <FaqItem key={item.q} q={item.q} a={item.a} />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6 flex flex-col md:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="font-semibold mb-1">Precisa de ajuda personalizada?</h3>
              <p className="text-sm text-muted-foreground">Entre em contato pelo WhatsApp. Respondemos em ate 24 horas.</p>
            </div>
            <a
              href="https://wa.me/5571999999999?text=Ola!%20Preciso%20de%20ajuda%20com%20o%20FitPlan."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium bg-primary text-primary-foreground h-10 px-6 hover:bg-primary/90 transition-colors flex-shrink-0"
              data-testid="btn-whatsapp"
            >
              Falar no WhatsApp
            </a>
          </CardContent>
        </Card>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Versao", value: "1.0 MVP" },
            { label: "Suporte", value: "WhatsApp" },
            { label: "Disponibilidade", value: "24/7" },
          ].map(({ label, value }) => (
            <Card key={label} className="bg-muted/30">
              <CardContent className="p-4 text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
                <Badge variant="secondary" className="font-mono">{value}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
