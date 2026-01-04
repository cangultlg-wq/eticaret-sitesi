import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, AlertCircle, CheckCircle, Clock, XCircle } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function LoadingHistory() {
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

  const loadingRequests: any[] = []; // Şimdilik boş - daha sonra API'den gelecek

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-600">Onaylandı</Badge>;
      case "pending":
        return <Badge className="bg-yellow-600">Beklemede</Badge>;
      case "rejected":
        return <Badge className="bg-red-600">Reddedildi</Badge>;
      default:
        return <Badge>Bilinmiyor</Badge>;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <UserSidebar />

      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold">Yükleme Geçmişi</h1>
            <a href="/payment-request">
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Yeni Yükleme
              </button>
            </a>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-2">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground mb-1">Toplam Yükleme</p>
                <p className="text-3xl font-bold text-primary">0</p>
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground mb-1">Onaylanan Tutar</p>
                <p className="text-3xl font-bold text-green-600">₺0.00</p>
              </CardContent>
            </Card>
            <Card className="border-2">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground mb-1">Bekleyen Tutar</p>
                <p className="text-3xl font-bold text-yellow-600">₺0.00</p>
              </CardContent>
            </Card>
          </div>

          {/* Loading Requests List */}
          {loadingRequests.length === 0 ? (
            <Card className="border-2">
              <CardContent className="p-12 text-center">
                <div className="flex justify-center mb-4">
                  <AlertCircle className="h-16 w-16 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">
                  Henüz yükleme talebiniz bulunmuyor
                </p>
                <a href="/payment-request">
                  <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                    İlk Yüklemeni Yap
                  </button>
                </a>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Yükleme Talepleri</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loadingRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                          {getStatusIcon(request.status)}
                        </div>
                        <div>
                          <p className="font-semibold">₺{request.amount.toFixed(2)}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(request.createdAt).toLocaleDateString("tr-TR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(request.status)}
                        {request.status === "pending" && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Telegram: @{request.telegramUsername}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
