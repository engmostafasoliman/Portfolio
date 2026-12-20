// ── Projects data (single source of truth) ──────────────────────────────────
// The Flutter apps in display order; the Projects section maps over this array.
// A project with no `links` renders a graceful "No public link" state.
// `image` may be a full URL or a path relative to public/ (resolved at render).
export type ProjectLink = {
  appStore?: string
  playStore?: string
  website?: string
  github?: string
  /** Google Drive case-study / demo PDF for client projects with no store link. */
  caseStudy?: string
}

export type Project = {
  id: string
  title: string
  description: string
  tech: string[]
  /** Omit (or leave empty) for apps with no public link. */
  links?: ProjectLink
  /** Local path relative to public/ (e.g. 'images/x.png') or a full URL. */
  image?: string
  /** Arabic title (optional) and description, used when the site is in Arabic. */
  ar?: { title?: string; description: string }
}

export const projects: Project[] = [
  {
    id: 'easy-touch-ev',
    title: 'Easy Touch EV Charger',
    description:
      'Driver-facing Flutter app for an EV charging network, live on the App Store and Play Store (I built the mobile app; the web and backend were built separately). Implements the full OCPP 1.6J charging flow over WebSocket, session billing by target energy, target spend, or wallet balance, and session-state recovery on connection drops. Unit-tested Cubit state transitions and OCPP handlers with bloc_test and Mockito.',
    tech: ['Flutter', 'Cubit', 'Dio', 'WebSocket', 'OCPP 1.6J', 'Maps', 'Mockito', 'bloc_test'],
    links: {
      appStore: 'https://apps.apple.com/us/app/easy-touch/id6754902919',
      playStore: 'https://play.google.com/store/apps/details?id=com.easytouch.app',
    },
    image: 'images/ev-charger-BG.webp',
    ar: { description: 'تطبيق السائقين (Flutter) لشبكة شحن سيارات كهربائية، منشور على App Store و Play Store (طوّرت تطبيق الموبايل؛ أما الويب والخادم فبُنيا بشكل منفصل). ينفّذ مسار الشحن الكامل وفق بروتوكول OCPP 1.6J عبر WebSocket، ويحتسب الجلسة حسب الطاقة المستهدفة أو المبلغ المحدّد أو رصيد المحفظة، ويستعيد حالة الجلسة عند انقطاع الاتصال. انتقالات حالات Cubit ومعالِجات OCPP مغطّاة باختبارات bloc_test و Mockito.' },
  },
  {
    id: 'tohfiti',
    title: 'Tuhfa Kids',
    description:
      'Offline Tajweed app built on the classical Tuhfat al-Atfal matn, live on Google Play: a lesson → quiz → progress curriculum with audio playback and daily reminders, in a fully RTL Arabic UI. Clean Architecture (domain / data / presentation per feature) with Cubit and get_it, a custom Cubit-driven navigation stack, and a custom test harness.',
    tech: ['Flutter', 'Cubit', 'Clean Architecture', 'get_it', 'Drift / SQLite', 'shared_preferences', 'audioplayers', 'Local Notifications', 'RTL'],
    links: {
      playStore: 'https://play.google.com/store/apps/details?id=com.gitmind.tohfiti',
    },
    image: 'images/tohfiti.webp',
    ar: { title: 'تحفة الأطفال', description: 'تطبيق لتعلّم أحكام التجويد يعمل دون إنترنت، مبني على متن تحفة الأطفال ومنشور على Google Play: منهج من الدروس إلى الاختبارات وتتبّع التقدّم، مع تشغيل صوتي وتذكيرات يومية، وواجهة عربية كاملة من اليمين إلى اليسار. معمارية Clean Architecture (طبقات domain / data / presentation لكل ميزة) مع Cubit و get_it، ومكدّس تنقّل مخصّص يعمل بـ Cubit، وبيئة اختبار مخصّصة.' },
  },
  {

    id: 'gitmind',
    title: 'GitMind',
    description:
      'Open-source Flutter app for exploring your GitHub repositories through AI: sign in with GitHub, get one-tap Gemini summaries of any repo (what it does, tech stack, strengths, weaknesses), and chat with a repo-aware assistant. Built with Clean Architecture and Cubit, with a local SQLite cache, rate-limit handling, and 80 unit tests.',
    tech: ['Flutter', 'Cubit', 'Gemini AI', 'Firebase Auth', 'Clean Architecture', 'SQLite'],
    links: {
      github: 'https://github.com/engmostafasoliman/GitMind',
    },
    image: 'images/GitMind-Poster.webp',
    ar: { description: 'تطبيق Flutter مفتوح المصدر لاستكشاف مستودعاتك على GitHub بالذكاء الاصطناعي: سجّل الدخول بحساب GitHub، واحصل بلمسة واحدة على ملخّص من Gemini لأي مستودع (وظيفته وتقنياته ونقاط قوته وضعفه)، وتحدّث مع مساعد يفهم المستودع. مبني بمعمارية Clean Architecture و Cubit، مع تخزين محلي عبر SQLite، ومعالجة لحدود الطلبات، و80 اختبار وحدة.' },
  },
  {
    id: 'whiteboard',
    title: 'WhiteBoard',
    description:
      "Branded whiteboard app for the company's interactive screen product. 60 FPS freehand drawing with persistent vector storage via Hive, plus an AI feature that recognizes a sketch and returns the closest clean or geometric shape (Flutter side, integrated with an AI backend).",
    tech: ['Flutter', 'Riverpod', 'Hive', 'CustomPainter', 'AI backend integration'],
    image:
      'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968a73708cd577f8038bda8/22512d00c_image.png',
    ar: { title: 'السبّورة الذكية', description: 'تطبيق سبّورة بهوية الشركة لمنتج الشاشات التفاعلية: رسم حرّ بسلاسة 60 إطارًا في الثانية مع حفظ المسارات المتجهة عبر Hive، وميزة ذكاء اصطناعي تتعرّف على الرسمة وتعيد أقرب شكل نظيف أو هندسي (جانب Flutter، متكامل مع خادم ذكاء اصطناعي).' },
  },
  {
    id: 'innvii-rent',
    title: 'Innvii Rent',
    description:
      'Car rental app: browse available cars, view pricing, and book, with efficient local caching for fast, offline-friendly listings.',
    tech: ['Flutter', 'GetX', 'GetStorage', 'HTTP', 'MVC'],
    links: {
      appStore: 'https://apps.apple.com/us/app/innvii-rent-a-car/id6444955419',
      playStore: 'https://play.google.com/store/apps/details?id=com.Innvii.rent',
    },
    image:
      'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968a73708cd577f8038bda8/e867e30b1_image.png',
    ar: { description: 'تطبيق لتأجير السيارات: تصفّح السيارات المتاحة وأسعارها واحجز، مع تخزين محلي فعّال يجعل القوائم سريعة حتى مع ضعف الاتصال.' },
  },
  {
    id: 'ai-fitness-nutrition',
    title: 'AI Fitness & Nutrition',
    description:
      'Flutter app matching workout data to nutrition recommendations, integrated with a Node.js/MongoDB backend over real-time sync. Client project (Esmos Tech).',
    tech: ['Flutter', 'Cubit', 'Dio', 'MVVM (Node.js/MongoDB backend)'],
    links: {
      caseStudy: 'https://drive.google.com/file/d/1GH3Hf8CCFoOUW2VhKk7-b-0oAOt4WXEr/view?usp=sharing',
    },
    image:
      'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968a73708cd577f8038bda8/08c7a77a3_Screenshot2026-01-16at123029PM.png',
    ar: { title: 'اللياقة والتغذية بالذكاء الاصطناعي', description: 'تطبيق Flutter يربط بيانات التمارين بتوصيات غذائية، متكامل مع خادم Node.js/MongoDB عبر مزامنة لحظية. مشروع لعميل (Esmos Tech).' },
  },
  {
    id: 'smart-greenhouse',
    title: 'Smart Greenhouse',
    description:
      'Mobile app for full remote control of a greenhouse: adjust and automate growing conditions in real time over Socket.IO with low-latency control. University graduation project (2023).',
    tech: ['Flutter', 'Bloc', 'Socket.IO', 'MVVM'],
    links: {
      caseStudy: 'https://drive.google.com/file/d/1Z97AaYgC5hwAyPkYjgzIahvFfXNLPTEs/view?usp=sharing',
    },
    image:
      'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968a73708cd577f8038bda8/4aabe7a06_WhiteGreenMobileMockupPhotoCollageBeautyPinterestPin1.png',
    ar: { title: 'البيت المحمي الذكي', description: 'تطبيق موبايل للتحكّم الكامل بالبيت المحمي عن بُعد: ضبط ظروف الزراعة وأتمتتها لحظيًا عبر Socket.IO بزمن استجابة منخفض. مشروع تخرّج جامعي (2023).' },
  },
  {
    id: 'quarak-qr',
    title: 'Quarak QR Code',
    description:
      'Personal project. Rebuilt from scratch to replace an outdated Play Store listing with a cleaner, modern version — QR scanning and generation in a redesigned UI. Built with Figma Make alongside Claude Code.',
    tech: ['Flutter', 'Figma Make', 'Claude Code'],
    links: {
      playStore: 'https://play.google.com/store/apps/details?id=com.qrapp.qrapp',
    },
    image: 'images/quarak.webp',
    ar: { description: 'مشروع شخصي أعدت بناءه من الصفر ليحلّ محلّ نسخة قديمة على Play Store بنسخة أنظف وأحدث: مسح رموز QR وإنشاؤها بواجهة مُعاد تصميمها. بُني باستخدام Figma Make مع Claude Code.' },
  },
]
