import React from 'react';
import { SUMMER_PACKAGES } from '../data';
import { PackagesSection } from './PackagesSection';

export const SummerPackages: React.FC = () => (
  <PackagesSection
    headingId="paquetes-verano-titulo"
    eyebrow="Nuestros paquetes"
    heading="Elige la experiencia de verano ideal"
    intro="Propuestas para aprender, crear y divertirse durante las vacaciones. Combina aprendizaje, creatividad, tecnología y retos con AP Education."
    packages={SUMMER_PACKAGES}
    altPrefix="Paquete"
    consultLabel="Consultar por WhatsApp"
    consultMessage={(title) => `Hola AP Education, deseo información sobre el paquete de Verano "${title}".`}
    closingHeading="Un verano para descubrir, crear y aprender."
    closingText="En AP Education te ayudamos a encontrar la experiencia de verano que mejor se adapte a sus intereses."
    closingCta="Escríbenos por WhatsApp"
    closingMessage="Hola AP Education, necesito ayuda para elegir el paquete de Verano ideal para mi estudiante."
  />
);
