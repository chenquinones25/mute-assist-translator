const sourceText = document.getElementById('source-text');
const languageSelect = document.getElementById('language-select');
const translateButton = document.getElementById('translate-button');
const speakButton = document.getElementById('speak-button');
const outputText = document.getElementById('output-text');
const signOutputVisual = document.getElementById('sign-output-visual');
const apiConfigDiv = document.getElementById('api-config');
const signApiKeyInput = document.getElementById('sign-api-key');
const apiStatusDiv = document.getElementById('api-status');
const videoModal = document.getElementById('video-modal');
const videoModalTitle = document.getElementById('video-modal-title');
const videoModalIframe = document.getElementById('video-modal-iframe');
const videoModalLink = document.getElementById('video-modal-link');
const videoModalClose = document.getElementById('close-modal');

// Configuration for sign language API
const SIGN_LANGUAGE_API_CONFIG = {
  endpoint: 'https://api.signglish.com/v1/translate', // Update with your actual API endpoint
  timeout: 5000,
  fallbackEnabled: true,
};

// Sign Language API Integration
async function translateToSignLanguageAPI(text, apiKey) {
  if (!apiKey || apiKey.trim() === '') {
    showApiStatus('API key not configured. Using local sign language dictionary.', 'warning');
    return null;
  }

  try {
    showApiStatus('Translating to sign language...', 'loading');
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), SIGN_LANGUAGE_API_CONFIG.timeout);

    const response = await fetch(SIGN_LANGUAGE_API_CONFIG.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        text: text,
        sourceLanguage: 'en',
        targetLanguage: 'asl',
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.signs || data.gloss || data.result) {
      showApiStatus('✓ Translated with API', 'success');
      return data;
    }
    
    throw new Error('Unexpected API response format');
  } catch (error) {
    console.error('Sign Language API Error:', error);
    showApiStatus(`API Error: ${error.message}. Using local dictionary.`, 'error');
    return null;
  }
}

function showApiStatus(message, type = 'info') {
  if (!apiStatusDiv) return;
  apiStatusDiv.style.display = 'block';
  apiStatusDiv.textContent = message;
  apiStatusDiv.className = `api-status api-status--${type}`;
}

function getSignVideoUrl(key) {
  const query = encodeURIComponent(`ASL ${key.toLowerCase()}`);
  return `https://www.youtube.com/embed?listType=search&list=${query}`;
}

function getSignVideoLink(key) {
  const query = encodeURIComponent(`ASL ${key.toLowerCase()}`);
  return `https://www.youtube.com/results?search_query=${query}`;
}

function openVideoModal(key) {
  if (!videoModal || !videoModalIframe || !videoModalTitle || !videoModalLink) return;
  const videoUrl = getSignVideoUrl(key);
  videoModalTitle.textContent = key;
  videoModalIframe.src = videoUrl;
  videoModalLink.href = getSignVideoLink(key);
  videoModal.style.display = 'block';
  videoModal.setAttribute('aria-hidden', 'false');
}

function closeVideoModal() {
  if (!videoModal) return;
  videoModal.style.display = 'none';
  videoModal.setAttribute('aria-hidden', 'true');
  if (videoModalIframe) videoModalIframe.src = '';
}

function renderSignLanguageAPI(apiResponse) {
  if (!apiResponse) return null;

  const signs = apiResponse.signs || apiResponse.gloss || apiResponse.result?.gloss || [];
  
  if (Array.isArray(signs) && signs.length > 0) {
    return signs.map(sign => {
      const signData = typeof sign === 'string' ? { text: sign } : sign;
      const text = signData.text || signData.name || '';
      const videoUrl = getSignVideoLink(text);
      return `
        <div class="gesture-card">
          <div class="gesture-icon">${signData.emoji || '✋'}</div>
          <div class="gesture-label">${text}</div>
          <button type="button" class="gesture-video-button" data-video-title="${text}">Watch video</button>
          <small><a href="${videoUrl}" target="_blank" rel="noopener">Open search results</a></small>
        </div>
      `;
    }).join('');
  }
  
  return null;
}

const signGestureSymbols = {
  // Greetings
  HELLO: '👋',
  HI: '👋',
  GOODBYE: '👋',
  BYE: '👋',
  'GOOD MORNING': '🌅',
  MORNING: '🌅',
  'GOOD AFTERNOON': '☀️',
  'GOOD EVENING': '🌆',
  'GOOD NIGHT': '🌙',
  NIGHT: '🌙',
  
  // Common Phrases
  'THANK YOU': '🙏',
  THANKS: '🙏',
  THANK: '🙇',
  'YOU\'RE WELCOME': '🤝',
  'NICE TO MEET YOU': '🤝',
  
  // Emotions & Expressions
  HAPPY: '😊',
  SAD: '😢',
  ANGRY: '😠',
  AFRAID: '😨',
  TIRED: '😴',
  CONFUSED: '😕',
  EXCITED: '🤩',
  'I LOVE YOU': '🤟',
  LOVE: '❤️',
  HATE: '😠',
  LIKE: '👍',
  DISLIKE: '👎',
  
  // Questions & Answers
  WHAT: '❓',
  WHEN: '⏰',
  WHERE: '📍',
  WHY: '❓',
  WHO: '🧑',
  HOW: '🤔',
  WHICH: '👉',
  YES: '👍',
  NO: '👎',
  MAYBE: '🤷',
  
  // Essential Communication
  HELP: '🆘',
  PLEASE: '🤲',
  SORRY: '🙇',
  EXCUSE: '🙋',
  ATTENTION: '⚠️',
  WAIT: '✋',
  STOP: '🛑',
  
  // People & Relationships
  YOU: '👉',
  I: '👤',
  ME: '👤',
  WE: '👥',
  THEY: '👥',
  FAMILY: '👨‍👩‍👧‍👦',
  MOTHER: '👩',
  FATHER: '👨',
  SISTER: '👧',
  BROTHER: '👦',
  FRIEND: '👥',
  CHILD: '👶',
  BABY: '👶',
  MAN: '👨',
  WOMAN: '👩',
  PERSON: '🧑',
  PEOPLE: '👥',
  
  // Descriptive Words
  GOOD: '👍',
  BAD: '👎',
  BEAUTIFUL: '✨',
  UGLY: '😖',
  BIG: '📏',
  SMALL: '✌️',
  HOT: '🔥',
  COLD: '❄️',
  WARM: '🌡️',
  CLEAN: '✨',
  DIRTY: '🤢',
  NEW: '🆕',
  OLD: '⏳',
  FAST: '⚡',
  SLOW: '🐢',
  LOUD: '📢',
  QUIET: '🤫',
  FUNNY: '😄',
  SERIOUS: '😐',
  
  // Time
  NOW: '⏱️',
  TODAY: '📅',
  TOMORROW: '📆',
  YESTERDAY: '📅',
  WEEK: '📆',
  MONTH: '📅',
  YEAR: '📅',
  TIME: '⏰',
  EARLY: '🕐',
  LATE: '🕙',
  BEFORE: '◀️',
  AFTER: '▶️',
  
  // Places
  HOME: '🏠',
  HOUSE: '🏠',
  SCHOOL: '🏫',
  WORK: '💼',
  HOSPITAL: '🏥',
  CHURCH: '⛪',
  PARK: '🌳',
  STORE: '🛒',
  RESTAURANT: '🍽️',
  BATHROOM: '🚽',
  BEDROOM: '🛏️',
  KITCHEN: '🍳',
  OFFICE: '🏢',
  STREET: '🛣️',
  CITY: '🏙️',
  COUNTRY: '🌍',
  
  // Food & Drink
  FOOD: '🍽️',
  WATER: '💧',
  MILK: '🥛',
  JUICE: '🧃',
  COFFEE: '☕',
  TEA: '🍵',
  BREAD: '🍞',
  APPLE: '🍎',
  BANANA: '🍌',
  ORANGE: '🍊',
  STRAWBERRY: '🍓',
  PIZZA: '🍕',
  BURGER: '🍔',
  CHICKEN: '🍗',
  FISH: '🐟',
  EAT: '🍽️',
  DRINK: '🥤',
  HUNGRY: '😋',
  THIRSTY: '👅',
  FULL: '🤰',
  
  // Animals
  DOG: '🐕',
  CAT: '🐱',
  BIRD: '🐦',
  FISH: '🐟',
  ELEPHANT: '🐘',
  LION: '🦁',
  MONKEY: '🐵',
  HORSE: '🐴',
  COW: '🐄',
  SHEEP: '🐑',
  PIG: '🐷',
  RABBIT: '🐰',
  BEAR: '🐻',
  SNAKE: '🐍',
  BUTTERFLY: '🦋',
  BEE: '🐝',
  
  // Weather & Nature
  SUN: '☀️',
  MOON: '🌙',
  STAR: '⭐',
  RAIN: '🌧️',
  SNOW: '❄️',
  WIND: '💨',
  CLOUD: '☁️',
  THUNDER: '⚡',
  RAINBOW: '🌈',
  FLOWER: '🌸',
  TREE: '🌳',
  GRASS: '🌱',
  MOUNTAIN: '⛰️',
  OCEAN: '🌊',
  LAKE: '🏞️',
  RIVER: '🌊',
  FIRE: '🔥',
  
  // Activities
  PLAY: '🎮',
  DANCE: '🕺',
  SING: '🎵',
  SPORTS: '⚽',
  SWIM: '🏊',
  RUN: '🏃',
  WALK: '🚶',
  JUMP: '🤸',
  SLEEP: '😴',
  WAKE: '👁️',
  SIT: '🪑',
  STAND: '🧍',
  WORK: '💼',
  READ: '📖',
  WRITE: '✍️',
  DRAW: '🎨',
  PAINT: '🎨',
  COOK: '🍳',
  CLEAN: '🧹',
  WATCH: '👀',
  LISTEN: '👂',
  SPEAK: '🗣️',
  
  // Objects & Items
  PHONE: '📱',
  COMPUTER: '💻',
  BOOK: '📖',
  PEN: '✏️',
  PAPER: '📄',
  DOOR: '🚪',
  WINDOW: '🪟',
  TABLE: '🪑',
  CHAIR: '🪑',
  BED: '🛏️',
  LIGHT: '💡',
  MONEY: '💵',
  CLOCK: '⏰',
  WATCH: '⌚',
  KEY: '🔑',
  CAR: '🚗',
  BUS: '🚌',
  BIKE: '🚴',
  TRAIN: '🚂',
  PLANE: '✈️',
  BOAT: '🚤',
  MEDICINE: '💊',
  DOCTOR: '👨‍⚕️',
  NURSE: '👩‍⚕️',
  POLICE: '👮',
  TEACHER: '👨‍🏫',
  STUDENT: '🧑‍🎓',
  
  // Health & Body
  HEAD: '🧠',
  FACE: '😊',
  EYE: '👁️',
  EAR: '👂',
  NOSE: '👃',
  MOUTH: '👄',
  TOOTH: '🦷',
  TONGUE: '👅',
  ARM: '💪',
  HAND: '✋',
  FINGER: '👆',
  CHEST: '🫀',
  HEART: '❤️',
  LEG: '🦵',
  FOOT: '🦶',
  PAIN: '🤕',
  SICK: '🤒',
  HEALTH: '❤️',
  EXERCISE: '💪',
  HURT: '🤕',
  CRY: '😭',
  LAUGH: '😄',
  SMILE: '😊',
  
  // Numbers & Counting
  ONE: '1️⃣',
  TWO: '2️⃣',
  THREE: '3️⃣',
  FOUR: '4️⃣',
  FIVE: '5️⃣',
  SIX: '6️⃣',
  SEVEN: '7️⃣',
  EIGHT: '8️⃣',
  NINE: '9️⃣',
  TEN: '🔟',
  
  // Colors
  RED: '🔴',
  BLUE: '🔵',
  GREEN: '🟢',
  YELLOW: '🟡',
  ORANGE: '🟠',
  PURPLE: '🟣',
  BLACK: '⚫',
  WHITE: '⚪',
  PINK: '🌸',
  BROWN: '🟤',
  
  // Misc
  MONEY: '💵',
  GIFT: '🎁',
  PARTY: '🎉',
  BIRTHDAY: '🎂',
  HOLIDAY: '🎄',
  CHRISTMAS: '🎄',
  THANK: '🙇',
  ATTENTION: '⚠️',
  STOP: '🛑',
  GO: '▶️',
  COME: '👇',
  CONTINUE: '▶️',
  START: '▶️',
  FINISH: '🏁',
  END: '🏁',
};

const signPhraseMap = {
  // Greetings & Polite
  'how are you': ['HOW', 'ARE', 'YOU'],
  'thank you': ['THANK YOU'],
  'thank you very much': ['THANK', 'YOU', 'VERY'],
  'you\'re welcome': ['YOU\'RE', 'WELCOME'],
  'nice to meet you': ['NICE', 'MEET', 'YOU'],
  'have a nice day': ['HAVE', 'NICE', 'DAY'],
  'see you later': ['SEE', 'YOU', 'LATER'],
  'good morning': ['GOOD', 'MORNING'],
  'good evening': ['GOOD', 'EVENING'],
  'good night': ['GOOD', 'NIGHT'],
  'hello my friend': ['HELLO', 'FRIEND'],
  
  // Requests & Help
  'i need help': ['I', 'NEED', 'HELP'],
  'can you help': ['CAN', 'YOU', 'HELP'],
  'please help me': ['PLEASE', 'HELP', 'ME'],
  'call the doctor': ['CALL', 'DOCTOR'],
  'i am sick': ['I', 'SICK'],
  'i am hurt': ['I', 'HURT'],
  'call the police': ['CALL', 'POLICE'],
  'emergency': ['EMERGENCY'],
  
  // Expressions & Emotions
  'i love you': ['I', 'LOVE', 'YOU'],
  'i am happy': ['I', 'HAPPY'],
  'i am sad': ['I', 'SAD'],
  'i am angry': ['I', 'ANGRY'],
  'i am tired': ['I', 'TIRED'],
  'i am confused': ['I', 'CONFUSED'],
  'i am scared': ['I', 'SCARED'],
  'i am excited': ['I', 'EXCITED'],
  'i am sorry': ['I', 'SORRY'],
  
  // Questions
  'where is': ['WHERE', 'IS'],
  'what time is it': ['WHAT', 'TIME', 'IS'],
  'when will you': ['WHEN', 'WILL', 'YOU'],
  'why did you': ['WHY', 'DID', 'YOU'],
  'who is': ['WHO', 'IS'],
  'how much': ['HOW', 'MUCH'],
  'how many': ['HOW', 'MANY'],
  
  // Food & Drink
  'i am hungry': ['I', 'HUNGRY'],
  'i am thirsty': ['I', 'THIRSTY'],
  'can i have water': ['CAN', 'I', 'HAVE', 'WATER'],
  'what\'s for dinner': ['WHAT', 'DINNER'],
  'coffee please': ['COFFEE', 'PLEASE'],
  
  // Health & Body
  'my head hurts': ['MY', 'HEAD', 'HURTS'],
  'my stomach hurts': ['MY', 'STOMACH', 'HURTS'],
  'i have a fever': ['I', 'FEVER'],
  'call an ambulance': ['CALL', 'AMBULANCE'],
  'where is the bathroom': ['WHERE', 'BATHROOM'],
  
  // Time & Schedule
  'what time is it': ['WHAT', 'TIME', 'IS'],
  'i will be there': ['I', 'BE', 'THERE'],
  'see you tomorrow': ['SEE', 'YOU', 'TOMORROW'],
  'see you later': ['SEE', 'YOU', 'LATER'],
  'happy birthday': ['HAPPY', 'BIRTHDAY'],
  
  // Basic Needs
  'i need water': ['I', 'NEED', 'WATER'],
  'where is the door': ['WHERE', 'DOOR'],
  'where is the exit': ['WHERE', 'EXIT'],
  'do not enter': ['DO', 'NOT', 'ENTER'],
  'please wait': ['PLEASE', 'WAIT'],
  'thank you for waiting': ['THANK', 'YOU', 'WAITING'],
  
  // Activities
  'lets play': ['LETS', 'PLAY'],
  'i want to swim': ['I', 'WANT', 'SWIM'],
  'lets dance': ['LETS', 'DANCE'],
  'lets go home': ['LETS', 'GO', 'HOME'],
  'do you want to watch': ['DO', 'YOU', 'WANT', 'WATCH'],
};

function renderSignGesture(key) {
  const symbol = signGestureSymbols[key] || '✋';
  const videoTitle = key;
  return `
    <div class="gesture-card">
      <div class="gesture-icon">${symbol}</div>
      <div class="gesture-label">${key}</div>
      <button type="button" class="gesture-video-button" data-video-title="${videoTitle}">Watch video</button>
    </div>
  `;
}

function renderSignGestures(text) {
  let normalized = text.toLowerCase().trim();
  const keys = [];
  const phraseKeys = Object.keys(signPhraseMap).sort((a, b) => b.length - a.length);

  for (const phrase of phraseKeys) {
    if (normalized.includes(phrase)) {
      keys.push(...signPhraseMap[phrase]);
      normalized = normalized.replace(phrase, ' ');
    }
  }

  const words = normalized
    .split(/\s+/)
    .filter(word => word.length > 0);

  const basicMap = {
    // Greetings
    hello: 'HELLO',
    hi: 'HI',
    goodbye: 'GOODBYE',
    bye: 'BYE',
    morning: 'MORNING',
    evening: 'EVENING',
    night: 'NIGHT',
    
    // Essentials
    help: 'HELP',
    yes: 'YES',
    no: 'NO',
    you: 'YOU',
    i: 'I',
    me: 'ME',
    we: 'WE',
    they: 'THEY',
    
    // Emotions
    love: 'LOVE',
    happy: 'HAPPY',
    sad: 'SAD',
    angry: 'ANGRY',
    tired: 'TIRED',
    afraid: 'AFRAID',
    excited: 'EXCITED',
    
    // Questions
    how: 'HOW',
    are: 'ARE',
    what: 'WHAT',
    when: 'WHEN',
    where: 'WHERE',
    why: 'WHY',
    who: 'WHO',
    which: 'WHICH',
    
    // Actions & Polite
    please: 'PLEASE',
    sorry: 'SORRY',
    excuse: 'EXCUSE',
    thank: 'THANK',
    thanks: 'THANKS',
    good: 'GOOD',
    bad: 'BAD',
    nice: 'NICE',
    wait: 'WAIT',
    stop: 'STOP',
    go: 'GO',
    come: 'COME',
    
    // Time
    now: 'NOW',
    today: 'TODAY',
    tomorrow: 'TOMORROW',
    yesterday: 'YESTERDAY',
    week: 'WEEK',
    month: 'MONTH',
    year: 'YEAR',
    time: 'TIME',
    early: 'EARLY',
    late: 'LATE',
    before: 'BEFORE',
    after: 'AFTER',
    later: 'LATER',
    
    // Places
    home: 'HOME',
    house: 'HOUSE',
    school: 'SCHOOL',
    work: 'WORK',
    hospital: 'HOSPITAL',
    church: 'CHURCH',
    park: 'PARK',
    store: 'STORE',
    restaurant: 'RESTAURANT',
    bathroom: 'BATHROOM',
    kitchen: 'KITCHEN',
    bedroom: 'BEDROOM',
    office: 'OFFICE',
    city: 'CITY',
    country: 'COUNTRY',
    
    // Family
    family: 'FAMILY',
    mother: 'MOTHER',
    father: 'FATHER',
    sister: 'SISTER',
    brother: 'BROTHER',
    child: 'CHILD',
    baby: 'BABY',
    man: 'MAN',
    woman: 'WOMAN',
    person: 'PERSON',
    people: 'PEOPLE',
    friend: 'FRIEND',
    
    // Food & Drink
    food: 'FOOD',
    water: 'WATER',
    milk: 'MILK',
    juice: 'JUICE',
    coffee: 'COFFEE',
    tea: 'TEA',
    bread: 'BREAD',
    apple: 'APPLE',
    banana: 'BANANA',
    pizza: 'PIZZA',
    chicken: 'CHICKEN',
    fish: 'FISH',
    eat: 'EAT',
    drink: 'DRINK',
    hungry: 'HUNGRY',
    thirsty: 'THIRSTY',
    
    // Animals
    dog: 'DOG',
    cat: 'CAT',
    bird: 'BIRD',
    fish: 'FISH',
    
    // Weather
    sun: 'SUN',
    moon: 'MOON',
    star: 'STAR',
    rain: 'RAIN',
    snow: 'SNOW',
    wind: 'WIND',
    hot: 'HOT',
    cold: 'COLD',
    
    // Activities
    play: 'PLAY',
    dance: 'DANCE',
    sing: 'SING',
    swim: 'SWIM',
    run: 'RUN',
    walk: 'WALK',
    sleep: 'SLEEP',
    wake: 'WAKE',
    sit: 'SIT',
    stand: 'STAND',
    read: 'READ',
    write: 'WRITE',
    draw: 'DRAW',
    watch: 'WATCH',
    listen: 'LISTEN',
    
    // Health
    sick: 'SICK',
    hurt: 'HURT',
    pain: 'PAIN',
    doctor: 'DOCTOR',
    nurse: 'NURSE',
    medicine: 'MEDICINE',
    emergency: 'EMERGENCY',
    ambulance: 'AMBULANCE',
    fever: 'FEVER',
    
    // Objects
    phone: 'PHONE',
    computer: 'COMPUTER',
    book: 'BOOK',
    pen: 'PEN',
    door: 'DOOR',
    window: 'WINDOW',
    table: 'TABLE',
    chair: 'CHAIR',
    bed: 'BED',
    car: 'CAR',
    bus: 'BUS',
    key: 'KEY',
    money: 'MONEY',
    gift: 'GIFT',
    
    // Misc
    beautiful: 'BEAUTIFUL',
    ugly: 'UGLY',
    big: 'BIG',
    small: 'SMALL',
    fast: 'FAST',
    slow: 'SLOW',
    clean: 'CLEAN',
    dirty: 'DIRTY',
    new: 'NEW',
    old: 'OLD',
    funny: 'FUNNY',
    serious: 'SERIOUS',
    maybe: 'MAYBE',
    very: 'VERY',
    much: 'MUCH',
    many: 'MANY',
    attention: 'ATTENTION',
    exit: 'EXIT',
    enter: 'ENTER',
    call: 'CALL',
    police: 'POLICE',
    birthday: 'BIRTHDAY',
    party: 'PARTY',
    finish: 'FINISH',
    start: 'START',
  };

  for (const word of words) {
    keys.push(basicMap[word] || word.toUpperCase());
  }

  if (keys.length === 0) {
    return 'No sign available for that text yet.';
  }

  return keys.map(renderSignGesture).join('');
}

function translateWords(text, dictionary) {
  return text.replace(/([A-Za-zÀ-ÿ]+)/g, word => {
    const lower = word.toLowerCase();
    const translated = dictionary[lower];
    if (!translated) {
      return word;
    }
    // preserve capitalization for the first letter of each word
    if (word[0] === word[0].toUpperCase()) {
      return translated.charAt(0).toUpperCase() + translated.slice(1);
    }
    return translated;
  });
}

const translationExamples = {
  en: {
    label: 'English',
    transform: text => {
      const dictionary = {
        kamusta: 'how',
        ka: 'you',
        kumusta: 'how',
        ikaw: 'you',
        salamat: 'thank you',
        oo: 'yes',
        hindi: 'no',
        tulong: 'help',
        mahal: 'love',
        paano: 'how',
        ay: 'are',
        ano: 'what',
        saan: 'where',
        bakit: 'why',
        sino: 'who',
        paki: 'please',
        pasensya: 'sorry',
        mabuti: 'good',
        umaga: 'morning',
        gabi: 'night',
        mi: 'my',
        ang: 'the',
        at: 'and',
        ng: 'of',
        hola: 'hello',
        gracias: 'thank you',
        tú: 'you',
        ayuda: 'help',
        sí: 'yes',
        es: 'is',
        yo: 'I',
        cómo: 'how',
        eres: 'are',
        qué: 'what',
        dónde: 'where',
        quién: 'who',
        por: 'for',
        favor: 'please',
        'lo': 'it',
        siento: 'sorry',
        bueno: 'good',
        mañana: 'morning',
        noche: 'night',
      };
      return translateWords(text, dictionary);
    },
  },
  tl: {
    label: 'Filipino',
    transform: text => {
      const dictionary = {
        hello: 'kumusta',
        thank: 'salamat',
        thankyou: 'salamat',
        you: 'ikaw',
        help: 'tulong',
        yes: 'oo',
        no: 'hindi',
        i: 'ako',
        love: 'mahal',
        how: 'paano',
        are: 'ay',
        what: 'ano',
        where: 'saan',
        why: 'bakit',
        who: 'sino',
        please: 'paki',
        sorry: 'pasensya',
        good: 'mabuti',
        morning: 'umaga',
        night: 'gabi',
        my: 'aking',
        you: 'ikaw',
        is: 'ay',
        the: 'ang',
        and: 'at',
        of: 'ng',
      };
      return translateWords(text, dictionary);
    },
  },
  es: {
    label: 'Spanish',
    transform: text => {
      const dictionary = {
        hello: 'hola',
        thank: 'gracias',
        thankyou: 'gracias',
        you: 'tú',
        help: 'ayuda',
        yes: 'sí',
        no: 'no',
        i: 'yo',
        love: 'amo',
        how: 'cómo',
        are: 'eres',
        what: 'qué',
        where: 'dónde',
        why: 'por qué',
        who: 'quién',
        please: 'por favor',
        sorry: 'lo siento',
        good: 'bueno',
        morning: 'mañana',
        night: 'noche',
        my: 'mi',
        you: 'tú',
        is: 'es',
        the: 'el',
        and: 'y',
        of: 'de',
      };
      return translateWords(text, dictionary);
    },
  },
  asl: {
    label: 'Sign Language',
    transform: text => {
      const phraseMap = {
        'how are you': 'HOW YOU',
        'thank you': 'THANK YOU',
        'i love you': 'I LOVE YOU',
        'good morning': 'GOOD MORNING',
        'good night': 'GOOD NIGHT',
        please: 'PLEASE',
        sorry: 'SORRY',
      };

      const lowerText = text.toLowerCase();
      for (const phrase in phraseMap) {
        if (lowerText.includes(phrase)) {
          return phraseMap[phrase];
        }
      }

      const signMap = {
        hello: 'HELLO',
        help: 'HELP',
        yes: 'YES',
        no: 'NO',
        you: 'YOU',
        i: 'I',
        love: 'LOVE',
        how: 'HOW',
        are: 'ARE',
        what: 'WHAT',
        when: 'WHEN',
        where: 'WHERE',
        why: 'WHY',
        who: 'WHO',
        please: 'PLEASE',
        sorry: 'SORRY',
        good: 'GOOD',
        morning: 'MORNING',
        night: 'NIGHT',
        thank: 'THANK',
      };

      return text
        .toLowerCase()
        .split(/\s+/)
        .map(word => signMap[word] || word.toUpperCase())
        .join(' ');
    },
  },
};

function translateMessage() {
  const text = sourceText.value.trim();
  const language = languageSelect.value;

  if (!text) {
    outputText.textContent = 'Please type a message first.';
    signOutputVisual.innerHTML = 'Switch to Sign Language to see the sign output.';
    if (apiStatusDiv) apiStatusDiv.style.display = 'none';
    return;
  }

  // Show API key input only for Sign Language
  if (apiConfigDiv) apiConfigDiv.style.display = language === 'asl' ? 'flex' : 'none';
  
  if (language === 'asl') {
    // Try API first, fall back to local dictionary
    const apiKey = signApiKeyInput ? signApiKeyInput.value : '';
    translateToSignLanguageAPI(text, apiKey).then(apiResponse => {
      if (apiResponse) {
        const apiOutput = renderSignLanguageAPI(apiResponse);
        if (apiOutput) {
          signOutputVisual.innerHTML = apiOutput;
          outputText.textContent = 'Sign Language output appears below.';
          return;
        }
      }
      
      // Fallback to local dictionary
      outputText.textContent = 'Sign Language output appears below.';
      signOutputVisual.innerHTML = renderSignGestures(text);
    });
  } else {
    if (apiStatusDiv) apiStatusDiv.style.display = 'none';
    const translated = translationExamples[language].transform(text);
    outputText.textContent = translated;
    signOutputVisual.innerHTML = 'Switch to Sign Language to see the sign output.';
  }
}

function speakMessage() {
  const text = outputText.textContent;
  if (!('speechSynthesis' in window)) {
    alert('Voice output is not available in your browser.');
    return;
  }

  if (!text || text === 'Your translated text will appear here.' || text === 'Please type a message first.') {
    alert('Translate a message first before using Read aloud.');
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = languageSelect.value === 'tl' ? 'fil-PH' : languageSelect.value === 'es' ? 'es-ES' : 'en-US';
  speechSynthesis.speak(utterance);
}

translateButton.addEventListener('click', translateMessage);
speakButton.addEventListener('click', speakMessage);

signOutputVisual.addEventListener('click', event => {
  const button = event.target.closest('.gesture-video-button');
  if (!button) return;
  const title = button.dataset.videoTitle;
  if (title) openVideoModal(title);
});

if (videoModalClose) {
  videoModalClose.addEventListener('click', closeVideoModal);
}

if (videoModal) {
  videoModal.addEventListener('click', event => {
    if (event.target === videoModal) closeVideoModal();
  });
}

// Show/hide API configuration when language changes
languageSelect.addEventListener('change', () => {
  if (apiConfigDiv) apiConfigDiv.style.display = languageSelect.value === 'asl' ? 'flex' : 'none';
  if (languageSelect.value !== 'asl' && apiStatusDiv) {
    apiStatusDiv.style.display = 'none';
  }
});
