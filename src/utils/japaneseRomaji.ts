// Japanese Romaji Input Engine for Hiragana, Katakana, and Kanji

export interface KanjiEntry {
  word: string;
  readings: string[];
}

// Curated JLPT N5-N2 common Kanji vocabulary with valid romaji readings
export const JAPANESE_KANJI_ENTRIES: KanjiEntry[] = [
  { word: '日本', readings: ['nihon', 'nippon'] },
  { word: '日本語', readings: ['nihongo'] },
  { word: '私', readings: ['watashi', 'watakushi'] },
  { word: '僕', readings: ['boku'] },
  { word: 'あなた', readings: ['anata'] },
  { word: '人', readings: ['hito', 'jin', 'nin'] },
  { word: '男', readings: ['otoko'] },
  { word: '女', readings: ['onna'] },
  { word: '子供', readings: ['kodomo'] },
  { word: '友達', readings: ['tomodachi'] },
  { word: '家族', readings: ['kazoku'] },
  { word: '父', readings: ['chichi'] },
  { word: '母', readings: ['haha'] },
  { word: '兄', readings: ['ani'] },
  { word: '姉', readings: ['ane'] },
  { word: '弟', readings: ['otouto', 'ototo'] },
  { word: '妹', readings: ['imouto', 'imoto'] },
  { word: '先生', readings: ['sensei'] },
  { word: '学生', readings: ['gakusei'] },
  { word: '学校', readings: ['gakkou', 'gakko'] },
  { word: '大学', readings: ['daigaku'] },
  { word: '会社', readings: ['kaisha'] },
  { word: '仕事', readings: ['shigoto'] },
  { word: '医者', readings: ['isha'] },
  { word: '時間', readings: ['jikan'] },
  { word: '今日', readings: ['kyou', 'kyo'] },
  { word: '明日', readings: ['ashita', 'asu', 'myounichi'] },
  { word: '昨日', readings: ['kinou', 'kino', 'sakujitsu'] },
  { word: '毎日', readings: ['mainichi'] },
  { word: '今年', readings: ['kotoshi'] },
  { word: '来年', readings: ['rainen'] },
  { word: '去年', readings: ['kyonen'] },
  { word: '朝', readings: ['asa'] },
  { word: '昼', readings: ['hiru'] },
  { word: '夜', readings: ['yoru'] },
  { word: '今', readings: ['ima'] },
  { word: '週', readings: ['shuu', 'shu'] },
  { word: '月', readings: ['tsuki', 'getsu', 'gatsu'] },
  { word: '年', readings: ['toshi', 'nen'] },
  { word: '日', readings: ['hi', 'nichi'] },
  { word: '春', readings: ['haru'] },
  { word: '夏', readings: ['natsu'] },
  { word: '秋', readings: ['aki'] },
  { word: '冬', readings: ['fuyu'] },
  { word: '天気', readings: ['tenki'] },
  { word: '雨', readings: ['ame'] },
  { word: '雪', readings: ['yuki'] },
  { word: '風', readings: ['kaze'] },
  { word: '空', readings: ['sora'] },
  { word: '太陽', readings: ['taiyou', 'taiyo'] },
  { word: '星', readings: ['hoshi'] },
  { word: '海', readings: ['umi'] },
  { word: '山', readings: ['yama'] },
  { word: '川', readings: ['kawa'] },
  { word: '森', readings: ['mori'] },
  { word: '木', readings: ['ki'] },
  { word: '花', readings: ['hana'] },
  { word: '水', readings: ['mizu'] },
  { word: '火', readings: ['hi'] },
  { word: '土', readings: ['tsuchi'] },
  { word: '金', readings: ['kane', 'kin'] },
  { word: '家', readings: ['ie', 'uchi'] },
  { word: '部屋', readings: ['heya'] },
  { word: '窓', readings: ['mado'] },
  { word: '机', readings: ['tsukue'] },
  { word: '椅子', readings: ['isu'] },
  { word: '本', readings: ['hon'] },
  { word: '新聞', readings: ['shinbun'] },
  { word: '手紙', readings: ['tegami'] },
  { word: '電話', readings: ['denwa'] },
  { word: '時計', readings: ['tokei'] },
  { word: '車', readings: ['kuruma'] },
  { word: '電車', readings: ['densha'] },
  { word: '自転車', readings: ['jitensha'] },
  { word: '飛行機', readings: ['hikouki', 'hikoki'] },
  { word: '駅', readings: ['eki'] },
  { word: '道', readings: ['michi'] },
  { word: '町', readings: ['machi'] },
  { word: '国', readings: ['kuni'] },
  { word: '世界', readings: ['sekai'] },
  { word: '東京', readings: ['toukyou', 'tokyo'] },
  { word: '食べ物', readings: ['tabemono'] },
  { word: '飲み物', readings: ['nomimono'] },
  { word: 'ご飯', readings: ['gohan'] },
  { word: 'お茶', readings: ['ocha'] },
  { word: '牛乳', readings: ['gyuunyuu', 'gyunyu'] },
  { word: '肉', readings: ['niku'] },
  { word: '魚', readings: ['sakana'] },
  { word: '野菜', readings: ['yasai'] },
  { word: '果物', readings: ['kudamono'] },
  { word: '卵', readings: ['tamago'] },
  { word: '朝ご飯', readings: ['asagohan'] },
  { word: '昼ご飯', readings: ['hirugohan'] },
  { word: '晩ご飯', readings: ['bangohan'] },
  { word: '食べる', readings: ['taberu'] },
  { word: '飲む', readings: ['nomu'] },
  { word: '行く', readings: ['iku', 'yuku'] },
  { word: '来る', readings: ['kuru'] },
  { word: '帰る', readings: ['kaeru'] },
  { word: '見る', readings: ['miru'] },
  { word: '聞く', readings: ['kiku'] },
  { word: '話す', readings: ['hanasu'] },
  { word: '読む', readings: ['yomu'] },
  { word: '書く', readings: ['kaku'] },
  { word: '買う', readings: ['kau'] },
  { word: '売る', readings: ['uru'] },
  { word: '作る', readings: ['tsukuru'] },
  { word: '使う', readings: ['tsukau'] },
  { word: '遊ぶ', readings: ['asobu'] },
  { word: '働く', readings: ['hataraku'] },
  { word: '休む', readings: ['yasumu'] },
  { word: '寝る', readings: ['neru'] },
  { word: '起きる', readings: ['okiru'] },
  { word: '走る', readings: ['hashiru'] },
  { word: '歩く', readings: ['aruku'] },
  { word: '泳ぐ', readings: ['oyogu'] },
  { word: '待つ', readings: ['matsu'] },
  { word: '持つ', readings: ['motsu'] },
  { word: '知る', readings: ['shiru'] },
  { word: '思う', readings: ['omou'] },
  { word: '考える', readings: ['kangaeru'] },
  { word: '勉強', readings: ['benkyou', 'benkyo'] },
  { word: '練習', readings: ['renshuu', 'renshu'] },
  { word: '質問', readings: ['shitsumon'] },
  { word: '答え', readings: ['kotae'] },
  { word: '意味', readings: ['imi'] },
  { word: '言葉', readings: ['kotoba'] },
  { word: '文字', readings: ['moji'] },
  { word: '漢字', readings: ['kanji'] },
  { word: '名前', readings: ['namae'] },
  { word: '番号', readings: ['bangou', 'bango'] },
  { word: 'お金', readings: ['okane'] },
  { word: '高い', readings: ['takai'] },
  { word: '安い', readings: ['yasui'] },
  { word: '大きい', readings: ['ookii', 'okii'] },
  { word: '小さい', readings: ['chiisai'] },
  { word: '新しい', readings: ['atarashii'] },
  { word: '古い', readings: ['furui'] },
  { word: '良い', readings: ['yoi', 'ii'] },
  { word: '悪い', readings: ['warui'] },
  { word: '暑い', readings: ['atsui'] },
  { word: '寒い', readings: ['samui'] },
  { word: '楽しい', readings: ['tanoshii'] },
  { word: '嬉しい', readings: ['ureshii'] },
  { word: '悲しい', readings: ['kanashii'] },
  { word: '難しい', readings: ['muzukashii'] },
  { word: '易しい', readings: ['yasashii'] },
  { word: '忙しい', readings: ['isogashii'] },
  { word: '面白い', readings: ['omoshiroi'] },
  { word: '美味しい', readings: ['oishii'] },
  { word: '早い', readings: ['hayai'] },
  { word: '遅い', readings: ['osoi'] },
  { word: '近い', readings: ['chikai'] },
  { word: '遠い', readings: ['tooi'] },
  { word: '多い', readings: ['ooi'] },
  { word: '少ない', readings: ['sukunai'] },
  { word: '長い', readings: ['nagai'] },
  { word: '短い', readings: ['mijikai'] },
  { word: '白い', readings: ['shiroi'] },
  { word: '黒い', readings: ['kuroi'] },
  { word: '赤い', readings: ['akai'] },
  { word: '青い', readings: ['aoi'] },
  { word: '好き', readings: ['suki'] },
  { word: '嫌い', readings: ['kirai'] },
  { word: '元気', readings: ['genki'] },
  { word: '静か', readings: ['shizuka'] },
  { word: '有名', readings: ['yuumei', 'yumei'] },
  { word: '大切', readings: ['taisetsu'] },
  { word: '大丈夫', readings: ['daijoubu', 'daijobu'] },
  { word: '音楽', readings: ['ongaku'] },
  { word: '映画', readings: ['eiga'] },
  { word: '写真', readings: ['shashin'] },
  { word: '料理', readings: ['ryouri', 'ryori'] },
  { word: '旅行', readings: ['ryokou', 'ryoko'] },
  { word: '運動', readings: ['undou', 'undo'] },
  { word: '病院', readings: ['byouin', 'byoin'] },
  { word: '銀行', readings: ['ginkou', 'ginko'] },
  { word: '郵便局', readings: ['yuubinkyoku'] },
  { word: '図書館', readings: ['toshokan'] },
  { word: '公園', readings: ['kouen', 'koen'] },
  { word: '店', readings: ['mise'] },
  { word: '心', readings: ['kokoro'] },
  { word: '体', readings: ['karada'] },
  { word: '頭', readings: ['atama'] },
  { word: '目', readings: ['me'] },
  { word: '耳', readings: ['mimi'] },
  { word: '口', readings: ['kuchi'] },
  { word: '手', readings: ['te'] },
  { word: '足', readings: ['ashi'] },
  { word: '犬', readings: ['inu'] },
  { word: '猫', readings: ['neko'] },
  { word: '鳥', readings: ['tori'] },
  { word: '夢', readings: ['yume'] },
  { word: '愛', readings: ['ai'] },
  { word: '平和', readings: ['heiwa'] },
  { word: '未来', readings: ['mirai'] },
  { word: '希望', readings: ['kibou', 'kibo'] },
  { word: '約束', readings: ['yakusoku'] },
  { word: '経験', readings: ['keiken'] },
  { word: '生活', readings: ['seikatsu'] },
  { word: '文化', readings: ['bunka'] },
  { word: '歴史', readings: ['rekishi'] },
  { word: '自然', readings: ['shizen'] },
  { word: '社会', readings: ['shakai'] },
  { word: '経済', readings: ['keizai'] },
  { word: '技術', readings: ['gijutsu'] },
  { word: '科学', readings: ['kagaku'] },
];

const KANJI_READING_MAP = new Map<string, string[]>(
  JAPANESE_KANJI_ENTRIES.map((e) => [e.word, e.readings])
);

// Convert katakana to hiragana for unified kana-to-romaji lookup
function katakanaToHiragana(str: string): string {
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

// Digraph (2-kana) romaji mappings (in hiragana form)
const DIGRAPH_ROMAJI: Record<string, string[]> = {
  きゃ: ['kya'],
  きゅ: ['kyu'],
  きょ: ['kyo'],
  しゃ: ['sha', 'sya'],
  しゅ: ['shu', 'syu'],
  しょ: ['sho', 'syo'],
  ちゃ: ['cha', 'tya', 'cya'],
  ちゅ: ['chu', 'tyu', 'cyu'],
  ちょ: ['cho', 'tyo', 'cyo'],
  にゃ: ['nya'],
  にゅ: ['nyu'],
  にょ: ['nyo'],
  ひゃ: ['hya'],
  ひゅ: ['hyu'],
  ひょ: ['hyo'],
  みゃ: ['mya'],
  みゅ: ['myu'],
  みょ: ['myo'],
  りゃ: ['rya'],
  りゅ: ['ryu'],
  りょ: ['ryo'],
  ぎゃ: ['gya'],
  ぎゅ: ['gyu'],
  ぎょ: ['gyo'],
  じゃ: ['ja', 'jya', 'zya'],
  じゅ: ['ju', 'jyu', 'zyu'],
  じょ: ['jo', 'jyo', 'zyo'],
  ぢゃ: ['dya', 'ja'],
  ぢゅ: ['dyu', 'ju'],
  ぢょ: ['dyo', 'jo'],
  びゃ: ['bya'],
  びゅ: ['byu'],
  びょ: ['byo'],
  ぴゃ: ['pya'],
  ぴゅ: ['pyu'],
  ぴょ: ['pyo'],
  // Extended katakana combinations (converted to hiragana)
  ふぁ: ['fa'],
  ふぃ: ['fi'],
  ふぇ: ['fe'],
  ふぉ: ['fo'],
  ふゅ: ['fyu'],
  てぃ: ['thi', 'ti'],
  でぃ: ['dhi', 'di'],
  てゅ: ['thu'],
  でゅ: ['dhu'],
  とぅ: ['twu', 'tu'],
  どぅ: ['dwu', 'du'],
  うぃ: ['wi'],
  うぇ: ['we'],
  うぉ: ['wo', 'who'],
  ゔぁ: ['va'],
  ゔぃ: ['vi'],
  ゔぇ: ['ve'],
  ゔぉ: ['vo'],
  ゔゅ: ['vyu'],
  しぇ: ['she', 'sye'],
  じぇ: ['je', 'jye', 'zye'],
  ちぇ: ['che', 'tye', 'cye'],
  つぁ: ['tsa'],
  つぃ: ['tsi'],
  つぇ: ['tse'],
  つぉ: ['tso'],
  くぁ: ['kwa', 'qa'],
  ぐぁ: ['gwa'],
};

// Single-kana romaji mappings (in hiragana form)
const KANA_ROMAJI: Record<string, string[]> = {
  あ: ['a'],
  い: ['i'],
  う: ['u'],
  え: ['e'],
  お: ['o'],
  か: ['ka'],
  き: ['ki'],
  く: ['ku'],
  け: ['ke'],
  こ: ['ko'],
  さ: ['sa'],
  し: ['shi', 'si'],
  す: ['su'],
  せ: ['se'],
  そ: ['so'],
  た: ['ta'],
  ち: ['chi', 'ti'],
  つ: ['tsu', 'tu'],
  て: ['te'],
  と: ['to'],
  な: ['na'],
  に: ['ni'],
  ぬ: ['nu'],
  ね: ['ne'],
  の: ['no'],
  は: ['ha'],
  ひ: ['hi'],
  ふ: ['fu', 'hu'],
  へ: ['he'],
  ほ: ['ho'],
  ま: ['ma'],
  み: ['mi'],
  む: ['mu'],
  め: ['me'],
  も: ['mo'],
  や: ['ya'],
  ゆ: ['yu'],
  よ: ['yo'],
  ら: ['ra'],
  り: ['ri'],
  る: ['ru'],
  れ: ['re'],
  ろ: ['ro'],
  わ: ['wa'],
  ゐ: ['wi'],
  ゑ: ['we'],
  を: ['wo', 'o'],
  ん: ['n', 'nn', "n'", 'xn'],
  が: ['ga'],
  ぎ: ['gi'],
  ぐ: ['gu'],
  げ: ['ge'],
  ご: ['go'],
  ざ: ['za'],
  じ: ['ji', 'zi'],
  ず: ['zu'],
  ぜ: ['ze'],
  ぞ: ['zo'],
  だ: ['da'],
  ぢ: ['di', 'ji'],
  づ: ['du', 'zu'],
  で: ['de'],
  ど: ['do'],
  ば: ['ba'],
  び: ['bi'],
  ぶ: ['bu'],
  べ: ['be'],
  ぼ: ['bo'],
  ぱ: ['pa'],
  ぴ: ['pi'],
  ぷ: ['pu'],
  ぺ: ['pe'],
  ぽ: ['po'],
  ゔ: ['vu'],
  ぁ: ['xa', 'la'],
  ぃ: ['xi', 'li'],
  ぅ: ['xu', 'lu'],
  ぇ: ['xe', 'le'],
  ぉ: ['xo', 'lo'],
  ゃ: ['xya', 'lya'],
  ゅ: ['xyu', 'lyu'],
  ょ: ['xyo', 'lyo'],
  っ: ['xtu', 'ltu', 'xtsu', 'ltsu'],
  ゎ: ['xwa', 'lwa'],
  ー: ['-'],
  '、': [','],
  '。': ['.'],
  '！': ['!'],
  '？': ['?'],
};

export interface JapaneseWordState {
  /** Number of characters in the displayed Japanese word that are completed */
  matchedChars: number;
  /** Current romaji buffer typed for the active character/word */
  romajiBuffer: string;
  /** Whether the last keystroke caused an error (displayed on current char) */
  hasError: boolean;
  /** Total valid romaji keystrokes typed in this word */
  validKeystrokes: number;
}

export function createInitialJapaneseState(): JapaneseWordState {
  return {
    matchedChars: 0,
    romajiBuffer: '',
    hasError: false,
    validKeystrokes: 0,
  };
}

export function isJapaneseRomajiLanguage(languageId: string): boolean {
  const norm = languageId.toLowerCase().replace(/ /g, '_');
  return (
    norm === 'japanese_hiragana' ||
    norm === 'japanese_katakana' ||
    norm === 'japanese_kanji'
  );
}

interface RomajiOption {
  romaji: string;
  charSpan: number;
}

/**
 * Returns all valid romaji completions starting at `charIndex` in a kana word.
 */
function getKanaOptionsAt(word: string, charIndex: number): RomajiOption[] {
  const hiraWord = katakanaToHiragana(word);
  const options: RomajiOption[] = [];
  const ch = hiraWord[charIndex];
  if (!ch) return options;

  // Handle sokuon (っ / ッ) doubling the consonant of the following kana/digraph
  if (ch === 'っ' && charIndex + 1 < hiraWord.length) {
    // Check 2-char digraph after っ
    if (charIndex + 2 < hiraWord.length) {
      const nextDigraph = hiraWord.slice(charIndex + 1, charIndex + 3);
      const digReadings = DIGRAPH_ROMAJI[nextDigraph];
      if (digReadings) {
        for (const r of digReadings) {
          if (/^[bcdfghjklmnpqrstvwxyz]/.test(r)) {
            options.push({ romaji: r[0] + r, charSpan: 3 });
          }
        }
      }
    }
    // Check 1-char kana after っ
    const nextSingle = hiraWord[charIndex + 1];
    const singleReadings = KANA_ROMAJI[nextSingle];
    if (singleReadings) {
      for (const r of singleReadings) {
        if (/^[bcdfghjklmnpqrstvwxyz]/.test(r)) {
          options.push({ romaji: r[0] + r, charSpan: 2 });
        }
      }
    }
  }

  // Check 2-char digraph at charIndex
  if (charIndex + 1 < hiraWord.length) {
    const digraph = hiraWord.slice(charIndex, charIndex + 2);
    const digReadings = DIGRAPH_ROMAJI[digraph];
    if (digReadings) {
      for (const r of digReadings) {
        options.push({ romaji: r, charSpan: 2 });
      }
    }
  }

  // Check 1-char kana at charIndex
  const singleReadings = KANA_ROMAJI[ch];
  if (singleReadings) {
    for (const r of singleReadings) {
      // For 'ん', single 'n' is only valid if NOT followed by vowel, 'y', or 'n'
      if (ch === 'ん' && r === 'n' && charIndex + 1 < hiraWord.length) {
        const nextKana = hiraWord[charIndex + 1];
        const nextReadings = KANA_ROMAJI[nextKana] ?? [];
        const startsWithVowelOrYN = nextReadings.some((nr) =>
          /^[aiueoyn]/.test(nr)
        );
        if (startsWithVowelOrYN) {
          continue;
        }
      }
      options.push({ romaji: r, charSpan: 1 });
    }
  } else if (/[a-zA-Z0-9.,!?;:'"-]/.test(ch)) {
    // Punctuation or ASCII fallback (e.g. when numbers/punctuation mode is on)
    options.push({ romaji: ch.toLowerCase(), charSpan: 1 });
  }

  return options;
}

export interface JapaneseStepResult {
  nextState: JapaneseWordState;
  isCorrectKey: boolean;
  wordCompleted: boolean;
}

export function stepJapaneseRomaji(
  word: string,
  state: JapaneseWordState,
  key: string,
  languageId: string
): JapaneseStepResult {
  const lowerKey = key.toLowerCase();
  const normLang = languageId.toLowerCase().replace(/ /g, '_');

  // If word is already fully matched, extra keys are errors
  if (state.matchedChars >= word.length) {
    return {
      nextState: { ...state, hasError: true },
      isCorrectKey: false,
      wordCompleted: true,
    };
  }

  // Kanji word mode (or mixed kanji word in dictionary)
  const kanjiReadings = KANJI_READING_MAP.get(word);
  if (normLang === 'japanese_kanji' || kanjiReadings) {
    const readings = kanjiReadings ?? [word.toLowerCase()];
    const candidate = state.romajiBuffer + lowerKey;

    const exactMatch = readings.some((r) => r === candidate);
    if (exactMatch) {
      return {
        nextState: {
          matchedChars: word.length,
          romajiBuffer: '',
          hasError: false,
          validKeystrokes: state.validKeystrokes + 1,
        },
        isCorrectKey: true,
        wordCompleted: true,
      };
    }

    const prefixMatch = readings.some((r) => r.startsWith(candidate));
    if (prefixMatch) {
      return {
        nextState: {
          ...state,
          romajiBuffer: candidate,
          hasError: false,
          validKeystrokes: state.validKeystrokes + 1,
        },
        isCorrectKey: true,
        wordCompleted: false,
      };
    }

    return {
      nextState: {
        ...state,
        hasError: true,
      },
      isCorrectKey: false,
      wordCompleted: false,
    };
  }

  // Hiragana / Katakana mode
  const options = getKanaOptionsAt(word, state.matchedChars);
  const candidate = state.romajiBuffer + lowerKey;

  // Prefer exact match; if multiple, prefer longest charSpan (e.g., digraph over single)
  const exactMatches = options
    .filter((o) => o.romaji === candidate)
    .sort((a, b) => b.charSpan - a.charSpan);

  if (exactMatches.length > 0) {
    // Wait: if candidate is "n" for ん, and "nn" is also a prefix match,
    // check if another option starts with candidate + more chars (like "n" vs "nn" or "na")
    // In Monkeytype romaji, if "n" is valid here (not followed by vowel/y/n), completing "n" immediately
    // advances cleanly!
    const best = exactMatches[0];
    const nextMatched = Math.min(word.length, state.matchedChars + best.charSpan);
    return {
      nextState: {
        matchedChars: nextMatched,
        romajiBuffer: '',
        hasError: false,
        validKeystrokes: state.validKeystrokes + 1,
      },
      isCorrectKey: true,
      wordCompleted: nextMatched >= word.length,
    };
  }

  const hasPrefix = options.some((o) => o.romaji.startsWith(candidate));
  if (hasPrefix) {
    return {
      nextState: {
        ...state,
        romajiBuffer: candidate,
        hasError: false,
        validKeystrokes: state.validKeystrokes + 1,
      },
      isCorrectKey: true,
      wordCompleted: false,
    };
  }

  return {
    nextState: {
      ...state,
      hasError: true,
    },
    isCorrectKey: false,
    wordCompleted: false,
  };
}

export function backspaceJapaneseRomaji(
  _word: string,
  state: JapaneseWordState
): JapaneseWordState {
  if (state.hasError) {
    return { ...state, hasError: false };
  }
  if (state.romajiBuffer.length > 0) {
    return {
      ...state,
      romajiBuffer: state.romajiBuffer.slice(0, -1),
      hasError: false,
    };
  }
  if (state.matchedChars > 0) {
    return {
      ...state,
      matchedChars: state.matchedChars - 1,
      romajiBuffer: '',
      hasError: false,
    };
  }
  return state;
}

/**
 * Returns a readable romaji hint for the current Japanese word (e.g. for display or debugging).
 */
export function getJapaneseWordRomajiHint(word: string): string {
  const kanji = KANJI_READING_MAP.get(word);
  if (kanji && kanji.length > 0) return kanji[0];

  const hira = katakanaToHiragana(word);
  let out = '';
  let i = 0;
  while (i < hira.length) {
    const opts = getKanaOptionsAt(hira, i);
    if (opts.length > 0) {
      // Prefer charSpan > 1 if available, else first option
      const sorted = [...opts].sort((a, b) => b.charSpan - a.charSpan);
      out += sorted[0].romaji;
      i += sorted[0].charSpan;
    } else {
      out += hira[i];
      i += 1;
    }
  }
  return out;
}
