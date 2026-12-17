// ── Skills data (single source of truth) ────────────────────────────────────
// Grouped skill chips; the Skills section renders one card per group.
export type SkillGroup = {
  category: string
  items: string[]
  /** Arabic category name (and items, when they differ), used in Arabic. */
  ar?: { category: string; items?: string[] }
}

export const skills: SkillGroup[] = [
  {
    category: 'Mobile',
    items: [
      'Flutter',
      'Dart',
      'App Store & Play Store publishing',
      'CI/CD (Fastlane, Codemagic, GitHub Actions)',
    ],
    ar: { category: 'الموبايل', items: ['Flutter', 'Dart', 'النشر على App Store و Play Store', 'CI/CD (Fastlane, Codemagic, GitHub Actions)'] },
  },
  {
    category: 'Architecture & State',
    items: ['Clean Architecture', 'MVVM', 'MVC', 'Bloc', 'Cubit', 'Riverpod', 'GetX'],
    ar: { category: 'المعمارية وإدارة الحالة' },
  },
  {
    category: 'Testing',
    items: ['flutter_test', 'bloc_test', 'Mockito', 'TDD'],
    ar: { category: 'الاختبارات' },
  },
  {
    category: 'APIs & Real-Time',
    items: ['REST', 'Dio', 'Retrofit', 'WebSocket', 'Socket.IO', 'OCPP'],
    ar: { category: 'الواجهات البرمجية والاتصال اللحظي' },
  },
  {
    category: 'Storage',
    items: ['Hive', 'SQLite', 'GetStorage', 'Shared Preferences', 'Firebase'],
    ar: { category: 'التخزين' },
  },
  {
    category: 'Web & Backend (AI-assisted)',
    items: ['Next.js 15', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
    ar: { category: 'الويب والخوادم (بمساعدة الذكاء الاصطناعي)' },
  },
  {
    category: 'Tools',
    items: ['Git', 'GitHub', 'Figma', 'Android Studio', 'Xcode'],
    ar: { category: 'الأدوات' },
  },
]
