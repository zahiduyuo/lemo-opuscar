# The Freezer — 2. Bölüm: "The Bank" (inceleme)

**Kullanıcının 1. bölüme notu:** anlatıcı çok yavaş ve tekdüze, video uzun ve sıkıcı. 2. bölümde:

- **Süre ~70 sn** (1. bölüm 125 sn idi). Metin 154 kelime (1. bölüm ~230).
- **Ses daha canlı:** Qwen Ryan aynı, ama talimat değişti: "enerjik, oyuncu, hızlı ve vurucu ritim, kısa duraklamalar, espriyi çabuk patlat" (`ep02/scenes.json` → `instruct`). Sahneler arası boşluklar 0,4 sn yerine 0,18 sn.
- **Görüntü daha hızlı:** 10 sahne, sahne başı 4–8 sn. Anahtar kelimelerde kamera "punch-in" (ani yakınlaşma), damga/sayaç anlarında küçük sarsıntı, daha sık kesme.
- **Müzik daha hızlı:** 92 yerine 116 BPM, her vuruşta pizzicato bas.
- Doğrudan yatay 1920×1080 çizildi; dikey kopya `tools/to_vertical.sh` ile.

**Gerçek kural:** Bankaya 10.000 $'ın üstünde nakit yatırınca banka otomatik olarak bir rapor (Currency Transaction Report, CTR) gönderir. Bu yasadışı değildir, sadece kayıttır. 3. bölümün tohumu: raporu atlatmak için parayı bölmek ("structuring") başlı başına suçtur.

| Sahne | Görüntü | İngilizce (seslendirme) | Türkçesi |
|---|---|---|---|
| 1 recap | Hızlı flaşlar: yeşil desteler → dondurucu → not "PICKUP 12/15" → DAYS LEFT 12 → 11'e döner | Previously: one point eight million dollars. In a freezer. Someone's coming back for it. Eleven days left. | Önceki bölümde: 1,8 milyon dolar. Bir dondurucuda. Biri onu almaya geri geliyor. 11 gün kaldı. |
| 2 bank | Sütunlu banka cephesi, "BANK" yazısı, elinde spor çantası sen | Plan A: the bank. Banks love money. It's kind of their whole thing. | A planı: banka. Bankalar parayı sever. Bütün işleri bu sayılır. |
| 3 bag | Yukarıdan açık spor çantası: 5 deste düşüyor, sonra bir çorap. Sayaç $50,000 | You take fifty thousand. Just a test. It fits in a gym bag. Next to a sock. | 50.000 alıyorsun. Sadece deneme. Bir spor çantasına sığıyor. Bir çorabın yanına. |
| 4 teller | Gişe: camın arkasında memur, para sayma makinesi yeşil yaprak saçıyor; "smile" kelimesinde yüzüne yakınlaşma | The teller counts it. Twice. Then she smiles. The smile that means paperwork. | Gişe memuru sayıyor. İki kez. Sonra gülümsüyor. "Evrak işi" demek olan o gülümseme. |
| 5 rule | Kural kartı: **CASH > $10,000 → CURRENCY TRANSACTION REPORT**, AUTOMATIC damgası; sonra üzerinde adının yazdığı dosya, "NOT ILLEGAL · JUST A RECORD" | Here's the rule: over ten thousand dollars in cash, and the bank files a report. Automatically. It's not illegal. It's just a record. With your name on it. | Kural şu: 10.000 doların üstünde nakit, banka bir rapor gönderir. Otomatik olarak. Yasadışı değil. Sadece bir kayıt. Üzerinde senin adınla. |
| 6 question | Gişe, memurun konuşma balonu "Where's this money from?"; sende şok yüz, balon "MY GRANDMA'S MATTRESS!" | Then the question: where's this money from? You panic. "My grandma! She kept it in her mattress." | Sonra soru: bu para nereden? Panikliyorsun. "Büyükannem! Yatağında saklıyordu." |
| 7 mattress | Ara görüntü: büyükanne, yeşil destelerle tavana kadar yükselmiş bir yatağın tepesinde uyuyor | Fifty grand in a mattress. Grandma slept two feet higher than everyone else. | Yatakta 50 bin. Büyükannen herkesten 60 santim yüksekte uyumuş. |
| 8 backout | Desteler çantaya geri; çubuk: sınır $10,000, yatırılan $9,500 hemen altında; "NO REPORT" damgası, mutlu yüz. HUD: IN THE BANK $9,500 | So you take it back. You deposit nine thousand five hundred. Under the limit. No report. Genius. | Sen de geri alıyorsun. 9.500 yatırıyorsun. Sınırın altında. Rapor yok. Dâhice. |
| 9 typing | Memurun ekranı: yazı uzadıkça uzuyor; SUSPICION 0 % → 10 % | Except she's typing something. A little longer than usual. | Ama memur bir şeyler yazıyor. Normalden biraz uzun. |
| 10 choice | Kart: "Would you split it up?" YES / NO. Köşede 11 DAYS LEFT | Would you split it up? Tell me in the comments. | Sen parayı böler miydin? Yorumlara yaz. |

**Ekranda sürekli (2. sahneden itibaren):** CASH · IN THE BANK · SUSPICION sol üstte, DAYS LEFT sağ üstte. Bölüm sonu: CASH $1,790,500 · IN THE BANK $9,500 · SUSPICION 10 % · DAYS LEFT 11.
