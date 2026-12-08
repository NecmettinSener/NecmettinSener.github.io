# NSener-Site

Necmettin Şener için statik, çok sayfalı kişisel site ve "link in bio" sayfası. Harici CDN, font ya da framework kullanılmıyor. Tek CSS dosyası, tek küçük JS dosyası ve bir JSON config dosyası var. GitHub Pages'e doğrudan yüklenebilir.

## Yapı

```
index.html                 Tanıtım, hizmetler, ürünler, iletişim
ag-saglik-kontrolu.html    Bursa/Yalova/Kocaeli yerinde ağ/Wi-Fi kontrolü (paketler, süreç, teslim, SSS, izin)
ai-otomasyon.html          n8n/LLM, scraping, Excel/Sheets + Esnaf için AI mesaj asistanı
network-arac.html          Network Araç: pilot / erken erişim başvurusu (mailto formu)
agentkit.html              AgentKit Duo (İngilizce), Gumroad + ücretsiz repo
linkler.html               Link in bio (Linktree yerine)
iletisim.html              mailto + WhatsApp
404.html                   GitHub Pages hata sayfası
sitemap.xml, robots.txt    SEO
favicon.svg                Nokta (dot art) monogram
assets/site.css            Tüm stil (mobil öncelikli, koyu tema)
assets/site.js             Dot-art animasyonu, links.json doldurma, mailto formları
assets/links.json          TEK config dosyası (linkler, telefon, esnaf AI fiyatı)
assets/og.png              Paylaşım görseli (1200×630)
```

Her sayfada şunlar var: `title`, `description`, canonical, Open Graph/Twitter etiketleri ve schema.org `LocalBusiness` + `ProfessionalService` JSON-LD (`areaServed`: Bursa, Yalova, Kocaeli). Hizmet sayfalarına ayrıca `Service` ve `FAQPage` eklendi.

**Dot art:** Her sayfanın kendi nokta motifi var: NŞ monogramı, Wi-Fi, konuşma balonu, ölçüm kutusu, terminal ve 404. Noktalar sayfa açıldığında dağınık durur ve görünür olduklarında yerlerine toplanır. Görsele tıklayınca animasyon yeniden oynar. `prefers-reduced-motion: reduce` açıksa animasyon oynamaz, görsel baştan tamamlanmış hâliyle çizilir. Görseller süs amaçlı olduğundan JS kapalıyken de içerik ve işlevden bir şey eksilmez.

## links.json nasıl doldurulur

`assets/links.json` dosyasını açıp `{...}` ile başlayan yer tutucuları gerçek değerlerle değiştirin:

| Alan | Örnek | Not |
|---|---|---|
| `telefon` | `905xxxxxxxxx` | Ülke koduyla, yalnız rakam. `https://wa.me/<numara>` bağlantısı buradan üretilir. |
| `linkedin`, `instagram`, `hackernews`, `bionluk`, `fiverr`, `armut` | `https://...` | Tam URL olmalı (`https://` ile başlamalı). |
| `github`, `devto`, `gumroad`, `email` | dolu | Değiştirilebilir. |
| `esnafAiFiyat` | `2.500 TL'den başlayan` | Düz metin. Boş bırakılırsa sitede "Fiyat için yazın" görünür. |

Kurallar:
- Değeri boş olan, `{` içeren ya da geçersiz olan bağlantı sayfada **görünmez**. WhatsApp butonları ve iletişim sayfasındaki WhatsApp kartı da buna dahil. Böylece yer tutucu bir link hiçbir zaman ziyaretçiye gösterilmez.
- Yalnız bu dosyayı değiştirmek yeter; HTML'e dokunmanız gerekmez.
- Config fetch ile okunur, bu yüzden sayfaları `file://` ile değil bir sunucu üzerinden açın (yerel test için aşağıya bakın).

## Alan adı

Canonical, `og:url`, `og:image`, JSON-LD, `sitemap.xml` ve `robots.txt` içinde kök adres `https://nsener.com` olarak yazıldı. Farklı bir adres kullanacaksanız hepsini tek komutla değiştirebilirsiniz:

```bash
grep -rl "https://nsener.com" . | xargs sed -i 's#https://nsener.com#https://YENI-ADRES#g'
```

## Yerelde test

```bash
python -m http.server 8790 --bind 127.0.0.1
# tarayıcıda: http://127.0.0.1:8790/
```

Not: `python -m http.server` kendi 404 sayfasını gösterir. `404.html` yalnız GitHub Pages'te devreye girer.

## GitHub Pages'e yayın (elle yapılacak; burada hiçbir şey yayınlanmadı)

1. GitHub'da yeni bir repo açın. Örneğin `NecmettinSener.github.io` (kullanıcı sitesi) ya da `nsener-site`.
2. Bu klasörün içeriğini repo köküne koyup push edin:
   ```bash
   git init && git add . && git commit -m "Site ilk sürüm"
   git branch -M main
   git remote add origin https://github.com/NecmettinSener/<repo>.git
   git push -u origin main
   ```
3. Repo → **Settings → Pages → Build and deployment**: Source olarak "Deploy from a branch", Branch olarak `main` ve `/ (root)` seçin.
4. Özel alan adı (`nsener.com`) için Settings → Pages → **Custom domain** alanına adresi yazın. GitHub `CNAME` dosyasını kendisi oluşturur; bu yüzden repoya elle eklenmedi. DNS tarafında apex için GitHub Pages A/AAAA kayıtlarını, `www` için `NecmettinSener.github.io` CNAME kaydını girin. Ardından "Enforce HTTPS" kutusunu işaretleyin.
5. **404 notu:** `404.html` kök-mutlak yollar kullanır (`/assets/...`). Bu yollar özel alan adında ya da `NecmettinSener.github.io` kullanıcı sitesinde çalışır. Site `kullanici.github.io/repo-adi/` gibi bir proje alt yolunda yayınlanacaksa `404.html` içindeki `/` ile başlayan yolların başına `/repo-adi` ekleyin.
6. Yayından sonra `sitemap.xml` adresini Google Search Console'a ekleyin.

## Yayından önce kontrol edilecekler

- `assets/links.json` içindeki yer tutucular.
- Ağ Sağlık Kontrolü fiyatları "başlangıç" olarak gösteriliyor. Kesin tutar ve belge bilgisi yazılı teklifte veriliyor.
- AgentKit sayfasında fiyat bilerek yazılmadı, çünkü Gumroad listesi henüz kesinleşmedi. Kurulum betiğinin bayrakları, üzerine yazmama davranışı gibi teyit edilmemiş teknik iddialar da sayfaya alınmadı. Gumroad listesi yayına girince bu bilgiler eklenebilir.
- Network Araç sayfası, ürün sahada doğrulanmadığı için yalnız pilot başvurusu alır. Fiyat gösterilmiyor.
