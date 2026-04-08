import json, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
base = os.path.dirname(os.path.abspath(__file__))
name = sys.argv[1]
ch_from = int(sys.argv[2])
ch_to = int(sys.argv[3])
p = os.path.join(base, '..', 'interlinear', name + '.json')
d = json.load(open(p, encoding='utf-8'))
for ch in range(ch_from, ch_to+1):
    if str(ch) not in d: continue
    for v, words in d[str(ch)].items():
        greek = ' '.join(w['word'] for w in words)
        print(f"{ch}:{v}\t{greek}")
