import json, os
base = os.path.dirname(os.path.abspath(__file__))
for book in ['Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi']:
    p = os.path.join(base, '..', 'interlinear', book + '.json')
    with open(p, 'r', encoding='utf-8') as f:
        d = json.load(f)
    chs = sorted(d.keys(), key=int)
    vcount = {c: len(d[c]) for c in chs}
    total = sum(vcount.values())
    print(f'{book}: {len(chs)} ch, {total} v | {vcount}')
