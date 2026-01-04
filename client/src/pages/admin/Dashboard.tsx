import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Package, ShoppingBag, Users, Wallet } from "lucide-react";

export default function AdminDashboard() {
  const { data: categories } = trpc.admin.categories.list.useQuery();
  const { data: products } = trpc.admin.products.list.useQuery();
  const { data: users } = trpc.admin.users.list.useQuery();
  const { data: payments } = trpc.admin.payments.list.useQuery();

  const pendingPayments = payments?.filter((p) => p.status === "pending").length || 0;

  const stats = [
    {
      title: "Toplam Kategori",
      value: categories?.length || 0,
      icon: Package,
      color: "text-blue-600",
    },
    {
      title: "Toplam Ürün",
      value: products?.length || 0,
      icon: ShoppingBag,
      color: "text-green-600",
    },
    {
      title: "Toplam Kullanıcı",
      value: users?.length || 0,
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Bekleyen Ödemeler",
      value: pendingPayments,
      icon: Wallet,
      color: "text-orange-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            E-ticaret platformunuzun genel görünümü
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Son Eklenen Ürünler</CardTitle>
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
                          Stok: {product.stock}
                        </p>
                      </div>
                      <p className="font-bold text-primary">
                        ₺{parseFloat(product.price).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  Henüz ürün eklenmemiş
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bekleyen Ödeme Talepleri</CardTitle>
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
                          <p className="font-medium">Kullanıcı ID: {payment.userId}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(payment.createdAt).toLocaleDateString("tr-TR")}
                          </p>
                        </div>
                        <p className="font-bold text-primary">
                          ₺{parseFloat(payment.amount).toFixed(2)}
                        </p>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  Bekleyen ödeme talebi yok
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
