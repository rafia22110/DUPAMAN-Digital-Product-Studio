export type Locale = 'en' | 'he';

const STORAGE_KEY = 'dupaman-lang';

export const HEBREW_COPY: Record<string, string> = {
  // Navigation & Header
  'nav.vision': 'חזון',
  'nav.disciplines': 'גלריה',
  'nav.projects': 'פרויקטים',
  'nav.atelier': 'אטלייה',
  'nav.rafael': 'רפאל',
  'nav.templates': 'ספריית תבניות',
  'nav.cta': 'הזמינו פרויקט ↗',

  // Hero (English preserves original "Digital Soul." by default; Hebrew provides crafted translation)
  'hero.eyebrow': 'סטודיו דיגיטלי עצמאי · ישראל / עולם',
  'hero.lead':
    'סטודיו טכנולוגיה יצירתית עצמאי המעצב אתרים מרגשים, זהויות מותג, מערכות בינה מלאכותית וסיפורים חזותיים עם נקודת מבט ברורה.',
  'hero.cta.start': 'התחילו פרויקט ↗',
  'hero.cta.explore': 'גלו את העבודות ↓',

  // Studio / Vision
  'studio.lead':
    'אמנות, בינה ואינטראקציה — מעוצבות כך שירגישו חיות. החוויות הדיגיטליות הזכורות ביותר מרגישות פחות כמו תוכנה ויותר כמו נקודת מבט.',
  'studio.body':
    'DUPAMAN מחבר אסטרטגיה, עיצוב והנדסה לתהליך אחד מדויק. לכל אינטראקציה יש סיבה. לכל בחירה חזותית יש אופי. כל מערכת מעוצבת סביב האנשים שהיא נועדה לרגש.',
  'studio.link': 'הסטודיו שמאחורי העבודות ↗',

  // Work / Six Gates
  'work.subtitle': 'שישה שערים. עולם של אפשרויות מאחורי כל אחד מהם.',
  'gates.explore': 'כניסה ↗',
  'gates.experiences.name': 'חוויות דיגיטליות',
  'gates.experiences.subtitle': 'אתרים שמזמינים אתכם להיכנס.',
  'gates.ai-products.name': 'מוצרי בינה מלאכותית',
  'gates.ai-products.subtitle': 'בינה מלאכותית שהופכת לחוויה מוחשית.',
  'gates.brand-worlds.name': 'עולמות מותג',
  'gates.brand-worlds.subtitle': 'זהות שאפשר להרגיש.',
  'gates.motion.name': 'תנועה ואמנות חזותית',
  'gates.motion.subtitle': 'תמונות שחורגות מהמסגרת.',
  'gates.immersive.name': 'עולמות אימרסיביים',
  'gates.immersive.subtitle': 'עולמות קטנים, גילויים אינסופיים.',
  'gates.lab.name': 'מעבדת ניסויים',
  'gates.lab.subtitle': 'גלו מה מסתתר מתחת לפני השטח.',

  // Collections
  'collections.experiences.kicker': '01 · חוויות דיגיטליות',
  'collections.experiences.yam': 'ים לחיים — מיזם דגל קהילתי ↗',
  'collections.ai.kicker': '02 · מוצרי בינה מלאכותית',
  'collections.ai.maestro': 'Maestro AI — קונספט לתכנון אירועים בבינה מלאכותית ↗',
  'collections.brand.kicker': '03 · עולמות מותג',
  'collections.brand.dopamint': 'DOPAMINT — קולקציית זהות ואריזה מקורית ↗',
  'collections.motion.kicker': '04 · תנועה ואמנות חזותית',
  'collections.motion.exhibition': 'כרכי אובסידיאן — תערוכת אמנות חזותית ↗',
  'collections.immersive.kicker': '05 · עולמות אימרסיביים',
  'collections.immersive.study': 'טרריום זכוכית — ניסוי סטודיו תלת־ממדי ↗',
  'collections.lab.kicker': '06 · מעבדת ניסויים',
  'collections.lab.reveal': 'REVEAL 2028 — מעבדה אופטית אינטראקטיבית ↗',

  // Yam LaChaim Flagship
  'yam.lead': 'בית דיגיטלי לחברה יהודית־ישראלית מחוברת יותר.',
  'yam.desc':
    'פלטפורמה קהילתית חיה המחברת ידע יהודי, חינוך, הגות, סיפורים אישיים ותרבות משותפת במרחב דיגיטלי מזמין אחד. דורות שונים פוגשים את אותו עולם רעיונות, כל אחד בדרכו.',
  'yam.cta': 'לפרויקט החי',

  // Founder & Contact
  'founder.eyebrow': 'האדם שמאחורי הסטודיו',
  'founder.lead': 'טכנולוג יצירתי, מעצב ויוצר הפועל בין תרבות, מסחר ובינה מלאכותית.',
  'contact.eyebrow': 'התחלה מדויקת',
  'contact.body':
    'השקה, רעיון, אתגר דיגיטלי מורכב או עולם שמחכה להיווצר — שלחו הודעה ונחזור אליכם באופן אישי.',

  // Footer
  'footer.tagline': 'עצמאי ברוחו · בינלאומי במבטו',
  'footer.privacy': 'פרטיות',
  'footer.quote': 'הזמנת עבודה',
  'footer.login': 'גישת לקוחות',
  'footer.top': 'חזרה למעלה ↑',

  // REVEAL 2028
  'reveal.back': '← חזרה לגלריה',
  'reveal.kicker': 'מעבדת ניסויים / מחקר אינטראקציה אופטי · 2028',
  'reveal.lead':
    'משטח שקט. עולם של צבע מתחתיו. הזיזו את העדשה כדי לגלות את התמונה, או מחקו את שכבת הכיסוי.',
  'reveal.artwork': 'יצירה',
  'reveal.pair.portrait': 'דיוקן (1:1)',
  'reveal.pair.eyes': 'עיניים (רחב)',
  'reveal.pair.landscape': 'נוף (1:1)',
  'reveal.size': 'גודל עדשה',
  'reveal.mode.lens': 'עדשה',
  'reveal.mode.erase': 'מחיקה',
  'reveal.mode.amber': 'זכוכית ענברית',
  'reveal.mode.frost': 'זכוכית חלבית',
  'reveal.action.undo': 'ביטול',
  'reveal.action.reset': 'איפוס',
  'reveal.prompt': 'הזיזו את העדשה. גלו את הצבע.',
  'reveal.help':
    'עכבר: הזיזו את העדשה; במצב מחיקה לחצו וגררו. מגע: גללו רגיל או הפעילו מצב ציור במגע. מקלדת: חצים להזזה, רווח למחיקה, Escape לאיפוס.',
  'reveal.notes.kicker': 'קונספט ומלאכה',
  'reveal.notes.title': 'אל תגללו. גלו.',
  'reveal.notes.p1':
    'REVEAL 2028 חוקר את הסף שבין משטח אדריכלי כהה ושקט לבין עולם צבע אנושי שמסתתר ממש מתחתיו. במקום פילטר אפור סינתטי, שתי לוחות מצולמים מורכבים בזמן אמת באמצעות מסיכת אלפא מתמשכת.',
  'reveal.notes.p2':
    'נבנה במלואו על גבי Canvas2D מקומי עם אינטרפולציית תנועה חלקה, שמירה על DPR מוגבל ואפס קריאות שרת או AI בזמן ריצה.',

  // Maestro
  'case.back': '← חזרה לגלריה',
  'maestro.kicker': 'מוצרי בינה מלאכותית / קונספט הדגמה · AGENT GAMES',
  'maestro.lead': 'קונספט לתכנון אירועים באמצעות שיחה עם בינה מלאכותית.',
  'maestro.caption':
    'הדגמה מוקלטת בת 45 שניות · מושתקת כברירת מחדל · Concept demo built for Agent Games · Not affiliated with Exploratorium.',
};

const originals = new WeakMap<Element, string>();

export function getStoredLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'he' || saved === 'en') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'en';
}

export function applyLocale(locale: Locale): void {
  const html = document.documentElement;
  html.lang = locale;
  html.dir = locale === 'he' ? 'rtl' : 'ltr';

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (!key) return;
    if (!originals.has(el)) {
      originals.set(el, el.textContent || '');
    }
    if (locale === 'he' && HEBREW_COPY[key]) {
      el.textContent = HEBREW_COPY[key];
    } else if (locale === 'en') {
      const orig = originals.get(el);
      if (orig !== undefined) el.textContent = orig;
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(locale === 'he'));
    btn.textContent = locale === 'he' ? 'EN' : 'עב';
    btn.setAttribute(
      'aria-label',
      locale === 'he' ? 'Switch language to English' : 'החלפת שפה לעברית',
    );
  });

  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Ignore storage restriction
  }

  window.dispatchEvent(new CustomEvent('dupaman:langchange', { detail: { locale } }));
}

export function initI18n(): () => void {
  const controller = new AbortController();
  const { signal } = controller;

  applyLocale(getStoredLocale());

  document.querySelectorAll<HTMLButtonElement>('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        const next: Locale = document.documentElement.lang === 'he' ? 'en' : 'he';
        applyLocale(next);
      },
      { signal },
    );
  });

  return () => controller.abort();
}
