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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Edit, Plus, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminProducts() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const utils = trpc.useUtils();

  const { data: products, isLoading } = trpc.admin.products.list.useQuery();
  const { data: categories } = trpc.admin.categories.list.useQuery();
  const { data: subcategories } = trpc.admin.subcategories.listByCategory.useQuery(
    { categoryId: selectedCategoryId || 0 },
    { enabled: !!selectedCategoryId }
  );

  const createMutation = trpc.admin.products.create.useMutation({
    onSuccess: () => {
      toast.success("Ürün başarıyla oluşturuldu!");
      setIsCreateOpen(false);
      setImageUrl("");
      setSelectedCategoryId(null);
      utils.admin.products.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Ürün oluşturulurken hata oluştu");
    },
  });

  const updateMutation = trpc.admin.products.update.useMutation({
    onSuccess: () => {
      toast.success("Ürün başarıyla güncellendi!");
      setEditingProduct(null);
      setImageUrl("");
      setSelectedCategoryId(null);
      utils.admin.products.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Ürün güncellenirken hata oluştu");
    },
  });

  const deleteMutation = trpc.admin.products.delete.useMutation({
    onSuccess: () => {
      toast.success("Ürün başarıyla silindi!");
      utils.admin.products.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Ürün silinirken hata oluştu");
    },
  });

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Görsel URL'sini gir (örnek: https://example.com/image.jpg)
      const url = prompt('Görsel URL\'sini girin (örn: https://example.com/image.jpg)');
      if (url) {
        setImageUrl(url);
        toast.success("Görsel URL kaydedildi");
      }
      setUploadingImage(false);
    } catch (error) {
      toast.error("Görsel yüklenirken hata oluştu");
      setUploadingImage(false);
    }
  };

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const subcategoryIdStr = formData.get("subcategoryId") as string;
    createMutation.mutate({
      categoryId: parseInt(formData.get("categoryId") as string),
      subcategoryId: subcategoryIdStr ? parseInt(subcategoryIdStr) : undefined,
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: formData.get("description") as string || undefined,
      price: parseFloat(formData.get("price") as string),
      stock: parseInt(formData.get("stock") as string),
      imageUrl: imageUrl || undefined,
    });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProduct) return;
    const formData = new FormData(e.currentTarget);
    const subcategoryIdStr = formData.get("subcategoryId") as string;
    updateMutation.mutate({
      id: editingProduct.id,
      categoryId: parseInt(formData.get("categoryId") as string),
      subcategoryId: subcategoryIdStr ? parseInt(subcategoryIdStr) : null,
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: formData.get("description") as string || undefined,
      price: parseFloat(formData.get("price") as string),
      stock: parseInt(formData.get("stock") as string),
      imageUrl: imageUrl || editingProduct.imageUrl || undefined,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Bu ürünü silmek istediğinizden emin misiniz?")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Ürünler</h1>
            <p className="text-muted-foreground mt-2">
              Ürünlerinizi yönetin
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Yeni Ürün
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Yeni Ürün Oluştur</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <Label htmlFor="categoryId">Kategori *</Label>
                  <Select name="categoryId" required onValueChange={(val) => setSelectedCategoryId(parseInt(val))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Kategori seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedCategoryId && subcategories && subcategories.length > 0 && (
                  <div>
                    <Label htmlFor="subcategoryId">Alt Kategori (İsteğe Bağlı)</Label>
                    <Select name="subcategoryId">
                      <SelectTrigger>
                        <SelectValue placeholder="Alt kategori seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {subcategories.map((subcat) => (
                          <SelectItem key={subcat.id} value={subcat.id.toString()}>
                            {subcat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <Label htmlFor="name">Ürün Adı *</Label>
                  <Input id="name" name="name" required />
                </div>
                <div>
                  <Label htmlFor="slug">Slug *</Label>
                  <Input id="slug" name="slug" required placeholder="ornek-urun" />
                </div>
                <div>
                  <Label htmlFor="description">Açıklama</Label>
                  <Textarea id="description" name="description" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price ($) *</Label>
                    <Input id="price" name="price" type="number" step="0.01" min="0" required />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stok *</Label>
                    <Input id="stock" name="stock" type="number" min="0" required />
                  </div>
                </div>
                <div>
                  <Label>Ürün Görseli</Label>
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
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="aspect-square bg-muted rounded mb-4" />
                  <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <Card key={product.id}>
                <CardContent className="p-4">
                  <div className="aspect-square rounded-lg overflow-hidden mb-4 bg-muted">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Upload className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">Slug: {product.slug}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-bold text-primary">
                      ${parseFloat(product.price).toFixed(2)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Stok: {product.stock}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingProduct(product);
                        setImageUrl(product.imageUrl || "");
                        setSelectedCategoryId(product.categoryId);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Henüz ürün eklenmemiş</p>
            </CardContent>
          </Card>
        )}

        {editingProduct && (
          <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Ürünü Düzenle</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <Label htmlFor="categoryId">Kategori *</Label>
                  <Select name="categoryId" required defaultValue={editingProduct.categoryId.toString()} onValueChange={(val) => setSelectedCategoryId(parseInt(val))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Kategori seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {selectedCategoryId && subcategories && subcategories.length > 0 && (
                  <div>
                    <Label htmlFor="subcategoryId">Alt Kategori (İsteğe Bağlı)</Label>
                    <Select name="subcategoryId" defaultValue={editingProduct.subcategoryId?.toString() || ""}>
                      <SelectTrigger>
                        <SelectValue placeholder="Alt kategori seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {subcategories.map((subcat) => (
                          <SelectItem key={subcat.id} value={subcat.id.toString()}>
                            {subcat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <Label htmlFor="name">Ürün Adı *</Label>
                  <Input id="name" name="name" required defaultValue={editingProduct.name} />
                </div>
                <div>
                  <Label htmlFor="slug">Slug *</Label>
                  <Input id="slug" name="slug" required defaultValue={editingProduct.slug} placeholder="ornek-urun" />
                </div>
                <div>
                  <Label htmlFor="description">Açıklama</Label>
                  <Textarea id="description" name="description" defaultValue={editingProduct.description || ""} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Price ($) *</Label>
                    <Input id="price" name="price" type="number" step="0.01" min="0" required defaultValue={editingProduct.price} />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stok *</Label>
                    <Input id="stock" name="stock" type="number" min="0" required defaultValue={editingProduct.stock} />
                  </div>
                </div>
                <div>
                  <Label>Ürün Görseli</Label>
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
            </DialogContent>
          </Dialog>
        )}
      </div>
    </DashboardLayout>
  );
}
