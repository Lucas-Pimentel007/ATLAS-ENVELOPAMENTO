import React, { useState, useEffect, useRef, lazy, Suspense, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gift,
  Search,
  Layers,
  Palette,
  Car,
  Wrench,
  Sliders,
  ShieldCheck,
  Flame,
  Smartphone,
  Printer,
  CheckSquare,
  X
} from 'lucide-react';

const UpsellModal = lazy(() => import('./components/UpsellModal').then(m => ({ default: m.UpsellModal })));

const EXIT_POPUP_STORAGE_KEY = 'atlas_exit_popup_shown';
const CHECKOUT_PRINCIPAL_URL = 'https://app.zuptos.com.br/checkout/9868ef087b660a23';

// --- Components ---

const SectionHeading = ({
  children,
  badge,
  subtitle,
  centered = true
}: {
  children: React.ReactNode;
  badge?: string;
  subtitle?: string;
  centered?: boolean;
}) => (
  <div className={`mb-10 sm:mb-16 px-4 ${centered ? 'text-center' : ''}`}>
    {badge && (
      <div className="inline-flex items-center px-3 py-1 bg-[#007F86]/10 text-[#007F86] border border-[#007F86]/20 rounded-full text-[10px] sm:text-xs font-bold mb-4 uppercase tracking-wider">
        {badge}
      </div>
    )}
    <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#123047] leading-[1.2] mb-4">
      {children}
    </h2>
    {subtitle && (
      <p className="text-[#243746] text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl mx-auto opacity-90">
        {subtitle}
      </p>
    )}
  </div>
);

const FeatureCard = ({
  icon: Icon,
  title,
  description
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  description: string;
}) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm flex flex-col items-start gap-4 transition-all duration-300 hover:shadow-md hover:border-[#007F86]/30"
  >
    <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#007F86]/10 text-[#007F86] shadow-sm shrink-0">
      <Icon size={22} />
    </div>
    <div>
      <h3 className="font-bold text-[#123047] text-base mb-1">{title}</h3>
      <p className="text-xs text-[#243746] leading-relaxed font-medium">{description}</p>
    </div>
  </motion.div>
);

const BonusCard = ({
  title,
  description,
  badge,
  imageUrl,
  imageAlt
}: {
  title: string;
  description: string;
  badge: string;
  imageUrl: string;
  imageAlt: string;
}) => (
  <div className="relative group bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm transition-all hover:shadow-md hover:border-[#007F86]/40 flex flex-col h-auto">
    {/* Selo do Bônus */}
    <span className="absolute top-4 right-4 bg-[#007F86] text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider z-20 shadow-sm">
      {badge}
    </span>

    {/* Contêiner da capa: 100% da largura útil, proporção 1:1 quadrada, cantos arredondados de 16px */}
    <div className="w-full aspect-square rounded-[16px] overflow-hidden bg-[#F2F5F7] mb-4 flex items-center justify-center border border-slate-200/60 p-2 sm:p-3 relative shrink-0">
      <img
        src={imageUrl}
        alt={imageAlt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-contain rounded-[16px] transform group-hover:scale-105 transition-transform duration-300 pointer-events-none"
      />
    </div>

    <div className="flex flex-col flex-1 text-left">
      <h4 className="font-bold text-[#123047] text-base sm:text-lg mb-2 leading-snug">{title}</h4>
      <p className="text-[#243746] text-xs sm:text-sm leading-relaxed font-medium opacity-90">{description}</p>
    </div>
  </div>
);

// --- Arrays das Fichas Visuais (Carrosséis Contínuos) ---
// Fileira superior — movimento para a direita
const UPPER_CARDS = [
  { url: 'https://i.ibb.co/cdcPjbg/Ficha-08.png', alt: 'Ficha visual 08 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/QjTdg8qm/Ficha-03.png', alt: 'Ficha visual 03 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/whxz4nKN/Ficha-12.png', alt: 'Ficha visual 12 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/C5Dh40bT/Ficha-21.png', alt: 'Ficha visual 21 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/M5t2QP0S/Ficha-26.png', alt: 'Ficha visual 26 do Atlas Visual do Envelopamento Automotivo' },
];

// Fileira inferior — movimento para a esquerda
const LOWER_CARDS = [
  { url: 'https://i.ibb.co/S7GyyN2f/Ficha-32.png', alt: 'Ficha visual 32 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/bMp7CQd4/Ficha-44.png', alt: 'Ficha visual 44 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/gMkBggtC/Ficha-51.png', alt: 'Ficha visual 51 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/r1v6zHw/Ficha-58.png', alt: 'Ficha visual 58 do Atlas Visual do Envelopamento Automotivo' },
  { url: 'https://i.ibb.co/FkZZzmk2/Ficha-63.png', alt: 'Ficha visual 63 do Atlas Visual do Envelopamento Automotivo' },
];

const REPEAT_GROUP_INDICES = [0, 1, 2, 3, 4, 5];

// Componente da Seção com dois carrosséis contínuos movidos por uma única rotina requestAnimationFrame
const ContinuousCardsShowcase = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const upperTrackRef = useRef<HTMLDivElement>(null);
  const lowerTrackRef = useRef<HTMLDivElement>(null);
  const upperGroup0Ref = useRef<HTMLDivElement>(null);
  const upperGroup1Ref = useRef<HTMLDivElement>(null);
  const lowerGroup0Ref = useRef<HTMLDivElement>(null);
  const lowerGroup1Ref = useRef<HTMLDivElement>(null);

  const upperDistRef = useRef<number>(0);
  const lowerDistRef = useRef<number>(0);
  const rafIdRef = useRef<number>(0);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  useEffect(() => {
    const measureDistances = () => {
      if (upperGroup0Ref.current && upperGroup1Ref.current) {
        const dUpper =
          upperGroup1Ref.current.getBoundingClientRect().left -
          upperGroup0Ref.current.getBoundingClientRect().left;
        if (dUpper > 0) {
          upperDistRef.current = dUpper;
        }
      }
      if (lowerGroup0Ref.current && lowerGroup1Ref.current) {
        const dLower =
          lowerGroup1Ref.current.getBoundingClientRect().left -
          lowerGroup0Ref.current.getBoundingClientRect().left;
        if (dLower > 0) {
          lowerDistRef.current = dLower;
        }
      }
    };

    let startTime: number | null = null;

    const stopLoop = () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      startTime = null;
    };

    const tick = (now: number) => {
      if (upperDistRef.current <= 0 || lowerDistRef.current <= 0) {
        measureDistances();
      }

      const dUpper = upperDistRef.current;
      const dLower = lowerDistRef.current;

      if (dUpper > 0 || dLower > 0) {
        if (startTime === null) {
          startTime = now;
        }
        const segundosDecorridos = (now - startTime) / 1000;

        if (dUpper > 0 && upperTrackRef.current) {
          const percursoUpper = (segundosDecorridos * 30) % dUpper;
          const xSuperior = percursoUpper - dUpper; // começa em -D e avança para a direita
          upperTrackRef.current.style.transform = `translate3d(${xSuperior}px, 0, 0)`;
        }

        if (dLower > 0 && lowerTrackRef.current) {
          const percursoLower = (segundosDecorridos * 30) % dLower;
          const xInferior = -percursoLower; // começa em 0 e avança para a esquerda
          lowerTrackRef.current.style.transform = `translate3d(${xInferior}px, 0, 0)`;
        }
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      stopLoop();
      measureDistances();
      if (upperDistRef.current > 0 && upperTrackRef.current) {
        upperTrackRef.current.style.transform = `translate3d(${-upperDistRef.current}px, 0, 0)`;
      }
      if (lowerTrackRef.current) {
        lowerTrackRef.current.style.transform = 'translate3d(0px, 0, 0)';
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };

    startLoop();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        measureDistances();
      });
      resizeObserverRef.current = ro;
      if (sectionRef.current) ro.observe(sectionRef.current);
      if (upperGroup0Ref.current) ro.observe(upperGroup0Ref.current);
      if (lowerGroup0Ref.current) ro.observe(lowerGroup0Ref.current);
    }

    const handleResize = () => measureDistances();

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      stopLoop();
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return (
    <section ref={sectionRef} className="py-14 sm:py-20 bg-[#123047] relative overflow-hidden select-none">
      {/* Degradê suave nas extremidades laterais */}
      <div className="absolute top-0 bottom-0 left-0 w-14 sm:w-36 bg-gradient-to-r from-[#123047] via-[#123047]/90 to-transparent z-10 pointer-events-none" />
      <div className="absolute top-0 bottom-0 right-0 w-14 sm:w-36 bg-gradient-to-l from-[#123047] via-[#123047]/90 to-transparent z-10 pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 mb-8 text-center relative z-10">
        <span className="inline-flex items-center px-3 py-1 bg-[#007F86] text-white rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-3 shadow-sm">
          VISUALIZAÇÃO DAS FICHAS
        </span>
        <h3 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
          Exemplos Reais das 80 Fichas Visuais
        </h3>
      </div>

      <div className="flex flex-col gap-6 w-full overflow-hidden">
        {/* Fileira Superior - Movimento contínuo automático para a DIREITA (30px/s) */}
        <div className="atlas-marquee-viewport select-none" data-carousel-row="upper">
          <div
            ref={upperTrackRef}
            className="flex flex-nowrap w-max shrink-0 will-change-transform"
          >
            {REPEAT_GROUP_INDICES.map((seqIdx) => (
              <div
                key={`upper-seq-${seqIdx}`}
                ref={seqIdx === 0 ? upperGroup0Ref : seqIdx === 1 ? upperGroup1Ref : undefined}
                className="flex flex-nowrap shrink-0 gap-4 pr-4"
                aria-hidden={seqIdx > 0}
              >
                {UPPER_CARDS.map((item, idx) => (
                  <div
                    key={`upper-seq-${seqIdx}-card-${idx}`}
                    className="w-[145px] sm:w-[200px] aspect-[210/297] shrink-0 rounded-lg border border-white/15 shadow-md overflow-hidden bg-white/5 flex items-center justify-center select-none"
                  >
                    <img
                      src={item.url}
                      alt={seqIdx === 0 ? item.alt : ''}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-contain pointer-events-none block"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Fileira Inferior - Movimento contínuo automático para a ESQUERDA (30px/s) */}
        <div className="atlas-marquee-viewport select-none" data-carousel-row="lower">
          <div
            ref={lowerTrackRef}
            className="flex flex-nowrap w-max shrink-0 will-change-transform"
          >
            {REPEAT_GROUP_INDICES.map((seqIdx) => (
              <div
                key={`lower-seq-${seqIdx}`}
                ref={seqIdx === 0 ? lowerGroup0Ref : seqIdx === 1 ? lowerGroup1Ref : undefined}
                className="flex flex-nowrap shrink-0 gap-4 pr-4"
                aria-hidden={seqIdx > 0}
              >
                {LOWER_CARDS.map((item, idx) => (
                  <div
                    key={`lower-seq-${seqIdx}-card-${idx}`}
                    className="w-[145px] sm:w-[200px] aspect-[210/297] shrink-0 rounded-lg border border-white/15 shadow-md overflow-hidden bg-white/5 flex items-center justify-center select-none"
                  >
                    <img
                      src={item.url}
                      alt={seqIdx === 0 ? item.alt : ''}
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-contain pointer-events-none block"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Conversas ilustrativas fornecidas
const PRACTICE_IMAGES = [
  { url: 'https://i.ibb.co/PGghSYtV/5.png', alt: 'Demonstração ilustrativa 1 de consulta ao Atlas na oficina' },
  { url: 'https://i.ibb.co/VpjtWdh9/4.png', alt: 'Demonstração ilustrativa 2 de consulta ao Atlas na oficina' },
  { url: 'https://i.ibb.co/LDvjrBQ3/3.png', alt: 'Demonstração ilustrativa 3 de consulta ao Atlas na oficina' },
  { url: 'https://i.ibb.co/fd0F6ys8/1.png', alt: 'Demonstração ilustrativa 4 de consulta ao Atlas na oficina' },
  { url: 'https://i.ibb.co/JFWbwv7y/2.png', alt: 'Demonstração ilustrativa 5 de consulta ao Atlas na oficina' },
];

const PracticeCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? PRACTICE_IMAGES.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === PRACTICE_IMAGES.length - 1 ? 0 : prev + 1));
  };

  const minSwipeDistance = 45;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
  };

  return (
    <div className="relative w-full max-w-lg mx-auto select-none px-2 sm:px-8">
      {/* Container horizontal com overflow hidden */}
      <div
        className="overflow-hidden w-full touch-pan-y"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {PRACTICE_IMAGES.map((item, index) => (
            <div
              key={index}
              className="w-full shrink-0 flex justify-center items-center px-2"
            >
              <div className="w-full max-w-[320px] sm:max-w-[390px] bg-white rounded-2xl sm:rounded-3xl p-2 sm:p-3 shadow-xl shadow-[#123047]/10 border border-slate-200/80 flex flex-col items-center justify-center">
                <img
                  src={item.url}
                  alt={item.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-auto object-contain rounded-xl sm:rounded-2xl pointer-events-none"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Setas de navegação */}
      <button
        type="button"
        onClick={prevSlide}
        className="absolute left-0 sm:-left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-[#123047] hover:text-[#007F86] shadow-lg border border-slate-200/80 flex items-center justify-center transition-all active:scale-95 cursor-pointer z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F86]"
        aria-label="Exemplo anterior"
      >
        <ChevronLeft size={20} />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        className="absolute right-0 sm:-right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-[#123047] hover:text-[#007F86] shadow-lg border border-slate-200/80 flex items-center justify-center transition-all active:scale-95 cursor-pointer z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F86]"
        aria-label="Próximo exemplo"
      >
        <ChevronRight size={20} />
      </button>

      {/* Indicadores de navegação (dots) — Verde-petróleo #007F86 no indicador ativo */}
      <div className="flex justify-center items-center gap-2 mt-6">
        {PRACTICE_IMAGES.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrentIndex(index)}
            aria-label={`Ir para exemplo ${index + 1}`}
            className={`transition-all duration-300 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123047] ${
              currentIndex === index
                ? 'w-7 h-2.5 bg-[#007F86]'
                : 'w-2.5 h-2.5 bg-slate-300 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-100 last:border-0 py-6">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F86] rounded-lg group cursor-pointer"
      >
        <span className="font-bold text-base sm:text-lg text-[#123047] group-hover:text-[#007F86] transition-colors pr-4">
          {question}
        </span>
        <ChevronDown className={`text-[#007F86] transition-transform duration-300 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pt-3 text-[#243746] text-sm sm:text-base leading-relaxed opacity-90">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Helper to merge URL parameters from window.location.search into target URL while preserving existing destination parameters
export const getCheckoutUrl = (baseUri: string): string => {
  if (!baseUri || typeof window === 'undefined') return baseUri;
  const w = window as any;
  if (typeof w.mergeUrlParams === 'function') {
    return w.mergeUrlParams(baseUri);
  }
  const trimmed = baseUri.trim();
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return baseUri;
  }
  try {
    const currentSearch = window.location.search;
    if (!currentSearch || currentSearch.length <= 1) return baseUri;
    const isRelative = !/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) && !trimmed.startsWith('//');
    const url = new URL(trimmed, window.location.origin);
    const currentParams = new URLSearchParams(currentSearch);
    currentParams.forEach((value, key) => {
      if (!url.searchParams.has(key) || url.searchParams.get(key) === '') {
        url.searchParams.set(key, value);
      }
    });
    return isRelative ? `${url.pathname}${url.search}${url.hash}` : url.toString();
  } catch (e) {
    return baseUri;
  }
};

const trackInitiateCheckout = (value?: number, contentName?: string) => {
  if (typeof window !== 'undefined') {
    const w = window as any;
    if (typeof w.fbq === 'function') {
      w.fbq('track', 'InitiateCheckout', {
        currency: 'BRL',
        value: value,
        content_name: contentName,
      });
    }

    try {
      const pixelId = w.pixelId || 'lt_px_649dfb64c690';
      if (pixelId) {
        const getCookie = (name: string) => {
          const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
          return match ? decodeURIComponent(match[1]) : '';
        };
        const clickId = getCookie('_lt_click_id') || localStorage.getItem('lt_click_id') || '';
        const searchParams = new URLSearchParams(window.location.search);
        const payload = {
          pixel_id: pixelId,
          click_id: clickId,
          page: window.location.href,
          referrer: document.referrer || '',
          fbp: getCookie('_fbp') || '',
          fbc: getCookie('_fbc') || '',
          utm_source: searchParams.get('utm_source') || '',
          utm_medium: searchParams.get('utm_medium') || '',
          utm_campaign: searchParams.get('utm_campaign') || '',
          utm_content: searchParams.get('utm_content') || '',
          utm_term: searchParams.get('utm_term') || '',
        };

        const jsonBody = JSON.stringify(payload);
        if (navigator.sendBeacon) {
          navigator.sendBeacon('https://lowtrack.com.br/api/ic', new Blob([jsonBody], { type: 'application/json' }));
        } else if (typeof fetch === 'function') {
          fetch('https://lowtrack.com.br/api/ic', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: jsonBody,
            keepalive: true,
            mode: 'cors'
          }).catch(() => {});
        }
      }
    } catch (err) {}
  }
};

const CountdownBadge = React.memo(() => {
  const [timeLeft, setTimeLeft] = useState('11:21');

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const [minutes, seconds] = prev.split(':').map(Number);
        let totalSeconds = minutes * 60 + seconds - 1;
        if (totalSeconds < 0) totalSeconds = 11 * 60 + 21;
        const newMinutes = Math.floor(totalSeconds / 60);
        const newSeconds = totalSeconds % 60;
        return `${String(newMinutes).padStart(2, '0')}:${String(newSeconds).padStart(2, '0')}`;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 bg-[#007F86] text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-sm">
      <div className="w-4 h-4 flex items-center justify-center">
        <Flame size={14} />
      </div>
      OFERTA EXPIRA EM: {timeLeft}
    </div>
  );
});

type LegalModalType = 'contato' | 'privacidade' | 'termos' | null;

// --- Page Component ---

export default function App() {
  const [isExitPopupOpen, setIsExitPopupOpen] = useState(false);
  const [pendingExitUrl, setPendingExitUrl] = useState<string | null>(null);
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const isProcessingCheckoutRef = useRef(false);

  // Formata a data atual no padrão DD/MM/AAAA
  const currentDateFormatted = useMemo(() => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date());
  }, []);

  const hasExitPopupShownInSession = useCallback((): boolean => {
    try {
      return window.sessionStorage.getItem(EXIT_POPUP_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }, []);

  const markExitPopupShownInSession = useCallback(() => {
    try {
      window.sessionStorage.setItem(EXIT_POPUP_STORAGE_KEY, 'true');
    } catch {}
  }, []);

  const openExitPopupOnce = useCallback(
    (exitDestination?: string) => {
      if (hasExitPopupShownInSession() || isExitPopupOpen) return;
      markExitPopupShownInSession();
      if (exitDestination) {
        setPendingExitUrl(exitDestination);
      }
      setIsExitPopupOpen(true);
    },
    [hasExitPopupShownInSession, isExitPopupOpen, markExitPopupShownInSession]
  );

  // Disparo do popup de saída no computador (cursor saindo pela borda superior)
  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (hasExitPopupShownInSession() || isExitPopupOpen) return;
      const isDesktop = window.innerWidth >= 768;
      if (!isDesktop) return;

      // Abre somente quando o cursor sai pela borda superior em direção à barra do navegador
      const exitedTop = e.clientY <= 0 && e.clientX > 0 && e.clientX < window.innerWidth;
      if (exitedTop && !e.relatedTarget) {
        openExitPopupOnce();
      }
    };

    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [hasExitPopupShownInSession, isExitPopupOpen, openExitPopupOnce]);

  // Disparo do popup de saída no celular ao tocar em um link da página que levaria para fora dela
  useEffect(() => {
    const handleOutboundLinkTap = (e: MouseEvent) => {
      const isMobile = window.innerWidth < 768 || window.matchMedia?.('(pointer: coarse)').matches;
      if (!isMobile || hasExitPopupShownInSession() || isExitPopupOpen) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      // Nenhum clique de compra deve disparar o popup de saída
      if (anchor.dataset.purchaseCta === 'true') return;

      const rawHref = anchor.getAttribute('href') || '';
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('javascript:') ||
        rawHref.toLowerCase().includes('zuptos.com.br/checkout')
      ) {
        return;
      }

      try {
        const resolved = new URL(rawHref, window.location.href);
        const leavesPage = resolved.origin !== window.location.origin || resolved.pathname !== window.location.pathname;
        if (leavesPage) {
          e.preventDefault();
          e.stopPropagation();
          openExitPopupOnce(resolved.toString());
        }
      } catch {}
    };

    document.addEventListener('click', handleOutboundLinkTap, true);
    return () => {
      document.removeEventListener('click', handleOutboundLinkTap, true);
    };
  }, [hasExitPopupShownInSession, isExitPopupOpen, openExitPopupOnce]);

  // Trava a rolagem da página e adiciona tecla ESC para fechar o popup ou modal legal
  useEffect(() => {
    if (isExitPopupOpen || legalModal !== null) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          if (isExitPopupOpen) {
            setIsExitPopupOpen(false);
            setPendingExitUrl(null);
          }
          if (legalModal !== null) {
            setLegalModal(null);
          }
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [isExitPopupOpen, legalModal]);

  const handleCloseExitPopup = () => {
    setIsExitPopupOpen(false);
    setPendingExitUrl(null);
  };

  const handleContinueWithoutDiscount = () => {
    const dest = pendingExitUrl;
    setIsExitPopupOpen(false);
    setPendingExitUrl(null);
    if (dest) {
      window.location.href = getCheckoutUrl(dest);
    }
  };

  // Função centralizada para checkout com desconto do popup
  const handlePopupCheckout = (
    checkoutUrl: string,
    value: number,
    planName: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.nativeEvent && typeof e.nativeEvent.stopImmediatePropagation === 'function') {
      e.nativeEvent.stopImmediatePropagation();
    }

    if (isProcessingCheckoutRef.current) return;
    isProcessingCheckoutRef.current = true;
    setIsProcessingCheckout(true);

    setIsExitPopupOpen(false);
    setPendingExitUrl(null);
    trackInitiateCheckout(value, planName);

    const finalUrl = getCheckoutUrl(checkoutUrl);
    window.location.href = finalUrl;

    setTimeout(() => {
      isProcessingCheckoutRef.current = false;
      setIsProcessingCheckout(false);
    }, 2000);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined') {
        const w = window as any;
        if (typeof w.updateAllElements === 'function') {
          w.updateAllElements();
        }
      }
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#243746] font-sans selection:bg-[#FF5A00] selection:text-white relative">
      {/* 1. Barra de urgência no topo em vermelho com a data atual */}
      <div className="bg-red-600 text-white font-bold text-xs sm:text-sm py-2.5 px-4 text-center tracking-wide shadow-sm">
        OFERTA VÁLIDA SOMENTE HOJE ({currentDateFormatted})
      </div>

      {/* Popup de Intenção de Saída (Desconto R$ 5,00 -> R$ 14,90) */}
      <Suspense fallback={null}>
        <UpsellModal
          isOpen={isExitPopupOpen}
          onClose={handleCloseExitPopup}
          onContinueWithoutDiscount={handleContinueWithoutDiscount}
          onCheckout={handlePopupCheckout}
          isProcessingCheckout={isProcessingCheckout}
        />
      </Suspense>

      {/* 2. Hero Section */}
      <section className="relative pt-10 pb-16 md:pt-16 md:pb-24 overflow-hidden text-center mx-auto bg-white">
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="flex flex-col items-center text-center">
            <div className="max-w-3xl">
              {/* Selo/headline inicial */}
              <div className="inline-flex items-center px-4 py-1.5 bg-[#007F86]/10 text-[#007F86] border border-[#007F86]/20 rounded-full text-[10px] sm:text-xs font-bold mb-6 tracking-wide">
                ⭐ CONSULTA VISUAL PARA QUEM TRABALHA COM ENVELOPAMENTO AUTOMOTIVO
              </div>

              {/* Headline Principal */}
              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black text-[#123047] leading-[1.1] mb-6 tracking-tight">
                80 Fichas Visuais de Envelopamento Automotivo
              </h1>

              {/* Mockup do produto */}
              <div className="w-full max-w-2xl mx-auto mb-8 flex items-center justify-center">
                <img
                  src="https://i.ibb.co/fVk96k9M/mockup-pag.png"
                  alt="80 Fichas Visuais de Envelopamento Automotivo - Mockup do Produto"
                  width={672}
                  height={420}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-auto object-contain drop-shadow-2xl"
                />
              </div>

              {/* Subheadline */}
              <p className="text-[#243746] text-base sm:text-lg md:text-xl mb-10 leading-relaxed max-w-2xl mx-auto opacity-90">
                Do capô ao retrovisor, veja em imagens como posicionar o vinil, contornar curvas e finalizar as bordas de cada peça. Se a aplicação enrugar ou descolar, consulte a ficha pelo sintoma e confira o que fazer antes de refazer o serviço.
              </p>

              {/* CTA */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  data-purchase-cta="true"
                  onClick={() => document.getElementById('oferta')?.scrollIntoView({ behavior: 'smooth' })}
                  className="cta-pulse-btn w-full sm:w-fit px-12 py-5 bg-[#FF5A00] hover:bg-[#E64D00] active:bg-[#CC4400] text-white rounded-2xl text-lg sm:text-xl font-bold shadow-xl shadow-[#FF5A00]/35 transition-colors text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123047]"
                >
                  QUERO ACESSAR AGORA
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Seção de Pilares do Desenvolvimento (6 categorias) */}
      <section id="beneficios" className="py-16 sm:py-24 bg-[#F2F5F7]">
        <div className="max-w-5xl mx-auto px-6">
          <SectionHeading
            badge="PILARES DO DESENVOLVIMENTO"
            subtitle="Consulte 80 fichas visuais para preparar a superfície, aplicar o vinil e conferir o acabamento de cada peça, com possíveis causas de falhas, exemplos ilustrados e orientações práticas."
          >
            Diagnóstico visual para cada etapa do seu envelopamento automotivo
          </SectionHeading>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <FeatureCard
              icon={Search}
              title="Diagnóstico por Sintomas"
              description="Encontre a ficha pelo que você vê na peça: borda levantada, ruga na curva, bolha ou emenda aberta. Veja o que conferir antes de refazer a aplicação."
            />
            <FeatureCard
              icon={Layers}
              title="Superfície, Vinil e Preparação"
              description="Avalie o estado da pintura, procure resíduos e umidade nas frestas e confira se o vinil escolhido é indicado para o formato da peça."
            />
            <FeatureCard
              icon={Palette}
              title="Cor, Brilho e Sentido do Vinil"
              description="Compare amostras sob a mesma luz e confira o lote e o sentido do rolo antes do corte para evitar diferenças de tom entre painéis vizinhos."
            />
            <FeatureCard
              icon={Car}
              title="Envelopamento de Capô, Teto e Portas"
              description="Veja como posicionar a folha, sobrepor as passadas da espátula e acompanhar os vincos da carroceria até o acabamento das bordas."
            />
            <FeatureCard
              icon={Wrench}
              title="Envelopamento de Para-choques, Retrovisores e Maçanetas"
              description="Consulte os detalhes ilustrados para distribuir o vinil nas curvas, assentar o filme nos rebaixos e preservar o movimento de cada peça."
            />
            <FeatureCard
              icon={Sliders}
              title="Testes e Conferência do Acabamento"
              description="Teste a espátula em um retalho, examine cantos e emendas sob luz lateral e confira se portas e maçanetas se movimentam livremente antes da entrega."
            />
          </div>
        </div>
      </section>

      {/* 4. Carrosséis Horizontais de Movimento Contínuo (10 Fichas Visuais) */}
      <ContinuousCardsShowcase />

      {/* 5. Seção de Facilidade / Organização (Content Showcase) */}
      <section id="conteudo" className="py-16 sm:py-24 relative overflow-hidden bg-white px-4">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          <div className="max-w-2xl">
            <span className="text-[#007F86] font-bold tracking-widest text-[10px] sm:text-xs uppercase mb-3 block">
              FACILIDADE TOTAL
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#123047] mb-6 leading-tight">
              Pare de Perder Tempo Tentando Adivinhar o Que Deu Errado no Envelopamento Automotivo!
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-[#243746] mb-8 leading-relaxed opacity-90 mx-auto">
              Consulte 80 fichas visuais com possíveis causas e verificações passo a passo para identificar por que o vinil enruga nas curvas, levanta nas bordas ou se solta nos rebaixos.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-lg mx-auto">
              {[
                '80 fichas organizadas por peça e etapa',
                'Consulta rápida pelo sintoma na peça',
                'Ilustrações para curvas, bordas e rebaixos',
                'Verificações passo a passo antes de refazer',
                'Fichas digitais em A4 para tela ou impressão',
                'Acesso imediato no celular e no computador'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-[#123047] font-bold text-sm">
                  <div className="w-5 h-5 rounded-full bg-[#007F86] text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 size={12} strokeWidth={3} />
                  </div>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Seção de Bônus (Presentes Para Você - 6 Bônus) */}
      <section className="py-16 sm:py-24 bg-[#F2F5F7] relative overflow-hidden px-4">
        <div className="max-w-5xl mx-auto relative z-10">
          <SectionHeading
            badge="PRESENTES PARA VOCÊ"
            subtitle="Garantindo seu acesso hoje, você recebe materiais extras incluídos para planejar o serviço, treinar acabamentos e atender o cliente."
          >
            🎁 6 Bônus Exclusivos para Seus Serviços de Envelopamento Automotivo
          </SectionHeading>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            <BonusCard
              imageUrl="https://i.ibb.co/MD3rkf9v/B1-Or-amento-pronto-para-envelopamento-automotivo.png"
              imageAlt="Orçamento Pronto — Por Peça ou Carro Completo"
              title="Orçamento Pronto — Por Peça ou Carro Completo"
              description="Personalize o orçamento com sua marca e mostre ao cliente quais peças serão envelopadas, qual vinil será usado e quanto o serviço vai custar. Inclui exemplos preenchidos para teto, retrovisores e carro completo."
              badge="BÔNUS 1"
            />
            <BonusCard
              imageUrl="https://i.ibb.co/gFTdw0Kc/B2-Plano-de-Corte-Quanto-Vinil-Comprar.png"
              imageAlt="Plano de Corte — Quanto Vinil Comprar?"
              title="Plano de Corte — Quanto Vinil Comprar?"
              description="Insira as medidas das peças e a largura do rolo para comparar duas formas de distribuir os recortes. Veja quanto vinil cada opção exige antes de comprar o material."
              badge="BÔNUS 2"
            />
            <BonusCard
              imageUrl="https://i.ibb.co/TMmjyftN/B3-Treino-de-bancada-em-vinil.png"
              imageAlt="Treino de Bancada — 5 Acabamentos Antes do Primeiro Carro"
              title="Treino de Bancada — 5 Acabamentos Antes do Primeiro Carro"
              description="Pratique bordas, cantos, curvas, rebaixos e emendas com retalhos de vinil. Cada exercício mostra o que observar para saber se o acabamento ficou bom ou se vale repetir o treino."
              badge="BÔNUS 3"
            />
            <BonusCard
              imageUrl="https://i.ibb.co/1fbFfV9v/B4-Kit-Whats-App-pedidos-e-agendamentos.png"
              imageAlt="Kit WhatsApp — Do Pedido de Preço ao Agendamento"
              title="Kit WhatsApp — Do Pedido de Preço ao Agendamento"
              description="Use oito mensagens prontas para responder ao “quanto fica?”, pedir fotos da peça, apresentar o orçamento e combinar o horário com o cliente."
              badge="BÔNUS 4"
            />
            <BonusCard
              imageUrl="https://i.ibb.co/k6JDrWFK/B5-Vistoria-de-entrada-mapa-de-avarias.png"
              imageAlt="Vistoria de Entrada — Mapa de Avarias do Veículo"
              title="Vistoria de Entrada — Mapa de Avarias do Veículo"
              description="Marque riscos, lascas e amassados no desenho do carro, relacione cada ponto a uma foto e registre com o cliente quais áreas receberão o vinil antes de iniciar o serviço."
              badge="BÔNUS 5"
            />
            <BonusCard
              imageUrl="https://i.ibb.co/ksBgd87g/B6-Guia-premium-de-p-s-envelopamento.png"
              imageAlt="Cartão Pós-Envelopamento — Guia de Cuidados com a Sua Marca"
              title="Cartão Pós-Envelopamento — Guia de Cuidados com a Sua Marca"
              description="Entregue ao cliente um cartão com a marca da sua oficina, a data da primeira lavagem e os cuidados indicados para o vinil aplicado. Pronto para imprimir ou enviar pelo WhatsApp."
              badge="BÔNUS 6"
            />
          </div>
        </div>
      </section>

      {/* 7. Seção de Demonstração na Prática */}
      <section className="py-16 sm:py-24 bg-white overflow-hidden px-4">
        <div className="max-w-5xl mx-auto">
          <SectionHeading
            badge="NA PRÁTICA"
            subtitle="Veja exemplos ilustrativos de como consultar o Atlas na oficina para planejar o corte do vinil, conferir a pintura e preparar cada peça antes da aplicação."
          >
            Como as Fichas Visuais Facilitam o Envelopamento na Prática?
          </SectionHeading>

          <PracticeCarousel />
        </div>
      </section>

      {/* 8. Seção de Oferta (Plano Único - Garanta seu acesso ao Atlas) */}
      <section id="oferta" className="py-20 sm:py-28 bg-[#F2F5F7] px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <div className="inline-flex items-center px-3 py-1 bg-[#007F86]/10 text-[#007F86] border border-[#007F86]/20 rounded-full text-[10px] sm:text-xs font-bold mb-4 uppercase tracking-wider">
              GARANTA SEU ACESSO AO ATLAS
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-black text-[#123047] mb-6 leading-tight">
              Leve as 80 fichas do Atlas para a sua bancada
            </h2>
            <CountdownBadge />
          </div>

          <div className="max-w-3xl mx-auto">
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-[36px] p-6 sm:p-10 md:p-12 shadow-2xl shadow-[#123047]/10 flex flex-col items-center text-center border-2 border-[#007F86] relative"
            >
              {/* Selo no topo acima do mockup */}
              <div className="inline-flex items-center px-4 py-1.5 bg-[#007F86] text-white rounded-full text-[11px] sm:text-xs font-black uppercase tracking-widest shadow-sm mb-6">
                80 FICHAS VISUAIS + 6 BÔNUS INCLUÍDOS
              </div>

              {/* Mockup do Atlas em destaque */}
              <div className="w-full max-w-md mx-auto mb-8 flex items-center justify-center">
                <img
                  src="https://i.ibb.co/fVk96k9M/mockup-pag.png"
                  alt="Atlas Visual do Envelopamento Automotivo — Capa e fichas em destaque"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain drop-shadow-xl"
                />
              </div>

              {/* O que você recebe */}
              <div className="w-full text-left mb-6">
                <h4 className="font-display text-lg font-extrabold text-[#123047] mb-4">
                  O que você recebe
                </h4>
                <ul className="space-y-3">
                  {[
                    '80 fichas visuais de envelopamento automotivo, organizadas por peça, etapa e sintoma.',
                    'Passo a passo ilustrado para aplicar o vinil e finalizar bordas, curvas, rebaixos e emendas.',
                    'Guias para investigar bolhas, rugas, bordas levantadas e diferenças de tom antes de refazer o serviço.',
                    'Fichas digitais em A4 para consultar no celular ou imprimir e usar na bancada.',
                    'Acesso imediato após a confirmação do pagamento.',
                    'Garantia de 7 dias.'
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-[#243746] font-semibold text-sm">
                      <div className="w-5 h-5 rounded-full border-2 border-[#007F86] flex items-center justify-center text-[#007F86] shrink-0 mt-0.5">
                        <CheckCircle2 size={12} strokeWidth={3} />
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Faixa cinza-clara com três momentos de uso e ícones verde-petróleo */}
              <div className="w-full bg-[#F2F5F7] border border-slate-200/80 rounded-2xl p-4 sm:p-5 mb-8 text-left">
                <p className="text-[#123047] font-bold text-xs sm:text-sm mb-3 text-center">
                  Consulte no celular ou imprima em A4 para deixar ao lado da peça.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2.5 bg-white/80 rounded-xl p-3 border border-slate-200/60">
                    <Smartphone size={18} className="text-[#007F86] shrink-0" />
                    <span className="text-xs font-semibold text-[#243746]">Consulte no celular</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/80 rounded-xl p-3 border border-slate-200/60">
                    <Printer size={18} className="text-[#007F86] shrink-0" />
                    <span className="text-xs font-semibold text-[#243746]">Imprima em A4 na bancada</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/80 rounded-xl p-3 border border-slate-200/60">
                    <CheckSquare size={18} className="text-[#007F86] shrink-0" />
                    <span className="text-xs font-semibold text-[#243746]">Confira antes da entrega</span>
                  </div>
                </div>
              </div>

              <div className="w-full h-px bg-slate-200 mb-6" />

              {/* 6 Bônus incluídos em 2 colunas no desktop e 1 no celular */}
              <div className="w-full text-left mb-8">
                <h4 className="font-display text-base sm:text-lg font-extrabold text-[#123047] mb-4">
                  🎁 Do primeiro orçamento à entrega: 6 bônus incluídos
                </h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {[
                    'Orçamento Pronto — Envie uma proposta com sua marca, usando exemplos de teto, retrovisores e carro completo.',
                    'Plano de Corte — Compare duas formas de distribuir os recortes e estime quanto vinil comprar.',
                    'Treino de Bancada — Pratique cinco acabamentos com retalhos antes de trabalhar no carro do cliente.',
                    'Kit WhatsApp — Use oito mensagens prontas para responder ao “quanto fica?” e conduzir a conversa até o agendamento.',
                    'Vistoria de Entrada — Marque riscos, lascas e amassados no desenho do veículo antes de começar.',
                    'Cartão Pós-Envelopamento — Entregue os cuidados de lavagem com a sua marca e o contato da oficina.'
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 bg-[#F2F5F7] rounded-xl p-3.5 text-[#243746] font-semibold text-xs sm:text-sm leading-relaxed border border-slate-200/60">
                      <Gift size={16} className="text-[#007F86] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bloco de Preço + Botão Laranja */}
              <div className="w-full bg-[#F2F5F7] rounded-3xl p-6 sm:p-8 border border-[#007F86]/25 flex flex-col items-center">
                <p className="text-sm sm:text-base font-bold text-[#123047] mb-1">
                  Atlas completo + 6 bônus por
                </p>
                <div className="text-4xl sm:text-5xl font-display font-black text-[#123047] mb-6 tracking-tight">
                  R$ 19,90
                </div>

                <a
                  href={getCheckoutUrl(CHECKOUT_PRINCIPAL_URL)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-purchase-cta="true"
                  onClick={(e) => {
                    e.currentTarget.href = getCheckoutUrl(CHECKOUT_PRINCIPAL_URL);
                    trackInitiateCheckout(19.90, 'Atlas Completo + 6 Bônus');
                  }}
                  onAuxClick={(e) => {
                    e.currentTarget.href = getCheckoutUrl(CHECKOUT_PRINCIPAL_URL);
                  }}
                  className="cta-pulse-btn block w-full py-4 sm:py-5 px-6 bg-[#FF5A00] hover:bg-[#E64D00] active:bg-[#CC4400] text-white rounded-2xl text-base sm:text-xl font-black transition-colors shadow-xl shadow-[#FF5A00]/35 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123047]"
                >
                  QUERO AS 80 FICHAS + 6 BÔNUS
                </a>

                <p className="text-xs sm:text-sm text-[#243746] font-semibold mt-4">
                  Acesso imediato após a confirmação do pagamento · Garantia de 7 dias
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 9. Seção de Garantia */}
      <section className="py-16 sm:py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#F2F5F7] border border-slate-200/80 rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-14 flex flex-col md:flex-row items-center gap-8 md:gap-14 text-center md:text-left relative overflow-hidden shadow-sm">
            <div className="relative shrink-0 flex items-center justify-center">
              <img
                src="https://i.ibb.co/3mHqcydK/selo-garantia.webp"
                alt="7 Dias de Garantia Incondicional"
                width={144}
                height={144}
                loading="lazy"
                decoding="async"
                className="w-28 h-28 sm:w-36 sm:h-36 object-contain"
              />
            </div>
            <div className="flex-1">
              <h2 className="font-display text-2xl sm:text-4xl font-black text-[#123047] mb-4 tracking-tight">
                7 Dias de Garantia Incondicional
              </h2>
              <p className="text-[#243746] text-sm sm:text-base md:text-lg leading-relaxed max-w-xl mx-auto md:mx-0 opacity-90 mb-3">
                Você tem 7 dias após a compra para explorar as 80 fichas do Atlas Visual do Envelopamento Automotivo, conhecer os 6 bônus e avaliar o material com tranquilidade.
              </p>
              <p className="text-[#243746] text-sm sm:text-base md:text-lg leading-relaxed max-w-xl mx-auto md:mx-0 opacity-90">
                Se não ficar satisfeito, solicite o reembolso dentro desse prazo e receba 100% do valor pago de volta, sem precisar justificar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Seção FAQ (Objeções & Dúvidas) */}
      <section id="faq" className="py-16 sm:py-24 bg-[#F2F5F7] px-6">
        <div className="max-w-4xl mx-auto">
          <SectionHeading badge="OBJEÇÕES & DÚVIDAS">
            Dúvidas Comuns
          </SectionHeading>

          <div className="bg-white rounded-[2rem] sm:rounded-[3rem] p-8 sm:p-12 shadow-md border border-slate-200/80">
            <FAQItem
              question="Como recebo o material?"
              answer="O acesso ao Atlas e aos 6 bônus é liberado após a confirmação do pagamento. Siga as instruções apresentadas na conclusão da compra para acessar os arquivos."
            />
            <FAQItem
              question="Posso consultar as fichas pelo celular?"
              answer="Sim. Você pode abrir as fichas no celular, tablet ou computador. Na oficina, use o mapa de consulta para encontrar a ficha pela peça que está envelopando ou pelo problema que apareceu no vinil."
            />
            <FAQItem
              question="Os materiais são digitais ou físicos?"
              answer="O Atlas e os bônus são digitais. As 80 fichas têm formato A4 vertical para você consultar na tela ou imprimir. Você pode imprimir apenas as fichas do serviço do dia e deixá-las na bancada."
            />
            <FAQItem
              question="Como encontro a ficha certa quando aparece uma falha?"
              answer="Procure o sintoma no mapa de consulta. Se uma borda levantou, por exemplo, vá direto à ficha 61. Ela mostra como verificar a condição do adesivo, da pintura e da virada antes de decidir se é preciso refazer a peça."
            />
            <FAQItem
              question="O que está incluído no plano de R$ 19,90?"
              answer="Em um único pagamento, você recebe as 80 fichas visuais e os 6 bônus: Orçamento Pronto, Plano de Corte, Treino de Bancada, Kit WhatsApp, Vistoria de Entrada e Cartão Pós-Envelopamento."
            />
            <FAQItem
              question="As fichas servem para quais peças do carro?"
              answer="O Atlas inclui capô, teto, portas, para-lamas, para-choques, retrovisores, maçanetas e outras partes da carroceria. As ilustrações mostram onde observar curvas, bordas e rebaixos. Para parâmetros como temperatura de aplicação, consulte a orientação do fabricante do vinil utilizado."
            />
            <FAQItem
              question="E se eu não gostar do material?"
              answer="Você tem 7 dias após a compra para conhecer o Atlas e os bônus. Se não ficar satisfeito, pode solicitar o reembolso de 100% do valor pago dentro desse prazo, sem precisar justificar."
            />
          </div>
        </div>
      </section>

      {/* 11. CTA Final */}
      <section className="py-20 sm:py-28 relative overflow-hidden px-6 text-center bg-[#123047]">
        <div className="max-w-4xl mx-auto relative z-10 flex flex-col items-center">
          <h2 className="font-display text-3xl sm:text-5xl font-black text-white mb-10 leading-tight">
            Pare de tentar adivinhar por que o vinil enrugou na curva ou soltou na borda. Tenha 80 fichas visuais à mão para conferir o acabamento de cada peça e saber o que verificar antes de refazer a aplicação.
          </h2>
          <button
            type="button"
            data-purchase-cta="true"
            onClick={() => document.getElementById('oferta')?.scrollIntoView({ behavior: 'smooth' })}
            className="cta-pulse-btn w-full sm:w-fit bg-[#FF5A00] hover:bg-[#E64D00] active:bg-[#CC4400] text-white px-12 py-5 rounded-2xl text-lg sm:text-xl font-black transition-colors shadow-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            COMEÇAR AGORA
          </button>
        </div>
      </section>

      {/* 12. Rodapé */}
      <footer className="py-12 bg-[#123047] border-t border-white/15 px-6 text-white">
        <div className="max-w-5xl mx-auto flex flex-col items-center gap-6 text-center">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#007F86] rounded-lg flex items-center justify-center text-white shrink-0">
              <Car size={18} />
            </div>
            <span className="font-display font-bold text-lg text-white">
              Atlas Visual do Envelopamento Automotivo
            </span>
          </div>

          <p className="text-xs text-white/85 font-medium">© 2026. Todos os direitos reservados.</p>

          <div className="flex flex-wrap justify-center gap-6 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLegalModal('contato')}
              className="text-white hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
            >
              Contato
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacidade')}
              className="text-white hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
            >
              Política de Privacidade
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('termos')}
              className="text-white hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
            >
              Termos de Uso
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            <span className="text-[10px] text-white/85 uppercase font-bold tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-white" />
              Pagamento Seguro
            </span>
            <span className="text-[10px] text-white/85 uppercase font-bold tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-white" />
              Conexão SSL
            </span>
          </div>
        </div>
      </footer>

      {/* Modal informativo para links do rodapé */}
      <AnimatePresence>
        {legalModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#123047]/80 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            onClick={() => setLegalModal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 text-left shadow-2xl border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Fechar"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F2F5F7] hover:bg-slate-200 text-[#123047] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
              <h3 className="font-display text-xl font-black text-[#123047] mb-3 pr-8">
                {legalModal === 'contato' && 'Contato'}
                {legalModal === 'privacidade' && 'Política de Privacidade'}
                {legalModal === 'termos' && 'Termos de Uso'}
              </h3>
              <p className="text-sm text-[#243746] leading-relaxed">
                {legalModal === 'contato' &&
                  'Para dúvidas sobre o acesso ao Atlas Visual do Envelopamento Automotivo, suporte ou solicitação de garantia dentro do prazo de 7 dias, utilize as instruções enviadas após a confirmação da compra.'}
                {legalModal === 'privacidade' &&
                  'Respeitamos sua privacidade. Os dados informados durante a finalização da compra são utilizados exclusivamente para processar o pagamento e liberar o acesso ao Atlas Visual do Envelopamento Automotivo e seus 6 bônus.'}
                {legalModal === 'termos' &&
                  'O Atlas Visual do Envelopamento Automotivo é um material digital para consulta técnica e apoio na oficina. A reprodução, revenda ou distribuição não autorizada dos arquivos é proibida.'}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
