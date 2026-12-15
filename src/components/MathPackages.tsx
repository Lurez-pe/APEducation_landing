import React from 'react';
import { MATH_PACKAGES } from '../data';
import { PackagesSection } from './PackagesSection';

export const MathPackages: React.FC = () => (
  <PackagesSection
    headingId="paquetes-matematica-titulo"
    eyebrow="Nuestros paquetes"
    heading="Elige el programa ideal para su aprendizaje"
    intro="Propuestas virtuales de Matemática para cada etapa. Refuerza, adelanta y llega más lejos con AP Education."
    packages={MATH_PACKAGES}
    altPrefix="Paquete"
    consultLabel="Consultar por WhatsApp"
    consultMessage={(title) => `Hola AP Education, deseo información sobre el paquete de Matemática "${title}".`}
    closingHeading="Cada estudiante tiene su propio camino para aprender."
    closingText="En AP Education te ayudamos a encontrar la propuesta de Matemática que mejor se adapte a sus necesidades."
    closingCta="Escríbenos por WhatsApp"
    closingMessage="Hola AP Education, necesito ayuda para elegir el paquete de Matemática ideal para mi estudiante."
  />
);
