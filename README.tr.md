# DevTwin: Yapay Zekâ Portfolyo Asistanı

[English](README.md) · **Türkçe**

[![CI](https://github.com/enestsc/DevTwin/actions/workflows/ci.yml/badge.svg)](https://github.com/enestsc/DevTwin/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Masaüstü ve mobilde DevTwin](docs/images/hero.png)

DevTwin, işe alımcıların sizin hakkınızda soru sormasını sağlar. CV'nizi (PDF) ve herkese açık GitHub depolarınızı indeksler, ardından yalnızca orada bulduklarına dayanarak (RAG) cevap verir.

## Özellikler

- **Kaynağa dayalı cevaplar**: CV ve depo README'leri üzerinden arama yapılır. Modele, kanıt yoksa bunu söylemesi belirtilir.
- **Beş dil**: Türkçe, İngilizce, Almanca, İspanyolca ve Fransızca; hem arayüz hem cevaplar. Varsayılan olarak tarayıcı dili seçilir.
- **Açık ve koyu tema**, mobil görünüm ve son sorular listesi.
- Docker Compose ile **tek komutla çalışır**.

## Ekran görüntüleri

![İngilizce açılış ekranı ve koyu temada Türkçe sohbet](docs/images/themes.png)

![Mobilde Almanca, İspanyolca ve Fransızca](docs/images/languages.png)

<sub>Görüntülerdeki cevaplar uydurma örnektir; gerçek bir adaya ya da gerçek model çıktısına ait değildir.</sub>

## Hızlı başlangıç (Docker)

Docker ve ücretsiz bir [Groq API anahtarı](https://console.groq.com/keys) gerekir.

```bash
git clone https://github.com/enestsc/DevTwin.git
cd DevTwin
cp .env.example .env
```

`.env` içine `GROQ_API_KEY`, `GITHUB_USERNAME`, `CANDIDATE_NAME` ve (önerilir) `GITHUB_TOKEN` yazın, CV'nizi `cv/cv.pdf` olarak kaydedin ve çalıştırın:

```bash
docker compose up --build
```

- Uygulama: <http://localhost:3000>
- API belgeleri: <http://localhost:8000/docs>

İlk açılışta embedding modeli indirilir ve veriler indekslenir; API birkaç dakika sonra cevap verir. İndeks her backend açılışında yeniden kurulur: CV veya depolar değiştiyse `docker compose restart backend` yeterlidir.

Docker'sız kurulum, tüm ayarlar, mimari ve testler için [İngilizce README](README.md) dosyasına bakın.

## İnternete açmadan önce

DevTwin'de **kimlik doğrulama yoktur**, yerelde çalışmak için yapılmıştır. İnternete açarsanız:

- `/history` **her ziyaretçinin sorularını** diğer herkese gösterir.
- **İstek sınırı yoktur**, herkes Groq kotanızı harcayabilir.
- CV metni bağlam olarak Groq'a gönderilir. Telefon, adres gibi tekrar edilmesini istemediğiniz bilgileri çıkarın.

## Lisans

[MIT](LICENSE)
