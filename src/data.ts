import {
  Testimonial,
  FaqItem,
  MethodPhase,
  Announcement,
  HeroSlide,
  ProgramInfo,
  PackageInfo,
  SummerCampMeta,
  SummerGroup,
  SummerIncludeItem,
  SummerBenefitItem,
  SummerFlyer,
} from './types';
import { WHATSAPP_DISPLAY } from './site';

export const PROGRAMS: ProgramInfo[] = [
  {
    key: 'ciclo-de-verano-2027',
    title: 'Ciclo de Verano 2027',
    description:
      'Campamento Virtual Matemática STEAM de 7 semanas con grupos reducidos por grado, 4 talleres STEAM extracurriculares, refuerzo semanal de Gramática y beneficios exclusivos para toda la familia.',
    tagline: 'Inicio 11 de enero · Vacaciones que también inspiran.',
    image: 'assets/programas/ciclo_verano.webp',
    route: '/programas/ciclo-de-verano-2027',
    tone: 'from-[#FFB600] to-[#FE007A]',
  },
  {
    key: 'ciclo-escolar',
    title: 'Ciclo Escolar',
    description:
      'Un programa de acompañamiento académico durante el año escolar para fortalecer conocimientos, desarrollar habilidades y aprender de manera activa a través de Matemática, Comunicación y experiencias STEAM.',
    tagline: 'Aprender durante todo el año.',
    image: 'assets/programas/ciclo_escolar.webp',
    route: '/programas/ciclo-escolar',
    tone: 'from-[#4705ED] to-[#00E19B]',
  },
  {
    key: 'clases-one-to-one',
    title: 'Clases One to One',
    description:
      'Clases personalizadas diseñadas según las necesidades, objetivos y ritmo de cada estudiante. Un acompañamiento cercano para reforzar, nivelar o profundizar sus aprendizajes.',
    tagline: 'Un aprendizaje a su medida.',
    image: 'assets/programas/one2one.webp',
    route: '/programas/clases-one-to-one',
    tone: 'from-[#FE007A] to-[#4705ED]',
  },
  {
    key: 'conversation',
    title: 'Conversation Class',
    description:
      'Un espacio para practicar inglés de forma dinámica y natural, desarrollando fluidez, confianza y habilidades de comunicación a través de conversaciones, juegos y actividades.',
    tagline: 'Speak. Connect. Have fun.',
    image: 'assets/programas/conversation.webp',
    route: '/programas/conversation-class',
    tone: 'from-[#00E19B] to-[#4705ED]',
  },
];

export const MATH_PACKAGES: PackageInfo[] = [
  {
    id: 'refuerzo-escolar',
    title: 'Refuerzo Escolar',
    audience: 'Estudiantes de primaria y secundaria',
    description:
      'Ideal para estudiantes que necesitan reforzar sus bases en Matemática y desarrollar una mejor comprensión de los temas escolares.',
    benefits: [
      'Fortalecer sus conocimientos.',
      'Mejorar su comprensión de los temas escolares.',
      'Ganar confianza en su aprendizaje.',
    ],
    tone: 'from-[#4705ED] to-[#00E19B]',
    symbol: '√x',
    image: 'assets/programas/refuerzo_escolar.png',
  },
  {
    id: 'adelanto-intermedio',
    title: 'Adelanto Intermedio Escolar',
    audience: 'Estudiantes de secundaria',
    description:
      'Diseñado para estudiantes que desean adelantarse a los temas del colegio y seguir avanzando en Matemática desde casa.',
    benefits: [
      'Explorar nuevos contenidos.',
      'Adelantarse a los temas del colegio.',
      'Prepararse para nuevos desafíos escolares.',
    ],
    tone: 'from-[#FE007A] to-[#4705ED]',
    symbol: 'x²',
    image: 'assets/programas/adelanto_intermedio.png',
  },
  {
    id: 'adelanto-avanzado',
    title: 'Adelanto Avanzado Escolar',
    audience: 'Estudiantes que buscan un nivel preuniversitario',
    description:
      'Una propuesta de mayor nivel para estudiantes que quieren acercarse a las exigencias de la preparación preuniversitaria y ampliar sus conocimientos en Matemática.',
    benefits: [
      'Desarrollar un nivel superior en Matemática.',
      'Prepararse para la etapa preuniversitaria.',
      'Ampliar sus posibilidades académicas.',
    ],
    tone: 'from-[#FFB600] to-[#FE007A]',
    symbol: '∑',
    image: 'assets/programas/adelanto_avanzado.png',
  },
];

export const SUMMER_CAMP_META: SummerCampMeta = {
  campName: 'Summer Camp 2027',
  badge: 'Campamento Virtual · Matemática STEAM',
  startDate: '11 de enero',
  duration: '7 semanas',
  maxStudents: 8,
  presalePrice: 'S/. 499',
  regularPrice: 'S/. 599',
  savingsLabel: 'Ahorra S/. 100',
  presaleDeadline: 'Preventa hasta el 20 dic.',
  timezoneNote: 'Hora Perú (UTC-5)',
};

export const SUMMER_GROUPS: SummerGroup[] = [
  {
    id: 'primaria-3-4',
    shortLabel: '3.º y 4.º Primaria',
    title: '3.º y 4.º de Primaria',
    stage: 'Primaria',
    days: 'Lunes, miércoles y viernes',
    shifts: [{ id: 'manana', label: 'Turno mañana', time: '10:00 a. m. – 12:00 p. m.' }],
    summary:
      'Fortalece bases matemáticas con retos visuales, juegos lógicos y proyectos STEAM guiados paso a paso.',
    highlights: [
      'Clases 100% en vivo durante 7 semanas (inicio 11 de enero).',
      'Grupos reducidos de máximo 8 estudiantes por clase.',
      '4 talleres STEAM extracurriculares + 1 sesión semanal de Gramática.',
    ],
    iconName: 'Rocket',
    accent: 'amber',
  },
  {
    id: 'primaria-5-6',
    shortLabel: '5.º y 6.º Primaria',
    title: '5.º y 6.º de Primaria',
    stage: 'Primaria',
    days: 'Lunes, miércoles y viernes',
    shifts: [
      { id: 'manana', label: 'Turno mañana', time: '10:00 a. m. – 12:00 p. m.' },
      { id: 'tarde', label: 'Turno tarde', time: '4:00 p. m. – 6:00 p. m.' },
    ],
    summary:
      'Consolida el razonamiento matemático para la transición a secundaria con opción de turno mañana o tarde.',
    highlights: [
      'Elige entre turno mañana o turno tarde según la rutina familiar.',
      'Grupos reducidos de máximo 8 estudiantes por clase.',
      '4 talleres STEAM extracurriculares + 1 sesión semanal de Gramática.',
    ],
    iconName: 'BookOpen',
    accent: 'magenta',
  },
  {
    id: 'secundaria-1-2',
    shortLabel: '1.º y 2.º Secundaria',
    title: '1.º y 2.º de Secundaria',
    stage: 'Secundaria',
    days: 'Martes, jueves y viernes',
    shifts: [
      { id: 'manana', label: 'Turno mañana', time: '10:00 a. m. – 12:00 p. m.' },
      { id: 'tarde', label: 'Turno tarde', time: '5:00 p. m. – 7:00 p. m.' },
    ],
    summary:
      'Desarrolla pensamiento analítico, resolución de problemas y creatividad tecnológica en turno mañana o tarde.',
    highlights: [
      'Dos opciones de horario (mañana o tarde) en clases 100% en vivo.',
      'Grupos reducidos de máximo 8 estudiantes por clase.',
      '4 talleres STEAM extracurriculares + 1 sesión semanal de Gramática.',
    ],
    iconName: 'Laptop',
    accent: 'purple',
  },
  {
    id: 'secundaria-3-5',
    shortLabel: '3.º a 5.º Secundaria',
    title: '3.º a 5.º de Secundaria',
    stage: 'Secundaria',
    days: 'Martes, jueves y viernes',
    shifts: [{ id: 'manana', label: 'Turno mañana', time: '10:00 a. m. – 12:00 p. m.' }],
    summary:
      'Profundiza en matemática de mayor rigor, modelado y retos científicos que preparan para la etapa preuniversitaria.',
    highlights: [
      '7 semanas de entrenamiento matemático y proyectos STEAM aplicados.',
      'Grupos reducidos de máximo 8 estudiantes por clase.',
      '4 talleres STEAM extracurriculares + 1 sesión semanal de Gramática.',
    ],
    iconName: 'Atom',
    accent: 'teal',
  },
];

export const SUMMER_INCLUDES: SummerIncludeItem[] = [
  {
    id: 'experiencias-steam',
    title: 'Experiencias STEAM',
    badge: '4 talleres extracurriculares',
    description:
      '4 talleres STEAM extracurriculares en Ciencia, Tecnología, Ingeniería, Arte y Matemática.',
    iconName: 'Atom',
    accent: 'purple',
  },
  {
    id: 'aprendizaje-personalizado',
    title: 'Aprendizaje personalizado',
    badge: 'Máx. 8 estudiantes',
    description:
      'Grupos reducidos de máximo 8 estudiantes por clase para acompañar el ritmo real de cada alumno.',
    iconName: 'Users',
    accent: 'amber',
  },
  {
    id: 'refuerzo-academico',
    title: 'Refuerzo académico',
    badge: '1 sesión semanal',
    description:
      '1 sesión grupal semanal de Gramática incluida dentro del paquete de clases.',
    iconName: 'FileCheck2',
    accent: 'teal',
  },
];

export const SUMMER_BENEFITS: SummerBenefitItem[] = [
  {
    id: 'interactua',
    partner: 'InterActúa',
    headline: 'Bienestar emocional para toda la familia.',
    discountBadge: '10% de descuento',
    description: 'Obtén 10% de descuento en consultas y terapias psicológicas.',
    accent: 'magenta',
  },
  {
    id: 'michigan-english',
    partner: 'Michigan English Center',
    headline: '¡El inglés abre nuevas oportunidades!',
    discountBadge: 'Hasta 70% de descuento',
    description:
      'Hasta 70% de descuento en cursos de inglés durante 10 meses para alumnos y padres de familia.',
    accent: 'purple',
  },
  {
    id: 'velora-patinaje',
    partner: 'Vélora Patinaje Artístico',
    headline: '¡Descubre tu pasión sobre ruedas!',
    discountBadge: 'Descuentos exclusivos',
    description:
      'Descuentos exclusivos en clases de patinaje artístico para alumnos y padres de familia.',
    accent: 'teal',
  },
];

export const SUMMER_FLYERS: SummerFlyer[] = [
  {
    id: 'grupos',
    title: 'Grupos y horarios',
    subtitle: '4 grupos por grado, turnos, duración y tarifa de preventa',
    image: 'assets/programas/verano_2027/Verano_Grupos.jpeg',
    alt: 'Flyer oficial de grupos y horarios del Campamento Virtual Matemática STEAM Verano 2027',
  },
  {
    id: 'talleres',
    title: 'Qué incluye tu paquete',
    subtitle: '4 talleres STEAM, grupos de máx. 8 y refuerzo de Gramática',
    image: 'assets/programas/verano_2027/Verano_talleres.jpeg',
    alt: 'Flyer oficial de experiencias STEAM y refuerzo académico del Verano 2027',
  },
  {
    id: 'beneficios',
    title: 'Beneficios de comunidad',
    subtitle: 'Alianzas con InterActúa, Michigan English Center y Vélora',
    image: 'assets/programas/verano_2027/Verano_beneficios.jpeg',
    alt: 'Flyer oficial de beneficios de comunidad del Verano 2027',
  },
];

export const SUMMER_PACKAGES: PackageInfo[] = [
  {
    id: 'verano-exploradores',
    title: 'Exploradores',
    audience: 'Estudiantes de 6 a 8 años',
    description:
      'Un verano para descubrir el mundo a través del juego, la experimentación y la creatividad, fortaleciendo las bases del aprendizaje.',
    benefits: [
      'Aprender jugando y experimentando.',
      'Despertar la curiosidad y la creatividad.',
      'Desarrollar habilidades para el nuevo año.',
    ],
    tone: 'from-[#FFB600] to-[#FE007A]',
    symbol: '★',
  },
  {
    id: 'verano-creadores',
    title: 'Creadores',
    audience: 'Estudiantes de 9 a 11 años',
    description:
      'Una experiencia para imaginar, construir y resolver retos combinando tecnología, arte y proyectos que despiertan la innovación.',
    benefits: [
      'Crear proyectos propios.',
      'Explorar tecnología y STEAM.',
      'Fortalecer el trabajo en equipo.',
    ],
    tone: 'from-[#FE007A] to-[#4705ED]',
    symbol: '▲',
  },
  {
    id: 'verano-innovadores',
    title: 'Innovadores',
    audience: 'Estudiantes de 12 a 15 años',
    description:
      'Un espacio para llevar sus ideas más lejos, desarrollando pensamiento crítico, autonomía y habilidades para los nuevos desafíos.',
    benefits: [
      'Desarrollar pensamiento crítico.',
      'Impulsar la autonomía y la iniciativa.',
      'Prepararse para los retos del nuevo año.',
    ],
    tone: 'from-[#4705ED] to-[#00E19B]',
    symbol: '◆',
  },
];

export const METHOD_PHASES: MethodPhase[] = [
  {
    number: '01',
    title: 'Explorar',
    tag: 'Preguntas Intrigantes',
    description: 'Planteamiento de preguntas desafiantes, retos del mundo real y observación analítica de fenómenos de la vida cotidiana.',
    example: '¿Por qué los puentes usan triángulos y no cuadrados? ¿Cómo calcula un satélite su órbita?',
    iconName: 'Compass'
  },
  {
    number: '02',
    title: 'Comprender',
    tag: 'Fundamentos Vivos',
    description: 'Desglose de conceptos científicos y matemáticos. Conectamos la teoría formal con la intuición lógica natural del estudiante.',
    example: 'Desarmamos la fórmula matemática en bloques visuales comprensibles antes de resolver.',
    iconName: 'BookOpen'
  },
  {
    number: '03',
    title: 'Experimentar',
    tag: 'Laboratorio Seguro',
    description: 'Prueba y error sistemático en simuladores virtuales, líneas de código y prototipos digitales sin penalizar el fallo.',
    example: 'Alteramos variables en un simulador de física y observamos qué ocurre en tiempo real.',
    iconName: 'FlaskConical'
  },
  {
    number: '04',
    title: 'Crear',
    tag: 'Construcción Real',
    description: 'Materialización de soluciones: diseño de videojuegos propios, prototipos 3D y demostraciones de ingeniería funcionales.',
    example: 'El estudiante codifica su videojuego completo o diseña una pieza mecánica personalizada.',
    iconName: 'Code2'
  },
  {
    number: '05',
    title: 'Compartir',
    tag: 'Liderazgo & Voz',
    description: 'Exposición ante compañeros, mentores y familias. Retroalimentación constructiva para consolidar la autoestima comunicativa.',
    example: 'Cada alumno expone su solución en 3 minutos, respondiendo dudas de sus compañeros.',
    iconName: 'Share2'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Mariana Rivas',
    role: 'Madre de Mateo (5to de Primaria)',
    text: '"Mi hijo de 10 años le tenía pánico a las matemáticas en el colegio. Tras dos meses en AP Education, no solo subió sus notas a nivel destacado, sino que ahora me pide que le compre libros de acertijos lógicos. El cambio de mentalidad ha sido extraordinario."',
    rating: 5,
    initials: 'MR',
    avatarColor: 'bg-brand-magenta/20 text-brand-magenta'
  },
  {
    id: '2',
    name: 'Joaquín Silva (14 años)',
    role: 'Estudiante de Secundaria',
    text: '"Entré al taller de Programación y luego al AP LAB. Lo que más me gusta es que la profesora Azahalia nos deja crear nuestros propios proyectos sin presionarnos con exámenes tediosos. Desarrollé mi primer videojuego y lo presenté ante mis amigos."',
    rating: 5,
    initials: 'JS',
    avatarColor: 'bg-brand-purple/20 text-brand-purple dark:text-brand-teal'
  },
  {
    id: '3',
    name: 'Luis Gonzalo Paredes',
    role: 'Padre de Luciana (4to de Secundaria)',
    text: '"El acompañamiento de comunicación y oratoria transformó por completo la timidez de mi hija. Ahora expone con seguridad en el colegio, redacta ensayos coherentes y tiene metas claras para su futura carrera universitaria."',
    rating: 5,
    initials: 'LG',
    avatarColor: 'bg-brand-teal/20 text-brand-teal'
  },
  {
    id: '4',
    name: 'Dra. Carmen Salazar',
    role: 'Madre de Gabriel y Valentina',
    text: '"Buscaba un espacio donde mis hijos no solo recibieran clases, sino que aprendieran a pensar por sí mismos. En AP Education encontraron una comunidad cálida, rigurosa y con mentores apasionados por la ciencia."',
    rating: 5,
    initials: 'CS',
    avatarColor: 'bg-brand-amber/20 text-brand-amber'
  }
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿Cómo funcionan las clases online?',
    category: 'Metodología',
    answer: 'Nuestras clases son 100% en vivo a través de videoconferencias interactivas con pizarras digitales colaborativas, simuladores en tiempo real y retroalimentación personalizada constante. No son videos pregrabados pasivos: el estudiante conversa, consulta dudas y programa activamente durante cada sesión junto a su mentor.'
  },
  {
    id: 'faq-2',
    question: '¿A partir de qué edad pueden participar los estudiantes?',
    category: 'Admisión',
    answer: 'Recibimos estudiantes desde los 7 años en adelante. Contamos con programas diferenciados y graduados pedagógicamente: Primaria (7 a 11 años), Secundaria (12 a 17 años), Jóvenes preuniversitarios y talleres formativos especializados para docentes.'
  },
  {
    id: 'faq-3',
    question: '¿Cuál es el tamaño de los grupos de estudio?',
    category: 'Metodología',
    answer: 'Para garantizar la máxima calidad y personalización, nuestros grupos son reducidos, con un máximo de 6 a 8 alumnos por sala virtual. De esta forma, el docente mentor conoce a cada estudiante por su nombre, comprende su estilo de razonamiento y le brinda retroalimentación individual.'
  },
  {
    id: 'faq-4',
    question: '¿Qué requisitos técnicos necesito para empezar?',
    category: 'Técnico',
    answer: 'Solo necesitas una computadora de escritorio o laptop con conexión a internet estable, cámara y micrófono funcionales, y el navegador Google Chrome actualizado. No requieres comprar licencias costosas de software: trabajamos con plataformas educativas en la nube y herramientas de código abierto.'
  },
  {
    id: 'faq-5',
    question: '¿Cómo es el proceso de inscripción y cuáles son los métodos de pago?',
    category: 'Inscripción',
    answer: `El proceso es muy ágil: completas el formulario de contacto o nos escribes directamente por WhatsApp al ${WHATSAPP_DISPLAY}. Coordinamos una breve sesión de evaluación diagnóstica de intereses sin costo, confirmas tu horario y aseguras la vacante. Aceptamos transferencias bancarias, Yape/Plin (Perú) y medios digitales seguros.`
  }
];

/**
 * Seccion HERO — carrusel de portada.
 * Es independiente de ANNOUNCEMENTS: consume solo las imagenes de assets/hero/
 * y no comparte contenido con la seccion de anuncios.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'summer-camp-2027',
    title: 'SUMMER CAMP 2027',
    subtitle: 'Campamento Virtual · Matemática STEAM',
    description:
      'Iniciamos el 11 de enero con 7 semanas de clases en vivo, 4 grupos por grado, 4 talleres STEAM extracurriculares y preventa de S/. 499 hasta el 20 de diciembre.',
    imageHeroDesktop: 'assets/hero/hero_verano.webp',
    imageHeroMobile: 'assets/hero/hero_verano_m.webp',
    imageHeroMobileTall: 'assets/hero/hero_verano_mt.webp',
  },
  {
    id: 'nasa-space-apps-2026',
    title: 'Impulsamos el talento que transforma el futuro:',
    description:
      'Somos aliados del NASA Space Apps Challenge Arequipa 2026, conectando a nuestros estudiantes con una experiencia internacional de ciencia, tecnología e innovación.',
    imageHeroDesktop: 'assets/hero/hero_1.webp',
    imageHeroMobile: 'assets/hero/hero_1_m.webp',
    imageHeroMobileTall: 'assets/hero/hero_1_mt.webp',
  },
  {
    id: 'capital-semilla-mtpe',
    title: '¡GANAMOS CAPITAL SEMILLA!',
    subtitle: 'AP Education sigue creciendo',
    description:
      'Fuimos reconocidos como ganadores del Capital Semilla del II Curso Virtual "Aprende a Emprender", organizado por el Ministerio de Trabajo y Promoción del Empleo.',
    imageHeroDesktop: 'assets/hero/hero_2.webp',
    imageHeroMobile: 'assets/hero/hero_2_m.webp',
    imageHeroMobileTall: 'assets/hero/hero_2_mt.webp',
  },
  {
    id: 'mentoras-trainee',
    title: 'FORMAMOS A QUIENES FORMARÁN',
    subtitle: 'Nace Mentoras Trainee',
    description:
      'Un programa de formación en innovación, Tecnología y Educación para jóvenes que quieren desarrollar sus habilidades como futuras mentoras STEM.',
    imageHeroDesktop: 'assets/hero/hero_3.webp',
    imageHeroMobile: 'assets/hero/hero_3_m.webp',
    imageHeroMobileTall: 'assets/hero/hero_3_mt.webp',
  },
  {
    id: 'centro-psicologico-interactua',
    title: 'Educación también es bienestar',
    subtitle: 'AP Education × Centro Psicológico Interactúa',
    description:
      'Una alianza estratégica para brindar a nuestra comunidad beneficios y descuentos exclusivos en atención psicológica y talleres para estudiantes, familias, docentes y colaboradores.',
    imageHeroDesktop: 'assets/hero/hero_4.webp',
    imageHeroMobile: 'assets/hero/hero_4_m.webp',
    imageHeroMobileTall: 'assets/hero/hero_4_mt.webp',
  },
  {
    id: 'embajadora-stem-women',
    title: 'RECONOCIMIENTO QUE NOS INSPIRA',
    subtitle: 'Nuestra fundadora es Embajadora STEM Women',
    description:
      'Azahalia Puyen, CEO & Founder de AP Education, fue incorporada como Embajadora de STEM Women Congress Perú. Reconocimiento que fortalece nuestro compromiso con la educación STEM, la innovación y el desarrollo del talento.',
    imageHeroDesktop: 'assets/hero/hero_5.webp',
    imageHeroMobile: 'assets/hero/hero_5_m.webp',
    imageHeroMobileTall: 'assets/hero/hero_5_mt.webp',
  },
];

/**
 * Seccion ANUNCIOS — carrusel de anuncios y convocatorias.
 * Contenido propio con las imagenes de assets/anuncios/.
 */
export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'acompañar-sin-perseguir',
    slug: 'capacitacion-abp-del-problema-al-prototipo',
    type: 'Gratuito',
    date: '16 de noviembre · 7:00 p. m.',
    title: 'Aprendizaje Basado en Proyectos (ABP): Del problema al prototipo',
    description:
      '🚀 ¡CAPACITACIÓN GRATUITA | AP EDUCATION!\n\n' +
      '💡 ¿Cómo transformar un problema en una solución innovadora?\n\n' +
      'Te invitamos a nuestra capacitación:\n\n' +
      '🎯 APRENDIZAJE BASADO EN PROYECTOS (ABP): DEL PROBLEMA AL PROTOTIPO.\n\n' +
      '🎙️ Ponente: Ylich Villagra\n' +
      '📅 16 de noviembre\n' +
      '🕖 7:00 p. m.\n' +
      '💻 Modalidad virtual\n' +
      '🎟️ ¡Ingreso libre!\n\n' +
      '📝 Inscríbete aquí:\n' +
      'https://forms.gle/HuZKn4Xu7GusgS6E6\n\n' +
      '¡Aprendamos, creemos e innovemos juntos! 🚀',
    meta: 'Modalidad virtual · Ingreso libre',
    image: 'assets/anuncios/ABP_Nov_AP.png',
    cta: {
      label: 'Inscribirme',
      href: 'https://forms.gle/HuZKn4Xu7GusgS6E6',
    },
  },
  {
    id: 'anuncio-equipo-nasa',
    slug: 'equipo-nasa',
    type: 'Anuncio',
    date: 'Inscripciones cerradas',
    title: 'Anuncio del Equipo NASA',
    description:
      'Conoce a los participantes en los desafíos espaciales de la NASA Space Apps Challenge.',
    meta: 'Para estudiantes de 12 años a más',
    image: 'assets/anuncios/equipo_nasa.jpg',
  },
  {
    id: 'convocatoria-equipo-nasa',
    slug: 'comunidad-mentoras-stem',
    type: 'Anuncio',
    date: 'Inscripciones abiertas',
    title: 'Comunidad Mentoras STEM',
    description:
      'Sumamos científicas y profesionales STEAM que inspiran, acompañan y abren camino a las nuevas generaciones en ciencia y tecnología.',
    meta: 'Voluntariado · Hora Perú',
    image: 'assets/anuncios/mentoras_stem.jpeg',
  },
];

const endOfDay = (value: string): number => new Date(`${value}T23:59:59`).getTime();

export const isAnnouncementActive = (announcement: Announcement, now: number = Date.now()): boolean => {
  if (announcement.published === false) return false;
  if (announcement.expiresAt) {
    const limit = endOfDay(announcement.expiresAt);
    if (!Number.isNaN(limit) && limit < now) return false;
  }
  return true;
};

export const getActiveAnnouncements = (now: number = Date.now()): Announcement[] =>
  ANNOUNCEMENTS.filter((announcement) => isAnnouncementActive(announcement, now));

export const getAnnouncementBySlug = (slug: string): Announcement | undefined =>
  ANNOUNCEMENTS.find((announcement) => announcement.slug === slug);
