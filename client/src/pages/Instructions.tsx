import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, ShoppingCart, CreditCard, Package, MessageSquare } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Instructions() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <a href={getLoginUrl()}>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded">
            Giriş Yap
          </button>
        </a>
      </div>
    );
  }

  const instructions = [
    {
      icon: CreditCard,
      title: "Bakiye Yükleme",
      description: "Hesabınıza bakiye yüklemek için adımlar",
      steps: [
        "Sidebar'dan 'Kredi Ekle' seçeneğine tıklayın",
        "Yüklemek istediğiniz tutarı girin",
        "Telegram'da bize yazın ve ödemeyi yapın",
        "Ödemeniz onaylandıktan sonra bakiyeniz otomatik yüklenecek",
      ],
    },
    {
      icon: ShoppingCart,
      title: "Alışveriş Yapma",
      description: "Ürün satın almak için adımlar",
      steps: [
        "Sidebar'dan 'Sipariş Ver' seçeneğine tıklayın",
        "Kategorileri keşfedin ve ürünleri görüntüleyin",
        "Beğendiğiniz ürünü seçin ve sepete ekleyin",
        "Sepetinizi kontrol edin ve ödemeyi tamamlayın",
        "Siparişiniz onaylandıktan sonra 'Siparişlerim' sayfasında görebilirsiniz",
      ],
    },
    {
      icon: Package,
      title: "Siparişleri Takip Etme",
      description: "Siparişlerinizi nasıl takip edeceğiniz",
      steps: [
        "Sidebar'dan 'Siparişlerim' seçeneğine tıklayın",
        "Tüm siparişlerinizi ve durumlarını görebilirsiniz",
        "Her siparişin detaylarını görmek için tıklayın",
        "Sorularınız için Telegram'da bize yazın",
      ],
    },
    {
      icon: MessageSquare,
      title: "İletişim",
      description: "Bize nasıl ulaşabileceğiniz",
      steps: [
        "Tüm sorularınız için Telegram'da bize yazabilirsiniz",
        "Ödeme talepleri için Telegram'daki linki kullanın",
        "Hızlı yanıt için mesaj saatlerinde yazın",
      ],
    },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <UserSidebar />

      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-primary" />
              Talimatlar
            </h1>
            <p className="text-muted-foreground">
              Platform hakkında bilgi ve kullanım kılavuzu
            </p>
          </div>

          <div className="space-y-6">
            {instructions.map((instruction, index) => {
              const Icon = instruction.icon;
              return (
                <Card key={index} className="border-2 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-primary-foreground" />
                      </div>
                      {instruction.title}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                      {instruction.description}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-3">
                      {instruction.steps.map((step, stepIndex) => (
                        <li key={stepIndex} className="flex gap-4">
                          <div className="flex-shrink-0">
                            <div className="flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold">
                              {stepIndex + 1}
                            </div>
                          </div>
                          <p className="text-foreground pt-1">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* FAQ Section */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Sıkça Sorulan Sorular</h2>
            <div className="space-y-4">
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="text-lg">Bakiye yükleme ne kadar sürer?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Ödemeniz Telegram'da onaylandıktan sonra bakiyeniz anında hesabınıza yüklenecektir.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="text-lg">Sipariş iade edilebilir mi?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    İade işlemleri için lütfen Telegram'da bize yazınız. Ürün durumuna göre değerlendirilecektir.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="text-lg">Ürün stok dışı olursa ne olur?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Stok dışı ürünler için Telegram'da bilgilendirileceksiniz ve ödemeniz geri yüklenecektir.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
