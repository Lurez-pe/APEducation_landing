import React, { useState } from 'react';
import { Linkedin, Link2, Check } from 'lucide-react';

interface ShareButtonsProps {
  url: string;
  title: string;
}

export const ShareButtons: React.FC<ShareButtonsProps> = ({ url, title }) => {
  const [copied, setCopied] = useState(false);
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copia el enlace del anuncio:', url);
    }
  };

  const baseClass =
    'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FE007A]';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={linkedinHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Compartir "${title}" en LinkedIn`}
        className={`${baseClass} bg-[#0A66C2] text-white hover:bg-[#08528f]`}
      >
        <Linkedin className="h-4 w-4" />
        Compartir en LinkedIn
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className={`${baseClass} border border-gray-200 text-[#1C1C42] hover:border-[#FE007A] hover:text-[#FE007A] dark:border-[#232252] dark:text-white`}
      >
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
        {copied ? 'Enlace copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
};
