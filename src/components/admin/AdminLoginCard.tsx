import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { resolveAssetUrl } from '../announcementStyles';
import styles from './AdminLoginCard.module.css';

type AuthSide = 'login' | 'register';
type PanelSide = 'left' | 'right';
type LayerName = 'loginForm' | 'registerForm' | 'leftScene' | 'rightScene';

interface TransitionState {
  active: boolean;
  from: AuthSide;
  progress: number;
}

const ALLOW_PUBLIC_SIGNUP = import.meta.env.VITE_ALLOW_PUBLIC_SIGNUP === 'true';

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
const easeInOutSine = (value: number): number => -(Math.cos(Math.PI * value) - 1) / 2;

/**
 * Construye la curva orgánica en S que separa el panel visual claro del formulario oscuro.
 * Valores fuera de [0, 1] son intencionales durante el barrido líquido.
 */
function buildWhitePanelPath(edgeX: number, side: PanelSide): string {
  const x = Number(edgeX.toFixed(4));

  if (side === 'left') {
    return [
      'M 0 0',
      `H ${x}`,
      `C ${(x + 0.105).toFixed(4)} 0.075, ${(x + 0.205).toFixed(4)} 0.205, ${(x + 0.145).toFixed(4)} 0.355`,
      `C ${(x + 0.085).toFixed(4)} 0.49, ${(x + 0.065).toFixed(4)} 0.585, ${(x + 0.135).toFixed(4)} 0.735`,
      `C ${(x + 0.195).toFixed(4)} 0.875, ${(x + 0.12).toFixed(4)} 0.965, ${x} 1`,
      'H 0 Z',
    ].join(' ');
  }

  return [
    `M ${x} 0`,
    `C ${(x - 0.105).toFixed(4)} 0.075, ${(x - 0.205).toFixed(4)} 0.205, ${(x - 0.145).toFixed(4)} 0.355`,
    `C ${(x - 0.085).toFixed(4)} 0.49, ${(x - 0.065).toFixed(4)} 0.585, ${(x - 0.135).toFixed(4)} 0.735`,
    `C ${(x - 0.195).toFixed(4)} 0.875, ${(x - 0.12).toFixed(4)} 0.965, ${x} 1`,
    'L 1 1 L 1 0 Z',
  ].join(' ');
}

function getPanelFrame(side: AuthSide, transition: TransitionState): string {
  if (!transition.active) {
    return side === 'login'
      ? buildWhitePanelPath(0.32, 'left')
      : buildWhitePanelPath(0.68, 'right');
  }

  const p = easeInOutSine(transition.progress);
  const { from } = transition;

  if (from === 'login') {
    if (p < 0.5) {
      const local = p / 0.5;
      return buildWhitePanelPath(0.32 + 0.72 * local, 'left');
    }
    const local = (p - 0.5) / 0.5;
    return buildWhitePanelPath(-0.04 + 0.72 * local, 'right');
  }

  if (p < 0.5) {
    const local = p / 0.5;
    return buildWhitePanelPath(0.68 - 0.72 * local, 'right');
  }
  const local = (p - 0.5) / 0.5;
  return buildWhitePanelPath(1.04 - 0.72 * local, 'left');
}

function getLayerOpacity(layer: LayerName, side: AuthSide, transition: TransitionState): number {
  if (!transition.active) {
    if (layer === 'loginForm' || layer === 'leftScene') return side === 'login' ? 1 : 0;
    return side === 'register' ? 1 : 0;
  }

  const p = easeInOutSine(transition.progress);
  const fadeOut = 1 - clamp01(p / 0.42);
  const fadeIn = clamp01((p - 0.58) / 0.42);
  const fromLogin = transition.from === 'login';

  if (layer === 'loginForm') return fromLogin ? fadeOut : fadeIn;
  if (layer === 'registerForm') return fromLogin ? fadeIn : fadeOut;
  if (layer === 'leftScene') return fromLogin ? fadeOut : fadeIn;
  return fromLogin ? fadeIn : fadeOut;
}

function localizeAuthError(rawError: string): string {
  const normalized = rawError.toLowerCase();
  if (normalized.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.';
  }
  if (normalized.includes('email not confirmed')) {
    return 'Tu cuenta aún no ha confirmado el correo electrónico.';
  }
  if (normalized.includes('too many requests') || normalized.includes('rate limit')) {
    return 'Demasiados intentos seguidos. Espera unos minutos antes de volver a intentar.';
  }
  if (normalized.includes('network') || normalized.includes('fetch')) {
    return 'No se pudo conectar con el servidor de autenticación. Revisa tu conexión.';
  }
  return rawError;
}

const BrandLockup: React.FC = () => (
  <div className={styles.brandLockup}>
    <img
      src={resolveAssetUrl('assets/brand/AP_Logo_H.svg')}
      alt="AP Education"
      className={styles.brandLogo}
    />
    <span className={styles.brandBadge}>Panel administrativo</span>
  </div>
);

const SteamIllustration: React.FC<{ prefix: string }> = ({ prefix }) => (
  <svg
    className={styles.steamIllustration}
    viewBox="0 0 460 390"
    role="img"
    aria-label="Ilustración educativa STEAM de AP Education"
  >
    <defs>
      <radialGradient id={`${prefix}-halo`} cx="50%" cy="46%" r="54%">
        <stop offset="0%" stopColor="#EDE6FB" />
        <stop offset="68%" stopColor="#F8F5FF" />
        <stop offset="100%" stopColor="#FAFAFE" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${prefix}-purple-magenta`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4705ED" />
        <stop offset="100%" stopColor="#FE007A" />
      </linearGradient>
      <linearGradient id={`${prefix}-teal-purple`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00E19B" />
        <stop offset="100%" stopColor="#4705ED" />
      </linearGradient>
      <linearGradient id={`${prefix}-amber-magenta`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFB600" />
        <stop offset="100%" stopColor="#FE007A" />
      </linearGradient>
    </defs>

    {/* Halo base */}
    <circle cx="230" cy="198" r="168" fill={`url(#${prefix}-halo)`} />
    <circle
      cx="230"
      cy="198"
      r="138"
      fill="none"
      stroke="#4705ED"
      strokeOpacity="0.14"
      strokeWidth="1.5"
      strokeDasharray="6 7"
    />

    {/* Órbitas STEAM */}
    <ellipse
      cx="230"
      cy="198"
      rx="156"
      ry="62"
      transform="rotate(-24 230 198)"
      fill="none"
      stroke={`url(#${prefix}-purple-magenta)`}
      strokeOpacity="0.34"
      strokeWidth="2.2"
    />
    <ellipse
      cx="230"
      cy="198"
      rx="152"
      ry="60"
      transform="rotate(28 230 198)"
      fill="none"
      stroke={`url(#${prefix}-teal-purple)`}
      strokeOpacity="0.32"
      strokeWidth="2.2"
    />

    {/* Destellos */}
    {[
      [108, 96, 4, '#FE007A'],
      [352, 92, 4.5, '#FFB600'],
      [88, 250, 3.5, '#00E19B'],
      [372, 242, 4, '#4705ED'],
      [164, 62, 3, '#4705ED'],
      [304, 318, 3.5, '#FE007A'],
    ].map(([cx, cy, r, fill], index) => (
      <circle
        key={index}
        className={styles.sparkTwinkle}
        cx={Number(cx)}
        cy={Number(cy)}
        r={Number(r)}
        fill={String(fill)}
      />
    ))}

    {/* Tarjeta central de panel CMS */}
    <g transform="translate(130 112)">
      <rect
        x="0"
        y="0"
        width="200"
        height="168"
        rx="22"
        fill="#FFFFFF"
        stroke="#E4E0F8"
        strokeWidth="2"
      />
      {/* Barra superior */}
      <circle cx="24" cy="22" r="5" fill="#FE007A" />
      <circle cx="40" cy="22" r="5" fill="#FFB600" />
      <circle cx="56" cy="22" r="5" fill="#00E19B" />
      <rect x="116" y="17" width="60" height="10" rx="5" fill="#EDE6FB" />

      {/* Mini preview Hero */}
      <rect
        x="18"
        y="42"
        width="164"
        height="58"
        rx="12"
        fill={`url(#${prefix}-purple-magenta)`}
      />
      <rect x="30" y="56" width="76" height="8" rx="4" fill="#FFFFFF" fillOpacity="0.95" />
      <rect x="30" y="70" width="54" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.65" />
      <rect x="30" y="82" width="38" height="10" rx="5" fill="#00E19B" />
      <circle cx="152" cy="71" r="16" fill="#FFB600" fillOpacity="0.9" />
      <circle cx="144" cy="64" r="7" fill="#FFFFFF" fillOpacity="0.35" />

      {/* Mini tarjetas de anuncios */}
      <rect x="18" y="112" width="76" height="40" rx="10" fill="#F5F3FF" />
      <rect x="28" y="122" width="26" height="6" rx="3" fill="#4705ED" />
      <rect x="28" y="134" width="54" height="5" rx="2.5" fill="#1C1C42" fillOpacity="0.35" />

      <rect x="106" y="112" width="76" height="40" rx="10" fill="#EBF9F2" />
      <rect x="116" y="122" width="28" height="6" rx="3" fill="#0C8C63" />
      <rect x="116" y="134" width="52" height="5" rx="2.5" fill="#1C1C42" fillOpacity="0.35" />
    </g>

    {/* Módulo flotante Matemática (superior derecha) */}
    <g transform="translate(314 78) rotate(8)">
      <rect
        x="0"
        y="0"
        width="68"
        height="54"
        rx="14"
        fill="#151433"
        stroke="#4705ED"
        strokeWidth="1.8"
      />
      <text
        x="34"
        y="34"
        textAnchor="middle"
        fill="#00E19B"
        fontSize="22"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        π · x²
      </text>
    </g>

    {/* Módulo flotante Ciencia / Átomo (inferior izquierda) */}
    <g transform="translate(76 230) rotate(-7)">
      <rect
        x="0"
        y="0"
        width="74"
        height="74"
        rx="18"
        fill="#FFFFFF"
        stroke="#FDE3F0"
        strokeWidth="2.5"
      />
      <ellipse
        cx="37"
        cy="37"
        rx="22"
        ry="9"
        transform="rotate(-35 37 37)"
        fill="none"
        stroke="#FE007A"
        strokeWidth="2.4"
      />
      <ellipse
        cx="37"
        cy="37"
        rx="22"
        ry="9"
        transform="rotate(35 37 37)"
        fill="none"
        stroke="#4705ED"
        strokeWidth="2.4"
      />
      <circle cx="37" cy="37" r="5.5" fill="#FFB600" />
    </g>

    {/* Módulo flotante Creatividad / Estrella (inferior derecha) */}
    <g transform="translate(322 252)">
      <circle cx="28" cy="28" r="28" fill={`url(#${prefix}-amber-magenta)`} />
      <path
        d="M28 12 L32 23 L44 24 L35 31 L38 43 L28 36 L18 43 L21 31 L12 24 L24 23 Z"
        fill="#FFFFFF"
      />
    </g>
  </svg>
);

const BrandScene: React.FC<{ side: PanelSide; prefix: string }> = ({ side, prefix }) => (
  <div className={`${styles.brandScene} ${side === 'right' ? styles.brandSceneRight : ''}`}>
    <BrandLockup />
    <SteamIllustration prefix={`${prefix}-${side}`} />
    <p className={styles.sceneFooter}>
      Aprende. Crea. Innova. Transforma. Gestión editorial segura de AP Education.
    </p>
  </div>
);

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
}

const FormField: React.FC<FormFieldProps> = ({ label, icon: Icon, ...inputProps }) => (
  <label className={styles.formField}>
    <span className={styles.fieldLabel}>{label}</span>
    <span className={styles.fieldControl}>
      <Icon className={styles.fieldIcon} size={16} strokeWidth={1.9} />
      <input {...inputProps} />
    </span>
  </label>
);

interface PasswordFieldProps {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  visible: boolean;
  onToggle: () => void;
  placeholder?: string;
  autoComplete: 'current-password' | 'new-password';
  disabled?: boolean;
}

const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder = 'Ingresa tu contraseña',
  autoComplete,
  disabled,
}) => (
  <label className={styles.formField}>
    <span className={styles.fieldLabel}>{label}</span>
    <span className={`${styles.fieldControl} ${styles.passwordControl}`}>
      <LockKeyhole className={styles.fieldIcon} size={16} strokeWidth={1.9} aria-hidden="true" />
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        required
      />
      <button
        className={styles.passwordToggle}
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </span>
  </label>
);

export const AdminLoginCard: React.FC = () => {
  const { isConfigured, signIn, resetPassword } = useAuth();
  const rawId = useId();
  const clipId = `ap-liquid-panel-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const [side, setSide] = useState<AuthSide>('login');
  const [transition, setTransition] = useState<TransitionState>({
    active: false,
    from: 'login',
    progress: 0,
  });
  const animationRef = useRef<number | null>(null);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const panelPath = useMemo(() => getPanelFrame(side, transition), [side, transition]);

  const triggerTransition = useCallback(
    (targetSide: AuthSide) => {
      if (!ALLOW_PUBLIC_SIGNUP) return;
      if (targetSide === side || transition.active) return;
      if (animationRef.current) cancelAnimationFrame(animationRef.current);

      setErrorMessage(null);
      setSuccessMessage(null);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        setSide(targetSide);
        setTransition({ active: false, from: targetSide, progress: 0 });
        return;
      }

      const from = side;
      const startTime = performance.now();
      const duration = 1450;
      setTransition({ active: true, from, progress: 0 });

      const animate = (now: number) => {
        const progress = clamp01((now - startTime) / duration);
        setTransition({ active: true, from, progress });

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setSide(targetSide);
          setTransition({ active: false, from: targetSide, progress: 0 });
          animationRef.current = null;
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    },
    [side, transition.active],
  );

  useEffect(
    () => () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(''), 3600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const loginOpacity = getLayerOpacity('loginForm', side, transition);
  const registerOpacity = getLayerOpacity('registerForm', side, transition);
  const leftSceneOpacity = getLayerOpacity('leftScene', side, transition);
  const rightSceneOpacity = getLayerOpacity('rightScene', side, transition);

  const isLoginInteractive = side === 'login' && !transition.active;
  const isRegisterInteractive = ALLOW_PUBLIC_SIGNUP && side === 'register' && !transition.active;

  const handleLoginSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isConfigured) {
      setErrorMessage(
        'Supabase aún no está configurado en este entorno. Agrega VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY para habilitar el acceso.',
      );
      return;
    }

    const email = loginEmail.trim();
    if (!email || !loginPassword) {
      setErrorMessage('Ingresa tu correo electrónico y contraseña para continuar.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signIn(email, loginPassword);
      if (error) {
        setErrorMessage(localizeAuthError(error));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!isConfigured) {
      setErrorMessage('Configura Supabase antes de solicitar recuperación de contraseña.');
      return;
    }

    const email = loginEmail.trim();
    if (!email) {
      setErrorMessage('Escribe primero tu correo electrónico para enviarte el enlace de recuperación.');
      return;
    }

    setIsResetting(true);
    try {
      const { error } = await resetPassword(email);
      if (error) {
        setErrorMessage(localizeAuthError(error));
      } else {
        const msg = `Si ${email} tiene una cuenta registrada, enviamos instrucciones de recuperación a tu correo.`;
        setSuccessMessage(msg);
        setToast('Enlace de recuperación enviado');
      }
    } finally {
      setIsResetting(false);
    }
  };

  const handleRegisterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setToast(
      `Registro preparado para Fase 2${fullName.trim() ? ` (${fullName.trim()})` : ''}.`,
    );
  };

  return (
    <div className={styles.shell}>
      <div className={`${styles.ambientGlow} ${styles.ambientGlowOne}`} aria-hidden="true" />
      <div className={`${styles.ambientGlow} ${styles.ambientGlowTwo}`} aria-hidden="true" />

      <main className={styles.card} aria-label="Acceso administrativo de AP Education">
        <svg className={styles.clipDefinitions} aria-hidden="true">
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d={panelPath} />
            </clipPath>
          </defs>
        </svg>

        <div className={styles.cardTexture} aria-hidden="true" />
        <div className={`${styles.backgroundBokeh} ${styles.bokehOne}`} aria-hidden="true" />
        <div className={`${styles.backgroundBokeh} ${styles.bokehTwo}`} aria-hidden="true" />
        <div className={`${styles.backgroundBokeh} ${styles.bokehThree}`} aria-hidden="true" />

        {/* Formulario de inicio de sesión */}
        <section
          className={`${styles.authForm} ${styles.loginForm}`}
          aria-label="Formulario de inicio de sesión"
          aria-hidden={!isLoginInteractive}
          inert={!isLoginInteractive}
          style={{
            opacity: loginOpacity,
            pointerEvents: isLoginInteractive ? 'auto' : 'none',
          }}
        >
          <div className={styles.formContent}>
            <p className={styles.eyebrow}>PORTAL INTERNO · AP EDUCATION</p>
            <h1 className={styles.heading}>Iniciar sesión</h1>
            <p className={styles.formIntro}>
              Gestiona los banners de portada y los anuncios vigentes de AP Education.
            </p>

            {!isConfigured && (
              <div className={`${styles.alertBox} ${styles.alertWarning}`} role="status">
                <AlertTriangle className={styles.alertIcon} size={16} aria-hidden="true" />
                <div>
                  <strong>Supabase pendiente de configuración.</strong> Agrega{' '}
                  <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> para
                  habilitar el acceso. La web pública sigue operando con respaldo local.
                </div>
              </div>
            )}

            {errorMessage && (
              <div className={`${styles.alertBox} ${styles.alertError}`} role="alert">
                <AlertCircle className={styles.alertIcon} size={16} aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className={`${styles.alertBox} ${styles.alertSuccess}`} role="status">
                <CheckCircle2 className={styles.alertIcon} size={16} aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} noValidate>
              <FormField
                label="Correo electrónico"
                icon={Mail}
                type="email"
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                placeholder="admin@apeducationlatam.com"
                autoComplete="email"
                disabled={!isConfigured || isSubmitting}
                required
              />
              <PasswordField
                label="Contraseña"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                visible={showLoginPassword}
                onToggle={() => setShowLoginPassword((value) => !value)}
                autoComplete="current-password"
                disabled={!isConfigured || isSubmitting}
              />

              <div className={styles.formOptions}>
                <button
                  type="button"
                  className={styles.textLink}
                  onClick={handleResetPassword}
                  disabled={!isConfigured || isSubmitting || isResetting}
                >
                  {isResetting ? 'Enviando enlace...' : '¿Olvidaste tu contraseña?'}
                </button>
              </div>

              <button
                className={styles.submitButton}
                type="submit"
                disabled={!isConfigured || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className={styles.spinner} aria-hidden="true" />
                    <span>Verificando acceso...</span>
                  </>
                ) : (
                  <>
                    <span>Ingresar al panel</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            {ALLOW_PUBLIC_SIGNUP && (
              <p className={styles.switchCopy}>
                ¿No tienes una cuenta?
                <button
                  type="button"
                  className={styles.switchButton}
                  onClick={() => triggerTransition('register')}
                >
                  Crear cuenta
                </button>
              </p>
            )}

            <div className={styles.footerLinks}>
              <Link to="/" className={styles.backLink}>
                <ArrowLeft size={14} aria-hidden="true" />
                <span>Volver al sitio</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Formulario de registro (solo se monta si ALLOW_PUBLIC_SIGNUP === true) */}
        {ALLOW_PUBLIC_SIGNUP && (
          <section
            className={`${styles.authForm} ${styles.registerForm}`}
            aria-label="Formulario de registro"
            aria-hidden={!isRegisterInteractive}
            inert={!isRegisterInteractive}
            style={{
              opacity: registerOpacity,
              pointerEvents: isRegisterInteractive ? 'auto' : 'none',
            }}
          >
            <div className={styles.formContent}>
              <p className={styles.eyebrow}>COMUNIDAD AP EDUCATION</p>
              <h1 className={styles.heading}>Crear cuenta</h1>
              <p className={styles.formIntro}>
                Regístrate para colaborar con el equipo de AP Education.
              </p>

              <form onSubmit={handleRegisterSubmit}>
                <FormField
                  label="Nombre completo"
                  icon={UserRound}
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Ingresa tu nombre completo"
                  autoComplete="name"
                  required
                />
                <FormField
                  label="Correo electrónico"
                  icon={Mail}
                  type="email"
                  value={registerEmail}
                  onChange={(event) => setRegisterEmail(event.target.value)}
                  placeholder="tu@correo.com"
                  autoComplete="email"
                  required
                />
                <PasswordField
                  label="Contraseña"
                  value={registerPassword}
                  onChange={(event) => setRegisterPassword(event.target.value)}
                  visible={showRegisterPassword}
                  onToggle={() => setShowRegisterPassword((value) => !value)}
                  placeholder="Crea una contraseña segura"
                  autoComplete="new-password"
                />

                <button
                  className={`${styles.submitButton} ${styles.registerSubmit}`}
                  type="submit"
                >
                  <span>Crear cuenta</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>

              <p className={styles.switchCopy}>
                ¿Ya tienes acceso?
                <button
                  type="button"
                  className={styles.switchButton}
                  onClick={() => triggerTransition('login')}
                >
                  Iniciar sesión
                </button>
              </p>

              <div className={styles.footerLinks}>
                <Link to="/" className={styles.backLink}>
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>Volver al sitio</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Panel orgánico claro con recorte líquido SVG */}
        <div
          className={styles.whiteScenePanel}
          aria-hidden="true"
          style={{
            clipPath: `url(#${clipId})`,
            WebkitClipPath: `url(#${clipId})`,
          }}
        >
          <div
            className={`${styles.sceneSlot} ${styles.sceneSlotLeft}`}
            style={{ opacity: leftSceneOpacity }}
          >
            <BrandScene side="left" prefix={clipId} />
          </div>
          {ALLOW_PUBLIC_SIGNUP && (
            <div
              className={`${styles.sceneSlot} ${styles.sceneSlotRight}`}
              style={{ opacity: rightSceneOpacity }}
            >
              <BrandScene side="right" prefix={clipId} />
            </div>
          )}
        </div>
      </main>

      {toast && (
        <div className={styles.toastMessage} role="status">
          <span className={styles.toastSparkle} aria-hidden="true">
            ✦
          </span>
          {toast}
        </div>
      )}
    </div>
  );
};
