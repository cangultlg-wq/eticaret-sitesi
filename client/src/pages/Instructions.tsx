import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export default function Instructions() {
  const { isAuthenticated } = useAuth();
  const { data: instructions, isLoading } = (trpc as any).instructions.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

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

  return (
    <div className="flex min-h-screen bg-background">
      <UserSidebar />
      <main className="flex-1 md:ml-64">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Talimatlar</h1>
            <p className="text-muted-foreground">
              Platform kullanımı hakkında detaylı talimatları aşağıda bulabilirsiniz.
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : instructions && instructions.length > 0 ? (
            <div className="grid gap-6">
              {instructions?.map((instruction: any) => (
                <Card key={instruction.id}>
                  <CardHeader>
                    <CardTitle>{instruction.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {instruction.content}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">
                  Henüz talimat eklenmemiş.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
