import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Clock, CheckCircle, XCircle, ShoppingBag, Sparkles, User, Wallet } from "lucide-react";
import { Link } from "wouter";

export default function Profile() {
  const { user, isAuthenticated, logout } = useAuth();

  const { data: profile } = trpc.user.profile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: paymentRequests } = trpc.payment.myRequests.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <User className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Profili görüntülemek için giriş yapın</h2>
        <a href={getLoginUrl()}>
          <Button className="mt-4">Giriş Yap</Button>
        </a>
      </div>
    );
  }

  const balance = profile?.balance ? parseFloat(profile.balance) : 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Beklemede
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="default" className="flex items-center gap-1 bg-green-600">
            <CheckCircle className="h-3 w-3" />
            Onaylandı
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            Reddedildi
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                E-Ticaret
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-4">
            <Link href="/products">
              <Button variant="ghost">Ürünler</Button>
            </Link>
            <Link href="/cart">
              <Button variant="ghost" size="icon">
                <ShoppingBag className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </Link>
            {user?.role === "admin" && (
              <Link href="/admin">
                <Button variant="outline">Admin Panel</Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12">
        <div className="container max-w-5xl">
          <h1 className="text-4xl font-bold mb-8">Profilim</h1>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* User Info */}
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Kullanıcı Bilgileri
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Ad</p>
                  <p className="font-semibold">{profile?.name || "Belirtilmemiş"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">E-posta</p>
                  <p className="font-semibold">{profile?.email || "Belirtilmemiş"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rol</p>
                  <Badge variant={profile?.role === "admin" ? "default" : "secondary"}>
                    {profile?.role === "admin" ? "Admin" : "Kullanıcı"}
                  </Badge>
                </div>
                <Button variant="outline" className="w-full mt-4" onClick={handleLogout}>
                  Çıkış Yap
                </Button>
              </CardContent>
            </Card>

            {/* Balance */}
            <Card className="border-2 bg-gradient-to-br from-primary/5 to-secondary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                    <Wallet className="h-5 w-5 text-primary-foreground" />
                  </div>
                  Bakiyem
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold text-primary mb-6">
                  ₺{balance.toFixed(2)}
                </div>
                <Link href="/payment-request">
                  <Button className="w-full" size="lg">
                    Bakiye Yükle
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          {/* Payment Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Ödeme Taleplerim</CardTitle>
            </CardHeader>
            <CardContent>
              {!paymentRequests || paymentRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  Henüz ödeme talebiniz bulunmuyor
                </div>
              ) : (
                <div className="space-y-4">
                  {paymentRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-2xl font-bold text-primary">
                            ₺{parseFloat(request.amount).toFixed(2)}
                          </span>
                          {getStatusBadge(request.status)}
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          {request.telegramUsername && (
                            <p>Telegram: {request.telegramUsername}</p>
                          )}
                          <p>
                            Talep Tarihi:{" "}
                            {new Date(request.createdAt).toLocaleDateString("tr-TR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          {request.approvedAt && (
                            <p>
                              Onay Tarihi:{" "}
                              {new Date(request.approvedAt).toLocaleDateString("tr-TR", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-8">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2026 E-Ticaret Platformu. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
}
