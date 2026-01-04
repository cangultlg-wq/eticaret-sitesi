import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { 
  ShoppingBag, 
  TrendingUp, 
  Package,
  CreditCard,
  ArrowRight
} from "lucide-react";
import { Link } from "wouter";

export default function UserHome() {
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

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Hoş Geldiniz, {user?.name}!</h1>
            <p className="text-muted-foreground">
              Alışveriş yapmak için ürünleri keşfetmeye başlayın
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Balance Card */}
            <Card className="border-2 bg-gradient-to-br from-primary/5 to-secondary/5 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Mevcut Bakiye</p>
                    <p className="text-3xl font-bold text-primary">₺{balance.toFixed(2)}</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                    <CreditCard className="h-6 w-6 text-primary-foreground" />
                  </div>
                </div>
                <Link href="/payment-request">
                  <Button size="sm" className="w-full">
                    Bakiye Yükle
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Shopping Card */}
            <Card className="border-2 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Alışveriş Yap</p>
                    <p className="text-3xl font-bold text-primary">0</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <ShoppingBag className="h-6 w-6 text-white" />
                  </div>
                </div>
                <Link href="/products">
                  <Button size="sm" className="w-full">
                    Ürünleri Gör
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Orders Card */}
            <Card className="border-2 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Siparişlerim</p>
                    <p className="text-3xl font-bold text-primary">0</p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                    <Package className="h-6 w-6 text-white" />
                  </div>
                </div>
                <Link href="/orders">
                  <Button size="sm" className="w-full">
                    Siparişleri Gör
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Featured Products Section */}
            <Card className="border-2">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Popüler Ürünler
                </h3>
                <p className="text-muted-foreground mb-4">
                  En çok satılan ve beğenilen ürünleri keşfedin
                </p>
                <Link href="/products">
                  <Button className="w-full" variant="outline">
                    Keşfet <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Help Section */}
            <Card className="border-2">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Talimatlar
                </h3>
                <p className="text-muted-foreground mb-4">
                  Platform hakkında bilgi ve talimatları okuyun
                </p>
                <Link href="/instructions">
                  <Button className="w-full" variant="outline">
                    Oku <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
