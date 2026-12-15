export type Locale = 'en' | 'he';

const STORAGE_KEY = 'dupaman-lang';

export const HEBREW_COPY: Record<string, string> = {
  'pack.all': 'כל העיצובים',
  'pack.packaging': 'אריזות',
  'pack.product': 'מוצרים',
  'pack.flavors': 'טעמים',
  'pack.sets': 'מארזי מתנה',
  'r.help':
    'גלו את האריזה מבעד לכיסוי, מחקו בגרירה או פתחו את התצוגה. אפשר להשתמש בחצים ובמקש הרווח.',
  'r.study': 'מחקר אריזה · הדמיה בסיוע בינה מלאכותית',
  'r.Explore': 'גלו',
  'r.Erase': 'מחקו',
  'r.Open': 'פתחו',
  'r.Reset': 'איפוס',
  // Navigation & Header
  'nav.vision': 'הסטודיו',
  'nav.disciplines': 'גלריה',
  'nav.projects': 'מיזם הדגל',
  'nav.atelier': 'אטלייה',
  'nav.rafael': 'רפאל',
  'nav.templates': 'ספריית תבניות',
  'nav.cta': 'הזמינו פרויקט ↗',

  // Hero (English preserves original "Digital Soul." by default; Hebrew provides crafted translation)
  'hero.eyebrow': 'סטודיו דיגיטלי עצמאי · ישראל / עולם',
  'hero.lead': 'הסטודיו של רפאל ארגנטי למוצרים דיגיטליים, סוכני שיחה ועיצוב אריזות.',
  'j.work': 'זה יכול להיות שלך.',
  'j.collection': '01 · הדגמות של יכולות הסטודיו',
  'j.intro':
    'אפשר להפוך תמונה לפסל, לשוחח עם אמילי או להשקיף על מפרץ סן פרנסיסקו דרך שני עיצובים לרציף 15.',
  'j.more': 'לעוד דוגמאות',
  'j.adapt': 'נדבר על הגרסה שלך ↗',
  'j.process': 'מהדגמה לפרויקט',
  'j.make': 'איך זה ייראה אצלך?',
  'j.example': 'אפשר לבחור בין פיסול בתלת־ממד, שיחה עם אמילי וביקור ביקב.',
  'j.pick': 'אפשר לבחור פרט שמצא חן בעיניך ולספר לרפאל מה הלקוחות שלך צריכים לעשות.',
  'j.contact': 'מה תפס לך את העין?',
  'yam.section': '02 · מיזם הדגל',
  'yam.project': 'מיזם עצמאי',
  'yam.heading': 'בית דיגיטלי לקהילה.',
  demo: 'הדגמה',
  launch: 'לפתיחת ההדגמה ↗',
  enlarge: 'לצילום המסך המלא ↗',

  'j.explore': 'גלו את העבודות ↓',
  watch: 'סרטון הסבר',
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
  'gates.experiences.subtitle': 'חוויות דיגיטליות · אתר קהילה פעיל',
  'gates.ai-products.name': 'מוצרי בינה מלאכותית',
  'gates.ai-products.subtitle': 'קונספט · תכנון אירועים בשיחה',
  'gates.brand-worlds.name': 'עולמות מותג',
  'gates.brand-worlds.subtitle': 'מחקר עיצוב · אריזות בהשראת צמחים',
  'gates.motion.name': 'תנועה ואמנות חזותית',
  'gates.motion.subtitle': 'תמונות שחורגות מהמסגרת.',
  'gates.immersive.name': 'עולמות אימרסיביים',
  'gates.immersive.subtitle': 'עולמות קטנים, גילויים אינסופיים.',
  'gates.lab.name': 'מעבדת ניסויים',
  'gates.lab.subtitle': 'מעבדה · חשיפת ממשק פעיל',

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
  'contact.body': 'איזו דוגמה מצאה חן בעיניך, למי הפרויקט מיועד ומה כדאי לשנות כדי שיתאים לך?',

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
  'reveal.mode.violet': 'זכוכית סגולה',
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

  // Maestro & AI Products
  'case.back': '← חזרה לגלריה',
  'maestro.kicker': 'מוצרי בינה מלאכותית / קונספט הדגמה · AGENT GAMES',
  'maestro.lead': 'קונספט לתכנון אירועים באמצעות שיחה עם בינה מלאכותית.',
  'maestro.caption':
    'הדגמה מוקלטת בת 45 שניות · מושתקת כברירת מחדל · Concept demo built for Agent Games · Not affiliated with Exploratorium.',

  // Motion & Visual Art
  'motion.kicker': 'תנועה ואמנות חזותית / תערוכה אוצרותית',
  'motion.title': 'תמונות שחורגות מהמסגרת.',
  'motion.lead':
    'דממה, תנועת אור וכוריאוגרפיה של חומר. דפדפו בין הלוחות האצורים באמצעות כפתורים, החלקה או מקשי חצים, או פתחו כל לוח לתצוגה מלאה.',
  'motion.prev': '→ הקודם',
  'motion.next': 'הבא ←',
  'motion.fit': 'קומפוזיציה מלאה',
  'motion.inspect': 'תצוגה מוגדלת',
  'motion.hint': 'השתמשו בחצים או החליקו אופקית · ללא מעבר אוטומטי',
  'motion.p1.medium': 'מחקר אמנות חזותית · זכוכית מאט ונייר',
  'motion.p1.title': 'כרך אובסידיאן — מבט סגור',
  'motion.p1.caption': 'מחקר משטח מונוליטי מאופק הבוחן השתקפות אור בקצה ושקט לפני הפתיחה.',
  'motion.p2.medium': 'מחקר אמנות חזותית · עיטורי כסף ודיו בוטני',
  'motion.p2.title': 'כרך אובסידיאן — כפולה מעוטרת',
  'motion.p2.caption':
    'סוגרי כסף מעוטרים העוטפים קליגרפיה בוטנית כהה — המוטיב המוחשי שמעגן את שפת הארט נובו של DUPAMAN.',
  'motion.p3.medium': 'לוח אופטי · צילום חשיפה כפולה',
  'motion.p3.title': 'סף אור — מחקר עיניים',
  'motion.p3.caption':
    'מחקר תפיסתי עתיר ניגודיות המשמש במעבדת REVEAL 2028 לבחינת ספי תאורה עדינים.',
  'motion.provenance':
    'הערת מקור: מחקרים חזותיים אלו מוצגים כלוחות סטטיים ברזולוציה גבוהה. אין שימוש באודיו אוטומטי או בסרטוני סטוק.',
  'motion.next.immersive': 'הבא: עולמות אימרסיביים ↗',
  'motion.next.reveal': 'מעבדת REVEAL 2028 ↗',

  // Immersive Worlds — Living Atelier in Glass
  'immersive.kicker': 'עולמות אימרסיביים / ניסוי סטודיו פעיל · 2028',
  'immersive.lead':
    'עולמות קטנים, גילויים אינסופיים. סובבו את האטלייה המיניאטורי בתוך פעמון הזכוכית והפליז, התמקדו במבנים או עקבו אחר קרונית האור.',
  'immersive.badge': 'ניסוי סטודיו · הקרנת תלת־ממד פרוצדורלית',
  'immersive.reset': 'איפוס מצלמה',
  'immersive.lm.overview': 'מבט־על',
  'immersive.lm.conservatory': 'החממה מזכוכית',
  'immersive.lm.foundry': 'יציקת האופטיקה',
  'immersive.lm.pavilion': 'ביתן הטיפוגרפיה',
  'immersive.lm.archive': 'בית הארכיון',
  'immersive.lm.tram': 'מעקב קרונית',
  'immersive.notes.kicker': 'אדריכלות וביצועים',
  'immersive.notes.title': 'גאומטריה חיה, אפס משקל עודף.',
  'immersive.notes.p1':
    'בהשראת דיורמות אדריכליות ועולמות מיניאטוריים בזכוכית, ניסוי זה רץ על מנוע תלת־ממד מותאם שנטען אך ורק בעמוד זה. חמישה מבנים, עצי ברוש, פנסי רחוב, גשר פליז וקרונית אור מגיבים לסיבוב מצלמה ולתאורת קרבה.',
  'immersive.notes.p2':
    'הרינדור מושהה אוטומטית כשהלשונית מוסתרת או במצב תנועה מופחתת, וכל המשאבים מנוקים ביציאה מהעמוד.',
  'immersive.next.reveal': 'למעבדת REVEAL 2028 ↗',
  'immersive.next.experiences': 'חוויות דיגיטליות ↗',

  // DOPAMINT Identity Strip
  'dopamint.id.palette': '01 · מערכת צבע וחומר',
  'dopamint.id.form': '02 · כיוון אריזה וטיפוגרפיה',
  'dopamint.id.desc':
    'טיפוגרפיית סריף עריכתית משולבת בעיטורים בוטניים מובלטים, קופסאות פח מט וטקסי טעם מקודדים בתבלינים. כל כרטיס נפתח לתצוגה מוגדלת ונגישה במקלדת.',

  // Digital Experiences
  'exp.kicker': 'חוויות דיגיטליות / תערוכת אתרים נבחרים',
  'exp.title': 'אתרים שמזמינים אתכם להיכנס.',
  'exp.lead': 'דוגמאות עצמאיות שמראות איך אפשר להתאים רעיון עיצובי לקהלים שונים.',
  'exp.visit': 'פתיחת האתר החי ↗',
  'exp.flagship.badge': 'מיזם דגל חי',
  'exp.alpha.badge': 'אב־טיפוס אלפא',
  'exp.live.badge': 'אתר חי',
};

const originals = new WeakMap<Element, Node[]>();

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
      originals.set(el, Array.from(el.childNodes));
    }
    const translation = el.dataset.he || HEBREW_COPY[key];
    if (locale === 'he' && translation) {
      el.textContent = translation;
    } else if (locale === 'en') {
      const orig = originals.get(el);
      if (orig !== undefined) el.replaceChildren(...orig);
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
