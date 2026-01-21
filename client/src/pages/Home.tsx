import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Loader2, TrendingUp, BarChart3, Lock, Zap } from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  if (user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6 md:p-8">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-8 h-8 text-primary" />
          <span className="text-2xl font-bold text-foreground">Minhas Finanças</span>
        </div>
        <Button asChild>
          <a href={getLoginUrl()}>Entrar</a>
        </Button>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
                Controle suas finanças com elegância
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Um sistema completo e intuitivo para gerenciar receitas, despesas e alcançar seus objetivos financeiros.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                <a href={getLoginUrl()}>Começar Agora</a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#features">Saiba Mais</a>
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 pt-8 border-t border-border">
              <div>
                <div className="text-3xl font-bold text-primary">100%</div>
                <p className="text-sm text-muted-foreground">Seguro e Privado</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">Grátis</div>
                <p className="text-sm text-muted-foreground">Sem Taxas Ocultas</p>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="hidden md:flex items-center justify-center">
            <div className="relative w-full max-w-md h-96 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-3xl shadow-2xl flex items-center justify-center">
              <div className="text-center text-white">
                <BarChart3 className="w-24 h-24 mx-auto mb-4 opacity-80" />
                <p className="text-lg font-semibold">Visualize seus dados</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="bg-card py-20 md:py-32">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <h2 className="text-4xl font-bold text-center text-foreground mb-16">Funcionalidades Principais</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="space-y-4 p-8 rounded-2xl bg-background border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Dashboard Elegante</h3>
              <p className="text-muted-foreground">
                Visualize seu saldo, receitas e despesas em um dashboard limpo e profissional.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="space-y-4 p-8 rounded-2xl bg-background border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Categorias Personalizáveis</h3>
              <p className="text-muted-foreground">
                Crie e organize suas próprias categorias com cores e ícones personalizados.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="space-y-4 p-8 rounded-2xl bg-background border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Gráficos e Relatórios</h3>
              <p className="text-muted-foreground">
                Analise seus gastos com gráficos visuais e relatórios detalhados por período.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-gradient-to-r from-primary to-indigo-600">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Pronto para controlar suas finanças?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Comece agora e descubra como é fácil gerenciar seu dinheiro com elegância.
          </p>
          <Button asChild size="lg" className="bg-white text-primary hover:bg-blue-50">
            <a href={getLoginUrl()}>Entrar Agora</a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-4 md:px-8 text-center text-muted-foreground">
          <p>© 2026 Minhas Finanças. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
