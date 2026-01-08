# E-Ticaret Platformu - Geliştirme Planı

## Veritabanı Şeması
- [x] Kategoriler tablosu (id, name, slug, description, imageUrl, createdAt)
- [x] Ürünler tablosu (id, categoryId, name, slug, description, price, imageUrl, stock, createdAt, updatedAt)
- [x] Sepet tablosu (id, userId, createdAt, updatedAt)
- [x] Sepet öğeleri tablosu (id, cartId, productId, quantity)
- [x] Ödeme talepleri tablosu (id, userId, amount, status, telegramUsername, createdAt, approvedAt)
- [x] Kullanıcı bakiye sistemi (users tablosuna balance alanı ekle)

## Backend API'ler
- [x] Kategori listeleme API'si (public)
- [x] Ürün listeleme API'si (kategoriye göre filtreleme, public)
- [x] Ürün detay API'si (public)
- [x] Sepet görüntüleme API'si (protected)
- [x] Sepete ürün ekleme API'si (protected)
- [x] Sepetten ürün çıkarma API'si (protected)
- [x] Sepet miktarı güncelleme API'si (protected)
- [x] Ödeme talebi oluşturma API'si (protected)
- [x] Kullanıcı profil ve bakiye görüntüleme API'si (protected)
- [x] Admin: Kategori CRUD API'leri (admin only)
- [x] Admin: Ürün CRUD API'leri (admin only)
- [x] Admin: Kullanıcı bakiye güncelleme API'si (admin only)
- [x] Admin: Ödeme talepleri listeleme ve onaylama API'si (admin only)

## Frontend - Genel Tasarım
- [x] Zarif ve mükemmel (elegant) renk paleti ve tipografi seçimi
- [x] Global tema ayarları (index.css)
- [x] Ana navigasyon yapısı (header, footer)
- [x] Responsive tasarım (mobil uyumlu)

## Frontend - Kullanıcı Sayfaları
- [x] Ana sayfa (hero section, öne çıkan kategoriler)
- [x] Kategori listeleme sayfası
- [x] Ürün listeleme sayfası (kategoriye göre)
- [x] Ürün detay sayfası
- [x] Sepet sayfası
- [x] Ödeme sayfası (Telegram yönlendirmeli)
- [x] Kullanıcı profil sayfası (bakiye görüntüleme)
- [x] Giriş/Kayıt akışı (Manus OAuth)

## Frontend - Admin Paneli
- [x] Admin dashboard layout (DashboardLayout kullanarak)
- [x] Kategori yönetimi sayfası (listeleme, ekleme, düzenleme, silme)
- [x] Ürün yönetimi sayfası (listeleme, ekleme, düzenleme, silme, resim yükleme)
- [x] Kullanıcı yönetimi sayfası (listeleme, bakiye güncelleme)
- [x] Ödeme talepleri sayfası (listeleme, onaylama)

## Test ve Deployment
- [x] Vitest testleri yazma (kritik API'ler için)
- [x] Tüm özelliklerin manuel testi
- [x] Checkpoint oluşturma

## Tasarım Güncellemesi (Lotus Partner Paneli Stili)
- [x] Koyu mavi (#4A5B7C veya benzeri) sidebar renk şeması
- [x] İstatistik kartları tasarımı (yuvarlak ikonlar, gradient arka plan)
- [x] Sidebar menü ikonları ve düzeni
- [x] Header'da kullanıcı bilgisi ve kredi gösterimi
- [x] Dark mode desteği (toggle ile)
- [x] Modern kart tasarımları (gölge, yuvarlatılmış köşeler)
- [x] Dashboard istatistik kartları (güncel bakiye, toplam alınan ürün, vb.)
- [x] Genel renk paletini güncelle (mavi tonları)


## Kullanıcı Sidebar Navigasyonu (Yeni)
- [x] Sol sidebar navigasyon bileşeni oluştur (UserSidebar.tsx)
- [x] Menü öğeleri: Ana Sayfa, Sipariş Ver, Siparişlerim, Talimatlar, Kredi Ekle, Yükleme Geçmişi, Mali Geçmiş
- [x] Sidebar'ı tüm kullanıcı sayfalarına entegre et
- [x] Responsive tasarım (mobilde collapse)

## Yeni Sayfalar
- [x] Siparişlerim sayfası (Orders.tsx)
- [x] Mali Geçmiş sayfası (FinancialHistory.tsx)
- [x] Yükleme Geçmişi sayfası (LoadingHistory.tsx)
- [x] Talimatlar sayfası (Instructions.tsx)

## Veritabanı Güncellemeleri
- [x] Orders tablosu (id, userId, items, totalAmount, status, createdAt)
- [x] Transactions tablosu (id, userId, type, amount, description, createdAt)


## Alt Kategori Sistemi (Yeni)
- [x] Veritabanı şemasına subcategories tablosu ekle
- [ ] Backend API'lerine alt kategori CRUD işlemleri ekle
- [ ] Admin panelinde alt kategori yönetimi sayfası oluştur
- [ ] Ürün sayfasında alt kategorileri göster (istenirse aktif et)
- [ ] Alt kategorilere göre ürün filtreleme ekle


## Alt Kategori Yönetimi (Manuel)
- [x] Backend API'lerine alt kategori CRUD endpoint'leri ekle
- [ ] Admin panelinde kategori detay modal/sayfası oluştur
- [ ] Modal'da alt kategorileri listeleme
- [ ] Modal'da alt kategori ekleme formu
- [ ] Modal'da alt kategori düzenleme ve silme
- [ ] Alt kategorileri aktif/pasif toggle
- [ ] Ürün sayfasında alt kategorileri göster (sadece aktif olanlar)


## Ürün Alt Kategori Atama (Yeni)
- [x] Veritabanı şemasına products tablosuna subcategoryId alanı ekle
- [x] Backend API'lerinde ürün create/update'te subcategoryId desteği ekle
- [x] Admin panelinde ürün ekleme formuna alt kategori dropdown'u ekle
- [x] Admin panelinde ürün düzenleme formuna alt kategori seçimi ekle
- [x] Ürün listesinde alt kategori bilgisini göster


## Kategori Detay Modal (Yeni)
- [x] Admin kategoriler sayfasına her kategori için modal butonu ekle
- [x] Modal'da alt kategorileri listeleme
- [x] Modal'da yeni alt kategori ekleme formu
- [x] Modal'da alt kategori düzenleme
- [x] Modal'da alt kategori silme
- [x] Modal'da alt kategori aktif/pasif toggle


## Talimatlar Yönetimi (Yeni)
- [x] Veritabanı şemasına Instructions tablosu ekle
- [x] Backend API'lerine Instructions CRUD endpoint'leri ekle
- [x] Admin panelinde Instructions düzenleme sayfası oluştur
- [x] Kullanıcı tarafında Instructions sayfasını dinamik olarak göster


## Kullanıcı Yönetimi Özellikleri (Yeni)
- [x] Veritabanı şemasına isBanned alanı ekle
- [x] Backend API'lerine kullanıcı güncelleme endpoint'i ekle
- [x] Backend API'lerine kullanıcı yasaklama endpoint'i ekle
- [x] Backend API'lerine kullanıcı silme endpoint'i ekle
- [x] Admin panelinde kullanıcı bilgilerini düzenleme modal'u ekle
- [x] Admin panelinde kullanıcı yasaklama/kaldırma butonu ekle
- [x] Admin panelinde kullanıcı silme butonu ekle


## Dil Çevirisi (Yeni)
- [x] UserSidebar'ı İngilizceye çevir
- [x] Ana sayfayı İngilizceye çevir
- [x] Ürün sayfalarını İngilizceye çevir
- [ ] Sepet sayfasını İngilizceye çevir
- [x] Ödeme sayfasını İngilizceye çevir
- [ ] Profil sayfasını İngilizceye çevir
- [x] Talimatlar sayfasını İngilizceye çevir
- [x] Tüm toast mesajlarını İngilizceye çevir
- [x] Admin paneli Türkçe kalacak


## Sign In Sayfası Tasarımı (Yeni)
- [x] Arka plan görselleri oluştur (Windows, Office, SEO, antivirüs, WordPress)
- [x] Sign In sayfasında "WELCOME TO JNZ SHOP" yazısı ekle
- [x] Arka plan görselleri ile carousel/slider ekle
- [x] Sign In formunu güncelle
- [x] Carousel görselleri kaldır - sayfayı basitleştir


## Özel Giriş ve Kayıt Sistemi (Manus OAuth Yerine)
- [x] Veritabanı şemasına email, password hash, createdAt alanları ekle
- [x] Backend API'lerine register endpoint'i ekle (email ve şifre ile)
- [x] Backend API'lerine login endpoint'i ekle (JWT token döndür)
- [x] Backend API'lerine logout endpoint'i ekle
- [x] Giriş sayfasını özel form ile güncelle
- [x] Üye kayıt sayfasını oluştur
- [x] Oturum yönetimini JWT ile güncelle
- [x] Şifre hashleme (bcrypt) ekle
- [x] Email validasyonu ekle
- [x] Hata mesajları ekle (kullanıcı bulunamadı, şifre yanlış, vb.)
- [x] Testleri güncelle


## Email Onay Sistemi (Yeni)
- [x] Veritabanı şemasına isEmailVerified ve emailVerificationToken alanları ekle
- [x] Email gönderme servisi entegre et (Manus built-in API)
- [x] Backend API'lerine email onay token oluşturma ekle
- [x] Backend API'lerine email onay doğrulama endpoint'i ekle
- [x] Kayıt sırasında onay email'i gönder
- [x] Email onay sayfası oluştur (token doğrulama)
- [ ] Doğrulanmamış email'li kullanıcılar giriş yapamaz (TODO: login endpoint'inde kontrol ekle)
- [x] Email onay token'ı expire zamanı ekle (24 saat)
- [x] Testleri yaz ve çalıştır


## Bug Fixes (Yeni)
- [x] Route parametresi ile "/" sayfasına erişildiğinde 404 hatası düzelt (/?from_webdev=1)


## UI Geliştirilmeleri (Yeni)
- [x] Sol sidebar'a Telegram yazısı ve amblemi ekle (t.me/tolgacangul)

## Admin Hesabı ve Kayıt Kontrolü (Yeni)
- [x] Veritabanına admin hesabı ekle (cangultlg@gmail.com / 1231235123Aq)
- [x] Auth.tsx'de kayıt seçeneğini kapat - sadece giriş göster
- [x] Admin panelinde kullanıcı oluşturma sayfası ekle
- [ ] Admin tarafından kullanıcı oluşturma endpoint'i ekle (TODO: Backend endpoint yapılacak)


## Sign In Sayfası Geliştirilmeleri (Yeni)
- [x] Sign In butonunun altına Telegram kayıt talimatı ekle (baloncuk)
- [x] "To register, contact us via Telegram." yazısı ekle
- [x] Yazıya tıklandığında t.me/tolgacangul adresine yönlendir

## Admin Kullanıcı Oluşturma Backend (Yeni)
- [x] Backend'de admin.users.create endpoint'i ekle
- [x] Frontend'de kullanıcı oluşturma formu backend'e bağla
- [x] Şifre hashleme ve validasyon ekle
- [x] Testleri yaz ve çalıştır


## Sign In Sayfası Düzeltmeleri (Yeni)
- [x] Home.tsx'de giriş yapmayan kullanıcıları Sign In'e yönlendirmesini kaldır
- [x] Auth.tsx'de Manus OAuth bağlantılarını kaldır
- [x] Email/şifre giriş yapınca direkt ana sayfaya yönlendir


## Şifremi Unuttum Özelliği (Yeni)
- [x] Veritabanı şemasına passwordResetToken ve passwordResetExpiry alanları ekle
- [x] Backend'de forgot-password endpoint'i ekle (email gönderme)
- [x] Backend'de reset-password endpoint'i ekle (token doğrulama ve şifre güncelleme)
- [x] Frontend'de ForgotPassword sayfası oluştur
- [x] Frontend'de ResetPassword sayfası oluştur
- [x] Auth.tsx'de "Şifremi Unuttum" linki ekle
- [x] Email ile şifre sıfırlama linki gönder
- [x] Testleri yaz ve çalıştır


## Bug Fixes (Devam)
- [x] Sign In'den giriş yapınca Manus giriş ekranına yönlendiriliyordu - direkt ana sayfaya yönlendir
- [x] Home.tsx'de giriş yapmayan kullanıcılar için "Alışveriş yapmak için giriş yapın" bölümünü kaldır

- [x] Sign In'de giriş yapınca ana sayfaya yönlendirilmiyor - düzelt


## REST API Migration (Yeni)
- [ ] tRPC ve Manus OAuth kodlarını kaldır
- [ ] Clean REST API client oluştur (axios/fetch)
- [ ] Login/Register flows'u REST API ile uyumlu hale getir
- [ ] User context'i REST API ile güncelle
- [ ] Environment variables (.env) ayarla
- [ ] API endpoint'lerini belgelendir
- [ ] Frontend'i test et ve production'a hazırla
