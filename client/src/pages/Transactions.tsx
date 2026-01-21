import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Trash2, Edit2, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Transactions() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [filterType, setFilterType] = useState<"income" | "expense" | undefined>(undefined);
  const [filterCategory, setFilterCategory] = useState<number | undefined>(undefined);

  const { data: transactions, isLoading: transLoading } = trpc.transactions.list.useQuery(
    {
      type: filterType,
      categoryId: filterCategory,
    },
    { enabled: !!user }
  );

  const { data: categories } = trpc.categories.list.useQuery(undefined, { enabled: !!user });

  const deleteTransaction = trpc.transactions.delete.useMutation({
    onSuccess: () => {
      trpc.useUtils().transactions.list.invalidate();
      trpc.useUtils().dashboard.summary.invalidate();
    },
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
        <p className="text-muted-foreground">Faça login para acessar suas transações</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Transações</h1>
            <p className="text-muted-foreground">Gerencie todas as suas transações financeiras</p>
          </div>
          <Button onClick={() => navigate("/transactions/new")} className="bg-primary hover:bg-primary/90 mt-4 md:mt-0">
            <Plus className="w-4 h-4 mr-2" />
            Nova Transação
          </Button>
        </div>

        <Card className="border-0 shadow-lg mb-8">
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Tipo</label>
                <Select value={filterType || ""} onValueChange={(v) => setFilterType(v as "income" | "expense" | undefined)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos os tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos os tipos</SelectItem>
                    <SelectItem value="income">Receita</SelectItem>
                    <SelectItem value="expense">Despesa</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground mb-2 block">Categoria</label>
                <Select value={filterCategory?.toString() || ""} onValueChange={(v) => setFilterCategory(v ? parseInt(v) : undefined)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todas as categorias" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todas as categorias</SelectItem>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilterType(undefined);
                    setFilterCategory(undefined);
                  }}
                  className="w-full"
                >
                  Limpar Filtros
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Histórico de Transações</CardTitle>
          </CardHeader>
          <CardContent>
            {transLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="animate-spin w-6 h-6 text-primary" />
              </div>
            ) : transactions && transactions.length > 0 ? (
              <div className="space-y-3">
                {transactions.map((transaction) => {
                  const category = categories?.find((c) => c.id === transaction.categoryId);
                  const isIncome = transaction.type === "income";

                  return (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: category?.color || "#3B82F6" }}
                        >
                          {isIncome ? (
                            <ArrowDownLeft className="w-5 h-5 text-white" />
                          ) : (
                            <ArrowUpRight className="w-5 h-5 text-white" />
                          )}
                        </div>

                        <div className="flex-1">
                          <p className="font-medium text-foreground">{category?.name || "Sem categoria"}</p>
                          <p className="text-sm text-muted-foreground">{transaction.description || "Sem descrição"}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className={`font-semibold text-lg ${isIncome ? "text-green-600" : "text-red-600"}`}>
                            {isIncome ? "+" : "-"} {formatCurrency(transaction.amount)}
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDate(transaction.date)}</p>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive/80"
                            onClick={() => deleteTransaction.mutate({ id: transaction.id })}
                            disabled={deleteTransaction.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">Nenhuma transação encontrada</p>
                <Button onClick={() => navigate("/transactions/new")} className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Primeira Transação
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
