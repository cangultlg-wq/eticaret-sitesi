import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Package, ShoppingBag, Users, Wallet, ShoppingCart } from "lucide-react";

export default function AdminDashboard() {
  const { data: categories } = trpc.admin.categories.list.useQuery();
  const { data: products } = trpc.admin.products.list.useQuery();
  const { data: users } = trpc.admin.users.list.useQuery();
  const { data: payments } = trpc.admin.payments.list.useQuery();
  // Orders will be fetched from the Orders page
  const orders: any[] = [];

  const pendingPayments = payments?.filter((p) => p.status === "pending").length || 0;
  const totalOrders = orders.length || 0;
  const completedOrders = orders.filter((o: any) => o.status === "completed").length || 0;

  const stats = [
    {
      title: "Total Categories",
      value: categories?.length || 0,
      icon: Package,
      gradient: "from-blue-500 to-blue-600",
    },
    {
      title: "Total Products",
      value: products?.length || 0,
      icon: ShoppingBag,
      gradient: "from-green-500 to-green-600",
    },
    {
      title: "Total Users",
      value: users?.length || 0,
      icon: Users,
      gradient: "from-purple-500 to-purple-600",
    },
    {
      title: "Pending Payments",
      value: pendingPayments,
      icon: Wallet,
      gradient: "from-orange-500 to-orange-600",
    },

  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Overview of your e-commerce platform
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="border-2 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-primary">{stat.value}</p>
                  </div>
                  <div className={`h-14 w-14 rounded-full bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                    <stat.icon className="h-7 w-7 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Products</CardTitle>
            </CardHeader>
            <CardContent>
              {products && products.length > 0 ? (
                <div className="space-y-3">
                  {products.slice(0, 5).map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Stock: {product.stock}
                        </p>
                      </div>
                      <p className="font-bold text-primary">
                        ${parseFloat(product.price).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No products yet
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Payments</CardTitle>
            </CardHeader>
            <CardContent>
              {payments && pendingPayments > 0 ? (
                <div className="space-y-3">
                  {payments
                    .filter((p) => p.status === "pending")
                    .slice(0, 5)
                    .map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">User ID: {payment.userId}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(payment.createdAt).toLocaleDateString("en-US")}
                          </p>
                        </div>
                        <p className="font-bold text-primary">
                          ${parseFloat(payment.amount).toFixed(2)}
                        </p>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No pending payments
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
