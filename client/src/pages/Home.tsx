import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { 
  ShoppingBag, 
  Package, 
  TrendingUp, 
  CreditCard
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { data: profile } = trpc.user.profile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold">E-Ticaret Platformu</h1>
          <p className="text-muted-foreground">Alışveriş yapmak için giriş yapın</p>
          <a href={getLoginUrl()}>
            <Button size="lg">Giriş Yap</Button>
          </a>
        </div>
      </div>
    );
  }

  const balance = profile?.balance ? parseFloat(profile.balance) : 0;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <UserSidebar />

      <div className="flex-1 flex flex-col">
        {/* Main Content */}
        <main className="flex-1 md:ml-64">
          {/* Welcome Section */}
          <section className="py-8">
            <div className="container">
              <h1 className="text-3xl font-bold mb-2">Merhaba, {user?.name}!</h1>
              <p className="text-muted-foreground">Aşağıdan performans özetinizi inceleyebilirsiniz.</p>
            </div>
          </section>

          {/* Performance Stats Section */}
          <section className="py-8">
            <div className="container">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="border-2 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Güncel Bakiye</p>
                        <p className="text-2xl font-bold text-primary">{balance.toFixed(2)} TL</p>
                      </div>
                      <CreditCard className="h-10 w-10 text-primary/40" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Toplam Alınan Ürün</p>
                        <p className="text-2xl font-bold text-secondary">0</p>
                      </div>
                      <ShoppingBag className="h-10 w-10 text-secondary/40" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Son 7 Gün (Sipariş)</p>
                        <p className="text-2xl font-bold text-accent">0</p>
                      </div>
                      <Package className="h-10 w-10 text-accent/40" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Son 30 Gün (Sipariş)</p>
                        <p className="text-2xl font-bold text-primary">0</p>
                      </div>
                      <TrendingUp className="h-10 w-10 text-primary/40" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-border bg-card/50 py-8 mt-auto">
            <div className="container text-center text-muted-foreground">
              <p>&copy; 2026 E-Ticaret Platformu. Tüm hakları saklıdır.</p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
