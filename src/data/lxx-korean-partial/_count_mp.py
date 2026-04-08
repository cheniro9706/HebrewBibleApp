import json, os
base = os.path.dirname(os.path.abspath(__file__))
ko_path = os.path.join(base, '..', 'bible-ko.json')
with open(ko_path, 'r', encoding='utf-8') as f:
    b = json.load(f)
for book in ['Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi']:
    if book in b:
        chs = len(b[book])
        vs = sum(len(b[book][c]) for c in b[book])
        print(f'{book}: {chs} ch, {vs} v')
    else:
        print(f'{book}: NOT FOUND')
