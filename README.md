# BİLSEM Hazırlık

BİLSEM tablet sınavına hazırlanan çocuklar için soru çözme ve deneme uygulaması.
Next.js (App Router) · TypeScript · Tailwind · Firebase Auth · Cloud Firestore · Vercel.

> **Durum:** Faz 1 (temel, auth, profil, kurallar) tamamlandı. Soru motoru, admin paneli ve istatistikler sonraki fazlarda.

## 1. Yerelde çalıştırma

```bash
npm install
npm run dev
```

`.env.local` hazır gelir. Başka bir ortamda `.env.example` dosyasını kopyalayıp doldur. `.env.local` repoya gitmez.

## 2. Firebase kurulumu (ahbaots projesi, ortak proje)

Ücretsiz (Spark) planda adlandırılmış ikinci veritabanı açılamadığı için uygulama **`(default)` Firestore veritabanını diğer uygulamayla paylaşır**. Bu yüzden:

- Tüm koleksiyonlar **`bilsem_`** önekiyle açılır (`bilsem_users`, `bilsem_questions`, ...). Diğer uygulamanın koleksiyonlarına dokunulmaz, adlar çakışmaz.
- Admin rolü ve profil yalnızca `bilsem_users` koleksiyonundan okunur (diğer uygulamanın `users` koleksiyonu kullanılmaz).
- **Kurallar CLI ile deploy edilmez.** `firebase.json` bilerek boştur. Aksi halde diğer uygulamanın kuralları ezilebilir.

### 2.1 Authentication
Build → Authentication → Sign-in method: **Email/Password** ve **Google** etkin olmalı. Kullanıcı havuzu diğer uygulamayla ortaktır.

### 2.2 Authorized domains
Authentication → Settings → Authorized domains → Vercel alan adını ekle (ör. `bilsem-hazirlik.vercel.app`). Mevcut alan adlarını silme.

### 2.3 Firestore kuralları (EN ÖNEMLİ ADIM)
1. Firebase Console → Firestore Database → **Rules** sekmesini aç.
2. **Mevcut kuralları kopyalayıp bir yere yedekle.**
3. `bilsem.rules.snippet` dosyasındaki `BAŞLANGIÇ` ile `BİTİŞ` arasındaki kısmı, mevcut kuralların içindeki `match /databases/{database}/documents { ... }` bloğunun **içine**, diğer kuralların altına yapıştır. Mevcut hiçbir satırı silme.
4. **Publish**.

Kontrol et: mevcut kurallarda `match /{document=**} { allow read, write: if request.auth != null; }` gibi geniş bir kural varsa, Firestore kuralları birbirini "veya" ile birleştirdiği için bu kural bilsem_ koleksiyonlarını da herkese açar. Böyle bir kural varsa bana haber ver.

### 2.4 Index'ler
`bilsem.indexes.json` bir referans listesidir. Bileşik index'ler gerektiğinde şu yollardan biriyle oluşturulur:
- Uygulama ilgili sorguyu ilk çalıştırdığında tarayıcı konsolunda çıkan hata mesajındaki bağlantıya tıkla (index otomatik taslağı hazır gelir), ya da
- Firestore → Indexes → Composite → Add index ile dosyadaki alanları gir.

## 3. Profil mantığı
Authentication havuzu ortak olduğu için, giriş yapan kullanıcının `bilsem_users/{uid}` belgesi yoksa **Profilini tamamla** ekranına yönlendirilir. Profil oluşturulmadan hiçbir uygulama verisi okunamaz (arayüz ve kurallar bunu zorlar).

## 4. İlk admini atama
Kural gereği kullanıcı kendi `role` alanını değiştiremez, bu yüzden ilk admin elle atanır:
1. Admin olacak kişi uygulamaya kayıt olur ve profilini tamamlar (`bilsem_users/{uid}` oluşur).
2. Firebase Console → Firestore → **`bilsem_users`** koleksiyonu → ilgili uid belgesi.
3. `role` alanını `user` yerine `admin` yap, çıkış yapıp tekrar gir. Üst çubukta **Yönetim** düğmesi görünür.

## 5. Vercel'e deploy
1. Repoyu GitHub'a gönder, Vercel'de **Add New → Project** ile içe aktar.
2. **Settings → Environment Variables** bölümüne `.env.example` içindeki tüm anahtarları ekle (Production, Preview, Development). `NEXT_PUBLIC_FIRESTORE_DATABASE_ID` değeri `(default)` olacak.
3. `FIREBASE_SERVICE_ACCOUNT_JSON` (Faz 2, sunucu tarafı puanlama): Firebase Console → Project settings → Service accounts → **Generate new private key**. JSON'un içeriğini **tek satır** olarak yapıştır. `NEXT_PUBLIC_` ile başlatma. Dosyayı repoya ekleme.
4. Değişkenleri ekledikten sonra **Redeploy** et.

## 6. Güvenlik notları
- Firebase web API anahtarı istemcide görünür olacak şekilde tasarlanmıştır; asıl güvenlik Firestore kurallarındadır. İstersen Google Cloud Console → Credentials üzerinden anahtarı alan adlarına kısıtla (diğer uygulamanın alan adlarını da listede tut).
- Doğru cevaplar `bilsem_questions` yerine `bilsem_questionKeys` koleksiyonunda tutulur ve istemciye kapalıdır. Cevap kontrolü Faz 2'de `firebase-admin` ile sunucuda yapılır.
- `bilsem_exams` sorguları `where("published", "==", true)` ile yapılmalıdır.
- Daha sonra Blaze plana geçip adlandırılmış DB açarsan: `NEXT_PUBLIC_FIRESTORE_DATABASE_ID` değerini değiştirmen yeterli (verileri taşıman gerekir).

## 7. Klasör yapısı (Faz 1)
```
src/
├─ app/ (auth)/giris|kayit|sifremi-unuttum · profil-tamamla · (app)/ · admin/
├─ components/{guards,ui}
├─ context/AuthProvider.tsx
├─ lib/{firebase.ts, collections.ts, authErrors.ts}
├─ services/users.ts
└─ types/
```
