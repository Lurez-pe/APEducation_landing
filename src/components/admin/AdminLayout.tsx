import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Images,
  Loader2,
  LogOut,
  Megaphone,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { resolveAssetUrl } from '../announcementStyles';

export type AdminTab = 'hero' | 'announcements';

interface AdminLayoutProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  heroCount?: number;
  announcementsCount?: number;
  userEmail: string;
  userName?: string;
  onSignOut: () => Promise<void>;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeTab,
  onTabChange,
  heroCount,
  announcementsCount,
  userEmail,
  userName,
  onSignOut,
  children,
}) => {
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [isSigningOut, setIsSigningOut] = useState<boolean>(false);

  useEffect(() => {
    const isDark =
      localStorage.getItem('ap_theme') === 'dark' ||
      document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const handleToggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('ap_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('ap_theme', 'light');
      }
      return next;
    });
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFE] text-[#1C1C42] dark:bg-[#0D0C22] dark:text-[#EAEAFE] font-sans antialiased transition-colors duration-300">
      <header className="sticky top-0 z-40 border-b border-gray-200/80 dark:border-[#232252] bg-white/90 dark:bg-[#151433]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            {/* Marca y contexto */}
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={resolveAssetUrl(
                  darkMode ? 'assets/brand/AP_Logo_H_W.png' : 'assets/brand/AP_Logo_H.svg',
                )}
                alt="AP Education"
                className="h-8 w-auto flex-shrink-0"
              />
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#EDE6FB] dark:bg-[#4705ED]/25 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#4705ED] dark:text-[#C4B5FD]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Panel Admin
              </span>
            </div>

            {/* Acciones de sesión y sitio */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="hidden md:flex flex-col items-end leading-tight mr-1">
                {userName && (
                  <span className="text-xs font-bold text-[#1C1C42] dark:text-white">
                    {userName}
                  </span>
                )}
                <span className="text-xs text-gray-500 dark:text-gray-300">{userEmail}</span>
              </div>

              <button
                type="button"
                onClick={handleToggleTheme}
                aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] text-[#1C1C42] dark:text-[#EAEAFE] hover:border-[#4705ED] dark:hover:border-[#00E19B] transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <Link
                to="/"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-gray-200 dark:border-[#232252] bg-white dark:bg-[#0D0C22] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#1C1C42] dark:text-[#EAEAFE] hover:border-[#4705ED] hover:text-[#4705ED] dark:hover:border-[#00E19B] dark:hover:text-[#00E19B] transition-colors"
              >
                <span>Ver sitio</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FE007A]/10 dark:bg-[#FE007A]/20 border border-[#FE007A]/25 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#C6005F] dark:text-[#FF85BE] hover:bg-[#FE007A] hover:text-white dark:hover:bg-[#FE007A] dark:hover:text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSigningOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>

          {/* Barra de correo en móvil + pestañas principales */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3">
            <div
              role="tablist"
              aria-label="Secciones administrables"
              className="inline-flex w-full sm:w-auto rounded-2xl bg-[#F3F2FA] dark:bg-[#0D0C22] p-1 border border-gray-200/70 dark:border-[#232252]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'hero'}
                onClick={() => onTabChange('hero')}
                className={`flex-1 sm:flex-initial inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'hero'
                    ? 'bg-gradient-to-r from-[#4705ED] to-[#FE007A] text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:text-[#1C1C42] dark:hover:text-white'
                }`}
              >
                <Images className="w-4 h-4" aria-hidden="true" />
                <span>Hero (Portada)</span>
                {typeof heroCount === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      activeTab === 'hero'
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200/80 dark:bg-[#232252] text-[#1C1C42] dark:text-gray-200'
                    }`}
                  >
                    {heroCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'announcements'}
                onClick={() => onTabChange('announcements')}
                className={`flex-1 sm:flex-initial inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'announcements'
                    ? 'bg-gradient-to-r from-[#4705ED] to-[#FE007A] text-white shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:text-[#1C1C42] dark:hover:text-white'
                }`}
              >
                <Megaphone className="w-4 h-4" aria-hidden="true" />
                <span>Anuncios</span>
                {typeof announcementsCount === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      activeTab === 'announcements'
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200/80 dark:bg-[#232252] text-[#1C1C42] dark:text-gray-200'
                    }`}
                  >
                    {announcementsCount}
                  </span>
                )}
              </button>
            </div>

            <p className="md:hidden text-xs text-gray-500 dark:text-gray-400 truncate">
              Sesión: <strong className="text-[#1C1C42] dark:text-white">{userEmail}</strong>
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</main>
    </div>
  );
};
