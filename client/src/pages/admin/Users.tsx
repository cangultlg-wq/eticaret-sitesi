import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Edit, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminUsers() {
  const [editingUser, setEditingUser] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: users, isLoading } = trpc.admin.users.list.useQuery();

  const updateBalanceMutation = trpc.admin.users.updateBalance.useMutation({
    onSuccess: () => {
      toast.success("Bakiye başarıyla güncellendi!");
      setEditingUser(null);
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Bakiye güncellenirken hata oluştu");
    },
  });

  const handleUpdateBalance = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    const formData = new FormData(e.currentTarget);
    const balance = parseFloat(formData.get("balance") as string);
    updateBalanceMutation.mutate({
      userId: editingUser.id,
      balance,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Kullanıcılar</h1>
          <p className="text-muted-foreground mt-2">
            Kullanıcıları görüntüleyin ve bakiyelerini yönetin
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-6 bg-muted rounded w-1/3 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : users && users.length > 0 ? (
          <div className="space-y-4">
            {users.map((user) => (
              <Card key={user.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">
                            {user.name || "İsimsiz Kullanıcı"}
                          </h3>
                          <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                            {user.role === "admin" ? "Admin" : "Kullanıcı"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {user.email || "E-posta belirtilmemiş"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Kayıt: {new Date(user.createdAt).toLocaleDateString("tr-TR")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground mb-1">Bakiye</p>
                        <p className="text-2xl font-bold text-primary">
                          ₺{parseFloat(user.balance || "0").toFixed(2)}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingUser(user)}
                      >
                        <Edit className="mr-2 h-3 w-3" />
                        Bakiye Düzenle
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
                Henüz kullanıcı bulunmuyor.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Edit Balance Dialog */}
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Bakiye Güncelle</DialogTitle>
            </DialogHeader>
            {editingUser && (
              <form onSubmit={handleUpdateBalance} className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-4">
                    <strong>{editingUser.name || "İsimsiz Kullanıcı"}</strong> için yeni bakiye belirleyin
                  </p>
                </div>
                <div>
                  <Label htmlFor="balance">Yeni Bakiye (₺) *</Label>
                  <Input
                    id="balance"
                    name="balance"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={parseFloat(editingUser.balance || "0").toFixed(2)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={updateBalanceMutation.isPending}
                >
                  {updateBalanceMutation.isPending ? "Güncelleniyor..." : "Güncelle"}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
