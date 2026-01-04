import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useTheme } from "@/contexts/ThemeContext";
import { 
  ShoppingBag, 
  Sparkles, 
  User, 
  Package, 
  TrendingUp, 
  Star,
  Moon,
  Sun
} from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: products } = trpc.products.list.useQuery();

  const featuredCategories = categories?.slice(0, 6) || [];

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      {isAuthenticated && <UserSidebar />}

      <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="text-2xl font-bold text-foreground">
                E-Ticaret
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={toggleTheme}
              className="rounded-full"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Link href="/products">
              <Button variant="ghost">Ürünler</Button>
            </Link>
            {isAuthenticated ? (
              <>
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
                    <Button variant="default">Admin Panel</Button>
                  </Link>
                )}
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button>Giriş Yap</Button>
              </a>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:ml-64">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Zarif Alışveriş Deneyimi
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Özenle seçilmiş ürünlerimizle kusursuz bir alışveriş deneyimi yaşayın.
              Kalite ve zarafet bir arada.
            </p>
            <Link href="/products">
              <Button size="lg" className="text-lg px-8">
                Ürünleri Keşfet
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {isAuthenticated && (
        <section className="py-12 bg-background">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-2 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Toplam Kategori</p>
                      <p className="text-3xl font-bold text-primary">
                        {categories?.length || 0}
                      </p>
                    </div>
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                      <Package className="h-7 w-7 text-primary-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Toplam Ürün</p>
                      <p className="text-3xl font-bold text-primary">
                        {products?.length || 0}
                      </p>
                    </div>
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-secondary to-secondary/50 flex items-center justify-center">
                      <ShoppingBag className="h-7 w-7 text-secondary-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Popülerlik</p>
                      <p className="text-3xl font-bold text-primary">
                        <TrendingUp className="h-8 w-8 inline" />
                      </p>
                    </div>
                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                      <Star className="h-7 w-7 text-primary-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}

      {/* Categories Section */}
      <section className="py-16">
        <div className="container">
          <h2 className="text-4xl font-bold mb-8 text-center">Kategoriler</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            İhtiyacınıza uygun kategoriyi seçin ve alışverişe başlayın
          </p>

          {featuredCategories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCategories.map((category) => (
                <Link key={category.id} href={`/products?category=${category.id}`}>
                  <Card className="group cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-primary overflow-hidden">
                    <CardContent className="p-0">
                      {category.imageUrl ? (
                        <div className="aspect-video overflow-hidden bg-muted">
                          <img
                            src={category.imageUrl}
                            alt={category.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                          <Package className="h-16 w-16 text-primary" />
                        </div>
                      )}
                      <div className="p-6">
                        <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                          {category.name}
                        </h3>
                        {category.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Henüz kategori eklenmemiş. Lütfen daha sonra tekrar kontrol edin.
              </p>
            </div>
          )}

          {categories && categories.length > 6 && (
            <div className="text-center mt-12">
              <Link href="/products">
                <Button variant="outline" size="lg">
                  Tüm Kategorileri Gör
                </Button>
              </Link>
            </div>
          )}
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
