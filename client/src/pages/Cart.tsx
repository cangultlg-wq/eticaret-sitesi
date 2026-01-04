import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Minus, Plus, ShoppingBag, Sparkles, Trash2, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Cart() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const { data: cartData, isLoading } = trpc.cart.get.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const updateQuantityMutation = trpc.cart.updateQuantity.useMutation({
    onMutate: async ({ cartItemId, quantity }) => {
      await utils.cart.get.cancel();
      const previousData = utils.cart.get.getData();
      
      if (previousData) {
        utils.cart.get.setData(undefined, {
          ...previousData,
          items: previousData.items.map((item) =>
            item.id === cartItemId ? { ...item, quantity } : item
          ),
        });
      }
      
      return { previousData };
    },
    onError: (err, variables, context) => {
      if (context?.previousData) {
        utils.cart.get.setData(undefined, context.previousData);
      }
      toast.error("Miktar güncellenirken hata oluştu");
    },
    onSettled: () => {
      utils.cart.get.invalidate();
    },
  });

  const removeItemMutation = trpc.cart.remove.useMutation({
    onMutate: async ({ cartItemId }) => {
      await utils.cart.get.cancel();
      const previousData = utils.cart.get.getData();
      
      if (previousData) {
        utils.cart.get.setData(undefined, {
          ...previousData,
          items: previousData.items.filter((item) => item.id !== cartItemId),
        });
      }
      
      return { previousData };
    },
    onError: (err, variables, context) => {
      if (context?.previousData) {
        utils.cart.get.setData(undefined, context.previousData);
      }
      toast.error("Ürün silinirken hata oluştu");
    },
    onSuccess: () => {
      toast.success("Ürün sepetten çıkarıldı");
    },
    onSettled: () => {
      utils.cart.get.invalidate();
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sepeti görüntülemek için giriş yapın</h2>
        <a href={getLoginUrl()}>
          <Button className="mt-4">Giriş Yap</Button>
        </a>
      </div>
    );
  }

  const items = cartData?.items || [];
  const total = items.reduce((sum, item) => {
    if (item.product) {
      return sum + parseFloat(item.product.price) * item.quantity;
    }
    return sum;
  }, 0);

  const handleUpdateQuantity = (cartItemId: number, quantity: number) => {
    updateQuantityMutation.mutate({ cartItemId, quantity });
  };

  const handleRemoveItem = (cartItemId: number) => {
    removeItemMutation.mutate({ cartItemId });
  };

  const handleCheckout = () => {
    setLocation("/checkout");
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
          <h1 className="text-4xl font-bold mb-8">Sepetim</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 bg-muted rounded" />
                      <div className="flex-1 space-y-2">
                        <div className="h-6 bg-muted rounded w-1/2" />
                        <div className="h-4 bg-muted rounded w-1/4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Sepetiniz Boş</h2>
              <p className="text-muted-foreground mb-6">
                Alışverişe başlamak için ürünleri keşfedin
              </p>
              <Link href="/products">
                <Button>Ürünleri Keşfet</Button>
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {items.map((item) => {
                  if (!item.product) return null;
                  return (
                    <Card key={item.id}>
                      <CardContent className="p-6">
                        <div className="flex gap-4">
                          <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                            {item.product.imageUrl ? (
                              <img
                                src={item.product.imageUrl}
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                              </div>
                            )}
                          </div>

                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1">
                              {item.product.name}
                            </h3>
                            <p className="text-primary font-bold mb-3">
                              ₺{parseFloat(item.product.price).toFixed(2)}
                            </p>

                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() =>
                                    handleUpdateQuantity(item.id, item.quantity - 1)
                                  }
                                  disabled={item.quantity <= 1}
                                >
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <Input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (val > 0 && val <= (item.product?.stock || 0)) {
                                      handleUpdateQuantity(item.id, val);
                                    }
                                  }}
                                  className="w-16 h-8 text-center"
                                  min={1}
                                  max={item.product.stock}
                                />
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() =>
                                    handleUpdateQuantity(item.id, item.quantity + 1)
                                  }
                                  disabled={item.quantity >= item.product.stock}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>

                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 ml-auto text-destructive"
                                onClick={() => handleRemoveItem(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <Card className="sticky top-24">
                  <CardContent className="p-6 space-y-4">
                    <h2 className="text-xl font-bold">Sipariş Özeti</h2>
                    
                    <div className="space-y-2 border-t pt-4">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Ara Toplam</span>
                        <span>₺{total.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t">
                        <span>Toplam</span>
                        <span className="text-primary">₺{total.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleCheckout}
                      disabled={items.length === 0}
                    >
                      Ödemeye Geç
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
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
