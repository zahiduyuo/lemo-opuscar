# KÄPT'N MÖWE — Proje dosyası (her yeni sohbette önce bunu oku)

> Bu dosya, kanalın ve "Der Leuchtturm" dizisinin bütün kararlarını tek yerde toplar.
> Yeni bir sohbette: *"films/der-leuchtturm/PROJEKT.md dosyasını oku ve oradan devam et"* demen yeterli.
> Ayrıntılar: `SERIE.md` (dizi planı), `tag-01/SKRIPT.md` (Bölüm 1 senaryosu), `TREATMENT.md` (teaser).

---

## 0. Yeni sohbette nereden devam?

1. Bu dosyayı, sonra `SERIE.md` ve `tag-02/SKRIPT.md`'yi oku.
2. **Bölüm 1 bitti:** `tag-01/der-leuchtturm-tag-01.mp4`. Bütün kodu `tag-01/src/` altında: `story.js` (zaman çizelgesi, tek kaynak), `island.js` (setler ve kameralar), `hero.js` (pixel karakterler), `ui.js` (yazılar, kâğıtlar, son kart), `mix.py` (müzik, foley, ses). Yeniden üretmek için: `sh films/der-leuchtturm/tag-01/build.sh`.
3. **Bölüm 2 için:** `tag-01/src`'yi `tag-02/src`'ye kopyala; `story.js`'yi yeni sahnelerle baştan yaz, setleri ve kodu yeniden kullan.
4. **Sesler artık Chatterbox ile (3 Aralık 2026, kullanıcı kararı):** ücretsiz, MIT lisansı (ticari serbest), bu sunucuda CPU'da satır başına ~20–60 sn. Araç: `tools/stimme.py` (kullanımı dosyanın başında). Ortamın setup script'i `/opt/chatterbox`'ı ve modeli her oturumda hazır kurar. Sesler `stimmen/ref/`'teki Tag 1 kliplerinden (Stefan, Cornelius) klonlanır; duygu = uygun referans klip + `ex` (abartı) ayarı. Her satırdan birkaç take üret, en iyisini seç, Whisper ile kontrol et. ElevenLabs'te hâlâ 2.099 karakter var (yedek). Denenip elenenler: aşağıda §3 „Ses motoru".
5. **Süre:** her bölüm **~2:00** (Shorts sınırı 3:00). Render bu sunucuda GPU'suz: 3D kare başına ~2,8 sn. 4 worker kullan.
6. Kullanıcıyla **Türkçe** konuş; videolar **Almanca**.
7. **Çalışma şekli (kullanıcı kararı, 3 Aralık 2026):** Her bölüm için önce **sadece senaryoyu** gönder. Onay gelince bölümü baştan sona üret ve teslim et; arada soru sorma. **Seslerin kalitesi en önemli konu:** her satıra birkaç take üret, her take'i Whisper ile kontrol et (eksik ya da yanlış kelime), patlama, uzun sessizlik ve garip uzamaları ölç; zayıf olanları yeniden üret. Render'dan önce seçilen bütün satırları tek bir dinleme dosyası olarak kullanıcıya gönder; beğenmediği satırı yeniden yap.

## 1. Kanal

| | |
|---|---|
| Hesap adı | **`kaeptn.moewe`** (YouTube Shorts, Instagram, TikTok) |
| Görünen ad | Käpt'n Möwe |
| Sembol | **Martı Käpt'n** (kaptan kepli gümüş martı). Kanalın kalıcı yüzü; **her hikâyede bir yerde görünür**. **Tek martı:** adadaki huysuz martı ile Käpt'n Möwe aynı karakter. Tag 1'de kepsiz; **Tag 2'de Henrik'in kaptan kepini çalar** ve Käpt'n Möwe olur, sonra hep kepli. |
| Profil fotoğrafı | `profilbild.jpg` (B: gün batımı, kepli martı, arkada fener) |
| Biyografi önerisi | *„Jede Geschichte hat eine Möwe. 🕯️ Aktuell: Der Leuchtturm · 30 Tage"* |
| Dil | Videolar **Almanca** (ses + altyazı). Kullanıcıyla konuşma dili: **Türkçe**. |
| Format | **9:16 dikey, 1080×1920, 30 fps, her bölüm ~2:00** (Shorts/Reels sınırı 3:00) |
| Gelecek | Martı sabit kalır; ileride başka "30 Tage" hikâyeleri gelebilir. Takipçi artarsa bölüm sonları **oylamaya** dönüşebilir. |

## 2. Görsel stil

- Kütüphane stili: **2.5D Pixel Art** (`styles/hd-2d/STYLE.md`): 3D minyatür dünya + 2D pixel sprite'lar, yukarıdan kamera, tilt-shift, ışık hikâyeyi taşır, bloom, vinyet.
- Renk mantığı: soğuk, gri-mavi Kuzey Denizi ve sis; sıcak ışıklar (fener, mum, kibrit) hikâyeyi taşır. Kahramanın kırmızı tulumu adadaki tek sıcak renktir.
- UI: üstte seri etiketi `DER LEUCHTTURM · TAG X / 30` (Cinzel, altın); anlatıcı altyazısı (Cormorant Garamond italik, alt-orta); Henrik'in sözleri isim plakalı diyalog kutusunda, el yazısı fontu (Caveat), daktilo efekti.
- Mevcut kod: `src/` (setler: ada, iskele, tekne, kulübe içi, fener odası; karakterler; UI; mix). Bölüm 1 bunun üzerine kurulur.

## 3. Karakterler

| Karakter | Görünüş | Ses (ElevenLabs, model `eleven_v4`) | Not |
|---|---|---|---|
| **Du** (ana karakter = izleyici) | Kırmızı muşamba tulum, gri balıkçı kazağı, lacivert bere, siyah lastik çizme (taslaktaki seçenek **H**) | Konuşmaz; anlatıcı ona "du" der | Her şeyden kaçmak isteyen biri. Kuru bir mizahı var. |
| **Erzähler** (anlatıcı) | — | **Stefan – Pleasant and Thoughtful** · voice_id `vDwyDGr1eD8s7GL6PX9i` | Hikâyeyi taşır. Teaser'daki "Chris" **artık kullanılmayacak** (kullanıcı beğenmedi). |
| **Henrik** | Kaptan kepi, gri sakal, lacivert kazak (taslaktaki seçenek **F**). Şimdilik sadece fotoğraf ve el yazısı. | **Cornelius – Wise & Heartwarming Old Man** · `2baru8J0e15nxuG3bzXy` | 41 yıl adada kalmış eski bekçi. Defteri: *„Für den Nächsten."* Sıcak ama giderek gizemli. |
| **Käpt'n** (martı) | Tombul gümüş martı, gözünün üstünde koyu leke, sarı gaga, kırmızı nokta. **Tag 2'den itibaren Henrik'in lacivert, altın şeritli kaptan kepiyle** (sprite kareleri `cap`, `capScream` hazır) | Sentez martı sesi | Her şeyi çalar, kahramandan "nefret eder". Mizahın ana kaynağı. **Kanal maskotu Käpt'n Möwe ile aynı karakter.** |
| **Jens** (tekne kaptanı) | Yaşlı, huysuz Kuzey Almanyalı denizci | **Willy Lübke** · `U2swAVvmpE98PJAkPUMP` (seçildi; örnek: `stimmproben/Jens_A_Willy.mp3`) | Seni getirir, 30. gün almaya gelecek. Güvenilir mi? |
| Küstenfunk (Bölüm 2+) | Telsizdeki kıyı istasyonu | **Melissa** (kullanıcı seçti, 3 Aralık 2026); Chatterbox referansı `stimmen/ref/melissa.wav` (`stimmproben/kuestenfunk/Melissa_orig.mp3`'ten), mix'te telsiz filtresi | Masum: yıllardır Henrik sandığı Jens'le konuşuyor |

**Ses motoru (3 Aralık 2026 testleri, `stimmproben/`):** ✅ **Chatterbox Multilingual** seçildi (`stimmproben/chatterbox/`; kullanıcı: „iyi"). Elenenler: VoiceStudio/VoxCPM2 klon (duygu yok) ve ses tasarımı (kullanıcı: „çok kötü"); VoiceStudio/OmniVoice (CC-BY-NC, ticari değil); dots.tts (bu CPU'da bir satır >15 dk); Qwen3-TTS VoiceDesign (`stimmproben/qwen/duygu/`: duygu yanlış, ses satırdan satıra değişiyor) ve CustomVoice (`stimmproben/qwen/customvoice/`); Fish Audio S2 (ticari değil, kullanıcı durdurdu). Sıradaki aday gerekirse: **Kartoffelbox** (Almanca Chatterbox, MIT, HF'de kabul + kullanıcı token'ı gerekir).

**ElevenLabs ses kuralları (yedek):** Duygu yönergeleri köşeli parantez içinde ve İngilizce, örneğin `[whispers]`, `[amused]`. **IPA kullanma:** eleven_v4 IPA yazımını ikinci bir kelime gibi okuyor („Docht, Docht“). Fazla kelime çıkarsa kesip at, yeniden üretme. Satırları teker teker üret; ücretsiz planın dakika sınırı var. Kredi tasarrufu: her satır için 1 versiyon (`generations_count: 1`); örnekleri kısa tut. ElevenLabs flow: *„Der Leuchtturm – Teaser Stimmen"* (`0wrXcUB5aTB2sYnjtHxJ`).

## 4. Dizi: "Der Leuchtturm" (30 bölüm, her bölüm bir gün)

- **Ön hikâye:** İlan: *„Leuchtturmwärter gesucht. 30 Tage. 30.000 €. Keine Fragen."*, yani günde 1.000 €. Ada: **Kaltensand** (uydurma), Kuzey Denizi.
- **Kurallar merdiveni:** Henrik'in defterinde her bölüm için bir kural var. Her kural gerçek bir fener işi öğretir.
- **Kaybolan bekçiler:** Seyir defterindeki son kayıtlar:
  - **Paulsen** (1897), Tag 8: *„Die Glocke unter Wasser läutet wieder. Ich gehe nachsehen."*
  - **Hansen** (1923), Tag 12: *„Licht kurz aus. Nur eine Minute. Niemand wird es merken."*
  - **Brodersen** (1961), Tag 19: *„Es klopft. Von unten. Aber im Turm gibt es kein Unten."*
  - **Petersen** (1984), Tag 23: *„Der Nebel ruft meinen Namen."*
  - 30 günü sadece **Henrik** geçmiş, 41 yıl kalmış.
- **Ana gizem:** Kâğıtta *„Steig an Tag 30 nicht aufs Boot."* yazıyor. Arkasında Henrik: *„Ich hab's bis Tag 30 geschafft. Das Boot kam. Am Steuer saß niemand."* Yön: **doğaüstü gibi görünür, ama asıl kötü insan: Jens** (kullanıcı kararı, 3 Aralık 2026; bkz. `SERIE.md` „Gizli gerçek").
- **İkinci gizem, "Henrik kim?" (yanlış iz):** İzleyici Henrik'i katil sanmalı: her şeyi biliyor, geceleri dolaşıyor, seni izliyor gibi. **Ama Henrik masum, seni koruyor.** Her şüpheli ipucunun masum bir okuması ve Jens'e giden küçük, dürüst bir ipucu var (`SERIE.md`).
- **Her bölümün yapısı:** hook (0–5 sn) → *„… Stunden vorher"* → mizah ve günlük hayat → Henrik'in kuralı → ~1:00'de ters köşe → **her bölüm farklı bir gizemle cliffhanger** → izleyiciye soru (*„Würdest du…?"*). Hiçbir bölüm sadece "fener yandı" diye bitmez.
- **Ton:** Anlatıcı her şeyi açıkça anlatır (sessizde, sadece altyazıyla da anlaşılmalı). Her 15–20 saniyede bir mizah ya da merak anı. Para sayacı: `TAG X / 30 · X.000 €`.
- İlk 8 bölümün planı: `SERIE.md`.

## 5. Durum

| | |
|---|---|
| ✅ Teaser | `der-leuchtturm-teaser.mp4` (41 sn, eski anlatıcı Chris). Yayınlanmadı. Yeni yön (hook + Stefan) Bölüm 1'de uygulanacak. |
| ✅ Bölüm 1 sesleri | 22 satır, `tag-01/voices/`, Whisper ile kontrol edildi (ElevenLabs flow „Der Leuchtturm – Tag 1 Stimmen“, `CmizbLx8ZbMHlSKorQ8R`) |
| ✅ Bölüm 1 videosu | `tag-01/der-leuchtturm-tag-01.mp4` (2:50, 1080×1920, 30 fps, −14 LUFS) + `tag-01/der-leuchtturm-tag-01_de.srt`. Kod: `tag-01/src/` (render ~63 dk, 3 worker, GPU yok). **Sonraki bölümler ~2:00, render 4 worker.** |
| ✅ Bölüm 1 senaryosu | `tag-01/SKRIPT.md` (v4, eskisi `SKRIPT_v3.md`; v3: ilan, 30.000 €, kaybolan bekçiler, Henrik'in kâğıdı) |
| ✅ Dizi kitabı | `SERIE.md` |
| ⏳ Bölüm 2 senaryosu | `tag-02/SKRIPT.md` **v3 „03:12"** (kullanıcı v2'yi düz buldu; v3: hook telsizde „Henrik 3:12'de aradı", durmuş saat, ıslak yağmurluk, camda ıslak el izleri, polaroid: uyuyan sen. Henrik yanlış iz, Jens gerçek kötü. Gerçek olaylardan ilham: Flannan Adaları 1900, Smalls 1801, Rungholt). **Kullanıcı onayı bekleniyor.** Eski: `SKRIPT_v2.md`: Tag 1 v4 yapısında (hook „132" → *Drei Stunden vorher*, sayaç 1.000 → 2.000 €, izleyiciye soru), 20 satır, ~212 kelime, ~1.800 karakter. **Kullanıcı onayı bekleniyor.** Küstenfunk ses adayları (telsiz filtreli ücretsiz örnekler): `stimmproben/kuestenfunk/` → Alina `QR3u6NImjjOZiLeMunRk`, Melissa `paJLeKT4SGdqKEMFGc6U`, Mone `9MLJqrJovoHNO3qBlSfy`. |
| ✅ Jens'in sesi | Willy Lübke (A) |
| ✅ Karakter sayfası | `karakterler/sheet_0.jpg` (Tag 1'deki bütün sprite'lar) |
| ▶️ Sıradaki adım | **Bölüm 2:** senaryoyu kesinleştir → kullanıcıya göster → sesler Chatterbox ile (`tools/stimme.py`; Stefan, Cornelius; Küstenfunk için kadın referans klibi gerekiyor) → `tag-01/src`'yi `tag-02/src`'ye kopyalayıp yeni setler → render → mix → teslim |

## 6. Teknik notlar (bulut oturumu için)

- Proje klasörü: `films/der-leuchtturm/` (git'te `films/` yok sayılıyor; bu klasör branch'e `-f` ile eklendi).
- Render: GPU yok → `LEMO_ANGLE=swiftshader`, `--size 1080x1920 --fps 30 --workers 4 --q 'tilt=1'`. 3D kareler ~2,8 sn/kare (Tag 1: 5.113 kare, 3 worker ile 63 dk).
- Ortam ağ izinleri (eklendi): `elevenlabsusercontent.com` (ses indirme), Hugging Face (`huggingface.co`, `us.aws.cdn.hf.co` …; Whisper ve Chatterbox için), `download.pytorch.org` + `download-r2.pytorch.org`. Hugging Face indirmelerinde `HF_HUB_DISABLE_XET=1` kullan (Xet sunucusu engelli).
- Chatterbox: `/opt/chatterbox/bin/python` (setup script kurar, `setuptools<80` şart: yoksa filigran modülü `pkg_resources` bulamıyor).
- Konuşma kontrolü: `HF_HUB_DISABLE_XET=1 .venv/bin/python films/der-leuchtturm/src/asr_de.py` (Whisper small, Almanca). Whisper "Docht"u her seferinde "Dort" duyuyor: bilinen istisna.
- Tek komutla teaser'ı yeniden üretmek: `sh films/der-leuchtturm/build.sh`
- Fontlar (Cinzel, Cormorant Garamond, Caveat; OFL) `src/fonts/` altında.
