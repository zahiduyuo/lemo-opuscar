# The Freezer: projenin son durumu

Bu dosya projenin özeti. Yeni bir sohbette devam edilecekse önce bu dosya okunmalı.

## Kararlar (kullanıcı onayladı)

- **Kanal:** "Yellow Beanie Stories" (@yellowbeanie.stories). Her hikâye ~10 bölüm, sonra yeni hikâye; "The Freezer" ilk hikâye (kanal adı değil).

- **Seri:** "The Freezer", 10 bölüm, her biri **yaklaşık 70 sn** (kullanıcı kararı, 2. bölümden itibaren: hızlı ve canlı), 60 fps.
- **Format (kullanıcı kararı, 2. bölümden itibaren):** ana video **doğrudan yatay 1920×1080** çiziliyor (normal YouTube videosu). Sahneler, HUD ve altyazı 16:9 için kurulur; dikey bir düzeni yataya çevirmek YOK.
  - Shorts/TikTok sürümü yatay videodan türetilir: `sh tools/to_vertical.sh <ep>/<ad>_16x9.mp4 <ep>/<ad>_9x16.mp4 <N> "THE FREEZER"`. Yatay video dikey karenin ortasında; üstteki siyah boşlukta sarı "PART N" ve seri adı, alttakinde @yellowbeanie.stories.
  - Bu yüzden yatay sahnede önemli şeyler (yüzler, para, kartlar) kadrajın ortasında ve büyük olsun; altyazı en az 64 px, telefonda dikey sürümde de okunsun.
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
- **Ses:** Qwen3-TTS, yerel ve ücretsiz. Model `Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice`, konuşmacı **Ryan**, İngilizce. Kullanıcının onayladığı örnek "Ryan gross erzaehler" (`voicetest/en_Ryan_gross_erzaehler.mp3`) ayarlarıyla:
  - **Her sahne tek parça okunuyor** (`tools/qscene.py`): o sahnenin bütün cümleleri tek metin; talimat örnekteki gibi ("A warm, natural storyteller telling a gripping true story to a friend: calm, intimate, a little suspense, short pauses, not too fast."); varsayılan örnekleme; **hızlandırma yok**.
  - `tools/split.py` Whisper ile sahneyi kontrol edip cümlelere bölüyor (kesim, cümleler arasındaki duraklamanın ortasında), kelime dışı sesleri (nefes, "hıh") −24 dB kısıyor, `voice/<id>.wav` ve `voice/words.json` yazıyor. `sim` < 0.86 görünen satırları dinle: çoğu zaman sadece sayı yazımı farkı ("$500", "18,000"). Gerçekten bozuk sahneyi farklı tohumla yeniden üret: `.qvenv/bin/python tools/qscene.py ep02 <sahne> 1`.
  - `scenes.json` içinde sahne içi `gap` = 0 (doğal duraklamalar ses dosyasında). Sahneler arası `pre`/`post` kalır.
  - Eski yöntem (`qvoice.py` cümle cümle + `pick.py` + `tempo.py 1.12`) kullanıcıya "oturmamış" geldi, kullanma.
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
# Ses:      .qvenv/bin/python tools/qscene.py ep02            (→ ep02/scene_takes/, ~5× gerçek süre)
# Böl+kontrol: LIB=$PWD/../.. ../../.venv/bin/python tools/split.py ep02   (→ ep02/voice/)
```

Not: torch 2.15 ile torchaudio uyumsuz, 2.9.1 çifti çalışıyor. 1.7B modeli yaklaşık 4,3 GB, ilk çalıştırmada iniyor.

## Sıradaki adımlar (1. bölüm)

1. Sesi bitir ve kontrol et (devam ediyor).
2. `ep01/index.html`: sahneler, HUD (CASH / IN THE BANK / SUSPICION / DAYS LEFT), kartlar, kelime grupları hâlinde altyazı, kamera. Zamanlama `ep01/voice/words.json` dosyasından.
3. Müzik (kalimba, marimba, pizzicato bas, glockenspiel, vibrafon; ~92 BPM), efektler, `mix.py`.
4. Render (60 fps, 1080×1920), `mux.sh`, kontroller (contact sheet, loudness, siyah kare, Whisper).
5. Teslim: `the-freezer-ep01.mp4`, `poster.jpg`, `subtitles_en.srt`, `CREDITS`, `build.sh`.


## 1. bölümün durumu: TAMAM (yeni ses, yatay ana video)

- `ep01/the-freezer-ep01.mp4`: **yatay ana video**, 1920×1080, 60 fps, 125 sn, −14,2 LUFS (normal YouTube).
- `ep01/the-freezer-ep01_vertical.mp4`: dikey 1080×1920, yatay videodan `tools/to_vertical.sh` ile (Shorts/TikTok). Üstte sarı "PART 1" ve "THE FREEZER", altta @yellowbeanie.stories.
- Ayrıca `poster.jpg`, `subtitles_en.srt`, `CREDITS`, `build.sh`. Videolar git'te değil.
- Kontroller: siyah kare 0, Whisper ile 19 cümlenin hepsi doğru (yalnızca sayı yazımı farkları).
- `ep01/index.html`: sahneler 1080×1440'lık bir dünyada çiziliyor. Yatay ana video bu dünyayı ortadan 0,86 ölçekle geniş kadrajda gösteriyor; arka planlar sağa sola uzatıldı. Sayaçlar sol üstte, DAYS LEFT sağ üstte, altyazı altta ortalı (66 px, açık kutu içinde). `EPN` ve `SERIES` sabitleri.
  - **2. bölüm için daha iyisi:** sahneleri doğrudan 16:9 düşün (geniş mekânlar, karakterler yan yana, yazılar yanlarda).
- `ep01/build.sh`: timeline → events → yatay render → mix → mux → to_vertical → srt.
- Şablon: `ep01/index.html`, `ep01/scenes.json`, `ep01/mix.py`, `ep01/build.sh`, `tools/qscene.py`, `tools/split.py`, `tools/timeline.py`, `tools/to_vertical.sh`.
- **Dikkat:**
  - `core/tts/asr_check.py` aracını `voice/` klasöründe çalıştırma, `words.json` dosyasının üzerine yazıyor.
  - Hızlandırma olmadığı için 1. bölüm ~125 sn. Sonraki bölümlerde metni ~150 kelimede tut, ~70 sn olsun (2. bölüm şablonu).

## 2. bölümün durumu: TAMAM ("The Bank", ~67 sn, daha hızlı)

**Kullanıcı notu (1. bölüm sonrası):** anlatıcı yavaş ve sıkıcı, video uzun. Bundan sonra **~70 sn, canlı ve hızlı**.

- Metin 154 kelime (`BOLUM_2_INCELEME.md`, İngilizce + Türkçe). 10 kısa sahne (4–8 sn).
- **Ses:** Qwen Ryan 1.7B, sahne sahne, ama talimat **enerjik** (`ep02/scenes.json` → `instruct`; `tools/qscene.py` artık bunu okuyor). Sahneler arası boşluk 0,18 sn (`scenes.json` → `pre`). Hızlandırma yok.
- **Ses kontrolü:** her sahne 3 tohumla (0, 1, 2) denendi gerekirse; Whisper benzerliği, kelime/sn, en uzun duraklama ve kelime dışı ses ölçüldü. Tohum 0'da iki hata vardı: "typing" sahnesinde uzun bir gülme ("heh heh…"), "bag" sahnesinde kısık, bozuk okuma. Seçilenler: bank/bag/typing/choice = tohum 1, teller = tohum 2, diğerleri tohum 0. Adaylar `ep02/takes_s0..2/` (git'te değil).
- **Görüntü:** doğrudan 1920×1080 (`ep02/index.html`). Anahtar kelimede "punch-in" yakınlaşma, her sahne girişinde küçük oturma zoom'u, damgalarda sarsıntı. HUD 1,2× büyük (dikey kopyada okunsun).
- **Müzik:** 116 BPM (1. bölüm 92), her vuruşta pizzicato bas, marimba off-beat.
- Teslim: `ep02/the-freezer-ep02.mp4` (yatay), `ep02/the-freezer-ep02_vertical.mp4`, `poster.jpg`, `subtitles_en.srt`, `CREDITS`, `build.sh`.

## 3. bölüm için talimat (yeni sohbet)

Kullanıcı 2. bölümü beğendi ("böyle çok iyi"). **3. bölüm aynı tempo ve aynı yöntemle yapılacak.**

Yeni sohbette şunu yaz: **"films/geldkoffer/PROJE_DURUMU.md dosyasını oku ve The Freezer 3. bölümünü yap."**

### Başlarken
- Dal: `git fetch origin claude/cool-galileo-88kwrm && git checkout claude/cool-galileo-88kwrm` (ya da yeni oturumun dalına `git merge origin/claude/cool-galileo-88kwrm`). Proje `films/geldkoffer/`. `films/` gitignore'da: yeni dosyaları `git add -f` ile ekle; mp4, wav, `scene_takes/`, `takes_s*/`, `out/` git'e girmez.
- Kurulum (~10 dk, arka planda başlat, beklerken senaryoyu yaz):
  - kütüphane kökünden `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice music` ve `sh tools/fetch.sh instruments vcsl`
  - `films/geldkoffer/` içinde `.qvenv` (yukarıdaki "Kurulum" bölümü; torch 2.9.1 + qwen-tts, model ~4,3 GB)
- `ep02/` klasörünü `ep03/` olarak şablon al: `index.html`, `scenes.json`, `lines.json`, `mix.py`, `build.sh`, `CREDITS` (build.sh ve to_vertical'da `ep02`→`ep03`, PART 2→3; index.html'de `EPN`).

### Bölüm 3: "Small Deposits"
- DAYS LEFT 10 · SUSPICION 10 % → 35 % · Başlangıç HUD: CASH $1,790,500 · IN THE BANK $9,500.
- Kural: raporu atlatmak için yatırımları 10.000 $'ın altına bölmek ("structuring", 31 U.S.C. § 5324) **başlı başına federal suçtur**, para temiz olsa bile. Banka şüpheli işlem raporu (Suspicious Activity Report, SAR) gönderir ve müşteriye **söyleyemez**.
- Bağlantı: 2. bölümün sonundaki "dâhice" fikir çöküyor; 2. bölümde memurun yazdığı uzun not aslında bir SAR'dı. Açılış: kısa "Previously" (0:00–0:07) ve DAYS LEFT 11→10.
- Akış önerisi: birkaç gün farklı şubelerde 9.500 $ yatırıyorsun (hızlı montaj, takvim, şubeler) → kendini dâhi sanıyorsun → kural kartı: STRUCTURING = FEDERAL CRIME → SAR kartı, "the bank can't tell you" → memurlar arası bakışma esprisi → bölüm sonu soru.
- Gerçek kişi, banka, şirket ya da marka adı yok. Yeşil sadece para.

### Tempo kuralları (kullanıcı onaylı, 2. bölüm)
- **~150 kelime, ~65–70 sn**, 9–10 kısa sahne (4–8 sn), kısa cümleler, her sahnede bir espri.
- `scenes.json`: `"instruct"` (enerjik okuma talimatı, ep02'den aynen al), `"pre": 0.18`, `"head": 0.25`, `"tail": 2.4`. Ses hızlandırılmaz.
- Görüntü: anahtar kelimede `punch()`, sahne girişinde `settle()`, damgalarda `SHAKE`. HUD 1,2× büyük. Önemli şeyler kadrajın ortasında; altyazı kutusu altta.
- Müzik 116 BPM (ep02/mix.py).
- Önce `BOLUM_3_INCELEME.md` yaz (İngilizce metin + Türkçesi, sahne tablosu); kullanıcı doğrudan "yap" derse bekletmeden üret.

### Ses kontrolü (kullanıcı özellikle istedi: "sesleri iyi kontrol et")
1. `.qvenv/bin/python tools/qscene.py ep03` → sonra `LIB=$PWD/../.. ../../.venv/bin/python tools/split.py ep03` ve `../../.venv/bin/python tools/vcheck.py ep03`.
2. Bak: `sim` < 0,9 (sayı yazımı farkı hariç), garip kelimeler ("Hmm", "heh heh", yanlış kelime), wps < 2 ya da > 3,8, 0,7 sn'den uzun iç duraklama, kısık satır (rms < −28 dB).
3. Şüpheli sahneyi önce `takes_s0/` klasörüne yedekle, sonra 2–3 tohumla yeniden üret (`tools/qscene.py ep03 <sahne,sahne> <tohum>`, her seferinde `takes_s<tohum>/` içine kopyala), `tools/cand.py ep03 <sahneler>` ile karşılaştır, en iyisini `scene_takes/`a koyup `split.py` çalıştır.
4. Vurgu kelimesi satır sonundaysa (ör. "Genius.") süresi ve seviyesi ayrıca ölç: 0,15 sn'den kısa ya da −28 dB'den kısıksa yeniden üret.
5. Render sonrası bitmiş videoyu **medium.en** ile baştan sona Whisper'dan geçir (small.en, müzik altında birkaç kelimeyi kaçırıyor; kesin karar medium ile).

### 2. bölümde öğrenilenler
- Whisper sayıları rakamla yazar: `wt()` işaretlerinde `'fifty'` değil `'50'`, `'eleven'` değil `'11'`. Render öncesi tüm `wt('lNN','...')` parçalarının `voice/words.json` içinde bulunduğunu kontrol et.
- Efekti kelimenin üstüne koyma: konuşulan bir kelimeyle aynı ana denk gelen pop/whoosh/thump o kelimeyi örtüyor. Kelime sonrasına koy (`wt(id, frag, 'e') + .1`). Sahne geçiş whoosh'u ep02'de kısık (.16) ve kesmeden sonra.
- Vurucu son kelimeli sahneye `"post": 0.3` ver ki kesme kelimeyi kesmesin.
- Bir test kopyasında sahte `words.json` ile kareleri önceden render etmek (`node core/render/still.mjs`) yerleşim hatalarını sesi beklemeden yakalıyor.
- Render: `sh ep03/build.sh` (~2 dk görüntü + mix + mux + dikey + srt). Poster: `ffmpeg -ss <t> -i ep03/the-freezer-ep03.mp4 -frames:v 1 -q:v 2 ep03/poster.jpg`.

## 3. bölümün durumu: TAMAM ("Small Deposits", tam 70,0 sn)

- Metin 158 kelime, 9 sahne (`BOLUM_3_INCELEME.md`, İngilizce + Türkçe): recap → habit (MON/TUE/WED şubeler) → steve (gözlük + şapka, "Hi, Steve!") → genius ($47,500, 0 rapor) → rule (STRUCTURING = FEDERAL CRIME, 31 U.S.C. § 5324, "even with clean money") → sar (CUSTOMER NOTES → SUSPICIOUS ACTIVITY REPORT, FILED, CAN'T TELL YOU) → look (iki memur bakışıyor, CUSTOMER → CASE #0047) → folder (SUSPICION 35 %, dosya açılıyor) → choice (KEEP GOING / STOP NOW, NEXT · PART 4: SHINY THINGS).
- HUD sonu: CASH $1,752,500 · IN THE BANK $47,500 · SUSPICION 35 % · DAYS LEFT 10.
- **Süre:** kullanıcı tam 1:10 istedi. `scenes.json`: `pre` 0,12, `head` 0,15, `tail` 1,23, post değerleri kısaltıldı → 70,0 sn.
- **Ses:** tohum 0 hepsi; recap, sar, folder tohum 1 (recap'te 0,9 sn duraklama ve yavaş okuma, sar'da başta fazladan "Right?" vardı). Adaylar `ep03/takes_s0..2/`.
- **Ses kontrolü:** split.py (small.en) tüm satırlar sim ≥ 0,96 (l11 0,85 = yalnızca "35%" yazımı). Bitmiş video medium.en: 0,949; farklar sayı yazımı + "rule → role" (o bölüm tek başına dinletilince "rule", yani bağlam hatası). İlk miksde "Steve" kelimesi silme efektinin altında kalıyordu: efekt kelimeden sonraya alındı. Müzik sesin 13,5 dB altında (ep02: 12), "rule" sahnesinde vibrafon yok.
- Yeni araçlar: `ep03/check_wt.py` (index.html'deki tüm `wt()` parçaları words.json'da var mı), `ep03/asr_final.py` (bitmiş videoyu medium.en ile senaryoyla karşılaştırır).
- Teslim: `ep03/the-freezer-ep03.mp4` (1920×1080, 60 fps, −14 LUFS), `ep03/the-freezer-ep03_vertical.mp4`, `poster.jpg`, `subtitles_en.srt`, `CREDITS`, `build.sh`. Siyah kare 0.

## 4. bölüm için talimat (yeni sohbet)

(4. bölüm yapıldı, aşağıya bak.) Eski talimat: **"Önce `git fetch origin claude/eloquent-mayer-lue9pg` yapıp bu dalı birleştir. Sonra films/geldkoffer/PROJE_DURUMU.md dosyasını oku ve The Freezer 4. bölümünü yap. 3. bölümdeki gibi hızlı ve canlı olsun, sesleri iyi kontrol et, toplam süre 1 dakika 10 sn olsun. Sonunda TikTok ve YouTube Shorts açıklamalarını da ver."**

- **En güncel dal:** `claude/eloquent-mayer-lue9pg` (1–3. bölüm burada). Yeni oturum kendi dalına `git merge FETCH_HEAD` ile alır. Videolar (mp4, wav) git'te yok; ses `.qvenv` ile yeniden üretilir.
- Kurulum ve "Başlarken" adımları 3. bölüm talimatındaki gibi; şablon olarak **`ep03/`** kopyalanır (`ep03`→`ep04`, PART 3→4, `EPN = 4`, `check_wt.py`, `asr_final.py` dahil).
- **Bölüm 4: "Shiny Things".** DAYS LEFT 9 (açılışta 10→9) · SUSPICION 35 % → 45 % · başlangıç HUD: CASH $1,752,500 · IN THE BANK $47,500.
  - Kural: 10.000 $'ın üstünde nakit alan işletmeler (araba galerisi, kuyumcu, saatçi…) 15 gün içinde IRS **Form 8300** doldurur, alıcının adı ve kimliğiyle. Satıcıyı bölmeye ikna etmek de işe yaramaz: birbiriyle bağlantılı ödemeler toplanır (12 ay içinde), ve bu da structuring sayılır.
  - Bağlantı: 3. bölümde bankaya yatırmak riskli oldu → "o zaman parayı bankaya hiç sokmadan harca" fikri. Galerici (`haendler` rolü) nakit görünce gülümsüyor ve bir form çıkarıyor. Açılış: kısa "Previously" (structuring, SAR, CASE #0047).
  - Marka adı yok (araba, saat markası söylenmez). Yeşil sadece para.
- **Süre tam 70,0 sn:** önce `tools/timeline.py` ile süreyi gör, sonra `tail`/`post`/`pre` ile tam 70'e ayarla (3. bölümde: pre 0,12, head 0,15).
- Ses kontrolü ve tempo kuralları 3. bölüm talimatındaki gibi. Efektleri kelimelerin üstüne koyma (ep03'te silme efekti "Steve"i örtmüştü).
- Bitince `ep04/ACIKLAMA.md` (aşağıdaki kurala göre) ve `PROJE_DURUMU.md` güncellemesi; 5. bölüm ("The Laundromat") için talimat bırak.

## Açıklama metinleri (kullanıcı kararı, 3. bölümden sonra)
- **Her bölümle birlikte** TikTok ve YouTube Shorts açıklama metni de teslim edilir: `<ep>/ACIKLAMA.md` (TikTok açıklaması; Shorts başlığı ≤ 100 karakter ve açıklaması **en fazla 100 karakter**, hashtagler dahil (kullanıcı kararı, her bölümde böyle; "Not legal advice" sığmazsa kanal açıklamasında zaten var)). İngilizce, kanal dili. Kalıp: bölüm adı + kanca, "Real rule" cümlesi, bölüm sonu sorusu, önceki/sonraki bölüm, "Not legal advice", hashtagler (#thefreezer #partN … , Shorts'ta #shorts). Marka adı yok. Metni sohbete de yapıştırılabilir hâlde yaz.
- Hazır: `ep02/ACIKLAMA.md`, `ep03/ACIKLAMA.md`, `ep04/ACIKLAMA.md`.

## 4. bölümün durumu: TAMAM ("Shiny Things", tam 70,0 sn)

- Metin 158 kelime, 11 satır, 9 sahne (`BOLUM_4_INCELEME.md`, İngilizce + Türkçe): recap (bölünmüş yatırımlar, SECRET rapor, CASE #0047, DAYS LEFT 10→9) → idea (BANK çiziliyor, araba/altın/saat, "SHINY THINGS DON'T FILE REPORTS") → dealer (galeri, CASH WELCOME tabelası, galericiye doğum günü şapkası, FORM) → form (FORM 8300: NAME / ADDRESS / SSN dolarak, IRS zarfı, 15 DAYS) → rule (BUSINESS + CASH OVER $10,000 = FORM 8300; "DON'T" çiziliyor) → split ("$9,000 today, $9,000 tomorrow?", galerici gülmeyi kesiyor, şapka düşüyor) → added ($9,000+$9,000 = $18,000 ADDED UP, 12 ay, STRUCTURING / AGAIN.) → box ("Suspicious transaction" kutusuna tik, FILED; SUSPICION 35→45 %) → choice (BUY & SIGN / WALK AWAY, NEXT · PART 5: THE LAUNDROMAT).
- HUD sonu: CASH $1,752,500 · IN THE BANK $47,500 · SUSPICION 45 % (form gidince 40, sonra 45) · DAYS LEFT 9.
- **Ses:** 5 tohum denendi (0–4; adaylar `ep04/takes_s*/`, git'te değil). Seçilenler: recap 3, idea 0, dealer 0, form 2, rule 2, split 1, added 1, box 2, choice 2. Elenenler: recap s0 kısık (−29 dB), s1/s2 duraksız; split s0'da 1,06 sn duraklama; added s0/s2 "structuring again" nefessiz; box s4 "suspicion" yerine iki kez "suspicious".
- **Ses kontrolü:** split.py tüm satırlar sim ≥ 0,89 (farklar yalnızca "47", "8300", "9,000" yazımı). Bitmiş video medium.en: 0,94; tüm kelimeler duyuluyor, efekt altında kalan yok. −14,0 LUFS, tepe −1,5 dBFS, siyah kare 0.
- `wt()` artık alternatif kabul ediyor: `wt('l02','nine|9')` (Whisper sayıyı bazen rakamla yazıyor). `check_wt.py` da `|` anlıyor.
- Süre: `pre` 0,2, `tail` 1,8, birkaç sahneye `post` → 70,0 sn.
- Teslim: `ep04/the-freezer-ep04.mp4`, `ep04/the-freezer-ep04_vertical.mp4`, `poster.jpg`, `subtitles_en.srt`, `CREDITS`, `build.sh`, `ACIKLAMA.md`.

## 5. bölüm için talimat (yeni sohbet)

Yeni sohbete yazılacak: **"Önce `git fetch origin claude/admiring-galileo-8yzylp` yapıp bu dalı birleştir. Sonra films/geldkoffer/PROJE_DURUMU.md dosyasını oku ve The Freezer 5. bölümünü yap. 4. bölümdeki gibi hızlı ve canlı olsun, sesleri iyi kontrol et, toplam süre 1 dakika 10 sn olsun. Sonunda TikTok ve YouTube Shorts açıklamalarını da ver."**

- **En güncel dal:** `claude/admiring-galileo-8yzylp` (1–4. bölüm). Şablon: **`ep04/`** (`ep04`→`ep05`, PART 4→5, `EPN = 5`, `check_wt.py`, `asr_final.py`, `mix.py` dahil; mix.py'deki sahne adlarını yeni sahnelere göre değiştir).
- **Bölüm 5: "The Laundromat".** DAYS LEFT 8 (açılışta 9→8) · SUSPICION 45 % → 55 % · başlangıç HUD: CASH $1,752,500 · IN THE BANK $47,500.
  - Kural: nakdi bir işletmenin cirosuna karıştırmak (çamaşırhane) kara para aklamanın klasik yolu; ama ciro, makine kapasitesi, deterjan/su/elektrik faturalarıyla uyuşmak zorunda ("deterjan matematiği"). Gerçekte olmayan satışları kayda geçirmek money laundering (18 U.S.C. § 1956) ve vergi beyanı da tutmaz.
  - Kuzen Dee (`cousin` rolü, kâğıt şapka, önlük) çamaşırhaneyi işletiyor. Espri: günde 40 yıkama yapan makineler kâğıtta 4.000 yıkama yapıyor; deterjan faturası 3 kutu.
  - Açılış: kısa "Previously" (Form 8300, galerici, "suspicious" kutusu).
  - Marka adı yok. Yeşil sadece para.
- Süre, tempo, ses kontrolü 4. bölümdeki gibi: 3 tohum üret, `tools/cand.py` ile karşılaştır, kısık (< −28 dB), uzun duraklama (> 0,7 sn), nefessiz okuma ve yanlış kelimeye bak; gerekirse 2 tohum daha. Bitince `ep05/ACIKLAMA.md` ve bu dosyaya durum + 6. bölüm ("The Visitor") talimatı.
