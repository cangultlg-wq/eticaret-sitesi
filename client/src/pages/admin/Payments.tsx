import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { CheckCircle, Clock, ExternalLink, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminPayments() {
  const utils = trpc.useUtils();

  const { data: payments, isLoading } = trpc.admin.payments.list.useQuery();
  const { data: users } = trpc.admin.users.list.useQuery();

  const approveMutation = trpc.admin.payments.approve.useMutation({
    onSuccess: () => {
      toast.success("Ödeme talebi onaylandı ve bakiye yüklendi!");
      utils.admin.payments.list.invalidate();
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Ödeme onaylanırken hata oluştu");
    },
  });

  const rejectMutation = trpc.admin.payments.reject.useMutation({
    onSuccess: () => {
      toast.success("Ödeme talebi reddedildi!");
      utils.admin.payments.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Ödeme reddedilirken hata oluştu");
    },
  });

  const handleApprove = (id: number, amount: string) => {
    if (confirm("Bu ödeme talebini onaylamak istediğinizden emin misiniz?")) {
      approveMutation.mutate({ id, amount: parseFloat(amount) });
    }
  };

  const handleReject = (id: number) => {
    if (confirm("Bu ödeme talebini reddetmek istediğinizden emin misiniz?")) {
      rejectMutation.mutate({ id });
    }
  };

  const getUserName = (userId: number) => {
    const user = users?.find((u) => u.id === userId);
    return user?.name || `Kullanıcı #${userId}`;
  };

  const getUserEmail = (userId: number) => {
    const user = users?.find((u) => u.id === userId);
    return user?.email || "E-posta belirtilmemiş";
  };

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

  const pendingPayments = payments?.filter((p) => p.status === "pending") || [];
  const processedPayments = payments?.filter((p) => p.status !== "pending") || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Ödeme Talepleri</h1>
          <p className="text-muted-foreground mt-2">
            Kullanıcı ödeme taleplerini görüntüleyin ve onaylayın
          </p>
        </div>

        {/* Pending Payments */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Bekleyen Talepler</h2>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded w-1/3 mb-2" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : pendingPayments.length > 0 ? (
            <div className="space-y-4">
              {pendingPayments.map((payment) => (
                <Card key={payment.id} className="border-2 border-orange-200 dark:border-orange-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-3xl font-bold text-primary">
                            ₺{parseFloat(payment.amount).toFixed(2)}
                          </span>
                          {getStatusBadge(payment.status)}
                        </div>
                        <div className="space-y-1 text-sm">
                          <p className="font-semibold">{getUserName(payment.userId)}</p>
                          <p className="text-muted-foreground">{getUserEmail(payment.userId)}</p>
                          {payment.telegramUsername && (
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">Telegram:</span>
                              <a
                                href={`https://t.me/${payment.telegramUsername.replace("@", "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline flex items-center gap-1"
                              >
                                {payment.telegramUsername}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          )}
                          <p className="text-muted-foreground">
                            Talep Tarihi:{" "}
                            {new Date(payment.createdAt).toLocaleDateString("tr-TR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="default"
                          onClick={() => handleApprove(payment.id, payment.amount)}
                          disabled={approveMutation.isPending}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Onayla
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleReject(payment.id)}
                          disabled={rejectMutation.isPending}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Reddet
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">
                  Bekleyen ödeme talebi bulunmuyor.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Processed Payments */}
        <div>
          <h2 className="text-xl font-semibold mb-4">İşlenmiş Talepler</h2>
          {processedPayments.length > 0 ? (
            <div className="space-y-4">
              {processedPayments.map((payment) => (
                <Card key={payment.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="text-2xl font-bold text-primary">
                            ₺{parseFloat(payment.amount).toFixed(2)}
                          </span>
                          {getStatusBadge(payment.status)}
                        </div>
                        <div className="space-y-1 text-sm">
                          <p className="font-semibold">{getUserName(payment.userId)}</p>
                          <p className="text-muted-foreground">{getUserEmail(payment.userId)}</p>
                          {payment.telegramUsername && (
                            <p className="text-muted-foreground">
                              Telegram: {payment.telegramUsername}
                            </p>
                          )}
                          <p className="text-muted-foreground">
                            Talep Tarihi:{" "}
                            {new Date(payment.createdAt).toLocaleDateString("tr-TR", {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          {payment.approvedAt && (
                            <p className="text-muted-foreground">
                              İşlem Tarihi:{" "}
                              {new Date(payment.approvedAt).toLocaleDateString("tr-TR", {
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
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">
                  İşlenmiş ödeme talebi bulunmuyor.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
