import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";

export default function FinancialHistory() {
  const { isAuthenticated } = useAuth();
  const { data: orders = [] } = trpc.order.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <a href={getLoginUrl()}>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded">
            Sign In
          </button>
        </a>
      </div>
    );
  }

  // Convert orders to transactions (orders are outgoing)
  const transactions = orders?.map((order: any) => ({
    id: order.id,
    type: 'expense',
    description: `Order #${String(order.id).padStart(1, '0')}`,
    amount: parseFloat(order.totalAmount),
    createdAt: order.createdAt,
  })) || [];
  
  // Calculate totals
  const totalIncoming = 0; // No incoming transactions in this system
  const totalOutgoing = transactions?.reduce((sum: number, t: any) => sum + t.amount, 0) || 0;

  return (
    <div className="flex min-h-screen bg-background">
      <UserSidebar />

      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8">
          <h1 className="text-4xl font-bold mb-8">Financial History</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Summary Cards */}
            <Card className="border-2 bg-gradient-to-br from-green-500/10 to-green-600/10">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Incoming</p>
                    <p className="text-3xl font-bold text-green-600">${totalIncoming.toFixed(2)}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 bg-gradient-to-br from-red-500/10 to-red-600/10">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Outgoing</p>
                    <p className="text-3xl font-bold text-red-600">${totalOutgoing.toFixed(2)}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                    <TrendingDown className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Transactions List */}
          {transactions.length === 0 ? (
            <Card className="border-2">
              <CardContent className="p-12 text-center">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="h-16 w-16 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">
                  No transactions yet
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full flex items-center justify-center bg-red-500/20">
                          <TrendingDown className="h-5 w-5 text-red-600" />
                        </div>
                        <div>
                          <p className="font-semibold">{transaction.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(transaction.createdAt).toLocaleDateString("tr-TR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg text-red-600">
                          -${transaction.amount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
