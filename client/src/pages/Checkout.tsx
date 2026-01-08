import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { AlertCircle, CheckCircle, ShoppingBag, Sparkles, User } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Checkout() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [telegramUsername, setTelegramUsername] = useState("");
  const utils = trpc.useUtils();

  const { data: cartData } = trpc.cart.get.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: profile } = trpc.user.profile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const createOrderMutation = trpc.order.create.useMutation({
    onSuccess: () => {
      toast.success("Order created successfully!");
      utils.cart.get.invalidate();
      utils.user.profile.invalidate();
      setLocation("/orders");
    },
    onError: (error) => {
      toast.error(error.message || "Error creating order");
    },
  });

  const clearCartMutation = trpc.cart.clear.useMutation({
    onSuccess: () => {
      utils.cart.get.invalidate();
    },
  });

  const items = cartData?.items || [];
  const total = items.reduce((sum, item) => {
    if (item.product) {
      return sum + parseFloat(item.product.price) * item.quantity;
    }
    return sum;
  }, 0);

  const balance = profile?.balance ? parseFloat(profile.balance) : 0;
  const hasEnoughBalance = balance >= total;

  const handlePayWithBalance = async () => {
    if (!hasEnoughBalance) {
      toast.error("Insufficient balance");
      return;
    }

    if (items.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    // Create order with cart items
    const orderItems = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.product?.price || "0",
    }));

    createOrderMutation.mutate({
      items: orderItems,
      totalAmount: total.toFixed(2),
      telegramUsername,
    });
  };

  const handleRequestBalance = () => {
    setLocation(`/payment-request?amount=${total.toFixed(2)}`);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Ödeme yapmak için giriş yapın</h2>
        <a href={getLoginUrl()}>
          <Button className="mt-4">Giriş Yap</Button>
        </a>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sepetiniz Boş</h2>
        <Link href="/products">
          <Button className="mt-4">Ürünleri Keşfet</Button>
        </Link>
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
        <div className="container max-w-4xl">
          <h1 className="text-4xl font-bold mb-8">Ödeme</h1>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Sipariş Özeti</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {items.map((item) => {
                    if (!item.product) return null;
                    return (
                      <div key={item.id} className="flex justify-between">
                        <div>
                          <p className="font-medium">{item.product.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.quantity} x ${parseFloat(item.product.price).toFixed(2)}
                          </p>
                        </div>
                        <p className="font-semibold">
                          ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    );
                  })}
                  <div className="border-t pt-4 flex justify-between text-lg font-bold">
                    <span>Toplam</span>
                    <span className="text-primary">${total.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Options */}
            <div className="space-y-6">
              {/* Current Balance */}
              <Card>
                <CardHeader>
                  <CardTitle>Mevcut Bakiyeniz</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary mb-4">
                    ${balance.toFixed(2)}
                  </div>
                  
                  {hasEnoughBalance ? (
                    <Alert className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                      <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                      <AlertDescription className="text-green-800 dark:text-green-200">
                        Bakiyeniz bu siparişi tamamlamak için yeterli
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Yetersiz bakiye. Bakiye yüklemek için aşağıdaki butonu kullanın.
                      </AlertDescription>
                    </Alert>
                  )}

                  <Button
                    className="w-full mt-4"
                    size="lg"
                    onClick={handlePayWithBalance}
                    disabled={!hasEnoughBalance}
                  >
                    Bakiye ile Öde
                  </Button>
                </CardContent>
              </Card>

              {/* Load Balance via Telegram */}
              <Card>
                <CardHeader>
                  <CardTitle>Bakiye Yükle</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Bakiye yüklemek için Telegram üzerinden bizimle iletişime geçin.
                    Ödemenizi yaptıktan sonra bakiyeniz hesabınıza yüklenecektir.
                  </p>

                  <Button
                    className="w-full"
                    variant="outline"
                    size="lg"
                    onClick={handleRequestBalance}
                  >
                    Telegram ile Bakiye Yükle
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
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
