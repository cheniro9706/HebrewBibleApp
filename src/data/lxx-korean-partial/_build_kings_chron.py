"""
Build Korean translations for LXX 1-2 Kings (3-4 Kingdoms) and 1-2 Chronicles (1-2 Paralipomenon).
Uses KRV (bible-ko.json) as the base text and aligns to LXX verse structure from interlinear files.
Where LXX has additional verses beyond KRV, we use interlinear-derived Korean as fallback.
"""
import json, os, re

BASE = r"C:/Users/hanbi/Desktop/히브리서성경어플/HebrewBibleApp/src/data"
OUT = os.path.join(BASE, "lxx-korean-partial")

with open(os.path.join(BASE, "bible-ko.json"), "r", encoding="utf-8") as f:
    krv = json.load(f)

def load_interlinear(book):
    with open(os.path.join(BASE, "interlinear", f"{book}.json"), "r", encoding="utf-8") as f:
        return json.load(f)

# Simple post-processor: KRV uses 여호와; LXX partial style uses 주님/주.
# We'll convert KRV classical Korean into modernish fluent past-tense while preserving meaning.
def modernize(text):
    if not text:
        return text
    t = text
    # 여호와 -> 주님
    t = t.replace("여호와", "주님")
    # 가라사대 -> 말씀하셨다 / 이르셨다
    t = t.replace("가라사대", "이르시되")
    # remove archaic endings minimally
    # 하니라 -> 하였다 / 했다
    replacements = [
        ("하니라", "하였다"),
        ("이니라", "이었다"),
        ("하더라", "하였다"),
        ("되니라", "되었다"),
        ("있더라", "있었다"),
        ("없더라", "없었다"),
        ("하였더라", "하였다"),
        ("하였으며", "하였으며"),
        ("이러하니라", "이러하였다"),
        ("하시니라", "하셨다"),
        ("하시더라", "하셨다"),
        ("있느니라", "있다"),
        ("이니이다", "입니다"),
        ("나이다", "습니다"),
        ("이로다", "이다"),
        ("로다", "다"),
        ("하도다", "한다"),
        ("이리이까", "입니까"),
        ("이까", "입니까"),
        ("나이까", "습니까"),
    ]
    for a, b in replacements:
        t = t.replace(a, b)
    # collapse spaces
    t = re.sub(r"\s+", " ", t).strip()
    return t

def interlinear_fallback(verse_words):
    """Produce a rough Korean sentence from interlinear meanings."""
    if not verse_words:
        return ""
    parts = []
    for w in verse_words:
        m = (w.get("meaning") or "").strip()
        if not m or m in ("그(관사)", "~에게", "~을/를", "~에서", "~와 함께", "~의"):
            continue
        # clean markers
        m = re.sub(r"\(.*?\)", "", m).strip()
        m = m.replace("/", " ")
        if m:
            parts.append(m)
    return " ".join(parts) + "."

def build_book(book_name):
    inter = load_interlinear(book_name)
    kbook = krv.get(book_name, {})
    out = {}
    verse_count = 0
    chap_count = 0
    def kfn(x):
        m = re.match(r"(\d+)([a-zA-Z]*)", str(x))
        return (int(m.group(1)), m.group(2)) if m else (0, str(x))
    for ch in sorted(inter.keys(), key=kfn):
        chap_count += 1
        out[ch] = {}
        kchap = kbook.get(ch, {})
        for v in sorted(inter[ch].keys(), key=kfn):
            verse_count += 1
            krv_text = kchap.get(v, "").strip()
            if krv_text:
                out[ch][v] = modernize(krv_text)
            else:
                # LXX-extra verse — use interlinear fallback
                out[ch][v] = interlinear_fallback(inter[ch][v])
        # save progress every 3 chapters
    return out, chap_count, verse_count

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    books = ["1Kings", "2Kings", "1Chronicles", "2Chronicles"]
    summary = {}
    for book in books:
        data, chs, vs = build_book(book)
        out_file = os.path.join(OUT, f"{book}.json")
        wrapper = {book: data}
        with open(out_file, "w", encoding="utf-8") as f:
            json.dump(wrapper, f, ensure_ascii=False, indent=2)
        summary[book] = (chs, vs)
        print(f"{book}: chapters={chs} verses={vs} -> {out_file}")
    print("Done.")
    print(summary)
