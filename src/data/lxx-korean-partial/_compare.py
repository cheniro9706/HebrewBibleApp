import json, os
base = os.path.dirname(os.path.abspath(__file__))
ko_path = os.path.join(base, '..', 'bible-ko.json')
with open(ko_path, 'r', encoding='utf-8') as f:
    ko = json.load(f)
for book in ['Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi']:
    p = os.path.join(base, '..', 'interlinear', book + '.json')
    with open(p, 'r', encoding='utf-8') as f:
        lxx = json.load(f)
    kb = ko[book]
    print(f'\n=== {book} ===')
    all_ch = sorted(set(list(lxx.keys())+list(kb.keys())), key=int)
    for c in all_ch:
        lxxv = len(lxx.get(c,{}))
        kov = len(kb.get(c,{}))
        mark = '' if lxxv==kov else ' <<<'
        print(f'  ch{c}: LXX={lxxv}, KRV={kov}{mark}')
