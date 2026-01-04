import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminInstructions() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingInstruction, setEditingInstruction] = useState<any>(null);
  const utils = trpc.useUtils();

  const { data: instructions, isLoading } = ((trpc as any).admin.instructions.listAll.useQuery() as any);

  const createMutation = ((trpc as any).admin.instructions.create.useMutation({
    onSuccess: () => {
      toast.success("Talimat başarıyla oluşturuldu!");
      setIsCreateOpen(false);
      (utils as any).admin.instructions.listAll.invalidate();
      (utils as any).instructions.list.invalidate();
    },
    onError: (error: any) => {
      toast.error(error.message || "Talimat oluşturulurken hata oluştu");
    },
  })) as any;

  const updateMutation = ((trpc as any).admin.instructions.update.useMutation({
    onSuccess: () => {
      toast.success("Talimat başarıyla güncellendi!");
      setEditingInstruction(null);
      (utils as any).admin.instructions.listAll.invalidate();
      (utils as any).instructions.list.invalidate();
    },
    onError: (error: any) => {
      toast.error(error.message || "Talimat güncellenirken hata oluştu");
    },
  })) as any;

  const deleteMutation = ((trpc as any).admin.instructions.delete.useMutation({
    onSuccess: () => {
      toast.success("Talimat başarıyla silindi!");
      (utils as any).admin.instructions.listAll.invalidate();
      (utils as any).instructions.list.invalidate();
    },
    onError: (error: any) => {
      toast.error(error.message || "Talimat silinirken hata oluştu");
    },
  })) as any;

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      order: parseInt(formData.get("order") as string) || 0,
      isActive: ((formData.get("isActive") as string) || "true") as "true" | "false",
    });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingInstruction) return;
    const formData = new FormData(e.currentTarget);
    updateMutation.mutate({
      id: editingInstruction.id,
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      order: parseInt(formData.get("order") as string) || 0,
      isActive: ((formData.get("isActive") as string) || "true") as "true" | "false",
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Bu talimatı silmek istediğinizden emin misiniz?")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Talimatlar</h1>
            <p className="text-muted-foreground mt-2">
              Platform talimatlarını yönetin
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Yeni Talimat
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Yeni Talimat Oluştur</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <Label htmlFor="title">Başlık *</Label>
                  <Input id="title" name="title" required />
                </div>
                <div>
                  <Label htmlFor="content">İçerik *</Label>
                  <Textarea id="content" name="content" required rows={8} />
                </div>
                <div>
                  <Label htmlFor="order">Sıra</Label>
                  <Input id="order" name="order" type="number" defaultValue="0" />
                </div>
                <div>
                  <Label htmlFor="isActive">Durum</Label>
                  <select
                    id="isActive"
                    name="isActive"
                    defaultValue="true"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Oluşturuluyor..." : "Oluştur"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-6 bg-muted rounded w-1/3 mb-4" />
                  <div className="h-20 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : instructions && instructions.length > 0 ? (
          <div className="space-y-4">
            {instructions?.map((instruction: any) => (
              <Card key={instruction.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-2">{instruction.title}</h3>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-3">
                        {instruction.content}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingInstruction(instruction)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(instruction.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>Sıra: {instruction.order}</span>
                    <span>Durum: {instruction.isActive === "true" ? "Aktif" : "Pasif"}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">
                Henüz talimat eklenmemiş. Yeni talimat eklemek için yukarıdaki butonu kullanın.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Edit Instruction Dialog */}
        <Dialog open={!!editingInstruction} onOpenChange={() => setEditingInstruction(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Talimatı Düzenle</DialogTitle>
            </DialogHeader>
            {editingInstruction && (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <Label htmlFor="edit-title">Başlık *</Label>
                  <Input
                    id="edit-title"
                    name="title"
                    defaultValue={editingInstruction.title}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-content">İçerik *</Label>
                  <Textarea
                    id="edit-content"
                    name="content"
                    defaultValue={editingInstruction.content}
                    required
                    rows={8}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-order">Sıra</Label>
                  <Input
                    id="edit-order"
                    name="order"
                    type="number"
                    defaultValue={editingInstruction.order}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-isActive">Durum</Label>
                  <select
                    id="edit-isActive"
                    name="isActive"
                    defaultValue={editingInstruction.isActive}
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  >
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>
                <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Güncelleniyor..." : "Güncelle"}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
