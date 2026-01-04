import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, AlertCircle } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Orders() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <a href={getLoginUrl()}>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded">
            Giriş Yap
          </button>
        </a>
      </div>
    );
  }

  const orders: any[] = []; // Şimdilik boş - daha sonra API'den gelecek

  return (
    <div className="flex min-h-screen bg-background">
      <UserSidebar />

      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8">
          <h1 className="text-4xl font-bold mb-8">Siparişlerim</h1>

          {orders.length === 0 ? (
            <Card className="border-2">
              <CardContent className="p-12 text-center">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="h-16 w-16 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">
                  Henüz sipariş vermemişsiniz
                </p>
                <a href="/products">
                  <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                    Alışveriş Yap
                  </button>
                </a>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Card key={order.id} className="border-2">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5" />
                        Sipariş #{order.id}
                      </CardTitle>
                      <Badge>{order.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Tarih</p>
                        <p className="font-semibold">
                          {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Tutar</p>
                        <p className="font-semibold text-primary">₺{order.totalAmount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Ürün Sayısı</p>
                        <p className="font-semibold">{order.items?.length || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Durum</p>
                        <p className="font-semibold">{order.status}</p>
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
