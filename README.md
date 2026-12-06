# BİLSEM Hazırlık

BİLSEM tablet sınavına hazırlanan çocuklar için soru çözme ve deneme sınavı uygulaması. Next.js (App Router), TypeScript, Tailwind CSS, Firebase Auth ve Cloud Firestore. Vercel'e deploy edilir. Arayüz Türkçedir.

> **ÖNEMLİ:** Bu uygulama, başka bir uygulamanın da kullandığı mevcut Firebase projesini (`ahbaots`) ve onun `(default)` Firestore veritabanını paylaşır. Tüm koleksiyonlar `bilsem_` önekiyle başlar. Diğer uygulamanın verisine ve kurallarına dokunmamak için aşağıdaki adımları aynen izleyin.

## İçindekiler
1. Özellikler
2. Yerelde çalıştırma
3. Firebase kurulumu
4. Güvenlik kurallarını mevcut kurallara ekleme (kritik)
5. Index (dizin) durumu
6. İlk admini atama
7. Örnek veri (seed)
8. Görsel yükleme seçenekleri
9. Vercel'e deploy
10. Kota ve maliyet notları
11. Güvenlik sınırlamaları
12. Klasör yapısı
13. Sorun giderme

## 1. Özellikler
**Öğrenci:** kayıt, giriş (e-posta/şifre ve Google), şifre sıfırlama; konu bazlı çalışma (anında geri bildirim ve açıklama); hazır ve rastgele deneme sınavı (zamanlı/zamansız); yanlışlarım tekrarı; favoriler; Panelim (başarı, konu bazlı radar/bar grafik, deneme gelişim grafiği, soru başına süre, geçmiş çözümler ve detayı, zayıf konu önerileri); günlük seri ve rozetler.

**Admin (`/admin`):** soru ekleme/düzenleme/silme/arama/filtre; kategori yönetimi; deneme oluşturma (soru seçerek veya kural ile) ve yayınlama; JSON/CSV içe ve dışa aktarma; kullanıcı listesi ve özet istatistik; en çok yanlış yapılan sorular.

## 2. Yerelde çalıştırma
Node.js 20.6 veya üstü gerekir.

```bash
npm install
cp .env.example .env.local   # değerleri doldurun (aşağıya bakın)
npm run dev
```

`.env.local` içeriği (`.env.example` aynı anahtarlara sahiptir, değerler boştur):

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
NEXT_PUBLIC_COLLECTION_PREFIX=bilsem_
```

`.env.local` dosyası `.gitignore` içindedir, depoya gönderilmez. Firebase yapılandırması kodda yoktur, yalnızca ortam değişkenlerinden okunur. Koleksiyon adları tek bir yerde (`src/lib/collections.ts`) tanımlıdır ve hepsi `NEXT_PUBLIC_COLLECTION_PREFIX` ile başlar. Prefix `bilsem` ile başlamıyorsa uygulama güvenlik için `bilsem_` değerine döner.

## 3. Firebase kurulumu
`ahbaots` projesi zaten var. Yeni proje oluşturmanıza gerek yok.

1. **Yeni web uygulaması kaydı:** Firebase Console > Proje ayarları > Genel > "Uygulamalarınız" > **Web (</>)** ile bu uygulama için yeni bir web app kaydedin. Verilen yapılandırma değerlerini `.env.local` içine yazın. (Mevcut uygulamanın web app kaydını kullanmak da mümkündür, ancak ayrı kayıt kullanımı izlemeyi kolaylaştırır.)
2. **Authentication > Sign-in method:** **E-posta/Şifre** ve **Google** sağlayıcılarını etkinleştirin (zaten açıksa dokunmayın). Kullanıcı havuzu diğer uygulamayla ortaktır. Bu uygulama, `bilsem_users/{uid}` profili olmayan kullanıcıyı "Profilini tamamla" ekranına yönlendirir ve profil olmadan hiçbir uygulama verisine erişim vermez.
3. **Authorized domains:** Authentication > Settings > **Authorized domains** bölümüne Vercel alan adınızı ekleyin (örneğin `ahbabilsem.vercel.app`). Eklenmezse Google girişi ve şifre sıfırlama çalışmaz. `localhost` varsayılan olarak yetkilidir.
4. **Firestore:** `(default)` veritabanı kullanılır. Ücretsiz planda ikinci veritabanı açılamadığı için yeni veritabanı oluşturmayın.
5. **Storage:** Gerekli değildir (bkz. "Görsel yükleme seçenekleri"). Kullanılırsa tüm dosyalar `bilsem/` klasörü altında tutulmalıdır.

## 4. Güvenlik kurallarını mevcut kurallara ekleme (kritik)
Firestore güvenlik kuralları veritabanı başına **tek dosyadır** ve diğer uygulamanın kuralları da orada durur. Bu yüzden bu projede tam bir `firestore.rules` dosyası **yoktur** ve **`firebase deploy --only firestore:rules` komutunu çalıştırmayın**: mevcut kuralları silip diğer uygulamayı bozabilir.

Onun yerine yalnızca `bilsem_` yollarını kapsayan `firestore.rules.bilsem-snippet` dosyası vardır:

1. Firebase Console > **Firestore Database > Rules** bölümünü açın.
2. Mevcut kuralların **tamamını kopyalayıp bir metin dosyasına yedekleyin**.
3. `firestore.rules.bilsem-snippet` dosyasını açın. Üstteki yorum satırları hariç içeriğini kopyalayın.
4. Konsoldaki mevcut kurallarda `match /databases/{database}/documents { ... }` bloğunu bulun ve snippet'i bu bloğun **içine**, diğer kuralların altına yapıştırın. Mevcut hiçbir satırı silmeyin.
5. **Publish** (Yayınla) düğmesine basın.
6. Uygulamada yeni bir hesapla kayıt olmayı deneyin. Hata varsa önceki yedeğe dönebilirsiniz.

Snippet'in kapsamı:
- Yardımcı fonksiyonlar `bilsemSignedIn`, `hasBilsemProfile`, `isBilsemAdmin` adını taşır, mevcut fonksiyonlarla çakışmaz.
- `bilsem_users`: kullanıcı yalnızca kendi profilini okur/oluşturur. Kayıtta rol zorunlu olarak `user` olur. Kullanıcı `role` alanını değiştiremez. Admin hepsini okuyup güncelleyebilir.
- `bilsem_categories`, `bilsem_questions`, `bilsem_exams`: bilsem profili olan herkes okur, yalnızca admin yazar.
- `bilsem_attempts`, `bilsem_favorites`: kullanıcı yalnızca kendi kayıtlarını okur/yazar. Admin çözümleri okur.
- Başka hiçbir koleksiyona kural eklemez.

**Uyarı:** Mevcut kurallarınızda tüm koleksiyonlara izin veren bir blok varsa (örneğin `match /{document=**} { allow read, write: if true; }` ya da süresi dolmamış test modu kuralı), `bilsem_` verisi de herkese açık olur ve snippet'in koruması etkisiz kalır. Böyle bir blok varsa kaldırmayı veya daraltmayı değerlendirin, ancak diğer uygulamanın buna bağımlı olup olmadığını önce kontrol edin.

Kurallardaki `exists/get` çağrıları da okuma kotasından sayılır (istek başına yaklaşık bir ek okuma).

## 5. Index (dizin) durumu
Uygulama **composite index gerektirmeyecek şekilde** tasarlanmıştır. Kullanılan sorgular:
- Tek alan filtresi: `bilsem_attempts` ve `bilsem_favorites` için `where("uid", "==", ...)`.
- Tek alan sıralama + limit: admin istatistiklerinde `orderBy("finishedAt", "desc")` + `limit(N)`.
- Diğer tüm filtreleme ve sıralama istemci tarafında yapılır.

Bu sorgular Firestore'un otomatik tek alan index'leriyle çalışır. Elle oluşturulacak index yoktur ve `firestore.indexes.json` deploy edilmez. İleride composite index gerektiren bir sorgu eklerseniz Console'daki hata bağlantısıyla elle oluşturun.

## 6. İlk admini atama
Rol, `bilsem_users/{uid}.role` alanından okunur. İlk admini kod değil, Console üzerinden elle belirlersiniz:

1. Uygulamada normal şekilde kayıt olun (profil oluşur).
2. Firebase Console > Authentication > Users listesinden kullanıcının **UID** değerini kopyalayın.
3. Firestore Database > `bilsem_users` koleksiyonu > ilgili UID belgesi > `role` alanını `admin` yapın.
4. Uygulamada çıkış yapıp tekrar girin. Üst menüde "Yönetim" düğmesi görünür ve `/admin` açılır.

Sonraki adminleri de aynı yöntemle atayın. Kullanıcılar kendilerini admin yapamaz.

`/admin` üç katmanla korunur: (1) `middleware.ts` sunucu tarafında Firebase ID token'ını Google'ın açık anahtarlarıyla doğrular ve kullanıcının kendi token'ıyla Firestore REST üzerinden rolünü kontrol eder, (2) istemci tarafında `AuthGate adminOnly`, (3) Firestore kuralları (asıl veri güvenliği).

## 7. Örnek veri (seed)
`scripts/seed.ts`, 3 kategori, 6 örnek soru (SVG şekilli görselli sorular dahil) ve 1 yayında deneme yazar. **Yalnızca `bilsem_` koleksiyonlarına yazar.**

1. Admin yaptığınız hesabın **e-posta/şifre** ile girilebilen bir hesap olduğundan emin olun (yalnızca Google ile açılmış hesabın şifresi yoktur).
2. `.env.local` dosyasına geçici olarak ekleyin (`NEXT_PUBLIC_` ile başlamadığı için tarayıcıya gitmez):
   ```
   SEED_ADMIN_EMAIL=...
   SEED_ADMIN_PASSWORD=...
   ```
3. `npm run seed` çalıştırın. Belge kimlikleri sabittir, tekrar çalıştırmak çoğaltmaz.
4. İşiniz bitince bu iki satırı `.env.local` dosyasından silin.

## 8. Görsel yükleme seçenekleri
Firebase Storage yeni projelerde ücretli plan (Blaze) gerektirebilir. Bu yüzden iki ücretsiz yol desteklenir (admin panelindeki her görsel alanında "URL" / "Dosya" sekmeleri):

- **(a) URL:** Ücretsiz bir görsel barındırma adresi veya Firebase Storage URL'si yapıştırın. Doküman boyutuna etkisi yok denecek kadar azdır. Çok sayıda görsel için önerilen yoldur.
- **(b) Dosya yükleme:** Görsel tarayıcıda küçültülüp JPEG'e sıkıştırılır ve base64 olarak Firestore'da saklanır. SVG dosyaları olduğu gibi gömülür. Soru ve açıklama görseli en fazla ~200.000 karakter, şık görseli en fazla ~100.000 karakter olur. Firestore doküman sınırı 1 MiB olduğundan form, soru boyutunu canlı gösterir, ~927 KB'ı aşarsa kaydetmeyi engeller ve sınıra yaklaşınca uyarır.

Varsayılan ücretsiz yoldur. Storage'a geçiş `src/components/admin/ImageField.tsx` içindeki "dosya" kolunda tek noktada yapılır (yükle, indirme URL'sini `value` olarak ver). Dosya yolları `bilsem/` önekiyle başlamalıdır (`STORAGE_ROOT` sabiti `collections.ts` içindedir). Storage'a geçerseniz Storage kurallarında yalnızca `bilsem/` yolunu kapsayan bölüm ekleyin.

## 9. Vercel'e deploy
1. Kodu bir Git deposuna gönderin (`.env.local` depoda olmamalı).
2. Vercel'de **Add New > Project** ile depoyu içe aktarın. Framework otomatik olarak Next.js algılanır.
3. **Settings > Environment Variables** bölümüne `.env.local` içindeki **8 değişkeni** aynı adlarla ekleyin (Production, Preview ve Development için işaretleyin):
   `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`, `NEXT_PUBLIC_COLLECTION_PREFIX`.
   `SEED_*` değişkenlerini Vercel'e **eklemeyin**.
4. **Deploy** edin. Ortam değişkenlerini sonradan değiştirirseniz yeniden deploy gerekir (`NEXT_PUBLIC_` değerleri derleme sırasında koda yazılır).
5. Oluşan alan adını Firebase **Authorized domains** listesine ekleyin (bkz. bölüm 3).
6. İsteğe bağlı güvenlik önerisi: Firebase web API anahtarı gizli bir sır sayılmaz, ancak Google Cloud Console > APIs & Services > Credentials bölümünde bu anahtarı yalnızca Vercel alan adınıza (HTTP referrer kısıtı) ve gerekli API'lere kısıtlayabilirsiniz. Anahtar diğer uygulamayla paylaşılıyorsa kısıt listesine onun alan adlarını da eklemeyi unutmayın.

## 10. Kota ve maliyet notları
Ücretsiz Firestore kotası (günlük okuma/yazma) diğer uygulamayla **ortaktır**. Bu yüzden:
- Kategoriler, sorular ve denemeler oturum başına **bir kez** okunur ve önbelleğe alınır (bellek + sessionStorage). Admin yazmalarından sonra önbellek yerel olarak güncellenir.
- Kullanıcı çözümleri ve favoriler oturum başına tek sorguyla okunur. İstatistikler bu verilerden istemcide hesaplanır.
- Realtime listener (`onSnapshot`) kullanılmaz.
- Genel admin istatistikleri yalnızca düğmeye basınca ve seçilen sayıda (100/300/500) okuma yapar.
- Her çözüm bitişi 1 yazma (çözüm kaydı) ve günde en fazla 1 yazma (seri) harcar.
- Çözüm sayısı çok arttığında Panelim açılışı tüm çözümleri okur. Gerekirse özet sayaçlara geçilebilir.

## 11. Güvenlik sınırlamaları
- **Doğru cevap istemciye iner.** Sunucu tarafı doğrulama (Cloud Functions/Admin SDK) kullanılmadığı için doğru cevap soru belgesiyle birlikte tarayıcıya gelir. Sınav modunda cevap, deneme bitene kadar arayüzde gösterilmez, ancak teknik bilgisi olan biri tarayıcı araçlarıyla görebilir. Çocuklara yönelik hazırlık amaçlı kullanım için kabul edilebilir bir ödünleşimdir. Daha güçlü koruma için cevap anahtarını ayrı bir koleksiyona alıp yalnızca sonuç sırasında okutmak ve nihai doğrulamayı Cloud Functions'a taşımak gerekir (Blaze planı gerektirebilir).
- **Admin sunucu koruması** sayfa kabuğunu korur. Asıl veri güvenliği Firestore kurallarındadır.
- Kimlik çerezi (`bilsem_token`) tarayıcıda JavaScript ile yazılır (HttpOnly değildir) ve 1 saat geçerli ID token içerir. Çıkış yapınca silinir.
- Profil okuma, kural ve ağ koşullarına bağlıdır: kurallar eklenmediyse kayıt "yetkin yok" hatası verir.

## 12. Klasör yapısı
```
├─ README.md
├─ .env.example
├─ firestore.rules.bilsem-snippet     # yalnızca bilsem_ kuralları (mevcut kurallara EKLENİR)
├─ scripts/seed.ts                    # yalnızca bilsem_ koleksiyonlarına yazar
└─ src/
   ├─ middleware.ts                   # /admin sunucu koruması (jose)
   ├─ lib/                            # firebase, collections, auth, data(önbellek), stats, admin, image, import-export …
   ├─ types/
   ├─ components/ (ui, question, charts, admin)
   └─ app/
      ├─ (auth)/giris, kayit, sifremi-unuttum
      ├─ profil-tamamla/
      ├─ (app)/ calisma, deneme, yanlislarim, favoriler, panelim
      └─ admin/ sorular, kategoriler, denemeler, iceri-aktar, kullanicilar, istatistikler
```

## 13. Sorun giderme
- **"Bu işlem için yetkin yok" (permission-denied):** Kural snippet'i eklenmemiş veya yanlış yere yapıştırılmış olabilir (bölüm 4). Admin sayfasında bu hatayı alıyorsanız `role` alanının `admin` olduğunu kontrol edin.
- **Google girişi çalışmıyor:** Alan adı Authorized domains listesinde mi? (bölüm 3)
- **`/admin` ana sayfaya atıyor:** Rol `admin` değil ya da kurallar kullanıcının kendi profilini okumaya izin vermiyor. Çıkış yapıp tekrar girin.
- **Sorular görünmüyor:** Seed veya admin panelinden soru eklendi mi, soru "aktif" mi? Oturum önbelleği için sayfayı yenileyin veya çıkış yapıp girin.
- **Seed hatası:** `SEED_ADMIN_EMAIL/PASSWORD` tanımlı mı ve hesap admin mi? Node 20.6+ gerekir (`--env-file` desteği için).
- **Build hatası:** `npm install` sonrası `npm run build` çıktısını inceleyin.
