# The Freezer: projenin son durumu

Bu dosya projenin özeti. Yeni bir sohbette devam edilecekse önce bu dosya okunmalı.

## Kararlar (kullanıcı onayladı)

- **Kanal:** "Yellow Beanie Stories" (@yellowbeanie.stories). Her hikâye ~10 bölüm, sonra yeni hikâye; "The Freezer" ilk hikâye (kanal adı değil).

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
    - **Basit yüzler** (nokta gözler, kaşlar, ağız). `lib/figures.js` içinde herkes için varsayılan olarak açık: `face: 'neutral' | 'worried' | 'shock' | 'angry' | 'happy'`, kapatmak için `face: false`.
    - Roller kıyafetle ayrışıyor: polis (`polizei`, POLICE yazısı), gümrük (`zoll`, CBP yazısı), bankacı (`bank`), galerici ve açık artırmacı (`haendler`), kuzen Dee (`cousin`, çamaşırhane), IRS denetçisi (`pruefer`), paranın sahibi (`besitzer`, siyah palto ve fötr). Kahraman: `du`. Rol adları kodda Almanca kaldı, ekranda her şey İngilizce.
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
| `channel/` | Kanal: **Yellow Beanie Stories**, @yellowbeanie.stories (`CHANNEL.md`). Profil fotoğrafı `channel/avatar.jpg` (lacivert zemin, sarı bereli kahraman), alternatif `channel/avatar_wall.jpg`. Kapak `channel/banner_2560x1440.jpg`, profil metinleri `channel/PROFIL.md` |
| `freezer_cover.jpg`, `avatar/` | "The Freezer" hikâye görseli (dondurucu ve yeşil para), daire kırpmaya uygun; oynatma listesi kapağı / 1. bölüm küçük resmi için |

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


## 1. bölümün durumu: TAMAM

- `ep01/the-freezer-ep01.mp4` (1080×1920, 60 fps, 113,5 sn, −14,3 LUFS) ve `poster.jpg`, `subtitles_en.srt`, `CREDITS`, `build.sh`. Video git'te değil, kullanıcıya gönderildi.
- Doğrulanmış şablon. 2. bölüm bunları kopyalayıp uyarlamalı:
  - `ep01/index.html`: sahne fonksiyonları `S.<id>(t, s0, s1)`, HUD, altyazı, `window.EV`.
  - `ep01/scenes.json`: sahne ve cümle eşleşmesi, boşluklar.
  - `ep01/mix.py`: müzik ve efektler. Olay türleri `index.html` içindeki `EV` ile eşleşiyor.
  - `ep01/build.sh`
  - `tools/timeline.py`, `tools/tempo.py`
- Ses akışı: `qvoice.py` (her cümleden 1 versiyon) → `pick.py` (Whisper kontrolü ve temizlik) → `tempo.py ... 1.12` (ses %12 hızlandırılıyor, perde korunuyor) → `timeline.py` → render.
- **Dikkat:**
  - `core/tts/asr_check.py` aracını `voice/` klasöründe çalıştırma, `words.json` dosyasının üzerine yazıyor. Kontrol için başka bir klasör kullan.
  - 1. bölüm uzun çıktı (113 sn). Sonraki bölümlerde metni ~200–220 kelimede tut, ~85–90 sn olsun.

## 2. bölüm için talimat (yeni sohbet)

Yeni sohbette şunu yaz: **"films/geldkoffer/PROJE_DURUMU.md dosyasını oku ve The Freezer 2. bölümünü yap."**

- Dalı çek: `git fetch origin claude/zen-hamilton-hm2j98 && git checkout claude/zen-hamilton-hm2j98`. Proje `films/geldkoffer/` klasöründe. `films/` gitignore'da, yeni dosyaları `git add -f` ile ekle.
- Yeni oturumda kurulum gerekiyor (yukarıdaki "Kurulum" bölümü). Müzik için: `setup.sh deps music` ve `sh tools/fetch.sh instruments vcsl`.
- **Bölüm 2: "The Bank"** (TREATMENT.md, Serie planı):
  - DAYS LEFT 11, SUSPICION 0 % → 10 %.
  - Kural: bankaya 10.000 $ üstü nakit yatırınca banka otomatik olarak Currency Transaction Report (CTR) gönderir. Bu yasadışı değil, ama kayıt oluşur. Gişe memuru (`bank`) paranın nereden geldiğini sorar.
  - Akış önerisi: 50.000 $ ile bankaya git → gişe memuru: "Over ten thousand, we file a report" → bahane ("Grandma's mattress" esprisi) → vazgeç, sadece 9.500 $ yatır. Bu, 3. bölümdeki "structuring" suçunun tohumunu atar: izleyici "akıllıca" sanır, 3. bölüm bunun suç olduğunu gösterir.
  - Bölüm sonu HUD: CASH $1,790,500 · IN THE BANK $9,500 · SUSPICION 10 % · DAYS LEFT 11. Son soru: "Would you split it up? Tell me in the comments."
  - Açılış: kısa hatırlatma ("Previously: $1.8 million in a freezer…"), sonra kanca.
- Aynı kurallar: "you" anlatımı, her sahnede kuru bir espri, gerçek kişi/şirket/marka adı yok, yeşil sadece para, ~80 sn, 1080×1920, 60 fps, Qwen Ryan 1.7B (`tools/qvoice.py`, her cümleden 1 versiyon, `tools/pick.py` ile kontrol, sorunlu satırı yeniden üret).
- Önce kullanıcıya `BOLUM_2_INCELEME.md` gönder (İngilizce metin ve Türkçesi), onay gelince üret.
