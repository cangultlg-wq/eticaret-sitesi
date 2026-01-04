import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Products() {
  const { user, isAuthenticated } = useAuth();
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>();
  const [expandedCategoryId, setExpandedCategoryId] = useState<number | undefined>();

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: products, isLoading } = trpc.products.list.useQuery({
    categoryId: selectedCategoryId,
  });

  const addToCartMutation = trpc.cart.add.useMutation({
    onSuccess: () => {
      toast.success("Ürün sepete eklendi!");
    },
    onError: (error) => {
      toast.error(error.message || "Ürün eklenirken hata oluştu");
    },
  });

  const handleAddToCart = (productId: number) => {
    if (!isAuthenticated) {
      toast.error("Sepete ürün eklemek için giriş yapmalısınız");
      return;
    }
    addToCartMutation.mutate({ productId, quantity: 1 });
  };

  const handleCategoryClick = (categoryId: number) => {
    if (expandedCategoryId === categoryId) {
      setExpandedCategoryId(undefined);
      setSelectedCategoryId(undefined);
    } else {
      setExpandedCategoryId(categoryId);
    }
  };

  const handleViewProducts = (categoryId: number) => {
    setSelectedCategoryId(categoryId);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold">Ürünleri Görmek İçin Giriş Yapın</h1>
          <p className="text-muted-foreground">Alışveriş yapmak için giriş yapmalısınız</p>
          <a href={getLoginUrl()}>
            <Button size="lg">Giriş Yap</Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      {isAuthenticated && <UserSidebar />}

      <div className="flex-1 flex flex-col">
        {/* Main Content */}
        <main className="flex-1 py-8 md:ml-64">
          <div className="container">
            {!selectedCategoryId ? (
              <>
                {/* Categories Grid */}
                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-8">Kategoriler</h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categories?.map((category) => (
                      <Card 
                        key={category.id} 
                        className="overflow-hidden cursor-pointer hover:shadow-lg transition-all group"
                      >
                        {category.imageUrl && (
                          <div className="relative h-40 bg-gradient-to-br from-primary/20 to-secondary/20 overflow-hidden">
                            <img
                              src={category.imageUrl}
                              alt={category.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            />
                          </div>
                        )}
                        <CardContent className="p-6">
                          <h3 className="text-lg font-bold mb-2">{category.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                            {category.description || "Kategori açıklaması"}
                          </p>
                        </CardContent>
                        <CardFooter className="p-6 pt-0">
                          <Button 
                            onClick={() => handleViewProducts(category.id)}
                            className="w-full"
                          >
                            Ürünleri Gör
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Back Button */}
                <div className="mb-8">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSelectedCategoryId(undefined);
                      setExpandedCategoryId(undefined);
                    }}
                  >
                    ← Kategorilere Dön
                  </Button>
                </div>

                {/* Products Grid */}
                <div>
                  <h2 className="text-3xl font-bold mb-8">
                    {categories?.find(c => c.id === selectedCategoryId)?.name} Ürünleri
                  </h2>

                  {isLoading ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Ürünler yükleniyor...</p>
                    </div>
                  ) : products && products.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {products.map((product) => (
                        <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                          {product.imageUrl && (
                            <div className="relative h-48 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <CardContent className="p-4">
                            <h3 className="font-bold text-lg mb-2 line-clamp-2">{product.name}</h3>
                            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                              {product.description}
                            </p>
                            <div className="flex items-center justify-between mb-4">
                              <span className="text-2xl font-bold text-primary">
                                ₺{parseFloat(product.price).toFixed(2)}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                Stok: {product.stock}
                              </span>
                            </div>
                          </CardContent>
                          <CardFooter className="p-4 pt-0">
                            <Button
                              onClick={() => handleAddToCart(product.id)}
                              disabled={product.stock === 0 || addToCartMutation.isPending}
                              className="w-full gap-2"
                            >
                              <ShoppingCart className="h-4 w-4" />
                              Sepete Ekle
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Bu kategoride ürün bulunmamaktadır.</p>
                    </div>
                  )}
                </div>
              </>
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
    </div>
  );
}
