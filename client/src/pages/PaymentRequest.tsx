import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { MessageCircle } from "lucide-react";
import { Link } from "wouter";

const TELEGRAM_LINK = "https://t.me/tolgacangul";

export default function PaymentRequest() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold">Kredi Eklemek İçin Giriş Yapın</h1>
          <p className="text-muted-foreground">Bakiye yüklemek için giriş yapmalısınız</p>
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
        <main className="flex-1 md:ml-64 flex items-center justify-center py-12">
          <div 
            className="w-full h-full flex items-center justify-center relative overflow-hidden"
            style={{
              backgroundImage: `url('${TELEGRAM_LINK}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundAttachment: 'fixed'
            }}
          >
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

            {/* Content */}
            <div className="relative z-10 text-center space-y-8 px-4">
              <div className="space-y-4">
                <MessageCircle className="h-20 w-20 text-primary mx-auto" />
                <h1 className="text-5xl font-bold text-white">Kredi Ekle</h1>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-lg p-8 max-w-md mx-auto border border-white/20">
                <p className="text-xl text-white mb-8 leading-relaxed">
                  Ödeme Yapmak İçin Telegramdan İletişime Geçiniz
                </p>

                <a href={TELEGRAM_LINK} target="_blank" rel="noopener noreferrer">
                  <Button 
                    size="lg" 
                    className="w-full gap-2 bg-gradient-to-r from-primary to-secondary hover:shadow-lg transition-all"
                  >
                    <MessageCircle className="h-5 w-5" />
                    Telegram'da İletişime Geç
                  </Button>
                </a>
              </div>

              <p className="text-white/70 text-sm max-w-md mx-auto">
                Telegram üzerinden ödeme detaylarını paylaşacağız ve bakiyeniz hızlıca yüklenecektir.
              </p>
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
    </div>
  );
}
