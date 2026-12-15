import React from 'react';
import { resolveAssetUrl } from './announcementStyles';

const DETAILS = [
  {
    id: 'talleres',
    title: 'Grupos',
    image: 'assets/programas/verano_2027/Verano_Grupos.jpeg',
    alt: 'Grupos del Ciclo de Verano 2027 de AP Education',
  },
  {
    id: 'grupos',
    title: 'Actividades',
    image: 'assets/programas/verano_2027/Verano_talleres.jpeg',
    alt: 'Actividades del Ciclo de Verano 2027 de AP Education',
  },
  {
    id: 'beneficios',
    title: 'Beneficios',
    image: 'assets/programas/verano_2027/Verano_beneficios.jpeg',
    alt: 'Beneficios del Ciclo de Verano 2027 de AP Education',
  },
];

export const SummerDetails: React.FC = () => {
  return (
    <section aria-labelledby="verano-detalles-titulo" className="mt-14">
      <div className="text-center max-w-3xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-[#4705ED] dark:text-[#00E19B]">
          Verano 2027
        </span>
        <h2
          id="verano-detalles-titulo"
          className="mt-2 mb-4 font-heading font-bold text-3xl sm:text-4xl leading-tight bg-gradient-to-r from-[#4705ED] via-[#FE007A] to-[#00E19B] bg-clip-text text-transparent"
        >
          Todo lo que vivirán este verano
        </h2>
        <p className="text-base leading-relaxed text-gray-600 dark:text-gray-300">
          Talleres, grupos y beneficios pensados para que cada estudiante aprenda, cree y disfrute sus vacaciones.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {DETAILS.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl bg-white dark:bg-[#151433] border border-gray-200/80 dark:border-[#232252] shadow-sm transition-shadow duration-200 hover:shadow-xl"
          >
            <div className="p-4 pb-0">
              <h3 className="font-heading font-bold text-lg text-[#1C1C42] dark:text-white">{item.title}</h3>
            </div>
            <div className="p-4">
              <img
                src={resolveAssetUrl(item.image)}
                alt={item.alt}
                loading="lazy"
                className="w-full h-auto rounded-xl border border-gray-100 dark:border-[#232252]"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
