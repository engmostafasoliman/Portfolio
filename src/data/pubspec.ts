// ── Skills as pubspec.yaml ──────────────────────────────────────────────────
// The lines of the playful `pubspec.yaml` shown in the Skills section. Package
// names are ones used in the apps (checked against their real pubspecs);
// `uses` lists the project ids (data/projects.ts) that use a line, and `web`
// marks the AI-assisted MERN lines (used across the group's websites).
// The `version:` line is computed from CAREER_START (years.months of experience).

export type PubspecLine = { text: string; uses?: string[]; web?: boolean }

/** First professional role (Esmos Tech, Feb 2023). Month is 0-based. */
export const CAREER_START = { year: 2023, month: 1 }

export function careerVersion(now = new Date()) {
  const months = (now.getFullYear() - CAREER_START.year) * 12 + now.getMonth() - CAREER_START.month
  const years = Math.floor(months / 12)
  const rest = months % 12
  return { version: `${years}.${rest}.0`, years, months: rest }
}

const L = (text: string, uses?: string[]): PubspecLine => ({ text, uses })
const W = (text: string): PubspecLine => ({ text, web: true })

export const pubspecLines = (version: string, years: number, months: number): PubspecLine[] => [
  L('name: mostafa_soliman'),
  L('description: Flutter specialist · AI-assisted full-stack (MERN)'),
  L(`version: ${version}  # ${years} years, ${months} months in production`),
  L(''),
  L('environment:'),
  L("  sdk: '>=3.0.0 <4.0.0'"),
  L(''),
  L('dependencies:'),
  L('  flutter:'),
  L('    sdk: flutter'),
  L(''),
  L('  # Architecture & state  (Clean Architecture · MVVM · MVC)'),
  L('  flutter_bloc:          # Bloc · Cubit', ['easy-touch-ev', 'tohfiti', 'gitmind', 'ai-fitness-nutrition', 'smart-greenhouse', 'quarak-qr']),
  L('  flutter_riverpod:', ['whiteboard']),
  L('  get:                   # GetX', ['innvii-rent']),
  L('  get_it:                # dependency injection', ['tohfiti']),
  L('  freezed_annotation:    # union states', ['quarak-qr']),
  L(''),
  L('  # Networking & real-time'),
  L('  dio:', ['easy-touch-ev', 'ai-fitness-nutrition']),
  L('  http:', ['innvii-rent']),
  L('  retrofit:'),
  L('  # WebSocket + OCPP 1.6J charging flow', ['easy-touch-ev']),
  L('  socket_io_client:', ['smart-greenhouse']),
  L(''),
  L('  # Storage (offline-first)'),
  L('  hive:', ['whiteboard']),
  L('  drift:                 # SQLite', ['tohfiti']),
  L('  sqflite:', ['gitmind']),
  L('  get_storage:', ['innvii-rent']),
  L('  shared_preferences:', ['tohfiti']),
  L('  firebase_auth:', ['gitmind']),
  L(''),
  L('  # Platform'),
  L('  google_maps_flutter:', ['easy-touch-ev']),
  L('  audioplayers:', ['tohfiti']),
  L('  flutter_local_notifications:', ['tohfiti']),
  L('  mobile_scanner:', ['quarak-qr']),
  L(''),
  L('dev_dependencies:'),
  L('  flutter_test:'),
  L('    sdk: flutter'),
  L('  bloc_test:', ['easy-touch-ev', 'tohfiti', 'quarak-qr']),
  L('  mockito:', ['easy-touch-ev']),
  L('  mocktail:', ['tohfiti']),
  L('  fake_async:', ['tohfiti']),
  L(''),
  L('# Shipping: App Store · Play Store · Fastlane · Codemagic · GitHub Actions'),
  L(''),
  L('# Not a Flutter package, but part of the stack.'),
  W('web:                    # AI-assisted (Claude Code, Cursor)'),
  W('  next: 15'),
  W('  react:'),
  W('  typescript:'),
  W('  tailwindcss:'),
  W('  node:'),
  W('  express:'),
  W('  mongodb:'),
]
