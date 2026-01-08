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
import { Edit, Plus, Trash2, Settings } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminCategories() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [selectedCategoryForSubcats, setSelectedCategoryForSubcats] = useState<any>(null);
  const [isSubcatsOpen, setIsSubcatsOpen] = useState(false);
  const [newSubcatName, setNewSubcatName] = useState("");
  const [editingSubcat, setEditingSubcat] = useState<any>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const utils = trpc.useUtils();

  const { data: categories, isLoading } = trpc.admin.categories.list.useQuery();
  const { data: subcategories } = trpc.admin.subcategories.listByCategory.useQuery(
    { categoryId: selectedCategoryForSubcats?.id || 0 },
    { enabled: !!selectedCategoryForSubcats }
  );

  const createMutation = trpc.admin.categories.create.useMutation({
    onSuccess: () => {
      toast.success("Kategori başarıyla oluşturuldu!");
      setIsCreateOpen(false);
      setImageUrl("");
      utils.admin.categories.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Kategori oluşturulurken hata oluştu");
    },
  });

  const updateMutation = trpc.admin.categories.update.useMutation({
    onSuccess: () => {
      toast.success("Kategori başarıyla güncellendi!");
      setEditingCategory(null);
      setImageUrl("");
      utils.admin.categories.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Kategori güncellenirken hata oluştu");
    },
  });

  const deleteMutation = trpc.admin.categories.delete.useMutation({
    onSuccess: () => {
      toast.success("Kategori başarıyla silindi!");
      utils.admin.categories.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Kategori silinirken hata oluştu");
    },
  });

  const createSubcatMutation = trpc.admin.subcategories.create.useMutation({
    onSuccess: () => {
      toast.success("Alt kategori başarıyla oluşturuldu!");
      setNewSubcatName("");
      utils.admin.subcategories.listByCategory.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Alt kategori oluşturulurken hata oluştu");
    },
  });

  const updateSubcatMutation = trpc.admin.subcategories.update.useMutation({
    onSuccess: () => {
      toast.success("Alt kategori başarıyla güncellendi!");
      setEditingSubcat(null);
      utils.admin.subcategories.listByCategory.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Alt kategori güncellenirken hata oluştu");
    },
  });

  const deleteSubcatMutation = trpc.admin.subcategories.delete.useMutation({
    onSuccess: () => {
      toast.success("Alt kategori başarıyla silindi!");
      utils.admin.subcategories.listByCategory.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Alt kategori silinirken hata oluştu");
    },
  });

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
        toast.success("Image uploaded (temporary)");
        setUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Error uploading image");
      setUploadingImage(false);
    }
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: formData.get("description") as string || undefined,
      imageUrl: imageUrl || undefined,
    });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingCategory) return;
    const formData = new FormData(e.currentTarget);
    updateMutation.mutate({
      id: editingCategory.id,
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: formData.get("description") as string || undefined,
      imageUrl: imageUrl || editingCategory.imageUrl,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Bu kategoriyi silmek istediğinizden emin misiniz?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleCreateSubcat = () => {
    if (!selectedCategoryForSubcats || !newSubcatName.trim()) return;
    createSubcatMutation.mutate({
      categoryId: selectedCategoryForSubcats.id,
      name: newSubcatName,
      slug: newSubcatName.toLowerCase().replace(/\s+/g, "-"),
    });
  };

  const handleUpdateSubcat = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingSubcat) return;
    const formData = new FormData(e.currentTarget);
    updateSubcatMutation.mutate({
      id: editingSubcat.id,
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
    });
  };

  const handleDeleteSubcat = (id: number) => {
    if (confirm("Bu alt kategoriyi silmek istediğinizden emin misiniz?")) {
      deleteSubcatMutation.mutate({ id });
    }
  };

  const handleToggleSubcatActive = (subcat: any) => {
    updateSubcatMutation.mutate({
      id: subcat.id,
      isActive: !subcat.isActive,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Kategoriler</h1>
            <p className="text-muted-foreground mt-2">
              Ürün kategorilerini yönetin
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Yeni Kategori
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Yeni Kategori Oluştur</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <Label htmlFor="name">Kategori Adı *</Label>
                  <Input id="name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="slug">Slug *</Label>
                  <Input id="slug" name="slug" required placeholder="ornek-kategori" />
                  <p className="text-xs text-muted-foreground mt-1">
                    URL'de kullanılacak benzersiz isim
                  </p>
                </div>
                <div>
                  <Label htmlFor="description">Açıklama</Label>
                  <Textarea id="description" name="description" />
                </div>
                <div>
                  <Label>Kategori Görseli</Label>
                  <div className="mt-2 space-y-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                      disabled={uploadingImage}
                    />
                    {imageUrl && (
                      <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                        <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Oluşturuluyor..." : "Oluştur"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-32 bg-muted rounded mb-4" />
                  <div className="h-6 bg-muted rounded w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : categories && categories.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Card key={category.id}>
                <CardContent className="p-6">
                  {category.imageUrl && (
                    <div className="aspect-video rounded-lg overflow-hidden mb-4 bg-muted">
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <h3 className="text-lg font-semibold mb-2">{category.name}</h3>
                  <p className="text-sm text-muted-foreground mb-1">Slug: {category.slug}</p>
                  {category.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {category.description}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setEditingCategory(category)}
                    >
                      <Edit className="mr-2 h-3 w-3" />
                      Düzenle
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedCategoryForSubcats(category);
                        setIsSubcatsOpen(true);
                      }}
                    >
                      <Settings className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(category.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">
                Henüz kategori eklenmemiş. Yeni kategori eklemek için yukarıdaki butonu kullanın.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Edit Category Dialog */}
        <Dialog open={!!editingCategory} onOpenChange={() => setEditingCategory(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Kategori Düzenle</DialogTitle>
            </DialogHeader>
            {editingCategory && (
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Kategori Adı *</Label>
                  <Input
                    id="edit-name"
                    name="name"
                    defaultValue={editingCategory.name}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-slug">Slug *</Label>
                  <Input
                    id="edit-slug"
                    name="slug"
                    defaultValue={editingCategory.slug}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-description">Açıklama</Label>
                  <Textarea
                    id="edit-description"
                    name="description"
                    defaultValue={editingCategory.description || ""}
                  />
                </div>
                <div>
                  <Label>Kategori Görseli</Label>
                  <div className="mt-2 space-y-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                      disabled={uploadingImage}
                    />
                    {imageUrl && (
                      <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                        <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? "Güncelleniyor..." : "Güncelle"}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Subcategories Management Dialog */}
        <Dialog open={isSubcatsOpen} onOpenChange={setIsSubcatsOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedCategoryForSubcats?.name} - Alt Kategoriler
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* Add new subcategory */}
              <div className="border rounded-lg p-4 bg-muted/50">
                <Label htmlFor="new-subcat">Yeni Alt Kategori Ekle</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="new-subcat"
                    placeholder="Alt kategori adı"
                    value={newSubcatName}
                    onChange={(e) => setNewSubcatName(e.target.value)}
                  />
                  <Button
                    onClick={handleCreateSubcat}
                    disabled={createSubcatMutation.isPending || !newSubcatName.trim()}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Subcategories list */}
              <div className="space-y-2">
                {subcategories && subcategories.length > 0 ? (
                  subcategories.map((subcat) => (
                    <div key={subcat.id} className="flex items-center gap-2 p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{subcat.name}</p>
                        <p className="text-xs text-muted-foreground">Slug: {subcat.slug}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant={subcat.isActive ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleToggleSubcatActive(subcat)}
                        >
                          {subcat.isActive ? "Aktif" : "Pasif"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingSubcat(subcat)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteSubcat(subcat.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-4">
                    Henüz alt kategori eklenmemiş
                  </p>
                )}
              </div>

              {/* Edit subcategory */}
              {editingSubcat && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Alt Kategoriyi Düzenle</h4>
                  <form onSubmit={handleUpdateSubcat} className="space-y-3">
                    <div>
                      <Label htmlFor="edit-subcat-name">Ad</Label>
                      <Input
                        id="edit-subcat-name"
                        name="name"
                        defaultValue={editingSubcat.name}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-subcat-slug">Slug</Label>
                      <Input
                        id="edit-subcat-slug"
                        name="slug"
                        defaultValue={editingSubcat.slug}
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        className="flex-1"
                        disabled={updateSubcatMutation.isPending}
                      >
                        {updateSubcatMutation.isPending ? "Güncelleniyor..." : "Güncelle"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditingSubcat(null)}
                      >
                        İptal
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
