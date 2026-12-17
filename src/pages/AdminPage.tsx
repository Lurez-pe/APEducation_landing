import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AdminLoginCard } from '../components/admin/AdminLoginCard';
import { AdminLayout, type AdminTab } from '../components/admin/AdminLayout';
import { HeroEditor } from '../components/admin/HeroEditor';
import { AnnouncementEditor } from '../components/admin/AnnouncementEditor';
import { resolveAssetUrl } from '../components/announcementStyles';

export const AdminPage: React.FC = () => {
  const { isLoading, user, profile, isAdmin, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [heroCount, setHeroCount] = useState<number | undefined>(undefined);
  const [announcementsCount, setAnnouncementsCount] = useState<number | undefined>(undefined);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Panel Admin | AP Education';

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const createdMeta = !robotsMeta;
    const previousRobots = robotsMeta?.content;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow';

    return () => {
      document.title = previousTitle;
      if (createdMeta && robotsMeta) {
        robotsMeta.remove();
      } else if (robotsMeta && previousRobots !== undefined) {
        robotsMeta.content = previousRobots;
      }
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#0D0C22] text-white px-4">
        <img
          src={resolveAssetUrl('assets/brand/AP_Logo_H_W.png')}
          alt="AP Education"
          className="h-9 w-auto opacity-95"
        />
        <div className="inline-flex items-center gap-2.5 rounded-full border border-[#232252] bg-[#151433] px-5 py-2.5 text-sm font-semibold text-[#EAEAFE]">
          <Loader2 className="w-4 h-4 animate-spin text-[#00E19B]" aria-hidden="true" />
          <span>Verificando sesión administrativa...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLoginCard />;
  }

  if (!isAdmin) {
    const handleSignOut = async () => {
      setIsSigningOut(true);
      try {
        await signOut();
      } finally {
        setIsSigningOut(false);
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0D0C22] px-4 py-10 text-[#EAEAFE]">
        <div className="w-full max-w-md rounded-3xl border border-[#232252] bg-[#151433] p-8 text-center shadow-2xl space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FE007A]/15 text-[#FE007A]">
            <ShieldAlert className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="font-heading font-extrabold text-2xl text-white">
              Acceso no autorizado
            </h1>
            <p className="text-sm text-gray-300 leading-relaxed">
              La cuenta <strong className="text-white">{user.email}</strong> no tiene permisos de
              administrador activos para gestionar el panel de AP Education.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={isSigningOut}
              className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FE007A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#dc0069] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSigningOut ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Cerrar sesión</span>
            </button>

            <Link
              to="/"
              className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#232252] bg-[#0D0C22] px-5 py-2.5 text-sm font-bold text-gray-200 hover:border-[#00E19B] hover:text-[#00E19B] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Volver al sitio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      heroCount={heroCount}
      announcementsCount={announcementsCount}
      userEmail={profile?.email || user.email}
      userName={profile?.fullName || undefined}
      onSignOut={signOut}
    >
      {activeTab === 'hero' ? (
        <HeroEditor onCountChange={setHeroCount} />
      ) : (
        <AnnouncementEditor onCountChange={setAnnouncementsCount} />
      )}
    </AdminLayout>
  );
};
