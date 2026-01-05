import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { CheckCircle, AlertCircle, Loader } from "lucide-react";

export default function VerifyEmail() {
  const [, navigate] = useLocation();
  const [token, setToken] = useState<string>("");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  const verifyMutation = trpc.auth.verifyEmail.useMutation();

  useEffect(() => {
    // URL'den token'ı al
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");

    if (!tokenParam) {
      setStatus("error");
      setMessage("Email onay linki bulunamadı.");
      return;
    }

    setToken(tokenParam);

    // Token'ı doğrula
    const verifyToken = async () => {
      try {
        const result = await verifyMutation.mutateAsync({ token: tokenParam });
        if (result.success) {
          setStatus("success");
          setMessage("Email adresiniz başarıyla doğrulandı!");
          toast.success("Email doğrulama başarılı!");
          
          // 3 saniye sonra giriş sayfasına yönlendir
          setTimeout(() => {
            navigate("/auth");
          }, 3000);
        }
      } catch (error: any) {
        setStatus("error");
        setMessage(error.message || "Email doğrulama başarısız oldu.");
        toast.error(error.message || "Email doğrulama başarısız");
      }
    };

    verifyToken();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 p-4">
      <Card className="w-full max-w-md shadow-2xl border-blue-700">
        <CardHeader className="space-y-2">
          <div className="flex justify-center mb-4">
            {status === "loading" && <Loader className="w-12 h-12 text-blue-500 animate-spin" />}
            {status === "success" && <CheckCircle className="w-12 h-12 text-green-500" />}
            {status === "error" && <AlertCircle className="w-12 h-12 text-red-500" />}
          </div>
          <CardTitle className="text-2xl text-center">
            {status === "loading" && "Email Doğrulanıyor..."}
            {status === "success" && "Email Doğrulandı!"}
            {status === "error" && "Doğrulama Başarısız"}
          </CardTitle>
          <CardDescription className="text-center">
            {message}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {status === "success" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Giriş sayfasına yönlendiriliyorsunuz...
              </p>
              <Button
                onClick={() => navigate("/auth")}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
              >
                Giriş Sayfasına Git
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Lütfen tekrar kayıt olmayı deneyin veya destek ile iletişime geçin.
              </p>
              <Button
                onClick={() => navigate("/auth")}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                Giriş Sayfasına Dön
              </Button>
            </div>
          )}

          {status === "loading" && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Lütfen bekleyin...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
