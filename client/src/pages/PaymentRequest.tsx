import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { AlertCircle, CheckCircle, ExternalLink, ShoppingBag, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function PaymentRequest() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const params = new URLSearchParams(location.split("?")[1]);
  const amountParam = params.get("amount");

  const [amount, setAmount] = useState(amountParam || "");
  const [telegramUsername, setTelegramUsername] = useState("");
  const [requestSent, setRequestSent] = useState(false);

  const createRequestMutation = trpc.payment.createRequest.useMutation({
    onSuccess: () => {
      setRequestSent(true);
      toast.success("Ödeme talebi oluşturuldu!");
    },
    onError: (error) => {
      toast.error(error.message || "Talep oluşturulurken hata oluştu");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error("Geçerli bir miktar girin");
      return;
    }

    if (!telegramUsername.trim()) {
      toast.error("Telegram kullanıcı adınızı girin");
      return;
    }

    createRequestMutation.mutate({
      amount: numAmount,
      telegramUsername: telegramUsername.trim(),
    });
  };

  const telegramUrl = telegramUsername 
    ? `https://t.me/${telegramUsername.replace("@", "")}`
    : "https://t.me/";

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Bakiye yüklemek için giriş yapın</h2>
        <a href={getLoginUrl()}>
          <Button className="mt-4">Giriş Yap</Button>
        </a>
      </div>
    );
  }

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
        <div className="container max-w-2xl">
          <h1 className="text-4xl font-bold mb-8">Bakiye Yükleme</h1>

          {!requestSent ? (
            <Card>
              <CardHeader>
                <CardTitle>Bakiye Yükleme Talebi Oluştur</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Bakiye yüklemek için aşağıdaki formu doldurun. Telegram kullanıcı adınızı
                      girdikten sonra sizinle iletişime geçeceğiz ve ödeme detaylarını paylaşacağız.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <Label htmlFor="amount">Yüklenecek Miktar (₺)</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="100.00"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="telegram">Telegram Kullanıcı Adı</Label>
                    <Input
                      id="telegram"
                      type="text"
                      value={telegramUsername}
                      onChange={(e) => setTelegramUsername(e.target.value)}
                      placeholder="@kullaniciadi"
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Telegram kullanıcı adınızı @ işareti ile birlikte girin
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={createRequestMutation.isPending}
                  >
                    {createRequestMutation.isPending ? "Gönderiliyor..." : "Talep Oluştur"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle className="h-6 w-6" />
                  Talep Başarıyla Oluşturuldu
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                  <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <AlertDescription className="text-green-800 dark:text-green-200">
                    Bakiye yükleme talebiniz alındı. En kısa sürede Telegram üzerinden sizinle
                    iletişime geçeceğiz.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Talep Edilen Miktar</p>
                    <p className="text-2xl font-bold text-primary">₺{parseFloat(amount).toFixed(2)}</p>
                  </div>

                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Telegram Kullanıcı Adı</p>
                    <p className="text-lg font-semibold">{telegramUsername}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <Button className="w-full" size="lg" variant="outline">
                      <ExternalLink className="mr-2 h-5 w-5" />
                      Telegram'ı Aç
                    </Button>
                  </a>

                  <Link href="/profile">
                    <Button className="w-full" size="lg">
                      Profilime Dön
                    </Button>
                  </Link>
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Ödemenizi yaptıktan sonra admin tarafından onaylanacak ve bakiyeniz
                    hesabınıza yüklenecektir. Talep durumunuzu profilinizden takip edebilirsiniz.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}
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
