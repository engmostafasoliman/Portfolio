// ── Experience data (single source of truth) ────────────────────────────────
// Work history, newest first; rendered as a vertical timeline.
// Bullets mirror the CV (public/cv.pdf) verbatim — keep the two in sync.
export type ReleaseTag = 'new' | 'shipped' | 'improved'

export type Experience = {
  role: string
  company: string
  location: string
  period: string
  /** Optional one-line summary shown under the company. */
  description?: string
  /** Achievement bullets, matching the CV. */
  bullets?: string[]
  /** Release-note tag per bullet (same order), shown in the "Version History" view. */
  tags?: ReleaseTag[]
  /** Arabic versions of the text fields, used when the site is in Arabic. */
  ar?: Partial<Omit<Experience, 'ar' | 'tags'>>
}

export const experience: Experience[] = [
  {
    role: 'Software Engineer (Mid-Level)',
    company: 'Easy Touch IT Solutions (Al Manarah Holding Group)',
    location: 'Abu Dhabi, UAE',
    period: 'Jan 2025 – Present',
    tags: ['new', 'shipped', 'shipped', 'shipped'],
    bullets: [
      "Own web and mobile for Al Manarah Holding Group. Flutter apps written hands-on; the group's websites built with AI-assisted development on the MERN stack (MongoDB, Express, React, Node.js) with TypeScript, using Claude Code and Cursor. I own requirements, architecture, code review, testing and deployment.",
      'Built the Flutter mobile app for Easy Touch EV charging (driver-facing; the web front end and backend were built separately), live on the App Store and Play Store for a network in its launch phase (first 10 chargers). Implemented the full OCPP 1.6J charging flow over WebSocket — StartTransaction/StopTransaction lifecycle, live MeterValues streaming, connector state transitions (Available → Preparing → Charging → Finishing → Faulted), and Heartbeat-based liveness detection. Designed session billing on top of live meter readings — drivers start by target energy (kWh), target spend, or open-ended against their in-app wallet, with automatic energy/cost conversion and termination at the correct threshold. Built session-state recovery for WebSocket drops mid-charge, reconciling live state instead of losing or duplicating a transaction. Unit-tested the Cubit state transitions and OCPP handlers with bloc_test and Mockito.',
      "Built a branded whiteboard app for the company's interactive screen product — freehand drawing with CustomPainter and the Canvas API at 60 FPS, Riverpod for state, and Hive to persist vector paths for near-instant save/load. Integrated with an AI backend that recognizes a sketch and returns the closest clean or geometric shape.",
      'Built and deployed seven production websites for the group with Next.js 15 — the group site almanaraholding.ae, diamondsword.ae and futuregulf.ae (all bilingual AR/EN with full RTL), plus easytouchuae.ae, dyfmotors.ae, commercialoxforduae.ae, and westernbeach.ae — handled SEO and Google Search Console setup, and deployed to a UAE server via cPanel.',
    ],
    ar: {
      role: 'مهندس برمجيات (مستوى متوسط)',
      company: 'Easy Touch IT Solutions (مجموعة المنارة القابضة)',
      location: 'أبوظبي، الإمارات',
      period: 'يناير 2025 – الآن',
      bullets: [
        'أتولّى الويب والموبايل في مجموعة المنارة القابضة: تطبيقات Flutter أكتبها بنفسي، ومواقع المجموعة مبنية بتطوير بمساعدة الذكاء الاصطناعي على مكدّس MERN (MongoDB و Express و React و Node.js) مع TypeScript باستخدام Claude Code و Cursor. أتحمّل المتطلبات والمعمارية ومراجعة الكود والاختبار والنشر.',
        'طوّرت تطبيق الموبايل (Flutter) لـ Easy Touch لشحن السيارات الكهربائية (للسائقين؛ واجهة الويب والخادم بُنيت بشكل منفصل)، المنشور على App Store و Play Store لشبكة في مرحلة الإطلاق (أول 10 شواحن). نفّذت مسار الشحن الكامل وفق OCPP 1.6J عبر WebSocket: دورة حياة StartTransaction/StopTransaction، وبثّ قراءات MeterValues لحظيًا، وانتقالات حالات الموصل (Available ثم Preparing ثم Charging ثم Finishing ثم Faulted)، وكشف حالة الاتصال عبر Heartbeat. صمّمت فوترة الجلسات فوق قراءات العدّاد اللحظية: يبدأ السائق بطاقة مستهدفة (kWh) أو مبلغ مستهدف أو دون حدّ مقابل رصيد محفظته، مع تحويل تلقائي بين الطاقة والتكلفة وإنهاء الجلسة عند الحدّ الصحيح. بنيت آلية لاستعادة حالة الجلسة عند انقطاع WebSocket أثناء الشحن، تُطابق الحالة الحيّة بدل فقدان المعاملة أو تكرارها. غطّيت انتقالات حالات Cubit ومعالِجات OCPP باختبارات وحدة عبر bloc_test و Mockito.',
        'طوّرت تطبيق سبّورة بهوية الشركة لمنتج الشاشات التفاعلية: رسم حرّ باستخدام CustomPainter و Canvas API بسلاسة 60 إطارًا في الثانية، و Riverpod لإدارة الحالة، و Hive لحفظ المسارات المتجهة مع حفظ وتحميل شبه فوريّين. تكاملت مع خادم ذكاء اصطناعي يتعرّف على الرسمة ويعيد أقرب شكل نظيف أو هندسي.',
        'طوّرت ونشرت سبعة مواقع إنتاجية للمجموعة باستخدام Next.js 15: موقع المجموعة almanaraholding.ae، و diamondsword.ae و futuregulf.ae (جميعها ثنائية اللغة عربي/إنجليزي مع دعم كامل لـ RTL)، إضافة إلى easytouchuae.ae و dyfmotors.ae و commercialoxforduae.ae و westernbeach.ae. تولّيت تحسين محركات البحث وإعداد Google Search Console، والنشر على خادم في الإمارات عبر cPanel.',
      ],
    },
  },
  {
    role: 'Mobile Application Developer',
    company: 'Esmos Tech',
    location: 'Cairo, Egypt',
    period: 'Feb 2023 – Dec 2024',
    tags: ['shipped', 'improved', 'new', 'new', 'shipped'],
    description: 'Software outsourcing — delivered client projects for businesses outside Egypt.',
    bullets: [
      'Built Flutter apps across e-commerce, IoT, healthcare, and rental, using Clean Architecture for modularity and testability.',
      'Did a lot of local-first work: Hive for fast NoSQL caching, with GetStorage and SQLite for relational data.',
      'Built mapping screens with Google Maps (custom markers, polylines) and AI-driven personalization features.',
      'Handled end-to-end payment integration and secure API communication, with multi-currency and localized payment support.',
      'Built the Flutter app for an AI fitness & nutrition product that suggests a diet per user from their workout data, integrating with a Node.js/MongoDB backend over real-time sync.',
    ],
    ar: {
      role: 'مطوّر تطبيقات موبايل',
      location: 'القاهرة، مصر',
      period: 'فبراير 2023 – ديسمبر 2024',
      description: 'شركة تعهيد برمجيات، نفّذت فيها مشاريع لعملاء من خارج مصر.',
      bullets: [
        'طوّرت تطبيقات Flutter في مجالات التجارة الإلكترونية وإنترنت الأشياء والرعاية الصحية والتأجير، باستخدام Clean Architecture لتسهيل التجزئة والاختبار.',
        'عملت كثيرًا بنهج التخزين المحلي أولًا: Hive للتخزين المؤقت السريع (NoSQL)، مع GetStorage و SQLite للبيانات العلائقية.',
        'بنيت شاشات خرائط باستخدام Google Maps (علامات مخصّصة ومسارات) وميزات تخصيص مدعومة بالذكاء الاصطناعي.',
        'تولّيت تكامل الدفع من البداية إلى النهاية والتواصل الآمن مع الواجهات البرمجية، مع دعم تعدّد العملات ووسائل الدفع المحلية.',
        'طوّرت تطبيق Flutter لمنتج لياقة وتغذية بالذكاء الاصطناعي يقترح نظامًا غذائيًا لكل مستخدم بناءً على بيانات تمارينه، متكاملًا مع خادم Node.js/MongoDB عبر مزامنة لحظية.',
      ],
    },
  },
]
