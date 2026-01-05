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
import { Edit, Trash2, Ban, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminUsers() {
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editMode, setEditMode] = useState<"balance" | "info" | "create">("balance");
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

  const updateUserMutation = trpc.admin.users.update.useMutation({
    onSuccess: () => {
      toast.success("Kullanıcı bilgileri başarıyla güncellendi!");
      setEditingUser(null);
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Güncelleme sırasında hata oluştu");
    },
  });

  const banUserMutation = trpc.admin.users.ban.useMutation({
    onSuccess: () => {
      toast.success("Kullanıcı başarıyla yasaklandı!");
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Yasaklama sırasında hata oluştu");
    },
  });

  const unbanUserMutation = trpc.admin.users.unban.useMutation({
    onSuccess: () => {
      toast.success("Kullanıcı yasağı kaldırıldı!");
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Yasak kaldırma sırasında hata oluştu");
    },
  });

  const deleteUserMutation = trpc.admin.users.delete.useMutation({
    onSuccess: () => {
      toast.success("Kullanıcı başarıyla silindi!");
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Silme sırasında hata oluştu");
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

  const handleUpdateInfo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    updateUserMutation.mutate({
      id: editingUser.id,
      name: name || undefined,
      email: email || undefined,
    });
  };

  const handleBanUser = (userId: number, isBanned: boolean) => {
    if (isBanned) {
      unbanUserMutation.mutate({ id: userId });
    } else {
      banUserMutation.mutate({ id: userId });
    }
  };

  const handleDeleteUser = (userId: number) => {
    if (confirm("Bu kullanıcıyı silmek istediğinizden emin misiniz?")) {
      deleteUserMutation.mutate({ id: userId });
    }
  };

  const createUserMutation = trpc.admin.users.create.useMutation({
    onSuccess: () => {
      toast.success("Kullanıcı başarıyla oluşturuldu!");
      setEditingUser(null);
      utils.admin.users.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Kullanıcı oluşturma sırasında hata oluştu");
    },
  });

  const handleCreateUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    createUserMutation.mutate({ name, email, password });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Kullanıcılar</h1>
            <p className="text-muted-foreground mt-2">
              Kullanıcıları görüntüleyin, düzenleyin, yasaklayın ve yönetin
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingUser({ id: null, name: "", email: "", password: "" });
              setEditMode("create");
            }}
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
          >
            + Yeni Kullanıcı
          </Button>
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
            {users.map((user: any) => (
              <Card key={user.id} className={user.isBanned ? "opacity-60" : ""}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        {user.isBanned ? (
                          <AlertCircle className="h-6 w-6 text-red-500" />
                        ) : (
                          <Edit className="h-6 w-6 text-primary" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">
                            {user.name || "İsimsiz Kullanıcı"}
                          </h3>
                          <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                            {user.role === "admin" ? "Admin" : "Kullanıcı"}
                          </Badge>
                          {user.isBanned && (
                            <Badge variant="destructive">Yasaklı</Badge>
                          )}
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
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingUser(user);
                            setEditMode("info");
                          }}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Düzenle
                        </Button>
                        <Button
                          variant={user.isBanned ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleBanUser(user.id, user.isBanned)}
                          disabled={unbanUserMutation.isPending || banUserMutation.isPending}
                        >
                          <Ban className="mr-2 h-4 w-4" />
                          {user.isBanned ? "Yasağı Kaldır" : "Yasakla"}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                          disabled={deleteUserMutation.isPending}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Sil
                        </Button>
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
                Henüz kullanıcı bulunmuyor.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editMode === "balance" ? "Bakıye Güncelle" : editMode === "create" ? "Yeni Kullanıcı Oluştur" : "Kullanıcı Bilgilerini Düzenle"}
              </DialogTitle>
            </DialogHeader>
            {editingUser && (
              <>
                {editMode === "create" ? (
                  <form onSubmit={handleCreateUser} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Ad Soyad *</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Ad Soyad"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">E-posta *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="E-posta"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Parola *</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="En az 6 karakter"
                        required
                        minLength={6}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={createUserMutation.isPending}>
                      {createUserMutation.isPending ? "Oluşturuluyor..." : "Kullanıcı Oluştur"}
                    </Button>
                  </form>
                ) : editMode === "balance" ? (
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
                ) : (
                  <form onSubmit={handleUpdateInfo} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Ad Soyad</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        defaultValue={editingUser.name || ""}
                        placeholder="Ad Soyad"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">E-posta</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        defaultValue={editingUser.email || ""}
                        placeholder="E-posta"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={updateUserMutation.isPending}
                    >
                      {updateUserMutation.isPending ? "Güncelleniyor..." : "Güncelle"}
                    </Button>
                  </form>
                )}
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
