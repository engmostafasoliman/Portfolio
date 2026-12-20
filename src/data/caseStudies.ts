// ── Case studies ─────────────────────────────────────────────────────────────
// Long-form write-ups for the main apps, shown at `?case=<project id>`
// (components/CaseStudy.tsx). Every claim comes from somewhere checkable:
//   • easy-touch-ev — the CV / data/experience.ts bullets (no local source).
//   • tohfiti       — the app's own source: module and test counts, packages,
//                     NavigationCubit, the badge seeding rule, the test setup.
// Keep numbers in sync with the source if it changes. Each text has en + ar.
// Add a new id to data/caseStudyIds.ts too (the home page links from that list).

export type L = { en: string; ar: string }

export type CaseStudy = {
  /** Same id as in data/projects.ts. */
  id: string
  summary: L
  facts: { label: L; value: L }[]
  /** Optional note on what was (not) in scope. */
  scope?: L
  context: L
  built: L[]
  architecture: {
    note: L
    /** Top-to-bottom layers; items are code names, kept in English. */
    layers: { name: L; items: string[] }[]
    /** Shared pieces drawn beside the layers. */
    side?: { name: L; items: string[] }
  }
  /** Optional state flow drawn as a row of steps. */
  flow?: { title: L; steps: string[]; branch?: string }
  decisions: { title: L; body: L }[]
  testing: { stats: { value: string; label: L }[]; notes: L[] }
  outcome: L[]
  /** Extra calls to action. */
  demo?: boolean
  code?: boolean
}

export const caseStudies: CaseStudy[] = [
  {
    id: 'easy-touch-ev',
    summary: {
      en: 'The driver app for an EV charging network launching across Abu Dhabi: start a session by energy, budget or wallet balance and follow it live, over the OCPP 1.6J protocol. Built in Flutter and live on the App Store and Play Store.',
      ar: 'تطبيق السائقين لشبكة شحن سيارات كهربائية تنطلق في أبوظبي: ابدأ جلسة شحن حسب الطاقة أو المبلغ أو رصيد المحفظة وتابعها لحظيًا عبر بروتوكول OCPP 1.6J. مبني بـ Flutter ومنشور على App Store و Play Store.',
    },
    facts: [
      { label: { en: 'Role', ar: 'الدور' }, value: { en: 'Flutter developer (mobile app)', ar: 'مطوّر Flutter (تطبيق الموبايل)' } },
      { label: { en: 'Platforms', ar: 'المنصّات' }, value: { en: 'iOS · Android', ar: 'iOS · Android' } },
      { label: { en: 'Status', ar: 'الحالة' }, value: { en: 'Live on both stores', ar: 'منشور على المتجرين' } },
      { label: { en: 'Core stack', ar: 'التقنيات' }, value: { en: 'Flutter · Cubit · Dio · WebSocket · OCPP 1.6J', ar: 'Flutter · Cubit · Dio · WebSocket · OCPP 1.6J' } },
    ],
    scope: {
      en: 'Scope: I built the Flutter mobile app. The web front end and the backend were built separately.',
      ar: 'النطاق: طوّرت تطبيق الموبايل بـ Flutter، أما واجهة الويب والخادم فبُنيا بشكل منفصل.',
    },
    context: {
      en: 'Easy Touch was launching its EV charging network with its first 10 chargers. Drivers needed one app to start a charge, pay for it and watch it progress. A charging session runs for a long time on a phone connection that can drop at any moment, so the app had to stay correct about the session even when the connection did not.',
      ar: 'كانت Easy Touch تطلق شبكة شحن السيارات الكهربائية بأول 10 شواحن، واحتاج السائقون إلى تطبيق واحد لبدء الشحن والدفع ومتابعة التقدّم. جلسة الشحن تستمر وقتًا طويلًا على اتصال هاتف قد ينقطع في أي لحظة، لذا كان على التطبيق أن يبقى دقيقًا في حالة الجلسة حتى عندما لا يكون الاتصال كذلك.',
    },
    built: [
      {
        en: 'The full OCPP 1.6J charging flow over WebSocket: StartTransaction / StopTransaction, live MeterValues streaming, connector state transitions and Heartbeat-based liveness detection.',
        ar: 'مسار الشحن الكامل وفق OCPP 1.6J عبر WebSocket: StartTransaction / StopTransaction، وبثّ قراءات MeterValues لحظيًا، وانتقالات حالات الموصل، وكشف حالة الاتصال عبر Heartbeat.',
      },
      {
        en: 'Session billing on top of the live meter readings: drivers start by target energy (kWh), by target spend, or open-ended against their in-app wallet, with automatic conversion between energy and cost and the session stopping at the right threshold.',
        ar: 'فوترة الجلسات فوق قراءات العدّاد اللحظية: يبدأ السائق بطاقة مستهدفة (kWh) أو بمبلغ مستهدف أو دون حدّ مقابل رصيد محفظته، مع تحويل تلقائي بين الطاقة والتكلفة وإيقاف الجلسة عند الحدّ الصحيح.',
      },
      {
        en: 'Session-state recovery: when the WebSocket drops mid-charge, the app reconnects and reconciles the live session state instead of losing or duplicating the transaction.',
        ar: 'استعادة حالة الجلسة: عند انقطاع WebSocket أثناء الشحن، يعيد التطبيق الاتصال ويطابق حالة الجلسة الحيّة بدل فقدان المعاملة أو تكرارها.',
      },
      {
        en: 'Charger map with Google Maps, and REST integration with Dio.',
        ar: 'خريطة الشواحن باستخدام Google Maps، والتكامل مع الواجهات البرمجية (REST) عبر Dio.',
      },
    ],
    architecture: {
      note: {
        en: 'The UI only renders state. Cubits own the charging session as a state machine; repositories hide whether data arrives over REST or as OCPP messages on the WebSocket.',
        ar: 'الواجهة تعرض الحالة فقط. تتولّى الـ Cubits جلسة الشحن كآلة حالات، وتُخفي الـ Repositories ما إذا كانت البيانات تصل عبر REST أو كرسائل OCPP على WebSocket.',
      },
      layers: [
        { name: { en: 'Presentation', ar: 'العرض' }, items: ['Charger map', 'Session setup', 'Live session', 'Wallet'] },
        { name: { en: 'State (Cubit)', ar: 'الحالة (Cubit)' }, items: ['Charging state machine', 'Billing & thresholds', 'Reconnect & reconcile'] },
        { name: { en: 'Data', ar: 'البيانات' }, items: ['Repositories', 'Dio (REST)', 'WebSocket (OCPP 1.6J)'] },
        { name: { en: 'Backend (built separately)', ar: 'الخادم (بُني بشكل منفصل)' }, items: ['REST API', 'OCPP central system', 'Chargers'] },
      ],
    },
    flow: {
      title: { en: 'Connector states the app follows', ar: 'حالات الموصل التي يتابعها التطبيق' },
      steps: ['Available', 'Preparing', 'Charging', 'Finishing'],
      branch: 'Faulted',
    },
    decisions: [
      {
        title: { en: 'Model the session as a state machine', ar: 'نمذجة الجلسة كآلة حالات' },
        body: {
          en: 'Each connector and transaction state is an explicit Cubit state, so the screens never guess what is happening, and every transition can be unit-tested on its own.',
          ar: 'كل حالة للموصل والمعاملة هي حالة Cubit صريحة، فلا تخمّن الشاشات ما يحدث، ويمكن اختبار كل انتقال على حدة.',
        },
      },
      {
        title: { en: 'Reconcile after a drop, never replay', ar: 'المطابقة بعد الانقطاع لا إعادة التشغيل' },
        body: {
          en: 'After a lost connection the app reconnects and reconciles with the live session rather than replaying what it thinks happened, which is what keeps a transaction from being lost or charged twice.',
          ar: 'بعد انقطاع الاتصال يعيد التطبيق الاتصال ويطابق حالته مع الجلسة الحيّة بدل إعادة تشغيل ما يظنّ أنه حدث، وهذا ما يمنع فقدان المعاملة أو احتسابها مرتين.',
        },
      },
      {
        title: { en: 'One meter, three ways to pay', ar: 'عدّاد واحد وثلاث طرق للدفع' },
        body: {
          en: 'Energy, spend and wallet sessions all run on the same live meter readings with automatic kWh-to-cost conversion, so stopping at the right threshold is one rule instead of three.',
          ar: 'جلسات الطاقة والمبلغ والمحفظة تعمل كلها على قراءات العدّاد نفسها مع تحويل تلقائي من kWh إلى التكلفة، فيصبح الإيقاف عند الحدّ الصحيح قاعدة واحدة بدل ثلاث.',
        },
      },
    ],
    testing: {
      stats: [
        { value: 'bloc_test', label: { en: 'Cubit state transitions', ar: 'انتقالات حالات Cubit' } },
        { value: 'Mockito', label: { en: 'OCPP message handlers', ar: 'معالِجات رسائل OCPP' } },
      ],
      notes: [
        {
          en: 'Unit tests cover the charging state machine and its failure paths, not just the happy path.',
          ar: 'تغطي اختبارات الوحدة آلة حالات الشحن ومسارات الفشل فيها، لا المسار الناجح فقط.',
        },
      ],
    },
    outcome: [
      {
        en: 'Live on the App Store and Play Store for the network’s launch with its first 10 chargers.',
        ar: 'منشور على App Store و Play Store مع إطلاق الشبكة بأول 10 شواحن.',
      },
    ],
    demo: true,
  },

  {
    id: 'tohfiti',
    summary: {
      en: 'An offline tajweed app for children built on the classical Tuhfat al-Atfal poem: lessons, quizzes, recitation audio, badges and daily reminders, fully in Arabic and right-to-left. Live on Google Play.',
      ar: 'تطبيق لتعليم أحكام التجويد للأطفال يعمل دون إنترنت، مبني على متن تحفة الأطفال: دروس واختبارات وتلاوات صوتية وأوسمة وتذكيرات يومية، بواجهة عربية كاملة من اليمين إلى اليسار. منشور على Google Play.',
    },
    facts: [
      { label: { en: 'Role', ar: 'الدور' }, value: { en: 'Software Engineer', ar: 'مهندس برمجيات' } },
      { label: { en: 'Platform', ar: 'المنصّة' }, value: { en: 'Android · Arabic RTL', ar: 'Android · عربي RTL' } },
      { label: { en: 'Status', ar: 'الحالة' }, value: { en: 'Live on Google Play (2026)', ar: 'منشور على Google Play (2026)' } },
      { label: { en: 'Core stack', ar: 'التقنيات' }, value: { en: 'Flutter · Cubit · get_it · Drift', ar: 'Flutter · Cubit · get_it · Drift' } },
    ],
    context: {
      en: 'Tajweed is traditionally learned by memorising the 61-verse Tuhfat al-Atfal poem with a teacher. The goal was an app a child can use alone and offline, turning each rule into a short lesson, a quiz and a recitation to listen to.',
      ar: 'يُتعلَّم التجويد تقليديًا بحفظ متن تحفة الأطفال (61 بيتًا) مع معلّم. كان الهدف تطبيقًا يستخدمه الطفل وحده ودون إنترنت، يحوّل كل حكم إلى درس قصير واختبار وتلاوة يستمع إليها.',
    },
    built: [
      {
        en: 'A curriculum of units, lessons and quizzes, with stars per topic, a review flow and quiz-attempt history.',
        ar: 'منهج من الوحدات والدروس والاختبارات، مع نجوم لكل موضوع ومسار للمراجعة وسجلّ لمحاولات الاختبار.',
      },
      {
        en: 'Eleven bundled recitation tracks for lessons, units and the full poem, playing offline.',
        ar: 'إحدى عشرة تلاوة صوتية مدمجة للدروس والوحدات والمتن كاملًا، تعمل دون إنترنت.',
      },
      {
        en: 'Achievement badges earned from progress and quiz history, each shown once when newly earned.',
        ar: 'أوسمة إنجاز تُكتسب من التقدّم وسجلّ الاختبارات، ويظهر كل وسام مرة واحدة عند اكتسابه.',
      },
      {
        en: 'Daily reminder notifications in the learner’s own time zone, favourites, and a simple / advanced display level.',
        ar: 'تذكيرات يومية بتوقيت المتعلّم نفسه، ومفضّلة، ومستوى عرض بسيط أو متقدّم.',
      },
    ],
    architecture: {
      note: {
        en: 'Feature-first Clean Architecture: 11 feature modules, each with its own data, domain and presentation layers, on top of 17 shared core modules. Dependencies are wired with get_it.',
        ar: 'معمارية Clean Architecture مقسّمة حسب الميزة: 11 وحدة ميزات لكلٍّ منها طبقات data و domain و presentation خاصة بها، فوق 17 وحدة أساسية مشتركة، مع ربط الاعتماديات عبر get_it.',
      },
      layers: [
        { name: { en: 'Presentation', ar: 'العرض' }, items: ['Pages & widgets', 'Feature Cubits', 'LessonCubit', 'RecordCubit'] },
        { name: { en: 'Domain', ar: 'المجال' }, items: ['Entities', 'Use cases', 'Repository interfaces'] },
        { name: { en: 'Data', ar: 'البيانات' }, items: ['Repository impls', 'Local data sources'] },
        { name: { en: 'On the device', ar: 'على الجهاز' }, items: ['Drift (SQLite)', 'shared_preferences', 'Bundled audio'] },
      ],
      side: { name: { en: 'Shared core', ar: 'الأساس المشترك' }, items: ['NavigationCubit', 'get_it DI', 'Achievements', 'Progress', 'Notifications', 'Theme'] },
    },
    decisions: [
      {
        title: { en: 'Navigation as state', ar: 'التنقّل كحالة' },
        body: {
          en: 'One app-wide NavigationCubit with go, tab and back over an explicit back-stack replaces route-based navigation, so every screen change is a plain state transition that tests can assert.',
          ar: 'يحلّ NavigationCubit واحد على مستوى التطبيق، بعمليات go و tab و back فوق مكدّس رجوع صريح، محلّ التنقّل بالمسارات، فيصبح كل تغيير للشاشة انتقال حالة بسيطًا يمكن للاختبارات التحقّق منه.',
        },
      },
      {
        title: { en: 'Offline by design', ar: 'دون إنترنت منذ التصميم' },
        body: {
          en: 'The app has no network dependency at all: content, audio, settings and progress live on the device, so it works in a classroom, a car or a phone without data.',
          ar: 'لا يعتمد التطبيق على الشبكة إطلاقًا: المحتوى والصوت والإعدادات والتقدّم كلها على الجهاز، فيعمل في الفصل أو السيارة أو على هاتف بلا باقة بيانات.',
        },
      },
      {
        title: { en: 'Seed before you celebrate', ar: 'التهيئة قبل الاحتفال' },
        body: {
          en: 'On the first run the badge check marks every badge already earned as seen, so installing an update never floods a child with old achievements; only new ones are celebrated.',
          ar: 'في أول تشغيل يُعلّم فحص الأوسمة كل وسام مكتسب مسبقًا كأنه شوهد، فلا يُغرق تحديثُ التطبيق الطفلَ بإنجازات قديمة، ويُحتفى بالجديدة فقط.',
        },
      },
      {
        title: { en: 'Fake the platform, test the logic', ar: 'محاكاة المنصّة واختبار المنطق' },
        body: {
          en: 'A custom audioplayers test harness and in-memory Drift databases let plugin-heavy code run as plain, fast unit tests.',
          ar: 'بيئة اختبار مخصّصة لـ audioplayers وقواعد بيانات Drift في الذاكرة تجعل الكود المعتمد على الإضافات يعمل كاختبارات وحدة سريعة وبسيطة.',
        },
      },
    ],
    testing: {
      stats: [
        { value: '94', label: { en: 'test files', ar: 'ملف اختبار' } },
        { value: '600+', label: { en: 'test cases', ar: 'حالة اختبار' } },
        { value: '91', label: { en: 'widget tests', ar: 'اختبار واجهة' } },
        { value: '47', label: { en: 'bloc tests', ar: 'اختبار bloc' } },
      ],
      notes: [
        {
          en: 'Tools: bloc_test, mocktail and fake_async; time-based logic such as the recording timer is tested by advancing a fake clock.',
          ar: 'الأدوات: bloc_test و mocktail و fake_async؛ ويُختبر المنطق المعتمد على الوقت، كمؤقّت التسجيل، بتقديم ساعة وهمية.',
        },
      ],
    },
    outcome: [
      {
        en: 'Live on Google Play, working fully offline with a complete Arabic right-to-left interface.',
        ar: 'منشور على Google Play، ويعمل دون إنترنت بالكامل بواجهة عربية كاملة من اليمين إلى اليسار.',
      },
    ],
    code: true,
  },
]

export const findCaseStudy = (id: string | null) => caseStudies.find((c) => c.id === id)
