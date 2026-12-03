# The Freezer: projenin son durumu

Bu dosya projenin özeti. Yeni bir sohbette devam edilecekse önce bu dosya okunmalı.

## Kararlar (kullanıcı onayladı)

- **Seri:** "The Freezer", 10 bölüm, her biri yaklaşık 80 sn. Dikey 1080×1920, 60 fps.
- **Dil:** İngilizce seslendirme ve İngilizce altyazı. Almanca, Qwen'de aksanlı çıktığı için bırakıldı.
- **Mekân:** ABD, dolar. Her bölümde gerçek bir ABD kuralı işleniyor (10.000 $ raporu (CTR), structuring, Form 8300, havalimanında el koyma, civil forfeiture…).
- **Anlatım:** "you" (sen). İzleyici ana karakter.
- **Mizah:** her sahnede gerçek hayata dair kuru bir espri. Gerçek kişi, şirket ya da marka adı kullanılmıyor.
- **Görsel stil:** Stick-figure Explainer'dan türetildi (`styles/stick-explainer`), "canlı sahneler" olarak:
  - Her sahne sabit bir resim. Üstüne kamera hareketi ve küçük hareketler ekleniyor: nefes, baş, el, para, sayaçlar, bildirim zinciri.
  - Yürüme animasyonu yok. Mekân değişimi kesmeyle oluyor.
  - Kullanıcının stile yaptığı değişiklikler:
    - **Para yeşil**, filmdeki tek vurgu rengi.
    - Ana karakterde **sarı bere ve sarı atkı**.
    - **Basit yüzler** (nokta gözler, kaşlar, ağız).
    - Roller kıyafetle ayrışıyor: polis (lacivert, POLIZEI yazısı İngilizce POLICE yapılacak), gümrük (ZOLL → CBP / CUSTOMS), bankacı, galerici, kuzen (çamaşırhane), vergi denetçisi (IRS), paranın sahibi (siyah palto, fötr).
- **Ses:** Qwen3-TTS, yerel ve ücretsiz. Model `Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice`, konuşmacı **Ryan**, İngilizce, anlatıcı talimatıyla (`tools/qvoice.py`).
  - Her cümleden tek versiyon üretiliyor. `tools/pick.py` Whisper ile her cümleyi kontrol ediyor, kelimeler dışındaki "hıh" ve nefes seslerini kısıyor, baştan ve sondan kırpıyor. Yalnızca sorunlu cümleler yeniden üretiliyor.
- Kullanıcının ElevenLabs hesabı ücretsiz planda ve kredisi bitmek üzere, kullanılmıyor.

## Dosyalar

| Dosya | Ne |
|---|---|
| `TREATMENT.md` | Yönetmen planı (İngilizce): yapı, 10 bölümlük plan, 1. bölüm çekim listesi, ses, yazı |
| `BOLUM_1_INCELEME.md` | Kullanıcının incelediği 1. bölüm metni (İngilizce ve Türkçesi) |
| `ep01/lines.json` | 1. bölümün seslendirme satırları (`say` = okunacak metin, `text` = altyazı) |
| `lib/figures.js` | Karakter çizim kodu: pozlar, roller, yüz seçeneği |
| `charsheet/` | Karakter sayfası (`karakterler.jpg`) |
| `sample/` | Stil örnek sahnesi (`ornek_sahne.jpg`). Para henüz kırmızı, yeşile çevrilecek |
| `tools/qvoice.py`, `tools/pick.py` | Ses üretimi ve kontrolü |
| `fonts/Jost.ttf` | Yazı tipi (OFL) |

## Kurulum (yeni oturumda)

```sh
sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice          # kütüphane kökünden
cd films/geldkoffer && python3 -m venv .qvenv
.qvenv/bin/pip install "torch==2.9.1" "torchaudio==2.9.1" --index-url https://download.pytorch.org/whl/cpu
.qvenv/bin/pip install qwen-tts soundfile
# Ses:      .qvenv/bin/python tools/qvoice.py ep01/lines.json ep01/takes 1
# Kontrol:  LIB=$PWD/../.. ../../.venv/bin/python tools/pick.py ep01/lines.json ep01/takes ep01/voice
```

Not: torch 2.15 ile torchaudio uyumsuz, 2.9.1 çifti çalışıyor. 1.7B modeli yaklaşık 4,3 GB, ilk çalıştırmada iniyor.

## Sıradaki adımlar (1. bölüm)

1. Sesi bitir ve kontrol et (devam ediyor).
2. `ep01/index.html`: sahneler, HUD (CASH / IN THE BANK / SUSPICION / DAYS LEFT), kartlar, kelime grupları hâlinde altyazı, kamera. Zamanlama `ep01/voice/words.json` dosyasından.
3. Müzik (kalimba, marimba, pizzicato bas, glockenspiel, vibrafon; ~92 BPM), efektler, `mix.py`.
4. Render (60 fps, 1080×1920), `mux.sh`, kontroller (contact sheet, loudness, siyah kare, Whisper).
5. Teslim: `the-freezer-ep01.mp4`, `poster.jpg`, `subtitles_en.srt`, `CREDITS`, `build.sh`.
