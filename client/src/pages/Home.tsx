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
import { useState, useEffect } from "react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { data: profile } = trpc.user.profile.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    { image: '/bg-windows.jpg', alt: 'Windows Software' },
    { image: '/bg-office.jpg', alt: 'Office Products' },
    { image: '/bg-seo.jpg', alt: 'SEO Tools' },
    { image: '/bg-antivirus.jpg', alt: 'Antivirus Software' },
    { image: '/bg-wordpress.jpg', alt: 'WordPress Themes' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        {/* Carousel Background */}
        <div className="absolute inset-0 z-0">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundImage: `url(${slide.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
          ))}
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/40" />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center space-y-6 text-white">
          <h1 className="text-5xl md:text-6xl font-bold">WELCOME TO JNZ SHOP</h1>
          <p className="text-lg md:text-xl text-gray-200">Premium Digital Products for Your Business</p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">Sign In to Shop</Button>
          </a>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide ? 'bg-white w-8' : 'bg-white/50'
              }`}
            />
          ))}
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
              <h1 className="text-3xl font-bold mb-2">Hello, {user?.name}!</h1>
              <p className="text-muted-foreground">Review your performance summary below.</p>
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
                        <p className="text-sm text-muted-foreground mb-2">Current Balance</p>
                        <p className="text-2xl font-bold text-primary">${balance.toFixed(2)}</p>
                      </div>
                      <CreditCard className="h-10 w-10 text-primary/40" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Total Products Purchased</p>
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
                        <p className="text-sm text-muted-foreground mb-2">Last 7 Days (Orders)</p>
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
                        <p className="text-sm text-muted-foreground mb-2">Last 30 Days (Orders)</p>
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
              <p>&copy; 2026 E-Commerce Platform. All rights reserved.</p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
