# Tiko's Colouring Book — devir özeti (yeni oturum için)

Bu dosya, önceki uzun oturumun özetidir. Yeni oturumda önce bunu, sonra `PLAN.md`'yi oku.

## Proje
- Kütüphane: Lemo-Opuscar (bu repo). Stil: **Crayon Picture Book** (`styles/crayon-book/STYLE.md`).
- Kanal: **Tiko's Colouring Book** · İngilizce · 2–6 yaş · YouTube Shorts dikey 1080×1920, 35–45 sn.
- Kullanıcı Türkçe yazıyor: ona Türkçe cevap ver. Videolar İngilizce.
- Kullanıcının istekleri: videolar **sade olmasın**, detaylı, profesyonel, eğlenceli, çocukların dikkatini çekecek. Seri için düzenli bir plan. Kullanımı az harca: gereksiz resim kontrolü yapma, kısa tut.

## Kararlar
- Ana karakter **Tiko**: boyama kitabından kaçan küçük yeşil dinozor, sarı karın, pembe yanaklar, nokta gözler, sırtında küçük dikenler (`CHARACTER.md`).
- Seri kalıbı, görsel zenginlik kuralları, ilk 10 bölüm, üretim akışı: **`PLAN.md`** (onaylandı, "yap bakalım" dendi).
- Ses: Kokoro yerel TTS, ses `af_heart`. ElevenLabs kullanılmıyor.
- Slogan: "Colour it, Tiko!"

## Hazır olanlar
| Dosya | Durum |
|---|---|
| `PLAN.md` | Seri planı |
| `CHARACTER.md` | Tiko karakter profili |
| `CHANNEL.md` | Kanal adı notu (YouTube'da müsaitlik kontrol edilmedi) |
| `TREATMENT.md` | Bölüm 1 ilk treatment'ı (sade, PLAN.md'ye göre zenginleştirilecek) |
| `avatar.jpg` | Profil fotoğrafı v2 (1080×1080, gökkuşağı, güneş, Tiko elinde kalemle) ✓ |
| `banner_2560x1440.jpg` | Kanal kapağı v4, dolu sahne; telefon şeridine (x 20–80 %, y 36–63 %) göre ayarlı ✓ |
| `lines.json` + `voices/n1..n6.wav` | Bölüm 1 anlatımı, Whisper kontrolünden geçti (n2 "Tico" duyuldu, kullanıcı "Tiko" olarak onayladı → `asr` alanı) |
| `demo/film.js` | Bölüm 1 animasyonunun **ilk, sade taslağı**: 3 sayfa, kamera kaydırma, Tiko yürür/zıplar, ağaç ve güneş boyanır. PLAN.md'ye göre baştan zenginleştirilecek. Müzik, mix ve render YOK. |

## Teknik notlar
- Motor: `styles/crayon-book/demo/` dosyalarından kopyalandı → `demo/` (crayon.js, gl.js, rig.js, pal.js, main.js, index.html, fonts/, tools/). `styles/` ve `core/` düzenlenmez.
- Kanvas boyutu adres parametresiyle: `?w=1080&h=1920` (varsayılan dikey). Yatay görseller için `&w=1920&h=1080` + `--size 1920x1080`.
- Tiko çizimi: `demo/banner4.js` içindeki `tiko(x, y, s)` (en güncel, el sallayan, renkli). `demo/sheet.js` eski model sheet ve eski kapaklar. `demo/film.js` kendi `drawTiko` fonksiyonuna sahip (eski).
- Test sayfaları: `demo/test.js` → `?test=model|avatar|banner…banner4|avatar2`.
- Komutlar (repo kökünden):
  - Kare: `node core/render/still.mjs films/tiko-colouring-book/demo 5 13 --size 1080x1920 --out films/tiko-colouring-book/stills`
  - Görsel: `node core/render/still.mjs films/tiko-colouring-book/demo 0 --q 'test=banner4&w=1920&h=1080' --size 1920x1080 ...`
  - Video: `node core/render/video.mjs films/tiko-colouring-book/demo --fps 24 --workers 2 --size 1080x1920 --out films/tiko-colouring-book/out/video.mp4`
  - Ses: `.venv/bin/python core/tts/tts.py films/tiko-colouring-book/lines.json films/tiko-colouring-book/voices` ve `core/tts/asr_check.py` aynı argümanlarla.
  - Birleştirme: `sh films/tiko-colouring-book/demo/tools/mux.sh video.mp4 mix.wav out.mp4 24 0`
- Kurulum: `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice` (yeni konteynerde tekrar gerekir). Fontlar: `sh films/tiko-colouring-book/demo/tools/fonts.sh`. Müzik katmanı (numba) kurulu değil; müzik numpy ile sentezlenebilir.
- Ağ: Whisper modeli için `cas-server.xethub.hf.co` ortamın izin listesine eklendi.
- GPU yok, yazılımsal WebGL: bir kare ~0,4 sn, 35 sn'lik video render'ı ~15–20 dk.

## Sıradaki adımlar (bölüm 1)
1. `TREATMENT.md`'yi PLAN.md kalıbına göre yeniden yaz (kanca, sorun, boyama, büyük açılış, slogan; yan karakter; her sahnede 5+ hareketli detay).
2. Ortak kütüphane: Tiko rig'i (yürüme, zıplama, boyama, el sallama, ifadeler), orman arka planı (3 katman), efektler (ışıltı, pop, konfeti), tema müziği + jingle + efekt sesleri.
3. Anlatım satırlarını yeni senaryoya göre güncelle, TTS + Whisper kontrolü.
4. `film.js`'i yeniden yaz, birkaç kare kontrol et, render, mix, mux → `tiko-ep01.mp4`.
5. Kontrol listesi (PLAN.md §8), teslim: video + başlık + açıklama + etiketler + küçük resim.
