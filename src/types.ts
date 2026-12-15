export interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  initials: string;
  avatarColor: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface MethodPhase {
  number: string;
  title: string;
  tag: string;
  description: string;
  example: string;
  iconName: string;
}

export type AnnouncementType = 'Gratuito' | 'Evento' | 'Convocatoria' | 'Anuncio';

export interface AnnouncementCta {
  label: string;
  href: string;
}

export interface Announcement {
  id: string;
  slug: string;
  type: AnnouncementType;
  date: string;
  title: string;
  description: string;
  meta: string;
  image?: string;
  video?: string;
  cta?: AnnouncementCta | null;
  featured?: boolean;
  published?: boolean;
  expiresAt?: string;
}

/** Slide del hero de portada. Seccion independiente de Announcement. */
export interface HeroSlide {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  imageHeroDesktop: string;
  imageHeroMobile: string;
  imageHeroMobileTall: string;
}

export interface ProgramInfo {
  key: string;
  title: string;
  description: string;
  tagline: string;
  image: string;
  route: string;
  tone: string;
}

export interface PackageInfo {
  id: string;
  title: string;
  audience: string;
  description: string;
  benefits: string[];
  tone: string;
  symbol: string;
  image?: string;
}

export type MathPackage = PackageInfo;

export type SummerAccent = 'amber' | 'magenta' | 'purple' | 'teal';

export interface SummerShift {
  id: 'manana' | 'tarde';
  label: string;
  time: string;
}

export interface SummerGroup {
  id: string;
  shortLabel: string;
  title: string;
  stage: 'Primaria' | 'Secundaria';
  days: string;
  shifts: SummerShift[];
  summary: string;
  highlights: string[];
  iconName: 'Rocket' | 'BookOpen' | 'Laptop' | 'Atom';
  accent: SummerAccent;
}

export interface SummerIncludeItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  iconName: 'Atom' | 'Users' | 'FileCheck2';
  accent: SummerAccent;
}

export interface SummerBenefitItem {
  id: string;
  partner: string;
  headline: string;
  discountBadge: string;
  description: string;
  accent: SummerAccent;
}

export interface SummerFlyer {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
}

export interface SummerCampMeta {
  campName: string;
  badge: string;
  startDate: string;
  duration: string;
  maxStudents: number;
  presalePrice: string;
  regularPrice: string;
  savingsLabel: string;
  presaleDeadline: string;
  timezoneNote: string;
}
