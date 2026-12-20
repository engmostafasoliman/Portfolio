// ── Site profile (single source of truth) ───────────────────────────────────
// Edit this file to change the name, tagline, about text, contact links, and CV
// path. Components read from `profile` — these values are never hard-coded in JSX.
export type Profile = {
  name: string
  role: string
  tagline: string
  location: string
  relocation: string
  email: string
  /** WhatsApp number in international format, digits only after the + (used for wa.me links). */
  whatsapp: string
  about: string
  photo: string
  /** Path relative to public/ — resolved through asset() at render time. */
  cv: string
  links: {
    linkedin: string
    github: string
  }
  /** Arabic versions of the text fields (used when the site is in Arabic). */
  ar: Pick<Profile, 'name' | 'role' | 'tagline' | 'location' | 'relocation' | 'about'>
}

export const profile: Profile = {
  name: 'Mostafa Soliman',
  role: 'Software Engineer — Flutter & AI-assisted full-stack (MERN)',
  tagline:
    'Flutter specialist with nearly 4 years shipping real-time mobile apps — including the OCPP driver app for an Abu Dhabi EV charging network, one of four live on the App Store & Play Store. I also own the web side, with AI-assisted development on the MERN stack.',
  location: 'Abu Dhabi, UAE',
  relocation: 'Open to relocation',
  email: 'devmostafasoliman@gmail.com',
  whatsapp: '+971507527265',
  about:
    "I'm a Flutter developer based in Abu Dhabi with nearly 4 years building and shipping production apps. I work with Clean Architecture and Bloc/Cubit, handle real-time features over WebSocket and OCPP, and cover the critical paths with bloc_test and Mockito. Claude Code and Cursor are part of my daily workflow. At Al Manarah Holding I now own both sides: Flutter apps written hands-on, and the group's websites built on the MERN stack with TypeScript through AI-assisted development — I own the requirements, architecture, code review, testing and deployment.",
  photo: 'me-pic.webp',
  cv: 'cv.pdf',
  links: {
    linkedin: 'https://www.linkedin.com/in/mostafa-elsayed-690148195/',
    github: 'https://github.com/engmostafasoliman',
  },
  ar: {
    name: 'مصطفى سليمان',
    role: 'مهندس برمجيات — Flutter وتطوير شامل (MERN) بمساعدة الذكاء الاصطناعي',
    tagline:
      'متخصّص في Flutter بخبرة تقارب 4 سنوات في بناء تطبيقات موبايل لحظية، منها تطبيق السائقين المبني على بروتوكول OCPP لشبكة شحن سيارات كهربائية في أبوظبي، وهو واحد من أربعة تطبيقات منشورة على App Store و Play Store. وأتولّى أيضًا جانب الويب بتطوير على مكدّس MERN بمساعدة الذكاء الاصطناعي.',
    location: 'أبوظبي، الإمارات',
    relocation: 'مستعد للانتقال',
    about:
      'أنا مطوّر Flutter مقيم في أبوظبي، بخبرة تقارب 4 سنوات في بناء تطبيقات إنتاجية ونشرها. أعمل بمعمارية Clean Architecture مع Bloc/Cubit، وأبني الميزات اللحظية عبر WebSocket وبروتوكول OCPP، وأغطّي المسارات الحرجة باختبارات bloc_test و Mockito. أستخدم Claude Code و Cursor في عملي اليومي، وأتولّى حاليًا في مجموعة المنارة القابضة الجانبين معًا: تطبيقات Flutter أكتبها بنفسي، ومواقع المجموعة على مكدّس MERN مع TypeScript بتطوير بمساعدة الذكاء الاصطناعي، وأتحمّل المتطلبات والمعمارية ومراجعة الكود والاختبار والنشر.',
  },
}
