import { useAuth } from "@/_core/hooks/useAuth";
import UserSidebar from "@/components/UserSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Products() {
  const { isAuthenticated } = useAuth();
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>();
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | undefined>();

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: subcategories } = trpc.subcategories.listByCategory.useQuery(
    { categoryId: selectedCategoryId || 0 },
    { enabled: !!selectedCategoryId && !selectedSubcategoryId }
  );
  const { data: products, isLoading } = trpc.products.list.useQuery({
    categoryId: selectedCategoryId,
  });

  const addToCartMutation = trpc.cart.add.useMutation({
    onSuccess: () => {
      toast.success("Product added to cart!");
    },
    onError: (error) => {
      toast.error(error.message || "Error adding product");
    },
  });

  const handleAddToCart = (productId: number) => {
    if (!isAuthenticated) {
      toast.error("Sign in to add products to cart");
      return;
    }
    addToCartMutation.mutate({ productId, quantity: 1 });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold">Sign In to View Products</h1>
          <p className="text-muted-foreground">You must sign in to shop</p>
          <a href={getLoginUrl()}>
            <Button size="lg">Sign In</Button>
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
        <main className="flex-1 py-8 md:ml-64">
          <div className="container">
            {!selectedCategoryId ? (
              <>
                {/* Categories Grid */}
                <div className="mb-8">
                  <h1 className="text-3xl font-bold mb-8">Categories</h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categories?.map((category) => (
                      <Card 
                        key={category.id} 
                        className="overflow-hidden cursor-pointer hover:shadow-lg transition-all group"
                      >
                        {category.imageUrl && (
                          <div className="relative h-40 bg-gradient-to-br from-primary/20 to-secondary/20 overflow-hidden">
                            <img
                              src={category.imageUrl}
                              alt={category.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            />
                          </div>
                        )}
                        <CardContent className="p-6">
                          <h3 className="text-lg font-bold mb-2">{category.name}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                            {category.description || "Category description"}
                          </p>
                        </CardContent>
                        <CardFooter className="p-6 pt-0">
                          <Button 
                            onClick={() => setSelectedCategoryId(category.id)}
                            className="w-full"
                          >
                            View Subcategories
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                </div>
              </>
            ) : !selectedSubcategoryId ? (
              <>
                {/* Back Button */}
                <div className="mb-8">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSelectedCategoryId(undefined);
                      setSelectedSubcategoryId(undefined);
                    }}
                  >
                    ← Back to Categories
                  </Button>
                </div>

                {/* Subcategories Grid */}
                <div>
                  <h2 className="text-3xl font-bold mb-8">
                    {categories?.find(c => c.id === selectedCategoryId)?.name} - Subcategories
                  </h2>

                  {subcategories && subcategories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {subcategories.map((subcategory) => (
                        <Card 
                          key={subcategory.id} 
                          className="overflow-hidden cursor-pointer hover:shadow-lg transition-all group"
                        >
                          {subcategory.imageUrl && (
                            <div className="relative h-40 bg-gradient-to-br from-primary/20 to-secondary/20 overflow-hidden">
                              <img
                                src={subcategory.imageUrl}
                                alt={subcategory.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                              />
                            </div>
                          )}
                          <CardContent className="p-6">
                            <h3 className="text-lg font-bold mb-2">{subcategory.name}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                              {subcategory.description || "Subcategory description"}
                            </p>
                          </CardContent>
                          <CardFooter className="p-6 pt-0">
                            <Button 
                              onClick={() => setSelectedSubcategoryId(subcategory.id)}
                              className="w-full"
                            >
                              View Products
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No subcategories in this category.</p>
                      <Button 
                        variant="outline"
                        onClick={() => setSelectedSubcategoryId(-1)}
                        className="mt-4"
                      >
                        View All Products
                      </Button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Back Button */}
                <div className="mb-8 flex gap-2">
                  <Button 
                    variant="outline"
                    onClick={() => setSelectedSubcategoryId(undefined)}
                  >
                    ← Back to Subcategories
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSelectedCategoryId(undefined);
                      setSelectedSubcategoryId(undefined);
                    }}
                  >
                    ← Back to Categories
                  </Button>
                </div>

                {/* Products Grid */}
                <div>
                  <h2 className="text-3xl font-bold mb-8">
                    {selectedSubcategoryId === -1 
                      ? `${categories?.find(c => c.id === selectedCategoryId)?.name} - All Products`
                      : `${categories?.find(c => c.id === selectedCategoryId)?.name} - ${subcategories?.find(s => s.id === selectedSubcategoryId)?.name}`
                    }
                  </h2>

                  {isLoading ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">Loading products...</p>
                    </div>
                  ) : products && products.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {products.map((product) => (
                        <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                          {product.imageUrl && (
                            <div className="relative h-48 bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <CardContent className="p-4">
                            <h3 className="font-bold text-lg mb-2 line-clamp-2">{product.name}</h3>
                            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                              {product.description}
                            </p>
                            <div className="flex items-center justify-between mb-4">
                              <span className="text-2xl font-bold text-primary">
                                ${parseFloat(product.price).toFixed(2)}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                Stock: {product.stock}
                              </span>
                            </div>
                          </CardContent>
                          <CardFooter className="p-4 pt-0">
                            <Button
                              onClick={() => handleAddToCart(product.id)}
                              disabled={product.stock === 0 || addToCartMutation.isPending}
                              className="w-full gap-2"
                            >
                              <ShoppingCart className="h-4 w-4" />
                              Add to Cart
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No products in this subcategory.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-card/50 py-8">
          <div className="container text-center text-muted-foreground">
            <p>&copy; 2026 E-Commerce Platform. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
