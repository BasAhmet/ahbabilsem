# BİLSEM Hazırlık

BİLSEM tablet sınavına hazırlanan çocuklar için soru çözme ve deneme uygulaması.
Next.js (App Router) · TypeScript · Tailwind · Firebase Auth · Cloud Firestore · Vercel.

> **Durum:** Faz 1 (temel, auth, profil, kurallar) tamamlandı. Soru motoru, admin paneli ve istatistikler sonraki fazlarda.

## 1. Yerelde çalıştırma

```bash
npm install
npm run dev
```

`.env.local` hazır gelir. Başka bir ortamda `.env.example` dosyasını kopyalayıp doldur.
`.env.local` `.gitignore` içindedir, repoya gitmez.

## 2. Firebase kurulumu (ahbaots projesi, ortak proje)

Bu uygulama, içinde başka bir uygulama da bulunan projeyi kullanır. **Default Firestore veritabanına dokunulmaz.**

1. **Yeni veritabanı:** Firebase Console → Firestore Database → veritabanı seçicisinden **Add database**.
   Database ID olarak `bilsem` yaz, konumu seç (Türkiye için `eur3` ya da `europe-west1` uygundur), **Production mode** ile oluştur.
2. **Yeni web app:** Project settings → General → Your apps → **Add app (Web)**. Çıkan config değerlerini `.env.local` içine yaz. (Bu projenin değerleri zaten yazıldı. Bu adım yalnızca bu uygulamaya ayrı bir web app kaydı istiyorsan gerekir. Yeni kaydederseniz `appId` ve `measurementId` değişir.)
3. **Authentication:** Build → Authentication → Sign-in method: **Email/Password** ve **Google** etkin olmalı. Kullanıcı havuzu diğer uygulamayla ortaktır.
4. **Authorized domains:** Authentication → Settings → Authorized domains → Vercel domainini ekle (ör. `bilsem-hazirlik.vercel.app` ve varsa özel alan adın).
5. **Kuralları ve index'leri yükle:**

   ```bash
   npm i -g firebase-tools
   firebase login
   firebase deploy --only firestore:bilsem
   ```

   > ⚠️ **Uyarı:** `firebase deploy --only firestore` (sonunda `:bilsem` olmadan) kullanma. Komut yanlış kullanılırsa diğer uygulamanın kuralları etkilenebilir. Bu repodaki `firebase.json` yalnızca `bilsem` veritabanını hedefler ve `bilsem.rules` / `bilsem.indexes.json` dosyalarını kullanır.

## 3. Profil mantığı

Authentication kullanıcı havuzu ortak olduğu için, giriş yapan kullanıcının `bilsem` veritabanında `users/{uid}` belgesi yoksa **Profilini tamamla** ekranına yönlendirilir. Profil oluşturulmadan hiçbir uygulama verisi okunamaz (hem arayüz hem `bilsem.rules` bunu zorlar). Admin rolü yalnızca bu veritabanındaki `users` koleksiyonundan okunur.

## 4. İlk admini atama

Kural gereği kullanıcı kendi `role` alanını değiştiremez, bu yüzden ilk admin elle atanır:

1. Admin olacak kişi uygulamaya kayıt olur ve profilini tamamlar (`users/{uid}` oluşur).
2. Firebase Console → Firestore → **`bilsem`** veritabanı → `users` → ilgili uid belgesi.
3. `role` alanını `user` yerine `admin` yap.
4. Çıkış yapıp tekrar gir. Üst çubukta **Yönetim** düğmesi görünür.

Sonraki adminleri de aynı yöntemle (veya Faz 3'teki kullanıcı listesinden) atayabilirsin.

## 5. Vercel'e deploy

1. Repoyu GitHub'a gönder, Vercel'de **Add New → Project** ile içe aktar (Framework: Next.js, otomatik algılanır).
2. **Settings → Environment Variables** bölümüne `.env.example` içindeki **tüm anahtarları** `.env.local` değerleriyle ekle (Production, Preview, Development).
3. `FIREBASE_SERVICE_ACCOUNT_JSON` (sunucu tarafı puanlama için, Faz 2): Firebase Console → Project settings → Service accounts → **Generate new private key**. İndirilen JSON'un içeriğini **tek satır** olarak Vercel'e yapıştır. `NEXT_PUBLIC_` ile **başlatma**, istemciye gitmemeli. Bu dosyayı asla repoya ekleme.
4. Deploy et, ardından Vercel domainini Firebase **Authorized domains** listesine ekle (bkz. 2.4).

## 6. Güvenlik notları

- Firebase web API anahtarı istemcide görünür olacak şekilde tasarlanmıştır; asıl güvenlik Firestore kurallarındadır. İstersen Google Cloud Console → APIs & Services → Credentials üzerinden anahtarı Vercel domainine (HTTP referrer) kısıtla. Diğer uygulamanın domainlerini de listeye eklemeyi unutma.
- Doğru cevaplar `questions` yerine `questionKeys` koleksiyonunda tutulur. `bilsem.rules` bu koleksiyonu istemciye tamamen kapatır. Cevap kontrolü ve puanlama Faz 2'de eklenecek Next.js route handler'ları üzerinden `firebase-admin` ile yapılır.
- `exams` sorguları `where("published", "==", true)` ile yapılmalıdır (kural bunu bekler).

## 7. Klasör yapısı (Faz 1)

```
src/
├─ app/
│  ├─ (auth)/giris | kayit | sifremi-unuttum
│  ├─ profil-tamamla/
│  ├─ (app)/            # RequireProfile ile korunur
│  └─ admin/            # RequireAdmin ile korunur
├─ components/{guards,ui}
├─ context/AuthProvider.tsx
├─ lib/{firebase.ts, authErrors.ts}
├─ services/users.ts
└─ types/
```
