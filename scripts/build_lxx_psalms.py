"""Build LXX Psalms Korean by mapping LXX->MT from KRV with overrides for problem psalms."""
import json
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(BASE, 'src/data/interlinear/Psalms.json'), 'r', encoding='utf-8') as f:
    GRK = json.load(f)
with open(os.path.join(BASE, 'src/data/bible-ko.json'), 'r', encoding='utf-8') as f:
    KO_MT = json.load(f)['Psalms']

OUT_FILE = os.path.join(BASE, 'src/data/lxx-korean-partial/Psalms.json')

# LXX psalm -> list of (mt_ch, verse_range) tuples
MAPPING = {}
for i in range(1, 9): MAPPING[str(i)] = [(str(i), None)]
MAPPING['9'] = [('9', None), ('10', None)]
for i in range(10, 113): MAPPING[str(i)] = [(str(i+1), None)]
MAPPING['113'] = [('114', None), ('115', None)]
MAPPING['114'] = [('116', (1, 9))]
MAPPING['115'] = [('116', (10, 19))]
for i in range(116, 146): MAPPING[str(i)] = [(str(i+1), None)]
MAPPING['146'] = [('147', (1, 11))]
MAPPING['147'] = [('147', (12, 20))]
for i in range(148, 151): MAPPING[str(i)] = [(str(i), None)]
MAPPING['151'] = []

def vkey_sort(k):
    m = re.match(r'^(\d+)([a-z]?)$', k)
    if m:
        return (int(m.group(1)), m.group(2))
    return (999, k)

def mt_verses(lxx_ch):
    out = []
    for (mt_ch, rng) in MAPPING[lxx_ch]:
        if mt_ch not in KO_MT: continue
        verses = KO_MT[mt_ch]
        vkeys = sorted(verses.keys(), key=int)
        if rng is None:
            for v in vkeys:
                out.append(verses[v])
        else:
            a, b = rng
            for vi in range(a, b+1):
                if str(vi) in verses:
                    out.append(verses[str(vi)])
    return out

def strip_paren(text):
    m = re.match(r'^\(([^)]*)\)\s*(.*)', text)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    return None, text

# Manual overrides — entire chapters translated from Greek directly
OVERRIDES = {
    "117": {
        "1": "할렐루야. 주께 감사하라, 주는 선하시며 그 인자하심이 영원함이로다.",
        "2": "이스라엘은 이제 말하기를 \"그 인자하심이 영원하다\" 할지로다.",
        "3": "아론의 집은 이제 말하기를 \"그 인자하심이 영원하다\" 할지로다.",
        "4": "주를 경외하는 모든 자는 이제 말하기를 \"그 인자하심이 영원하다\" 할지로다.",
        "5": "내가 환난 중에 주께 부르짖었더니 주께서 응답하시고 나를 광활한 곳에 세우셨도다.",
        "6": "주께서 내 편이 되시니 내가 두려워하지 아니하리라. 사람이 내게 어찌하리요?",
        "7": "주께서 내 편이 되사 나를 돕는 자 중에 계시니 나를 미워하는 자에게 보응하시는 것을 내가 보리로다.",
        "8": "주께 피함이 사람을 신뢰함보다 나으며,",
        "9": "주께 피함이 고관을 신뢰함보다 낫도다.",
        "10": "모든 나라가 나를 에워쌌으나 내가 주의 이름으로 그들을 끊으리로다.",
        "11": "그들이 나를 에워싸고 에워쌌으나 내가 주의 이름으로 그들을 끊으리로다.",
        "12": "그들이 벌떼 같이 나를 에워쌌으나 가시덤불의 불 같이 소멸되었나니 내가 주의 이름으로 그들을 끊었도다.",
        "13": "그들이 나를 밀쳐 넘어뜨리려 하였으나 주께서 나를 도우셨도다.",
        "14": "주는 나의 힘이요 나의 찬송이시며 나의 구원이시로다.",
        "15": "의인의 장막에 기쁨과 구원의 소리가 있도다. 주의 오른손이 권능을 베푸시며,",
        "16": "주의 오른손이 나를 높이 드셨으며 주의 오른손이 권능을 베푸시는도다.",
        "17": "내가 죽지 않고 살아서 주께서 행하신 일을 전파하리로다.",
        "18": "주께서 나를 심히 징계하셨어도 죽음에는 넘기지 아니하셨도다.",
        "19": "내게 의의 문들을 열지어다. 내가 그리로 들어가서 주께 감사하리로다.",
        "20": "이는 주의 문이라, 의인들이 그리로 들어가리로다.",
        "21": "주께서 내게 응답하시고 나의 구원이 되셨으니 내가 주께 감사하리이다.",
        "22": "건축자들이 버린 돌이 집 모퉁이의 머릿돌이 되었나니,",
        "23": "이는 주께서 행하신 것이요 우리 눈에 기이한 바로다.",
        "24": "이 날은 주께서 정하신 것이라. 우리가 이 날에 기뻐하고 즐거워하리로다.",
        "25": "주여, 구하오니 이제 구원하소서. 주여, 구하오니 이제 형통케 하소서.",
        "26": "주의 이름으로 오는 이가 복이 있을지어다. 우리가 주의 집에서 너희를 축복하였도다.",
        "27": "주는 하나님이시라, 우리에게 빛을 비추셨도다. 밧줄로 절기 제물을 제단 뿔에 맬지어다.",
        "28": "주는 나의 하나님이시라, 내가 주께 감사하리이다. 주는 나의 하나님이시라, 내가 주를 높이리이다. 주께서 내게 응답하시고 나의 구원이 되셨음이니이다.",
        "29": "주께 감사하라, 주는 선하시며 그 인자하심이 영원함이로다."
    },
    "151": {
        "1": "이 시편은 다윗이 친히 쓴 것으로, 정경 수 밖에 있으며, 그가 골리앗과 단독으로 싸운 때에 지은 것이라. 나는 내 형제들 중에 작은 자요 내 아버지의 집에서 어린 자라. 내가 내 아버지의 양들을 치고 있었도다.",
        "2": "내 손은 악기를 만들었고 내 손가락은 수금을 조율하였도다.",
        "3": "누가 내 주께 이를 전하리요? 주 자신이 친히 들으시는도다.",
        "4": "그분이 그의 사자를 보내사 내 아버지의 양 떼에서 나를 데려가시고 그의 기름 부으시는 기름으로 나에게 기름 부으셨도다.",
        "5": "내 형제들은 잘나고 크나 주께서 그들을 기뻐하지 아니하셨도다.",
        "6": "내가 이방인을 맞서러 나갔더니 그가 그의 우상들로 나를 저주하였도다.",
        "7": "그러나 나는 그의 칼을 빼어 그의 목을 베고 이스라엘 자손에게서 치욕을 제거하였도다."
    }
}

# Superscription overrides for diff>1 cases (extra LXX verses before MT body)
# Format: lxx_ch: {verse_num: korean_text}
SUPER_OVERRIDES = {
    "8": {"1": "(다윗의 시. 영장으로 깃딧에 맞춘 노래)"},
    "15": {
        "1": "(다윗의 믹담) 하나님이여, 나를 보호하소서. 내가 주께 피하나이다."
    },
    "35": {
        "1": "(여호와의 종 다윗의 시. 영장으로 한 노래)"
    },
    "37": {
        "1": "(다윗의 시. 기념케 하는 노래, 안식일을 위한 것)"
    },
    "50": {
        "1": "(다윗의 시. 영장으로 한 노래)",
        "2": "(다윗이 밧세바와 동침한 후 선지자 나단이 저에게 온 때에)"
    },
    "51": {
        "1": "(다윗의 마스길. 영장으로 한 노래)",
        "2": "(에돔 사람 도엑이 사울에게 이르러 고하기를 다윗이 아히멜렉의 집에 왔다 하던 때에)"
    },
    "53": {
        "1": "(다윗의 마스길. 영장으로 현악에 맞춘 노래)",
        "2": "(십인이 사울에게 이르러 말하기를 \"다윗이 우리 곳에 숨지 아니하였나이까\" 하던 때에)"
    },
    "59": {
        "1": "(다윗의 믹담, 교훈을 위하여)",
        "2": "(다윗이 아람 나하라임과 아람 소바와 싸우는 중에 요압이 돌아와 염곡에서 에돔 사람 일만 이천 명을 쳤던 때에)"
    },
    "74": {
        "1": "(아삽의 시, 노래. 영장으로 \"멸하지 말라\"에 맞춘 것)"
    },
    "79": {
        "1": "(아삽의 시편, 영장으로 \"변함이 없는 증거\"에 맞춘 노래, 아시리아에 관한 것)"
    },
    "91": {
        "1": "안식일을 위한 시, 노래."
    },
    "101": {
        "1": "(고난당한 자가 낙심하여 그 근심을 주 앞에 토하는 기도)"
    },
    "103": {
        "1": "다윗의 시. 내 영혼아, 주를 송축하라. 주 나의 하나님이여, 주는 심히 광대하시며 영광과 존귀로 옷 입으셨나이다."
    }
}

def build_chapter(lxx_ch):
    if lxx_ch in OVERRIDES:
        return OVERRIDES[lxx_ch]

    lxx_vkeys = sorted(GRK[lxx_ch].keys(), key=vkey_sort)
    mts = mt_verses(lxx_ch)
    diff = len(lxx_vkeys) - len(mts)
    result = {}
    super_ov = SUPER_OVERRIDES.get(lxx_ch, {})

    if not mts:
        return result

    first_super, first_body = strip_paren(mts[0])

    if diff == 0:
        for i, t in enumerate(mts):
            result[lxx_vkeys[i]] = t
    elif diff == 1:
        # LXX v1 = superscription
        if super_ov.get("1"):
            result[lxx_vkeys[0]] = super_ov["1"]
        elif first_super:
            result[lxx_vkeys[0]] = "(" + first_super + ")"
        else:
            result[lxx_vkeys[0]] = "(다윗의 시)"
        # Use first_body as MT v1 body
        adjusted = [first_body if first_body else mts[0]] + mts[1:]
        for i, t in enumerate(adjusted):
            idx = i + 1
            if idx < len(lxx_vkeys):
                result[lxx_vkeys[idx]] = t
    elif diff > 1:
        # First 'diff' LXX verses are superscription
        for j in range(diff):
            vk = lxx_vkeys[j]
            if super_ov.get(vk):
                result[vk] = super_ov[vk]
            elif j == 0 and first_super:
                result[vk] = "(" + first_super + ")"
            else:
                result[vk] = "(다윗의 시)"
        # Then align MT body
        adjusted = [first_body if first_body else mts[0]] + mts[1:]
        for i, t in enumerate(adjusted):
            idx = diff + i
            if idx < len(lxx_vkeys):
                result[lxx_vkeys[idx]] = t
    else:
        # diff < 0
        for i, t in enumerate(mts):
            if i < len(lxx_vkeys):
                result[lxx_vkeys[i]] = t

    for vk in lxx_vkeys:
        if vk not in result:
            result[vk] = "(번역 필요)"
    return result

# Preserve existing manual translations for psalms 1-10 in the file
existing = {}
if os.path.exists(OUT_FILE):
    with open(OUT_FILE, 'r', encoding='utf-8') as f:
        existing = json.load(f).get('Psalms', {})

MANUAL_CH = {"1","2","3","4","5","6","7","8","9","10"}

out = {}
for lxx_ch in sorted(GRK.keys(), key=int):
    if lxx_ch in MANUAL_CH and lxx_ch in existing:
        out[lxx_ch] = existing[lxx_ch]
    else:
        out[lxx_ch] = build_chapter(lxx_ch)

with open(OUT_FILE, 'w', encoding='utf-8') as f:
    json.dump({"Psalms": out}, f, ensure_ascii=False, indent=2)

total = sum(len(v) for v in out.values())
needs = sum(1 for ch in out.values() for t in ch.values() if '번역 필요' in t)
print(f"Chapters: {len(out)}, Total verses: {total}, Need manual: {needs}")
