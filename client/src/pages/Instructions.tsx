import UserSidebar from "@/components/UserSidebar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
            <Card className="border">
              <CardContent className="p-0">
                <Accordion type="single" collapsible className="w-full">
                  {instructions?.map((instruction: any, index: number) => (
                    <AccordionItem 
                      key={instruction.id} 
                      value={`item-${instruction.id}`}
                      className={index !== instructions.length - 1 ? "border-b" : ""}
                    >
                      <AccordionTrigger className="px-6 py-4 hover:bg-muted/50 transition-colors">
                        <span className="text-left font-semibold text-base">
                          {instruction.title}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 py-4 bg-muted/30">
                        <p className="text-muted-foreground whitespace-pre-wrap">
                          {instruction.content}
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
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
