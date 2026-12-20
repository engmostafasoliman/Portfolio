// ── Web work data (single source of truth) ──────────────────────────────────
// Production websites, shown in a separate (lighter) section from the apps.
export type WebProject = {
  id: string
  /** Display domain, e.g. 'futuregulf.ae'. */
  name: string
  url: string
  description?: string
  tags: string[]
  /** Full-page screenshot (relative to public/), shown scrolling inside a browser frame. */
  image?: string
  /** Arabic version: its URL and full-page screenshot (bilingual sites only). */
  arUrl?: string
  arImage?: string
  /** Arabic description, used when the site is in Arabic. */
  ar?: { description: string }
}

/**
 * Production websites built and deployed for Al Manarah Holding Group (and its
 * group companies) with
 * Next.js 15 — SEO + Google Search Console setup, deployed via cPanel.
 */
export const webWork: WebProject[] = [
  {
    id: 'almanaraholding',
    name: 'almanaraholding.ae',
    url: 'https://almanaraholding.ae/en/',
    description:
      'Bilingual (AR/EN, full RTL) corporate site for the parent holding group — 16 subsidiaries across contracting, fit-out, IT, automotive, manufacturing, and services, with company, sector, and project pages.',
    tags: ['Next.js 15', 'AR/EN', 'RTL', 'SEO'],
    image: 'images/web/almanaraholding.jpg',
    arUrl: 'https://almanaraholding.ae/ar/',
    arImage: 'images/web/almanaraholding-ar.jpg',
    ar: { description: 'موقع مؤسسي ثنائي اللغة (عربي/إنجليزي مع دعم كامل للكتابة من اليمين إلى اليسار) للمجموعة القابضة الأم: 16 شركة تابعة في المقاولات والتشطيبات وتقنية المعلومات والسيارات والتصنيع والخدمات، مع صفحات للشركات والقطاعات والمشاريع.' },
  },
  {
    id: 'diamondsword',
    name: 'diamondsword.ae',
    url: 'https://diamondsword.ae/',
    description:
      'Bilingual (AR/EN, full RTL) corporate site for a furniture and fit-out contractor — selected projects across healthcare, government, workplace, leisure, education, and hospitality sectors.',
    tags: ['Next.js 15', 'AR/EN', 'RTL', 'SEO'],
    image: 'images/web/diamondsword.jpg',
    arUrl: 'https://diamondsword.ae/ar/',
    arImage: 'images/web/diamondsword-ar.jpg',
    ar: { description: 'موقع مؤسسي ثنائي اللغة (عربي/إنجليزي مع دعم كامل لـ RTL) لشركة مقاولات أثاث وتشطيبات داخلية، يعرض مشاريع مختارة في قطاعات الرعاية الصحية والحكومة وبيئات العمل والترفيه والتعليم والضيافة.' },
  },
  {
    id: 'easytouch',
    name: 'easytouchuae.ae',
    url: 'https://easytouchuae.ae/',
    description:
      'Corporate site for a smart-technology systems integrator — AV, IT infrastructure, data centres and ELV/security, plus interactive touch screens and EV charging stations.',
    tags: ['Next.js 15', 'SEO'],
    image: 'images/web/easytouch.jpg',
    ar: { description: 'موقع مؤسسي لشركة تكامل أنظمة تقنية ذكية: أنظمة الصوت والصورة، والبنية التحتية لتقنية المعلومات، ومراكز البيانات، والأنظمة منخفضة الجهد والأمن، إضافة إلى الشاشات التفاعلية ومحطات شحن السيارات الكهربائية.' },
  },
  {
    id: 'futuregulf',
    name: 'futuregulf.ae',
    url: 'https://futuregulf.ae/en/',
    description:
      'Bilingual (AR/EN, full RTL) site for a carpets and flooring supplier — product ranges and custom-design enquiries.',
    tags: ['Next.js 15', 'AR/EN', 'RTL', 'SEO'],
    image: 'images/web/futuregulf.jpg',
    arUrl: 'https://futuregulf.ae/ar/',
    arImage: 'images/web/futuregulf-ar.jpg',
    ar: { description: 'موقع ثنائي اللغة (عربي/إنجليزي مع دعم كامل لـ RTL) لمورّد سجّاد وأرضيات، يعرض مجموعات المنتجات وطلبات التصاميم المخصّصة.' },
  },
  {
    id: 'dyfmotors',
    name: 'dyfmotors.ae',
    url: 'https://dyfmotors.ae/',
    description:
      'Corporate site for a heavy-equipment and construction-logistics supplier — product categories and quote requests.',
    tags: ['Next.js 15', 'SEO'],
    image: 'images/web/dyfmotors.jpg',
    ar: { description: 'موقع مؤسسي لمورّد معدّات ثقيلة وخدمات لوجستية للإنشاءات، يعرض فئات المنتجات وطلبات عروض الأسعار.' },
  },
  {
    id: 'commercialoxford',
    name: 'commercialoxforduae.ae',
    url: 'https://commercialoxforduae.ae/',
    description:
      'Site for a commercial kitchen and food-service equipment supplier — supply, installation, and commissioning across the UAE.',
    tags: ['Next.js 15', 'SEO'],
    image: 'images/web/commercialoxford.jpg',
    ar: { description: 'موقع لمورّد معدّات المطابخ التجارية وخدمات الأغذية: التوريد والتركيب والتشغيل في جميع أنحاء الإمارات.' },
  },
  {
    id: 'westernbeach',
    name: 'westernbeach.ae',
    url: 'https://westernbeach.ae/en/',
    description:
      'Corporate site for a general contracting firm — services across construction, landscaping, infrastructure, and facility management.',
    tags: ['Next.js 15', 'SEO'],
    image: 'images/web/westernbeach.jpg',
    ar: { description: 'موقع مؤسسي لشركة مقاولات عامة، يعرض خدماتها في الإنشاءات وتنسيق الحدائق والبنية التحتية وإدارة المرافق.' },
  },
]
