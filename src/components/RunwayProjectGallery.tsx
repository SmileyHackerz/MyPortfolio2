import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Flask,
  GithubLogo,
  GridFour,
  Images,
  Info,
  X,
} from '@phosphor-icons/react';
import { PROJECTS, type ProjectItem, type ProjectScreen } from '../data/mohamed';

interface RunwayProjectGalleryProps {
  onOpenIndex: () => void;
  onSelectDemo: (tab: 'mci' | 'jammline' | 'focus') => void;
  registerJumpHandler: (fn: (idx: number) => void) => void;
}

// 7-stop optical depth lookup table (d = -1 exiting foreground -> d = 0 active -> d = 5 atmospheric haze)
// Adapted drop-by-drop from MotionSites Runway Lookbook (vell-lookbook.md) for 16:10 framed app captures
const KX = [1.26, 0.66, 0.43, 0.275, 0.175, 0.105, 0.055];
const KF = [0.95, 0.80, 0.72, 0.655, 0.61, 0.575, 0.548];
const KH = [0.66, 0.495, 0.365, 0.275, 0.205, 0.155, 0.115];
const KB = [0, 0, 1.4, 3.6, 7.2, 11.5, 16.5];
const KO = [0, 1, 1, 0.96, 0.82, 0.46, 0];

const ASPECT = 1.56;
const N = PROJECTS.length;

function wrap(x: number, n: number): number {
  return ((x % n) + n) % n;
}

function clamp(x: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, x));
}

function ScreenViewport({
  screen,
  eager = false,
}: {
  screen: ProjectScreen;
  eager?: boolean;
}) {
  if (screen.fit === 'mobile-phone') {
    return (
      <div
        className="relative flex h-full w-full items-center justify-center p-3 sm:p-4"
        style={{
          background:
            'radial-gradient(80% 90% at 50% 45%, #127B6E 0%, #0D3D39 58%, #07191B 100%)',
        }}
      >
        <div className="relative h-full aspect-[474/1024] overflow-hidden rounded-[22px] border-[4px] border-[#0E131D] bg-white shadow-[0_24px_50px_rgba(0,0,0,0.5)]">
          <img
            src={screen.src}
            alt={screen.alt}
            draggable={false}
            loading={eager ? 'eager' : 'lazy'}
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>
    );
  }

  if (screen.fit === 'contain-light') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#F6F8FC] p-2 sm:p-3">
        <img
          src={screen.src}
          alt={screen.alt}
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          className="h-full w-full object-contain rounded-lg shadow-[0_4px_18px_rgba(13,17,26,0.06)]"
        />
      </div>
    );
  }

  return (
    <img
      src={screen.src}
      alt={screen.alt}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      className="h-full w-full object-cover object-top"
    />
  );
}

export function RunwayProjectGallery({
  onOpenIndex,
  onSelectDemo,
  registerJumpHandler,
}: RunwayProjectGalleryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTouchX = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [screenByProject, setScreenByProject] = useState<Record<string, number>>({});
  const [detailProject, setDetailProject] = useState<ProjectItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Physics state refs for 60-120fps rAF painting without React re-renders
  const targetRef = useRef(0);
  const pRef = useRef(0);
  const draggingRef = useRef(false);
  const activeIdxRef = useRef(0);

  const getActiveScreenIdx = (projectId: string) => screenByProject[projectId] ?? 0;

  const setProjectScreen = (projectId: string, screenIdx: number) => {
    setScreenByProject((prev) => ({ ...prev, [projectId]: screenIdx }));
  };

  // Programmatic scroll jump into any project slot (works on both desktop sticky track and mobile)
  const scrollToProject = useCallback((idx: number) => {
    const safeIdx = clamp(Math.round(idx), 0, N - 1);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth >= 1024;

    if (!isDesktop) {
      setActiveIndex(safeIdx);
      activeIdxRef.current = safeIdx;
      sectionRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      return;
    }

    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const destY = trackTop + (safeIdx / (N - 1)) * maxScroll;
    window.scrollTo({ top: destY, behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    registerJumpHandler(scrollToProject);
  }, [registerJumpHandler, scrollToProject]);

  // Close case detail modal on Escape
  useEffect(() => {
    if (!detailProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailProject]);

  // Desktop 7-stop Runway Engine (scroll + direct 1:1 pointer drag + click receding card + morphing ring cursor)
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!track || !stage) return;

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0;
    let H = 0;
    let base = 0;
    let dirty = true;
    let lastTime = 0;
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let startX = 0;
    let startTarget = 0;
    let moved = 0;
    let rafId = 0;

    const filterCache = new Array<string>(N).fill('');
    const opacityCache = new Array<string>(N).fill('');

    const syncScrollTarget = () => {
      if (draggingRef.current || window.innerWidth < 1024) return;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const progress = clamp(-rect.top / maxScroll, 0, 1);
      targetRef.current = progress * (N - 1);
    };

    const measure = () => {
      if (window.innerWidth < 1024) return;
      W = stage.clientWidth;
      H = stage.clientHeight;
      const unit = Math.min(H, W * 0.84);
      base = Math.max(240, unit * 0.68);
      plateRefs.current.forEach((el) => {
        if (!el) return;
        el.style.width = `${(base * ASPECT).toFixed(1)}px`;
        el.style.height = `${base.toFixed(1)}px`;
      });
      syncScrollTarget();
      dirty = true;
    };

    const paint = () => {
      if (W === 0 || H === 0) return;
      const p = pRef.current;
      const unit = Math.min(H, W * 0.84);

      for (let i = 0; i < N; i++) {
        const el = plateRefs.current[i];
        if (!el) continue;

        let d = wrap(i - p, N);
        if (d > N - 1) d -= N;

        const k = clamp(d + 1, 0, 6);
        const a = Math.floor(k);
        const b = Math.min(6, a + 1);
        const t = k - a;
        const mix = (arr: number[]) => arr[a] + (arr[b] - arr[a]) * t;

        const h = mix(KH) * unit;
        const s = h / base;
        const w = h * ASPECT;
        const x = mix(KX) * W - w / 2;
        const y = mix(KF) * H - h;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;

        const blurVal = mix(KB) / Math.max(0.18, s);
        const fs = blurVal < 0.2 ? 'none' : `blur(${blurVal.toFixed(1)}px)`;
        if (fs !== filterCache[i]) {
          filterCache[i] = fs;
          el.style.filter = fs;
        }

        const op = mix(KO).toFixed(3);
        if (op !== opacityCache[i]) {
          opacityCache[i] = op;
          el.style.opacity = op;
        }

        el.style.zIndex = String(100 - Math.round(d * 10));
      }
    };

    const tick = (now: number) => {
      if (window.innerWidth >= 1024) {
        const dt = Math.min(50, now - lastTime) || 16;
        lastTime = now;

        const was = pRef.current;
        const target = targetRef.current;

        if (calm) {
          pRef.current = target;
        } else {
          pRef.current += (target - pRef.current) * (1 - Math.exp(-dt * 0.011));
        }

        if (Math.abs(target - pRef.current) < 0.0004) {
          pRef.current = target;
        }

        if (pRef.current !== was || dirty) {
          dirty = false;
          paint();

          const nearest = clamp(Math.round(pRef.current), 0, N - 1);
          if (nearest !== activeIdxRef.current) {
            activeIdxRef.current = nearest;
            setActiveIndex(nearest);
          }
        }

        if (ring) {
          cx += (mx - cx) * 0.32;
          cy += (my - cy) * 0.32;
          ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && ring) {
        const r = stage.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
        cx = mx;
        cy = my;
        ring.classList.add('show');
      }
    };

    const onLeave = () => {
      ring?.classList.remove('show');
    };

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) return;
      draggingRef.current = true;
      setIsDragging(true);
      startX = e.clientX;
      startTarget = targetRef.current;
      moved = 0;
      stage.setPointerCapture(e.pointerId);
      ring?.classList.add('drag');
    };

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      if (!draggingRef.current) return;

      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      const pull = Math.max(160, W * 0.22);
      const nextTarget = clamp(startTarget + dx / pull, 0, N - 1);
      targetRef.current = nextTarget;

      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      window.scrollTo({ top: trackTop + (nextTarget / (N - 1)) * maxScroll, behavior: 'auto' });
    };

    const onUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setIsDragging(false);
      ring?.classList.remove('drag');

      if (moved < 6) {
        const hit = document
          .elementsFromPoint(e.clientX, e.clientY)
          .find((el) => el.classList.contains('runway-plate')) as HTMLElement | undefined;
        if (hit && hit.dataset.index !== undefined) {
          const hitIdx = Number(hit.dataset.index);
          if (hitIdx === activeIdxRef.current) {
            setDetailProject(PROJECTS[hitIdx]);
          } else {
            scrollToProject(hitIdx);
          }
        }
      } else {
        scrollToProject(Math.round(targetRef.current));
      }
    };

    measure();
    paint();

    window.addEventListener('scroll', syncScrollTarget, { passive: true });
    window.addEventListener('resize', measure);
    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncScrollTarget);
      window.removeEventListener('resize', measure);
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
    };
  }, [scrollToProject]);

  const currentProject = PROJECTS[activeIndex];
  const currentScreenIdx = getActiveScreenIdx(currentProject.id);
  const currentScreen = currentProject.screens[currentScreenIdx] ?? currentProject.screens[0];

  const handleOpenDemo = (tab: 'mci' | 'jammline' | 'focus') => {
    onSelectDemo(tab);
    const el = document.getElementById('demos');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="projets"
      ref={sectionRef}
      className="relative z-20 rounded-t-[32px] sm:rounded-t-[48px] bg-[#F4F6F9] text-[#0D111A] shadow-[0_-32px_90px_rgba(0,0,0,0.55)]"
    >
      {/* ==================== DESKTOP OPTICAL RUNWAY (lg+) ==================== */}
      <div ref={trackRef} className="relative hidden lg:block h-[460vh]">
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden rounded-t-[48px] grid grid-cols-[1fr_420px] xl:grid-cols-[1fr_460px]">
          {/* Left Stage: 7-stop optical depth runway with real studio-framed captures */}
          <div
            ref={stageRef}
            aria-label="Galerie de projets en profondeur optique. Scrolle, glisse ou clique une fenêtre."
            className="relative h-full min-w-0 overflow-hidden select-none lg:cursor-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0) 54%, rgba(255,255,255,0.08) 66%, rgba(255,255,255,0.24) 77%, rgba(255,255,255,0.48) 87%, rgba(255,255,255,0.72) 95%, rgba(255,255,255,0.84) 100%), linear-gradient(90deg, #e7eef6 0%, #dde7f3 38%, #eaf0f7 68%, #f5f8fc 100%)',
            }}
          >
            {/* Top-left editorial gallery heading (clean, direct, zero AI eyebrow spam) */}
            <div className="pointer-events-none absolute left-9 xl:left-12 top-[88px] z-[110] max-w-md">
              <h2 className="font-archivo text-3xl xl:text-4xl font-bold tracking-[-0.03em] text-[#0D111A]">
                6 projets réels.
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[#0D111A]/64">
                Scrolle, glisse ou clique une fenêtre en arrière-plan pour l’inspecter.
              </p>
            </div>

            {/* Receding Perspective Line of 6 Real Framed App Windows */}
            <div className="absolute inset-0">
              {PROJECTS.map((proj, idx) => {
                const screenIdx = getActiveScreenIdx(proj.id);
                const screen = proj.screens[screenIdx] ?? proj.screens[0];

                return (
                  <div
                    key={proj.id}
                    ref={(el) => {
                      plateRefs.current[idx] = el;
                    }}
                    data-index={idx}
                    className="runway-plate absolute left-0 top-0 origin-top-left will-change-[transform,filter]"
                  >
                    {/* Soft floor contact shadow (vell-lookbook.md §4) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[7%] right-[7%] -bottom-[5.5%] h-[8%] rounded-full"
                      style={{
                        background:
                          'radial-gradient(closest-side, rgba(15, 25, 42, 0.28), transparent)',
                      }}
                    />

                    {/* Studio-Framed Browser / App Window */}
                    <div className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-[#10141C] shadow-[0_32px_75px_rgba(13,17,26,0.22)] ring-1 ring-black/14">
                      {/* Minimal Studio Window Bar */}
                      <div className="flex h-[28px] shrink-0 items-center justify-between border-b border-white/10 bg-[#121620] px-3.5 text-white/70">
                        <div className="flex items-center gap-1.5" aria-hidden="true">
                          <span className="h-2 w-2 rounded-full bg-white/22" />
                          <span className="h-2 w-2 rounded-full bg-white/22" />
                          <span className="h-2 w-2 rounded-full bg-white/22" />
                        </div>
                        <span className="font-mono-tech text-[10px] tracking-[0.06em] text-white/68 truncate max-w-[65%]">
                          {proj.urlLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[9.5px] text-white/55">
                          <span>{proj.code}</span>
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: proj.accent }}
                          />
                        </span>
                      </div>

                      {/* Real Unobstructed Application Capture */}
                      <div className="relative flex-1 min-h-0 overflow-hidden bg-[#0E121A]">
                        <ScreenViewport screen={screen} eager={idx < 2} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom-left Rolling Masked Numeral + Controls (vell-lookbook.md §4) */}
            <div className="absolute bottom-8 left-9 xl:left-12 z-[110] flex items-end gap-8">
              <div>
                <div className="flex items-center gap-3 font-archivo text-[#0D111A]">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#0D111A]/55">
                    PROJET
                  </span>
                  <span className="relative inline-block h-[42px] overflow-hidden align-middle">
                    <span
                      className="block will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ transform: `translate3d(0, ${-activeIndex * 42}px, 0)` }}
                    >
                      {PROJECTS.map((p) => (
                        <b
                          key={p.code}
                          className="block h-[42px] font-mono-tech text-[34px] font-semibold leading-[42px] tracking-[-0.02em]"
                        >
                          {p.code}
                        </b>
                      ))}
                    </span>
                  </span>
                  <span className="font-mono-tech text-sm text-[#0D111A]/42">/ 0{N}</span>
                </div>

                <button
                  type="button"
                  onClick={onOpenIndex}
                  className="mt-2 inline-flex items-center gap-1.5 border-b border-[#0D111A]/40 pb-0.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#0D111A]/75 hover:border-[#0D111A] hover:text-[#0D111A] transition-colors cursor-pointer"
                >
                  <GridFour size={13} weight="bold" />
                  <span>Voir tout l’index</span>
                </button>
              </div>

              <div className="flex items-center gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => scrollToProject(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Projet précédent"
                  className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0D111A]/18 bg-white/80 text-[#0D111A] backdrop-blur-sm hover:border-[#0D111A]/45 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowLeft size={16} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToProject(activeIndex + 1)}
                  disabled={activeIndex === N - 1}
                  aria-label="Projet suivant"
                  className="pressable inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0D111A] text-white hover:bg-[#1B4DFF] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowRight size={16} weight="bold" />
                </button>
              </div>
            </div>

            {/* Morphing Ring-to-Pill Cursor */}
            <div ref={ringRef} className="runway-ring" aria-hidden="true">
              {isDragging && (
                <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em]">
                  GLISSER
                </span>
              )}
            </div>
          </div>

          {/* Right Synced Project Dossier Rail */}
          <aside className="relative z-[115] flex h-full flex-col justify-between border-l border-[#0D111A]/10 bg-white px-7 xl:px-9 pt-[82px] pb-7 overflow-y-auto">
            <motion.div
              key={currentProject.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-4"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em]"
                    style={{ color: currentProject.accent }}
                  >
                    {currentProject.code} · {currentProject.context}
                  </span>
                  <span className="rounded-full bg-[#F4F6F9] px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#0D111A]/70">
                    {currentProject.status} · {currentProject.period}
                  </span>
                </div>

                <div>
                  <h3 className="font-bricolage text-[28px] xl:text-[32px] font-extrabold tracking-[-0.025em] leading-[1.06] text-[#0D111A]">
                    {currentProject.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] font-medium leading-relaxed text-[#0D111A]/80">
                    {currentProject.tagline}
                  </p>
                </div>

                {/* Live Multi-Screen Switcher for Real Project Captures */}
                {currentProject.screens.length > 1 && (
                  <div className="rounded-2xl border border-[#0D111A]/10 bg-[#F4F6F9] p-3 space-y-2">
                    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#0D111A]/52">
                      <span className="inline-flex items-center gap-1.5">
                        <Images size={12} weight="bold" />
                        <span>Vues réelles ({currentProject.screens.length})</span>
                      </span>
                      <span>Cliquez pour basculer</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {currentProject.screens.map((scr, sIdx) => {
                        const isSelected = sIdx === currentScreenIdx;
                        return (
                          <button
                            key={scr.src}
                            type="button"
                            onClick={() => setProjectScreen(currentProject.id, sIdx)}
                            className={`pressable whitespace-nowrap rounded-lg px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-[#0D111A] text-white shadow-xs'
                                : 'bg-white text-[#0D111A]/72 border border-[#0D111A]/10 hover:border-[#0D111A]/30'
                            }`}
                          >
                            0{sIdx + 1} · {scr.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <p className="text-[12.5px] leading-relaxed text-[#0D111A]/64">
                  {currentProject.summary}
                </p>

                {/* Key Deliverables */}
                <div className="border-t border-[#0D111A]/10 pt-3.5 space-y-2">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#0D111A]/48">
                    LIVRABLES CLÉS
                  </div>
                  <ul className="space-y-1.5">
                    {currentProject.deliverables.slice(0, 4).map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-snug text-[#0D111A]/78"
                      >
                        <CheckCircle
                          size={14}
                          weight="fill"
                          className="mt-0.5 shrink-0"
                          style={{ color: currentProject.accent }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tech Stack */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {currentProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#0D111A]/10 bg-[#F4F6F9] px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[#0D111A]/75"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  {currentProject.liveUrl && (
                    <a
                      href={currentProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#0D111A] px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_20px_rgba(13,17,26,0.2)] hover:bg-[#1B4DFF]"
                    >
                      <span>Voir le site</span>
                      <ArrowUpRight size={14} weight="bold" />
                    </a>
                  )}

                  {currentProject.demoTab && (
                    <button
                      type="button"
                      onClick={() => handleOpenDemo(currentProject.demoTab!)}
                      className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#1B4DFF] px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(27,77,255,0.28)] hover:bg-[#143CE0] cursor-pointer"
                    >
                      <Flask size={14} weight="bold" />
                      <span>Tester la démo</span>
                    </button>
                  )}

                  {currentProject.githubUrl && (
                    <a
                      href={currentProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-[#0D111A]/18 bg-white px-4 py-2.5 text-xs font-bold text-[#0D111A] hover:border-[#0D111A]/45"
                    >
                      <GithubLogo size={14} weight="bold" />
                      <span>Code</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setDetailProject(currentProject)}
                    className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-[#0D111A]/14 px-3.5 py-2.5 text-xs font-semibold text-[#0D111A]/75 hover:bg-[#F4F6F9] hover:text-[#0D111A] cursor-pointer"
                  >
                    <Info size={14} weight="bold" />
                    <span>Détails</span>
                  </button>
                </div>
            </motion.div>

            {/* Bottom 6-Project Quick Jump Dots */}
            <div className="mt-5 border-t border-[#0D111A]/10 pt-3.5">
              <div className="flex items-center justify-between gap-2">
                {PROJECTS.map((proj, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => scrollToProject(idx)}
                      aria-label={`Aller au projet ${proj.code} : ${proj.title}`}
                      className={`group flex flex-1 flex-col items-center gap-1.5 py-1 cursor-pointer ${
                        active ? 'text-[#0D111A]' : 'text-[#0D111A]/38 hover:text-[#0D111A]/75'
                      }`}
                    >
                      <span
                        className={`h-[3px] w-full rounded-full transition-colors ${
                          active ? 'bg-[#1B4DFF]' : 'bg-[#0D111A]/12 group-hover:bg-[#0D111A]/30'
                        }`}
                      />
                      <span className="font-mono-tech text-[10px] font-semibold">{proj.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ==================== MOBILE & TABLET SHOWCASE (< lg) ==================== */}
      <div className="lg:hidden px-5 sm:px-8 pt-16 pb-16 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-archivo text-3xl sm:text-4xl font-bold tracking-tight">
            6 projets réels.
          </h2>
          <button
            type="button"
            onClick={onOpenIndex}
            className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-[#0D111A]/15 bg-white px-3.5 py-2 text-xs font-bold cursor-pointer"
          >
            <GridFour size={14} weight="bold" />
            <span>Index</span>
          </button>
        </div>

        {/* Numbered Quick Switch Strip */}
        <div className="grid grid-cols-6 gap-1.5">
          {PROJECTS.map((proj, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`pressable rounded-xl py-2 font-mono-tech text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0D111A] text-white'
                    : 'bg-white text-[#0D111A]/60 border border-[#0D111A]/10'
                }`}
              >
                {proj.code}
              </button>
            );
          })}
        </div>

        {/* Touch-Swipeable Studio Browser Frame */}
        <div
          onTouchStart={(e) => {
            mobileTouchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (mobileTouchX.current === null) return;
            const dx = e.changedTouches[0].clientX - mobileTouchX.current;
            mobileTouchX.current = null;
            if (Math.abs(dx) > 42) {
              setActiveIndex((prev) => clamp(prev + (dx < 0 ? 1 : -1), 0, N - 1));
            }
          }}
          className="overflow-hidden rounded-[20px] bg-[#121620] shadow-[0_20px_50px_rgba(13,17,26,0.16)] ring-1 ring-black/12"
        >
          <div className="flex h-[26px] items-center justify-between border-b border-white/10 px-3 text-white/70">
            <div className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-white/22" />
              <span className="h-2 w-2 rounded-full bg-white/22" />
              <span className="h-2 w-2 rounded-full bg-white/22" />
            </div>
            <span className="font-mono-tech text-[10px] text-white/70 truncate max-w-[64%]">
              {currentProject.urlLabel}
            </span>
            <span className="font-mono-tech text-[10px] text-white/55">
              {currentProject.code}/0{N}
            </span>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E121A]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScreen.src}
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                className="h-full w-full"
              >
                <ScreenViewport screen={currentScreen} eager />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Real Screen Switcher + Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {currentProject.screens.length > 1 &&
              currentProject.screens.map((scr, sIdx) => {
                const isSelected = sIdx === currentScreenIdx;
                return (
                  <button
                    key={scr.src}
                    type="button"
                    onClick={() => setProjectScreen(currentProject.id, sIdx)}
                    className={`pressable whitespace-nowrap rounded-lg px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold cursor-pointer ${
                      isSelected
                        ? 'bg-[#1B4DFF] text-white shadow-[0_6px_16px_rgba(27,77,255,0.28)]'
                        : 'bg-white text-[#0D111A]/72 border border-[#0D111A]/12'
                    }`}
                  >
                    {scr.label}
                  </button>
                );
              })}
          </div>
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={activeIndex === 0}
              aria-label="Projet précédent"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#0D111A]/15 bg-white text-[#0D111A] disabled:opacity-35"
            >
              <ArrowLeft size={14} weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(N - 1, i + 1))}
              disabled={activeIndex === N - 1}
              aria-label="Projet suivant"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0D111A] text-white disabled:opacity-35"
            >
              <ArrowRight size={14} weight="bold" />
            </button>
          </div>
        </div>

        {/* Mobile Dossier Card */}
        <div className="rounded-[24px] border border-[#0D111A]/10 bg-white p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]">
            <span style={{ color: currentProject.accent }} className="font-semibold uppercase">
              {currentProject.context}
            </span>
            <span className="text-[#0D111A]/55">
              {currentProject.status} · {currentProject.period}
            </span>
          </div>
          <h3 className="font-bricolage text-2xl sm:text-3xl font-extrabold tracking-tight">
            {currentProject.title}
          </h3>
          <p className="text-sm leading-relaxed text-[#0D111A]/74">{currentProject.summary}</p>
          <div className="flex flex-wrap gap-1.5">
            {currentProject.stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-[#F4F6F9] px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[#0D111A]/75"
              >
                {tech}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {currentProject.liveUrl && (
              <a
                href={currentProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#0D111A] px-4 py-2.5 text-xs font-bold text-white"
              >
                <span>Voir le site</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>
            )}
            {currentProject.demoTab && (
              <button
                type="button"
                onClick={() => handleOpenDemo(currentProject.demoTab!)}
                className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-[#1B4DFF] px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_20px_rgba(27,77,255,0.28)]"
              >
                <Flask size={14} weight="bold" />
                <span>Tester la démo</span>
              </button>
            )}
            {currentProject.githubUrl && (
              <a
                href={currentProject.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-[#0D111A]/18 px-4 py-2.5 text-xs font-bold text-[#0D111A]"
              >
                <GithubLogo size={14} weight="bold" />
                <span>Code</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setDetailProject(currentProject)}
              className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-[#0D111A]/15 px-3.5 py-2.5 text-xs font-semibold text-[#0D111A]/75"
            >
              <Info size={14} weight="bold" />
              <span>Détails</span>
            </button>
          </div>
        </div>
      </div>

      {/* ==================== CASE DETAIL MODAL (PORTALED ABOVE NAVBAR) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {detailProject && (() => {
              const modalScreenIdx = getActiveScreenIdx(detailProject.id);
              const modalScreen = detailProject.screens[modalScreenIdx] ?? detailProject.screens[0];

              return (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setDetailProject(null)}
                  className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050608]/84 p-4 sm:p-6 backdrop-blur-xl"
                >
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-white text-[#0D111A] shadow-2xl"
              >
                <div className="relative bg-[#10141C]">
                  <div className="flex h-9 items-center justify-between border-b border-white/10 px-5 text-white/70">
                    <span className="font-mono-tech text-[11px]">{detailProject.urlLabel}</span>
                    <button
                      type="button"
                      onClick={() => setDetailProject(null)}
                      aria-label="Fermer la fiche projet"
                      className="pressable inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/25 cursor-pointer"
                    >
                      <X size={15} weight="bold" />
                    </button>
                  </div>

                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <ScreenViewport screen={modalScreen} eager />
                  </div>

                  {detailProject.screens.length > 1 && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-white/10 bg-[#121620] px-5 py-3">
                      {detailProject.screens.map((scr, sIdx) => {
                        const active = sIdx === modalScreenIdx;
                        return (
                          <button
                            key={scr.src}
                            type="button"
                            onClick={() => setProjectScreen(detailProject.id, sIdx)}
                            className={`pressable rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold cursor-pointer ${
                              active
                                ? 'bg-white text-[#050608]'
                                : 'bg-white/10 text-white/75 hover:bg-white/20'
                            }`}
                          >
                            0{sIdx + 1} · {scr.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs">
                    <span style={{ color: detailProject.accent }} className="font-semibold uppercase">
                      PROJET {detailProject.code} · {detailProject.context}
                    </span>
                    <span className="text-[#0D111A]/55">
                      {detailProject.role} · {detailProject.period}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bricolage text-3xl font-extrabold tracking-tight">
                      {detailProject.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#0D111A]/75">
                      {detailProject.summary}
                    </p>
                  </div>

                  {detailProject.steps && (
                    <div className="space-y-3">
                      <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#0D111A]/50">
                        ARCHITECTURE FONCTIONNELLE
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {detailProject.steps.map((step) => (
                          <div
                            key={step.code}
                            className="rounded-2xl border border-[#0D111A]/10 bg-[#F4F6F9] p-4"
                          >
                            <div className="font-mono-tech text-[11px] font-bold text-[#1B4DFF]">
                              ÉTAPE {step.code} · {step.label}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#0D111A]/72">
                              {step.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#0D111A]/50">
                      LIVRABLES COMPLETS
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {detailProject.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2 text-xs text-[#0D111A]/80">
                          <CheckCircle
                            size={15}
                            weight="fill"
                            className="mt-0.5 shrink-0"
                            style={{ color: detailProject.accent }}
                          />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-[#0D111A]/10 pt-5">
                    {detailProject.liveUrl && (
                      <a
                        href={detailProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#0D111A] px-5 py-2.5 text-xs font-bold text-white"
                      >
                        <span>Ouvrir le site en ligne</span>
                        <ArrowUpRight size={14} weight="bold" />
                      </a>
                    )}
                    {detailProject.githubUrl && (
                      <a
                        href={detailProject.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="pressable inline-flex items-center gap-1.5 rounded-full border border-[#0D111A]/20 px-5 py-2.5 text-xs font-bold text-[#0D111A]"
                      >
                        <GithubLogo size={14} weight="bold" />
                        <span>Voir le dépôt GitHub</span>
                      </a>
                    )}
                    {detailProject.demoTab && (
                      <button
                        type="button"
                        onClick={() => {
                          const t = detailProject.demoTab!;
                          setDetailProject(null);
                          handleOpenDemo(t);
                        }}
                        className="pressable inline-flex items-center gap-1.5 rounded-full bg-[#1B4DFF] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <Flask size={14} weight="bold" />
                        <span>Essayer la démo interactive</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
              );
            })()}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
