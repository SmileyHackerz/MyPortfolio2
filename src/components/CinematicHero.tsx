import { useEffect, useRef, useState } from 'react';
import { ArrowRight, FilePdf } from '@phosphor-icons/react';
import { HERO_MEDIA, PROFILE } from '../data/mohamed';

function formatDakarTime(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Dakar',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function CinematicHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState(() => formatDakarTime(new Date()));
  const [videoReady, setVideoReady] = useState(false);

  // Live Dakar GMT clock
  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatDakarTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Seamless rAF cross-fade video loop + off-screen IO pause (MotionSites video-and-media #1/#2)
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      video.pause();
      return;
    }

    const fadeSec = 0.45;
    let rafId = 0;
    let inView = true;

    const tick = () => {
      if (inView && video.readyState >= 2 && video.duration > fadeSec * 2) {
        const t = video.currentTime;
        const d = video.duration;
        if (t >= d - 0.06) {
          video.currentTime = 0;
          video.play().catch(() => {});
        }
        const opacity = Math.min(1, t / fadeSec, (d - t) / fadeSec);
        video.style.opacity = Math.max(0.08, opacity).toFixed(3);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(section);
    video.play().catch(() => {});
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // Subtle fine-pointer depth parallax on background footage (MotionSites depth-and-interaction #3)
  useEffect(() => {
    const layer = parallaxRef.current;
    if (!layer) return;
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const loop = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      layer.style.transform = `translate3d(${(cx * -16).toFixed(2)}px, ${(cy * -7).toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) {
        raf = window.requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = window.requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="accueil"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#05070B] text-[#F2F5FA] flex flex-col justify-between"
    >
      {/* Fallback deep optical glow so frame 0 is never flat black */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(62% 54% at 62% 46%, rgba(27, 77, 255, 0.24) 0%, rgba(16, 40, 120, 0.11) 42%, rgba(5, 7, 11, 0) 76%)',
        }}
      />

      {/* Cinema Looping Video Layer (MotionSites Media #55 Prism Ring) with 1.8s settle */}
      <div
        ref={parallaxRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[4%] will-change-transform"
      >
        <video
          ref={videoRef}
          src={HERO_MEDIA.videoUrl}
          autoPlay
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          className={`h-full w-full object-cover object-center transition-transform duration-[1800ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            videoReady ? 'scale-100' : 'scale-[1.06]'
          }`}
          style={{ opacity: videoReady ? 0.92 : 0 }}
        />
      </div>

      {/* Cubic-eased vertical edge-blend scrim melting imperceptibly into #05070B */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,7,11,0.68) 0%, rgba(5,7,11,0.52) 10%, rgba(5,7,11,0.34) 22%, rgba(5,7,11,0.24) 36%, rgba(5,7,11,0.28) 52%, rgba(5,7,11,0.44) 66%, rgba(5,7,11,0.68) 78%, rgba(5,7,11,0.88) 89%, rgba(5,7,11,0.97) 96%, #05070B 100%)',
        }}
      />

      {/* Cubic-eased left readability vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(5,7,11,0.84) 0%, rgba(5,7,11,0.74) 14%, rgba(5,7,11,0.58) 30%, rgba(5,7,11,0.38) 48%, rgba(5,7,11,0.2) 68%, rgba(5,7,11,0.08) 86%, rgba(5,7,11,0.04) 100%)',
        }}
      />

      {/* Subtle film grain eliminating 8-bit video banding */}
      <div aria-hidden="true" className="film-grain absolute inset-0 z-[2]" />

      {/* Quiet Editorial Top Bar (no AI dot-pill clutter, aligned on same vertical rail) */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 pt-[82px] sm:pt-[104px]">
        <div
          className="in-fade flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5 text-xs font-medium text-white/62"
          style={{ '--d': '80ms' } as React.CSSProperties}
        >
          <span>{PROFILE.degree} · {PROFILE.schoolShort}</span>
          <span className="font-mono-tech text-[11px] text-white/55">
            Dakar · {clock} GMT
          </span>
        </div>
      </div>

      {/* Focused, Uncluttered Hero Core (1 clear promise, 1 primary CTA + 1 quiet secondary action) */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 py-8 sm:py-16">
        <div className="max-w-5xl">
          <h1 className="text-[clamp(2.5rem,6.4vw,5.8rem)] leading-[0.98] tracking-[-0.035em]">
            <span
              className="in-blur block font-archivo font-bold text-[#F2F5FA]"
              style={{ '--d': '120ms' } as React.CSSProperties}
            >
              {PROFILE.fullName},
            </span>
            <span
              className="in-blur block font-bodoni italic font-normal text-[#F2F5FA] leading-[1.12] pb-1 mt-1"
              style={{ '--d': '220ms' } as React.CSSProperties}
            >
              développeur <span className="whitespace-nowrap">full-stack.</span>
            </span>
          </h1>

          <p
            className="in-fade mt-5 sm:mt-6 max-w-[54ch] text-base sm:text-lg leading-relaxed text-[#F2F5FA]/74"
            style={{ '--d': '320ms' } as React.CSSProperties}
          >
            Je conçois et livre des applications web complètes de A à Z : de l’architecture NestJS & PostgreSQL jusqu’aux interfaces React rapides et animées.
          </p>

          {/* Focused Action Row: 1 dominant primary CTA + 1 quiet CV action, strictly single-line */}
          <div
            className="in-fade mt-7 sm:mt-10 flex flex-wrap items-center gap-3.5 sm:gap-4"
            style={{ '--d': '410ms' } as React.CSSProperties}
          >
            <a
              href="#projets"
              className="btn-roll whitespace-nowrap bg-[#F2F5FA] text-[#05070B] text-sm shadow-[0_14px_38px_rgba(27,77,255,0.28)] hover:bg-white"
            >
              <span className="btn-roll__label">
                <span className="btn-roll__inner">
                  <span>Voir mes 6 projets</span>
                  <span>Voir mes 6 projets</span>
                </span>
              </span>
              <span className="btn-roll__chip bg-[#1B4DFF] text-white">
                <ArrowRight size={15} weight="bold" />
              </span>
            </a>

            <a
              href={PROFILE.contact.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="liquid-glass pressable inline-flex h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-[#F2F5FA] whitespace-nowrap hover:bg-white/10"
            >
              <FilePdf size={16} weight="bold" />
              <span>Mon CV (PDF)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Single Clean Proof Line + Dripping Scroll Cue (zero redundant metadata stack) */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 pb-7 sm:pb-10">
        <div
          className="in-fade flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 sm:pt-5"
          style={{ '--d': '500ms' } as React.CSSProperties}
        >
          <p className="text-xs sm:text-[13px] font-medium text-white/70">
            6 projets livrés · Stage Autoroutes du Sénégal · {PROFILE.status}
          </p>

          <a
            href="#manifeste"
            className="hidden sm:inline-flex items-center gap-3 text-[11px] font-mono-tech uppercase tracking-[0.18em] text-white/72 whitespace-nowrap hover:text-white transition-colors"
          >
            <span className="relative block h-6 w-[1.5px] overflow-hidden bg-white/30">
              <span className="hero-drip-bead absolute left-0 top-0 h-[42%] w-full bg-white" />
            </span>
            <span>Défiler</span>
          </a>
        </div>
      </div>
    </section>
  );
}
