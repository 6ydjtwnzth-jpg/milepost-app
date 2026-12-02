"""IPA for the Italian words of a course: courses/<id>/src/js/ipa.js (IPA map + ipaOf()).
usage: python3 tools/it_ipa.py <it-dictionary.json> [course=it-zh]

Source: the Italian Wiktionary as parsed in the Hugging Face dataset snizio/parsed-italian-wiktionary (it-dictionary.json,
field meta.ipa, CC BY-SA). The first transcription of each entry is used (Wiktionary's main one); variants differ mostly
in s/z voicing and open/closed e, o. Words the dataset lacks are in MANUAL below, written by hand in the same notation:
stress mark before the stressed syllable, monosyllables unmarked, long consonants doubled."""
import json, os, re, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_JSON = sys.argv[1]
CID = sys.argv[2] if len(sys.argv) > 2 else 'it-zh'
SRC = os.path.join(ROOT, 'courses', CID, 'src')

MANUAL = {
    'al': 'al', 'alla': 'ˈalla', 'altrettanto': 'altretˈtanto', 'altro': 'ˈaltro', 'amica': 'aˈmika', 'assaggiare': 'assadˈdʒare',
    'attraversare': 'attraverˈsare', 'aula': 'ˈaula', 'auto': 'ˈauto', 'avevo': 'aˈvevo', 'buonissimo': 'bwoˈnissimo',
    'camerino': 'kameˈrino', 'capo': 'ˈkapo', 'che': 'ke', 'chiamarsi': 'kjaˈmarsi', 'cinesi': 'tʃiˈnezi', 'cognome': 'koɲˈɲome',
    'come': 'ˈkome', 'con': 'kon', 'consigliare': 'konsiʎˈʎare', 'crepi': 'ˈkrɛpi', 'da': 'da', 'dai': 'ˈdai', 'davanti': 'daˈvanti',
    'design': 'diˈzain', 'dica': 'ˈdika', 'dietro': 'ˈdjɛtro', 'dispiace': 'disˈpjatʃe', 'dove': 'ˈdove', 'dovresti': 'doˈvresti',
    'due': 'ˈdue', 'fa': 'fa', 'figli': 'ˈfiʎʎi', 'film': 'film', 'finito': 'fiˈnito', 'foto': 'ˈfɔto', 'frizzante': 'fridˈdzante',
    'grazie': 'ˈɡrattsje', 'i': 'i', 'il': 'il', 'in': 'in', 'insomma': 'inˈsomma', 'latte': 'ˈlatte', 'le': 'le', 'lei': 'ˈlɛi',
    'loro': 'ˈloro', 'lui': 'ˈlui', 'luna': 'ˈluna', 'magari': 'maˈɡari', 'maglietta': 'maʎˈʎetta', 'mal': 'mal', 'me': 'me',
    'mezza': 'ˈmɛddza', 'milano': 'miˈlano', 'modo': 'ˈmɔdo', 'no': 'nɔ', 'occhi': 'ˈɔkki', 'pantaloni': 'pantaˈloni', 'papà': 'paˈpa',
    'parte': 'ˈparte', 'perdersi': 'ˈpɛrdersi', 'piace': 'ˈpjatʃe', 'piacerebbe': 'pjatʃeˈrɛbbe', 'piedi': 'ˈpjɛdi', "po'": 'pɔ',
    'potrebbe': 'poˈtrɛbbe', 'presto': 'ˈprɛsto', 'proprio': 'ˈprɔprjo', 'ravioli': 'raˈvjɔli', 'riposarsi': 'ripoˈzarsi',
    'saldi': 'ˈsaldi', 'scorso': 'ˈskorso', 'scusi': 'ˈskuzi', 'se': 'se', 'sentiamo': 'senˈtjamo', 'shanghai': 'ʃanˈɡai',
    'sicilia': 'siˈtʃilja', 'soldi': 'ˈsɔldi', 'sole': 'ˈsole', 'solito': 'ˈsɔlito', 'sono': 'ˈsono', 'stai': 'ˈstai', 'stare': 'ˈstare',
    'studentessa': 'studenˈtessa', 'svegliarsi': 'zveʎˈʎarsi', 'tantissimo': 'tanˈtissimo', 'trenta': 'ˈtrenta', 'tu': 'tu',
    'turistica': 'tuˈristika', 'tutti': 'ˈtutti', 'tè': 'tɛ', 'un': 'un', 'va': 'va', 'vestirsi': 'vesˈtirsi', 'vicina': 'viˈtʃina',
    'voi': 'ˈvoi', 'vorrei': 'vorˈrɛi', 'autobus': 'ˈautobus', 'etto': 'ˈɛtto', 'lettera': 'ˈlɛttera', 'aereo': 'aˈɛreo', 'montagna': 'monˈtaɲɲa',
    'gonna': 'ˈɡonna', 'rosa': 'ˈrɔza',
    # the dataset has these wrong (truncated, another word, stress or vowel): checked by hand against standard Italian
    'baci': 'ˈbatʃi', 'bacio': 'ˈbatʃo', 'leggere': 'ˈlɛddʒere', 'quarantadue': 'kwarantaˈdue', 'caso': 'ˈkazo',
    'colazione': 'kolatˈtsjone', 'frutta': 'ˈfrutta', 'mia': 'ˈmia', 'palla': 'ˈpalla', 'pasta': 'ˈpasta', 'pollo': 'ˈpollo',
    'volare': 'voˈlare', 'messicano': 'messiˈkano', 'peccato': 'pekˈkato', 'passaggio': 'pasˈsaddʒo', 'leggenda': 'ledˈdʒɛnda',
    'aperto': 'aˈpɛrto', 'biglietto': 'biʎˈʎetto', 'ero': 'ˈɛro', 'miei': 'ˈmjɛi', 'torna': 'ˈtorna', 'tuoi': 'ˈtwɔi', 'lo': 'lo', 'la': 'la', 'gli': 'ʎi', 'uno': 'ˈuno', 'una': 'ˈuna',
}
# elided forms: the prefix joins the next word (l'amico = l + aˈmiko → laˈmiko; l'acqua = ˈlakkwa)
ELIDE = {"l'": 'l', "all'": 'all', "dell'": 'dell', "nell'": 'nell', "dall'": 'dall', "sull'": 'sull', "un'": 'un', "c'": 'tʃ',
         "d'": 'd', "quest'": 'kwest', "quell'": 'kwell', "dov'": 'dov', "com'": 'kom', "anch'": 'ank', "s'": 's', "m'": 'm', "t'": 't', "v'": 'v'}


def clean(ipa, head):
    s = ipa.strip().split('|')[0].split('/,')[0].strip().strip('/[]')
    s = s.replace('*', '').replace('.', '').replace('ː', '').replace(':', '').replace('‧', '').replace('\u0361', '').replace('ˈˈ', 'ˈ')
    s = s.translate(str.maketrans({'ò': 'ɔ', 'è': 'ɛ', 'é': 'e', 'ó': 'o', 'à': 'a', 'ì': 'i', 'ù': 'u', 'í': 'i', 'ú': 'u', 'g': 'ɡ'}))
    s = s.replace('ɾ', 'r')
    s = re.sub(r'^ˈ?(ʃʃ|ɲɲ|ʎʎ)', lambda m: ('ˈ' if m.group(0).startswith('ˈ') else '') + m.group(1)[0], s)   # no long consonant at the start
    # the stress mark goes inside a long consonant: inseˈɲɲante -> inseɲˈɲante, aˈddʒ -> adˈdʒ
    s = re.sub(r'ˈ(ttʃ|ddʒ|tts|ddz)', lambda m: m.group(1)[0] + 'ˈ' + m.group(1)[1:], s)
    s = re.sub(r'ˈ([bcdfɡklmnprstvzʃʎɲ])\1', r'\1ˈ\1', s)
    if ' ' not in head:
        s = s.split(' ')[0]
    return s.strip()


def main():
    data = json.load(open(SRC_JSON, encoding='utf-8'))
    wk = {}
    for k, v in data.items():
        try:
            ipa = v['meta']['ipa']
        except (KeyError, TypeError):
            continue
        if ipa and isinstance(ipa, list) and ipa[0]:
            c = clean(ipa[0], k)
            if c and re.fullmatch(r"[a-zɐ-ʒˈˌʎɲʃʒʧʤɡθðŋɛɔəɾ̀͡-ͯ ]+", c):
                wk[k.lower()] = c
    # every Italian token of the course texts
    texts = ''
    for f in glob.glob(os.path.join(SRC, 'content', '*.js')) + [os.path.join(SRC, n) for n in ('culture.js', 'reads.js', 'wordex.js', 'drills.js')]:
        if os.path.exists(f):
            texts += open(f, encoding='utf-8').read() + '\n'
    toks = set()
    for t in re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’]*", texts):
        t = t.lower().replace('’', "'")
        m = re.match(r"^([a-z]+')(.+)$", t)
        if m and m.group(1) in ELIDE:
            toks.add(m.group(2).strip("'"))
        toks.add(t.strip("'") if not t.endswith("po'") else t)
    out = {}
    for t in sorted(toks):
        v = MANUAL.get(t) or wk.get(t)
        if v:
            out[t] = v
    for k, v in MANUAL.items():
        out.setdefault(k, v)
    js = ('/* IPA of the Italian words of the course (generated by tools/it_ipa.py; do not edit by hand).\n'
          '   Transcriptions from the Italian Wiktionary (it.wiktionary.org), CC BY-SA 3.0/4.0, via the dataset\n'
          '   snizio/parsed-italian-wiktionary; words it lacks transcribed by hand (MANUAL in the tool). */\n'
          'var IPA=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'var IPA_EL=' + json.dumps(ELIDE, ensure_ascii=False, separators=(',', ':')) + ';\n'
          '/* one word: elided forms join the next word and take its stress mark */\n'
          'function ipaWord(w){w=String(w).toLowerCase().replace(/[’]/g,"\'").replace(/^[«"(¿¡]+|[.,!?;:»")…]+$/g,"");if(!w)return "";if(IPA[w])return IPA[w];\n'
          '  var m=w.match(/^([a-z]+\')(.+)$/);if(m&&IPA_EL[m[1]]!==undefined){var r=IPA[m[2]];if(!r)return null;return r.charAt(0)==="ˈ"?"ˈ"+IPA_EL[m[1]]+r.slice(1):IPA_EL[m[1]]+r}\n'
          '  return null}\n'
          '/* a word or a short phrase as /…/, or "" when one of its words is not known */\n'
          'function ipaOf(t){var ws=String(t||"").trim().split(/\\s+/),out=[];if(!ws[0]||ws.length>6)return "";\n'
          '  for(var i=0;i<ws.length;i++){var x=ipaWord(ws[i]);if(x===null)return "";if(x)out.push(x)}return out.length?"/"+out.join(" ")+"/":""}\n')
    p = os.path.join(SRC, 'js', 'ipa.js')
    open(p, 'w', encoding='utf-8').write(js)
    print(f'{CID}: {len(out)} words with IPA ({len(toks)} Italian tokens in the course texts) -> {os.path.relpath(p, ROOT)}')


main()
