import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { formatCurrency } from "@/lib/utils";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();

  const { data: summary, isLoading: summaryLoading } = trpc.dashboard.summary.useQuery(undefined, {
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Minhas Finanças</h1>
          <p className="text-muted-foreground mb-6">Faça login para acessar seu controle financeiro</p>
        </div>
      </div>
    );
  }

  const income = summary?.income || 0;
  const expenses = summary?.expenses || 0;
  const balance = summary?.balance || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Bem-vindo, {user.name || "Usuário"}</h1>
          <p className="text-muted-foreground">Acompanhe suas finanças com elegância e precisão</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Balance Card */}
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Saldo Total</CardTitle>
                <Wallet className="w-5 h-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {formatCurrency(balance)}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Este mês</p>
            </CardContent>
          </Card>

          {/* Income Card */}
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Receitas</CardTitle>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {formatCurrency(income)}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Entradas</p>
            </CardContent>
          </Card>

          {/* Expenses Card */}
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">Despesas</CardTitle>
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">
                {formatCurrency(expenses)}
              </div>
              <p className="text-xs text-muted-foreground mt-2">Saídas</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => navigate("/transactions/new")}
                className="w-full bg-primary hover:bg-primary/90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nova Transação
              </Button>
              <Button
                onClick={() => navigate("/categories")}
                variant="outline"
                className="w-full"
              >
                Gerenciar Categorias
              </Button>
              <Button
                onClick={() => navigate("/transactions")}
                variant="outline"
                className="w-full"
              >
                Ver Histórico
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle>Resumo do Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Receitas</span>
                  <span className="font-semibold text-green-600">{formatCurrency(income)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Despesas</span>
                  <span className="font-semibold text-red-600">{formatCurrency(expenses)}</span>
                </div>
                <div className="border-t pt-4 flex justify-between items-center">
                  <span className="text-sm font-medium">Saldo</span>
                  <span className={`font-bold text-lg ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {formatCurrency(balance)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Info Section */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Dicas Financeiras</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Organize suas despesas por categorias para melhor controle</li>
              <li>✓ Acompanhe seus gastos mensais através dos gráficos</li>
              <li>✓ Crie metas de economia e monitore seu progresso</li>
              <li>✓ Revise regularmente suas transações para identificar padrões</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
