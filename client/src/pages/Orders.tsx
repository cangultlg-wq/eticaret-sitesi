import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Package, AlertCircle } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Orders() {
  const { isAuthenticated } = useAuth();

  const { data: orders = [], isLoading } = trpc.order.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <a href={getLoginUrl()}>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded">
            Login
          </button>
        </a>
      </div>
    );
  }

  const orderList = orders || [];

  return (
    <div className="flex min-h-screen bg-background">
      <UserSidebar />

      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8">
          <h1 className="text-4xl font-bold mb-8">My Orders</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded w-1/3 mb-2" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : orderList.length === 0 ? (
            <Card className="border-2">
              <CardContent className="p-12 text-center">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="h-16 w-16 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">
                  You haven't placed any orders yet
                </p>
                <a href="/products">
                  <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                    Start Shopping
                  </button>
                </a>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {orderList.map((order: any) => (
                <Card key={order.id} className="border-2">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5" />
                        Order #{String(order.id).padStart(1, '0')}
                      </CardTitle>
                      <Badge
                        variant={
                          order.status === "completed"
                            ? "default"
                            : order.status === "pending"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {order.status === "completed"
                          ? "Completed"
                          : order.status === "pending"
                          ? "Pending"
                          : "Cancelled"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-semibold">
                          {new Date(order.createdAt).toLocaleDateString("en-US")}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Amount</p>
                        <p className="font-semibold text-primary">
                          ${parseFloat(order.totalAmount).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Product Code</p>
                        <p className="font-semibold">
                          {order.productCode || "Not sent yet"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <p className="font-semibold capitalize">{order.status}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
