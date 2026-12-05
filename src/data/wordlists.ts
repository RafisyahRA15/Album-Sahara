import { QuoteLength } from '../types';
import officialLanguageIds from './languages_list.json';
import { JAPANESE_KANJI_ENTRIES } from '../utils/japaneseRomaji';

export const ENGLISH_WORDS: string[] = [
  'the', 'be', 'of', 'and', 'a', 'to', 'in', 'he', 'have', 'it', 'that', 'for', 'they', 'with',
  'as', 'not', 'on', 'she', 'at', 'by', 'this', 'we', 'you', 'do', 'but', 'from', 'or', 'which',
  'one', 'would', 'all', 'will', 'there', 'say', 'who', 'make', 'when', 'can', 'more', 'if', 'no',
  'man', 'out', 'other', 'so', 'what', 'time', 'up', 'go', 'about', 'than', 'into', 'could', 'state',
  'only', 'new', 'year', 'some', 'take', 'come', 'these', 'know', 'see', 'use', 'get', 'like', 'then',
  'first', 'any', 'work', 'now', 'may', 'such', 'give', 'over', 'think', 'most', 'even', 'find', 'day',
  'also', 'after', 'way', 'many', 'must', 'look', 'before', 'great', 'back', 'through', 'long', 'where',
  'much', 'should', 'well', 'people', 'down', 'own', 'just', 'because', 'good', 'each', 'those', 'feel',
  'seem', 'how', 'high', 'too', 'place', 'little', 'world', 'very', 'still', 'nation', 'hand', 'old',
  'life', 'tell', 'write', 'become', 'here', 'show', 'house', 'both', 'between', 'need', 'mean', 'call',
  'develop', 'under', 'last', 'right', 'move', 'thing', 'general', 'school', 'never', 'same', 'another',
  'begin', 'while', 'number', 'part', 'turn', 'real', 'leave', 'might', 'want', 'point', 'form', 'off',
  'child', 'few', 'small', 'since', 'against', 'ask', 'late', 'home', 'interest', 'large', 'person',
  'end', 'open', 'public', 'follow', 'during', 'present', 'without', 'again', 'hold', 'govern', 'around',
  'possible', 'head', 'consider', 'word', 'program', 'problem', 'however', 'lead', 'system', 'set',
  'order', 'eye', 'plan', 'run', 'keep', 'face', 'fact', 'group', 'play', 'stand', 'increase', 'early',
  'course', 'change', 'help', 'line', 'city', 'put', 'close', 'case', 'force', 'meet', 'once', 'water',
  'upon', 'war', 'build', 'hear', 'light', 'unite', 'live', 'every', 'country', 'bring', 'center', 'let',
  'side', 'try', 'provide', 'continue', 'name', 'certain', 'power', 'pay', 'result', 'question', 'study',
  'woman', 'member', 'until', 'far', 'night', 'always', 'service', 'away', 'report', 'something',
  'company', 'week', 'church', 'toward', 'start', 'social', 'room', 'figure', 'nature', 'though',
  'young', 'less', 'enough', 'almost', 'read', 'include', 'president', 'nothing', 'yet', 'better',
  'big', 'boy', 'cost', 'business', 'value', 'second', 'why', 'clear', 'expect', 'family', 'complete',
  'act', 'sense', 'mind', 'experience', 'art', 'next', 'near', 'direct', 'car', 'law', 'industry',
  'important', 'girl', 'god', 'several', 'matter', 'usual', 'rather', 'per', 'often', 'kind', 'among',
  'white', 'reason', 'action', 'return', 'foot', 'care', 'simple', 'within', 'love', 'human', 'along',
  'appear', 'doctor', 'believe', 'speak', 'active', 'student', 'month', 'drive', 'concern', 'best',
  'door', 'hope', 'example', 'inform', 'body', 'ever', 'least', 'probable', 'understand', 'reach',
  'effect', 'different', 'idea', 'whole', 'control', 'condition', 'field', 'pass', 'fall', 'note',
  'special', 'talk', 'particular', 'today', 'measure', 'walk', 'teach', 'low', 'hour', 'type', 'carry',
  'rate', 'remain', 'full', 'street', 'easy', 'although', 'record', 'sit', 'determine', 'level', 'local',
  'sure', 'receive', 'thus', 'moment', 'spirit', 'train', 'college', 'religion', 'perhaps', 'music',
  'grow', 'free', 'cause', 'serve', 'age', 'book', 'board', 'recent', 'sound', 'office', 'cut', 'step',
  'class', 'true', 'history', 'position', 'above', 'strong', 'friend', 'necessary', 'add', 'court',
  'deal', 'tax', 'support', 'party', 'whether', 'either', 'land', 'material', 'happen', 'education',
  'death', 'agree', 'arm', 'mother', 'across', 'quite', 'anything', 'town', 'past', 'view', 'society',
  'manage', 'answer', 'break', 'organize', 'half', 'fire', 'lose', 'money', 'stop', 'actual', 'already',
  'effort', 'wait', 'department', 'able', 'political', 'learn', 'voice', 'air', 'together', 'shall',
  'cover', 'common', 'subject', 'draw', 'short', 'wife', 'treat', 'limit', 'road', 'letter', 'color',
  'behind', 'produce', 'send', 'term', 'total', 'university', 'rise', 'century', 'success', 'minute',
  'remember', 'purpose', 'test', 'fight', 'watch', 'situation', 'south', 'ago', 'difference', 'stage',
  'father', 'table', 'rest', 'bear', 'entire', 'market', 'prepare', 'explain', 'offer', 'plant',
  'charge', 'ground', 'west', 'picture', 'hard', 'front', 'lie', 'modern', 'dark', 'surface', 'rule',
  'regard', 'dance', 'peace', 'observe', 'future', 'wall', 'farm', 'claim', 'firm', 'operation',
  'further', 'pressure', 'property', 'morning', 'amount', 'top', 'outside', 'piece', 'sometimes',
  'beauty', 'trade', 'fear', 'demand', 'wonder', 'list', 'accept', 'judge', 'paint', 'mile', 'soon',
  'responsible', 'allow', 'secretary', 'heart', 'union', 'slow', 'island', 'enter', 'drink', 'story',
  'experiment', 'stay', 'paper', 'space', 'apply', 'decide', 'share', 'desire', 'spend', 'sign',
  'therefore', 'various', 'visit', 'supply', 'officer', 'doubt', 'private', 'immediate', 'wish',
  'contain', 'feed', 'raise', 'describe', 'ready', 'horse', 'son', 'exist', 'north', 'suggest',
  'station', 'effective', 'food', 'deep', 'wide', 'alone', 'character', 'english', 'happy', 'critic',
  'unit', 'product', 'respect', 'drop', 'nor', 'fill', 'cold', 'represent', 'sudden', 'basic', 'kill',
  'fine', 'trouble', 'mark', 'single', 'press', 'heavy', 'attempt', 'origin', 'standard', 'everything',
  'committee', 'moral', 'black', 'red', 'bad', 'earth', 'accord', 'else', 'mere', 'die', 'remark',
  'basis', 'except', 'equal', 'east', 'event', 'employ', 'defense', 'smile', 'river', 'improve',
  'game', 'detail', 'account', 'cent', 'sort', 'reduce', 'club', 'buy', 'attention', 'ship',
  'decision', 'wear', 'inside', 'win', 'suppose', 'ride', 'operate', 'realize', 'sale', 'choose',
  'park', 'square', 'vote', 'price', 'district', 'dead', 'foreign', 'window', 'beyond', 'direction',
  'strike', 'instead', 'trial', 'practice', 'catch', 'opportunity', 'likely', 'recognize', 'permit',
  'serious', 'attack', 'floor', 'association', 'spring', 'lot', 'stock', 'lack', 'hair', 'science',
  'relation', 'profession', 'pattern', 'quick', 'medical', 'influence', 'occasion', 'machine', 'compare',
  'husband', 'blue', 'international', 'fair', 'especially', 'indeed', 'imagine', 'surprise', 'average',
  'official', 'temperature', 'difficult', 'sing', 'hit', 'tree', 'race', 'police', 'touch', 'relative',
  'throw', 'quality', 'former', 'pull', 'chance', 'prove', 'argue', 'settle', 'growth', 'date', 'heat',
  'save', 'performance', 'count', 'production', 'listen', 'main', 'pick', 'size', 'cool', 'army',
  'patient', 'combine', 'summer', 'hall', 'slight', 'command', 'enjoy', 'length', 'proper', 'express',
  'health', 'chief', 'evening', 'store', 'language', 'degree', 'lay', 'current', 'gun', 'dog', 'hotel',
  'strange', 'separate', 'boat', 'fail', 'clean', 'dress', 'anyone', 'gain', 'pain', 'object',
  'knowledge', 'depend', 'relate', 'below', 'dollar', 'advance', 'shape', 'arrange', 'population',
  'yes', 'sell', 'mention', 'dry', 'check', 'poet', 'sleep', 'join', 'hot', 'bed', 'electric',
  'dream', 'due', 'season', 'manner', 'fit', 'left', 'progress', 'neither', 'strength', 'notice',
  'finish', 'opinion', 'bill', 'western', 'truth', 'wrong', 'travel', 'suit', 'bank', 'exact',
  'honor', 'brother', 'quiet', 'marry', 'corner', 'handle', 'danger', 'hospital', 'pool', 'promise',
  'blood', 'shoot', 'scene', 'literature', 'arrive', 'film', 'base', 'freedom', 'bar', 'maybe',
  'hang', 'suffer', 'manufacture', 'frequent', 'rock', 'loss', 'burn', 'sun', 'audience', 'essential',
  'glass', 'prevent', 'poem', 'poor', 'inch', 'song', 'skill', 'post', 'popular', 'radio', 'animal',
  'conscious', 'worth', 'eat', 'election', 'faith', 'wave', 'murder', 'model', 'forget', 'extend',
  'edge', 'distance', 'memory', 'recommend', 'division', 'staff', 'leg', 'discussion', 'address',
  'fly', 'dependent', 'ball', 'shake', 'frame', 'extreme', 'engineer', 'thick', 'comfort', 'latter',
  'camp', 'oil', 'discover', 'examine', 'difficulty', 'tooth', 'middle', 'choice', 'refer', 'enemy',
  'practical', 'marriage', 'bridge', 'declare', 'lady', 'cross', 'daily', 'afternoon', 'attend',
  'director', 'balance', 'wash', 'capital', 'speed', 'block', 'citizen', 'mouth', 'hill', 'green',
  'please', 'motor', 'agency', 'encourage', 'governor', 'worry', 'affair', 'shoulder', 'bright',
  'mass', 'sample', 'pretty', 'repeat', 'roll', 'push', 'trip', 'council', 'clothe', 'parent',
  'forward', 'sharp', 'straight', 'gas', 'weight', 'discuss', 'fix', 'load', 'master', 'whatever',
  'round', 'rapid', 'laugh', 'finger', 'spot', 'propose', 'shop', 'broad', 'replace', 'reply',
  'extent', 'lock', 'employee', 'ahead', 'sight', 'spread', 'wind', 'approve', 'destroy', 'none',
  'pound', 'fame', 'importance', 'reflect', 'advantage', 'match', 'regular', 'wage', 'refuse',
  'existence', 'fail', 'correct', 'silent', 'novel', 'gather', 'screen', 'silver', 'keyboard',
];

export const INDONESIAN_WORDS: string[] = [
  'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'dengan', 'untuk', 'pada', 'tidak', 'adalah',
  'akan', 'juga', 'atau', 'bisa', 'ada', 'mereka', 'sudah', 'saya', 'kita', 'kami', 'kamu', 'dia',
  'dalam', 'lebih', 'sebagai', 'oleh', 'karena', 'jika', 'saat', 'hari', 'tahun', 'orang', 'banyak',
  'waktu', 'baru', 'rumah', 'kerja', 'sama', 'buat', 'harus', 'dapat', 'masih', 'belum', 'semua',
  'hanya', 'satu', 'dua', 'tiga', 'empat', 'lima', 'besar', 'kecil', 'tinggi', 'panjang', 'cepat',
  'lambat', 'baik', 'buruk', 'benar', 'salah', 'jalan', 'kota', 'negara', 'dunia', 'hidup', 'cinta',
  'hati', 'mata', 'tangan', 'kaki', 'kepala', 'air', 'api', 'angin', 'tanah', 'langit', 'bulan',
  'bintang', 'pagi', 'siang', 'sore', 'malam', 'makan', 'minum', 'tidur', 'bangun', 'pergi',
  'pulang', 'datang', 'lihat', 'dengar', 'bicara', 'tulis', 'baca', 'belajar', 'ajar', 'main',
  'musik', 'lagu', 'buku', 'kertas', 'meja', 'kursi', 'pintu', 'jendela', 'mobil', 'motor',
  'kereta', 'pesawat', 'kapal', 'laut', 'gunung', 'hutan', 'sungai', 'pantai', 'hujan', 'panas',
  'dingin', 'hangat', 'sejuk', 'cerah', 'gelap', 'terang', 'warna', 'merah', 'biru', 'hijau',
  'kuning', 'putih', 'hitam', 'emas', 'perak', 'uang', 'harga', 'pasar', 'toko', 'kantor',
  'sekolah', 'kampus', 'teman', 'sahabat', 'keluarga', 'ayah', 'ibu', 'kakak', 'adik', 'anak',
  'guru', 'dokter', 'polisi', 'tentara', 'petani', 'nelayan', 'pedagang', 'seni', 'budaya',
  'sejarah', 'ilmu', 'teknologi', 'komputer', 'layar', 'papan', 'ketik', 'huruf', 'kata',
  'kalimat', 'cerita', 'berita', 'pesan', 'suara', 'gambar', 'video', 'foto', 'lampu', 'listrik',
  'energi', 'alam', 'bumi', 'ruang', 'tempat', 'arah', 'utara', 'selatan', 'timur', 'barat',
  'tengah', 'depan', 'belakang', 'samping', 'atas', 'bawah', 'luar', 'awal', 'akhir', 'mulai',
  'selesai', 'henti', 'lanjut', 'ubah', 'ganti', 'tambah', 'kurang', 'hapus', 'simpan', 'kirim',
  'terima', 'cari', 'temu', 'pilih', 'ambil', 'beri', 'bawa', 'taruh', 'buka', 'tutup', 'masuk',
  'keluar', 'naik', 'turun', 'duduk', 'berdiri', 'lari', 'lompat', 'renang', 'terbang', 'senyum',
  'tawa', 'tangis', 'marah', 'sedih', 'senang', 'takut', 'berani', 'kuat', 'lemah', 'sehat',
  'sakit', 'mudah', 'sulit', 'berat', 'ringan', 'bersih', 'kotor', 'rapi', 'indah', 'cantik',
  'ganteng', 'ramai', 'sepi', 'tenang', 'aman', 'damai', 'bebas', 'merdeka', 'maju', 'sukses',
];

export const PROGRAMMING_WORDS: string[] = [
  'function', 'const', 'let', 'var', 'return', 'async', 'await', 'promise', 'interface', 'type',
  'export', 'import', 'default', 'class', 'extends', 'implements', 'constructor', 'super', 'this',
  'typeof', 'instanceof', 'boolean', 'string', 'number', 'object', 'array', 'null', 'undefined',
  'true', 'false', 'switch', 'case', 'break', 'continue', 'while', 'for', 'foreach', 'map',
  'filter', 'reduce', 'find', 'some', 'every', 'push', 'pop', 'shift', 'slice', 'splice',
  'console', 'debug', 'error', 'throw', 'catch', 'finally', 'try', 'fetch', 'response', 'request',
  'headers', 'status', 'json', 'parse', 'stringify', 'component', 'props', 'state', 'effect',
  'memo', 'callback', 'ref', 'context', 'provider', 'router', 'route', 'params', 'query',
  'middleware', 'endpoint', 'database', 'schema', 'migration', 'index', 'primary', 'foreign',
  'select', 'insert', 'update', 'delete', 'where', 'order', 'limit', 'offset', 'group', 'join',
  'docker', 'container', 'image', 'volume', 'network', 'cluster', 'deploy', 'build', 'compile',
  'bundle', 'module', 'package', 'version', 'commit', 'branch', 'merge', 'rebase', 'checkout',
  'origin', 'remote', 'clone', 'pull', 'push', 'status', 'diff', 'stash', 'reset', 'revert',
];

export const SPANISH_WORDS: string[] = [
  'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'ser', 'se', 'no', 'haber', 'por', 'con',
  'su', 'para', 'como', 'estar', 'tener', 'le', 'lo', 'todo', 'pero', 'mas', 'hacer', 'o',
  'poder', 'decir', 'este', 'ir', 'otro', 'ese', 'si', 'me', 'ya', 'ver', 'porque', 'dar',
  'cuando', 'muy', 'sin', 'vez', 'mucho', 'saber', 'sobre', 'mi', 'alguno', 'mismo', 'yo',
  'tambien', 'hasta', 'ano', 'dos', 'querer', 'entre', 'asi', 'primero', 'desde', 'grande',
  'eso', 'ni', 'nos', 'llegar', 'pasar', 'tiempo', 'ella', 'dia', 'uno', 'bien', 'poco',
  'deber', 'entonces', 'poner', 'cosa', 'tanto', 'hombre', 'parecer', 'nuestro', 'tan',
  'donde', 'ahora', 'parte', 'despues', 'vida', 'quedar', 'siempre', 'creer', 'hablar',
  'llevar', 'dejar', 'nada', 'cada', 'seguir', 'menos', 'nuevo', 'encontrar', 'algo',
  'solo', 'salir', 'volver', 'tomar', 'conocer', 'vivir', 'sentir', 'tratar', 'mirar',
  'contar', 'empezar', 'esperar', 'buscar', 'existir', 'entrar', 'trabajar', 'escribir',
  'perder', 'producir', 'ocurrir', 'entender', 'pedir', 'recibir', 'recordar', 'terminar',
];

export const FRENCH_WORDS: string[] = [
  'le', 'de', 'un', 'etre', 'et', 'a', 'il', 'avoir', 'ne', 'je', 'son', 'que', 'se', 'qui',
  'ce', 'dans', 'en', 'du', 'elle', 'au', 'pour', 'pas', 'vous', 'par', 'sur', 'faire',
  'plus', 'dire', 'me', 'on', 'mon', 'lui', 'nous', 'comme', 'mais', 'pouvoir', 'avec',
  'tout', 'y', 'aller', 'voir', 'bien', 'ou', 'sans', 'tu', 'ou', 'leur', 'homme', 'si',
  'deux', 'mari', 'moi', 'vouloir', 'te', 'femme', 'venir', 'quand', 'grand', 'celui',
  'notre', 'devoir', 'la', 'jour', 'prendre', 'meme', 'votre', 'rien', 'petit', 'encore',
  'aussi', 'quelque', 'donner', 'temps', 'tres', 'savoir', 'falloir', 'peu', 'sous',
  'parler', 'main', 'mettre', 'autre', 'bon', 'vie', 'trouver', 'premier', 'nouveau',
  'monde', 'moins', 'croire', 'aimer', 'demander', 'jeune', 'passer', 'rester', 'puis',
];

export const GERMAN_WORDS: string[] = [
  'der', 'die', 'und', 'in', 'den', 'von', 'zu', 'das', 'mit', 'sich', 'des', 'auf', 'fur',
  'ist', 'im', 'dem', 'nicht', 'ein', 'eine', 'als', 'auch', 'es', 'an', 'werden', 'aus',
  'er', 'hat', 'dass', 'sie', 'nach', 'wird', 'bei', 'einer', 'um', 'am', 'sind', 'noch',
  'wie', 'einem', 'uber', 'einen', 'so', 'zum', 'war', 'haben', 'nur', 'oder', 'aber',
  'vor', 'zur', 'bis', 'mehr', 'durch', 'man', 'sein', 'wurde', 'sei', 'prozent', 'hatte',
  'kann', 'gegen', 'vom', 'konnen', 'schon', 'wenn', 'habe', 'seine', 'mark', 'ihre',
  'dann', 'unter', 'wir', 'soll', 'ich', 'eines', 'jahr', 'zwei', 'jahren', 'diese',
  'wieder', 'keine', 'uhr', 'seiner', 'worden', 'will', 'zwischen', 'immer', 'was', 'sagte',
];

export interface QuoteItem {
  text: string;
  source: string;
  lengthCategory: Exclude<QuoteLength, 'all'>;
}

export const QUOTES: QuoteItem[] = [
  {
    text: 'The only way to do great work is to love what you do.',
    source: 'Steve Jobs',
    lengthCategory: 'short',
  },
  {
    text: 'Simplicity is the ultimate sophistication.',
    source: 'Leonardo da Vinci',
    lengthCategory: 'short',
  },
  {
    text: 'Stay hungry, stay foolish.',
    source: 'Stewart Brand',
    lengthCategory: 'short',
  },
  {
    text: 'Talk is cheap. Show me the code.',
    source: 'Linus Torvalds',
    lengthCategory: 'short',
  },
  {
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    source: 'Harold Abelson',
    lengthCategory: 'medium',
  },
  {
    text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    source: 'Martin Fowler',
    lengthCategory: 'medium',
  },
  {
    text: 'Perfection is achieved not when there is nothing more to add, but rather when there is nothing more to take away.',
    source: 'Antoine de Saint-Exupery',
    lengthCategory: 'medium',
  },
  {
    text: 'First, solve the problem. Then, write the code. Never confuse movement with action or typing fast with thinking clearly.',
    source: 'John Johnson',
    lengthCategory: 'medium',
  },
  {
    text: 'In the middle of difficulty lies opportunity. Learn from yesterday, live for today, hope for tomorrow. The important thing is not to stop questioning.',
    source: 'Albert Einstein',
    lengthCategory: 'long',
  },
  {
    text: 'It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena.',
    source: 'Theodore Roosevelt',
    lengthCategory: 'long',
  },
  {
    text: 'Success is not final, failure is not fatal: it is the courage to continue that counts. Every keystroke is a step toward mastery, and every mistake corrected makes your fingers smarter than they were a second ago.',
    source: 'Winston Churchill & Monkeytype',
    lengthCategory: 'long',
  },
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit. When you sit down at the keyboard, focus on rhythm and accuracy before raw speed. Speed is the natural byproduct of precision, patience, and thousands of clean repetitions over time.',
    source: 'Will Durant',
    lengthCategory: 'thicc',
  },
];

export const JAPANESE_HIRAGANA_FALLBACK: string[] = [
  'は', 'わたし', 'あなた', 'これ', 'それ', 'あれ', 'ここ', 'そこ', 'あそこ', 'どこ',
  'だれ', 'なに', 'いつ', 'どうして', 'なぜ', 'どう', 'いくら', 'いくつ', 'いま', 'きょう',
  'あした', 'きのう', 'まいにち', 'あさ', 'ひる', 'よる', 'はる', 'なつ', 'あき', 'ふゆ',
  'てんき', 'あめ', 'ゆき', 'かぜ', 'そら', 'うみ', 'やま', 'かわ', 'き', 'はな',
  'みず', 'ひ', 'いえ', 'へや', 'まど', 'つくえ', 'いす', 'ほん', 'しんぶん', 'てがみ',
  'でんわ', 'とけい', 'くるま', 'でんしゃ', 'えき', 'みち', 'まち', 'くに', 'せかい', 'ひと',
  'ともだち', 'かぞく', 'せんせい', 'がくせい', 'がっこう', 'かいしゃ', 'しごと', 'じかん', 'たべる', 'のむ',
  'いく', 'くる', 'かえる', 'みる', 'きく', 'はなす', 'よむ', 'かく', 'かう', 'つくる',
  'つかう', 'あそぶ', 'はたらく', 'やすむ', 'ねる', 'おきる', 'はしる', 'あるく', 'まつ', 'もつ',
  'しる', 'おもう', 'べんきょう', 'れんしゅう', 'ことば', 'もじ', 'なまえ', 'おかね', 'たかい', 'やすい',
  'おおきい', 'ちいさい', 'あたらしい', 'ふるい', 'いい', 'わるい', 'あつい', 'さむい', 'たのしい', 'うれしい',
  'むずかしい', 'やさしい', 'いそがしい', 'おもしろい', 'おいしい', 'はやい', 'おそい', 'ながい', 'みじかい', 'すき',
  'げんき', 'しずか', 'だいじょうぶ', 'おんがく', 'えいが', 'しゃしん', 'りょうり', 'りょこう', 'こころ', 'ゆめ',
];

export const JAPANESE_KATAKANA_FALLBACK: string[] = [
  'コンピュータ', 'インターネット', 'スマートフォン', 'キーボード', 'マウス', 'スクリーン', 'プログラム', 'システム',
  'ソフトウェア', 'ハードウェア', 'データベース', 'ネットワーク', 'サーバー', 'クラウド', 'アプリ', 'ゲーム',
  'アニメ', 'マンガ', 'テレビ', 'ラジオ', 'カメラ', 'ビデオ', 'ミュージック', 'コーヒー',
  'カフェ', 'レストラン', 'ホテル', 'タクシー', 'バス', 'エアコン', 'テーブル', 'ソファ',
  'ベッド', 'ドア', 'シャツ', 'パンツ', 'ジャケット', 'シューズ', 'バッグ', 'スポーツ',
  'サッカー', 'テニス', 'バスケットボール', 'ピアノ', 'ギター', 'ニュース', 'ページ', 'メール',
  'メッセージ', 'ファイル', 'フォルダ', 'データ', 'テスト', 'チェック', 'スタート', 'ストップ',
  'オレンジ', 'バナナ', 'リンゴ', 'レモン', 'ケーキ', 'チョコレート', 'アイスクリーム', 'パン',
];

export const JAPANESE_KANJI_WORDS: string[] = JAPANESE_KANJI_ENTRIES.map((e) => e.word);

export const JAPANESE_ROMAJI_FALLBACK: string[] = [
  'watashi', 'anata', 'kore', 'sore', 'are', 'nihon', 'nihongo', 'sensei', 'gakusei', 'gakkou',
  'kaisha', 'shigoto', 'tomodachi', 'kazoku', 'jikan', 'kyou', 'ashita', 'kinou', 'mainichi', 'tenki',
  'sakura', 'hana', 'yama', 'kawa', 'umi', 'sora', 'kaze', 'ame', 'yuki', 'taberu',
  'nomu', 'iku', 'kuru', 'kaeru', 'miru', 'kiku', 'hanasu', 'yomu', 'kaku', 'benkyou',
];

const BUNDLED_WORDLISTS: Record<string, string[]> = {
  english: ENGLISH_WORDS.slice(0, 200),
  english_1k: ENGLISH_WORDS,
  indonesian: INDONESIAN_WORDS,
  programming: PROGRAMMING_WORDS,
  spanish: SPANISH_WORDS,
  french: FRENCH_WORDS,
  german: GERMAN_WORDS,
  japanese_hiragana: JAPANESE_HIRAGANA_FALLBACK,
  japanese_katakana: JAPANESE_KATAKANA_FALLBACK,
  japanese_kanji: JAPANESE_KANJI_WORDS,
  japanese_romaji: JAPANESE_ROMAJI_FALLBACK,
};

const loadedWordlists: Record<string, string[]> = { ...BUNDLED_WORDLISTS };
const pendingFetches = new Map<string, Promise<string[]>>();

export function normalizeLanguageId(id: string): string {
  const trimmed = id.trim();
  if (trimmed === 'english 1k') return 'english_1k';
  return trimmed.replace(/ /g, '_');
}

export function formatLanguageLabel(id: string): string {
  return id.replace(/_/g, ' ');
}

const ALL_LANGUAGE_IDS: string[] = Array.from(
  new Set([
    ...(officialLanguageIds as string[]),
    'japanese_kanji',
  ])
);

export const LANGUAGES: { id: string; label: string }[] = ALL_LANGUAGE_IDS.map((id) => ({
  id,
  label: formatLanguageLabel(id),
}));

export function getLanguageWords(languageId: string): string[] {
  const norm = normalizeLanguageId(languageId);
  if (loadedWordlists[norm] && loadedWordlists[norm].length > 0) {
    return loadedWordlists[norm];
  }
  try {
    const cached = localStorage.getItem(`mt_lang_cache_${norm}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        loadedWordlists[norm] = parsed;
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return BUNDLED_WORDLISTS.english;
}

export async function ensureLanguageLoaded(languageId: string): Promise<string[]> {
  const norm = normalizeLanguageId(languageId);
  // Japanese kanji uses our curated dictionary with romaji readings
  if (norm === 'japanese_kanji') {
    return JAPANESE_KANJI_WORDS;
  }

  // Check if we already fetched the full official list (for non-bundled or to upgrade bundled)
  if (loadedWordlists[norm] && !BUNDLED_WORDLISTS[norm]) {
    return loadedWordlists[norm];
  }

  try {
    const cached = localStorage.getItem(`mt_lang_cache_${norm}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        loadedWordlists[norm] = parsed;
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  const existing = pendingFetches.get(norm);
  if (existing) return existing;

  const promise = (async () => {
    const urls = [
      `https://raw.githubusercontent.com/monkeytypegame/monkeytype/master/frontend/static/languages/${encodeURIComponent(norm)}.json`,
      `https://monkeytype.com/languages/${encodeURIComponent(norm)}.json`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const data = await res.json();
        if (data && Array.isArray(data.words) && data.words.length > 0) {
          loadedWordlists[norm] = data.words;
          // Cache in localStorage if under ~300KB to avoid quota issues on 450k lists
          if (data.words.length <= 15000) {
            try {
              localStorage.setItem(`mt_lang_cache_${norm}`, JSON.stringify(data.words));
            } catch {
              // ignore quota error
            }
          }
          return data.words as string[];
        }
      } catch {
        // try next url
      }
    }
    return getLanguageWords(norm);
  })().finally(() => {
    pendingFetches.delete(norm);
  });

  pendingFetches.set(norm, promise);
  return promise;
}

export function generateWords(
  languageId: string,
  count: number,
  punctuation: boolean,
  numbers: boolean
): string[] {
  const pool = getLanguageWords(languageId);
  const result: string[] = [];
  const punctMarks = [',', '.', ';', '!', '?', ':'];

  for (let i = 0; i < count; i++) {
    if (numbers && Math.random() < 0.14) {
      const numLen = Math.floor(Math.random() * 4) + 1;
      const max = Math.pow(10, numLen);
      result.push(String(Math.floor(Math.random() * max)));
      continue;
    }

    let word = pool[Math.floor(Math.random() * pool.length)];

    if (punctuation) {
      if (i === 0 || (result[i - 1] && /[.!?]$/.test(result[i - 1]))) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      if (Math.random() < 0.22 && i < count - 1) {
        const mark = punctMarks[Math.floor(Math.random() * punctMarks.length)];
        word += mark;
      } else if (i === count - 1) {
        word += '.';
      }
    }

    result.push(word);
  }

  return result;
}

export function getRandomQuote(lengthCat: QuoteLength): QuoteItem {
  const filtered =
    lengthCat === 'all'
      ? QUOTES
      : QUOTES.filter((q) => q.lengthCategory === lengthCat);
  const pool = filtered.length > 0 ? filtered : QUOTES;
  return pool[Math.floor(Math.random() * pool.length)];
}
