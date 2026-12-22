import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Certificate,
  Check,
  Copy,
  EnvelopeSimple,
  FilePdf,
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
  WhatsappLogo,
  X,
} from '@phosphor-icons/react';
import { JOURNEY, PROFILE, TRAIL_IMAGES, type JourneyItem } from '../data/mohamed';

const FLAP_MODES = [
  'DISPONIBLE · PROJETS & STAGES',
  'STAGE CYCLE INGÉNIEUR · DIC1',
  'DÉVELOPPEMENT FULL-STACK',
];

export function JourneyAndContact() {
  const trailAreaRef = useRef<HTMLDivElement>(null);
  const [flapIndex, setFlapIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [certPreview, setCertPreview] = useState<JourneyItem | null>(null);

  // Close certificate modal on Escape
  useEffect(() => {
    if (!certPreview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [certPreview]);

  // MotionSites depth-and-interaction.md #5: Cursor Image Trail spraying Mohamed's REAL project captures
  useEffect(() => {
    const area = trailAreaRef.current;
    if (!area) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) {
      return;
    }

    TRAIL_IMAGES.forEach((src) => {
      const preload = new Image();
      preload.src = src;
    });

    let lastSpawn = 0;
    let counter = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastSpawn < 85) return;
      lastSpawn = now;

      const rect = area.getBoundingClientRect();
      const img = document.createElement('img');
      img.src = TRAIL_IMAGES[counter++ % TRAIL_IMAGES.length];
      img.alt = '';
      img.className = 'trail-img';
      img.style.width = '224px';
      img.style.aspectRatio = '16 / 10';
      img.style.left = `${e.clientX - rect.left}px`;
      img.style.top = `${e.clientY - rect.top}px`;

      const rot = (Math.random() * 20 - 10).toFixed(1);
      area.append(img);

      const anim = img.animate(
        [
          {
            opacity: 0.92,
            transform: `translate(-50%, -50%) rotate(${rot}deg) scale(1)`,
          },
          {
            opacity: 0,
            transform: `translate(-50%, -50%) rotate(${rot}deg) scale(0.62)`,
          },
        ],
        {
          duration: 1000,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fill: 'forwards',
        },
      );
      anim.onfinish = () => img.remove();
    };

    area.addEventListener('pointermove', onMove);
    return () => {
      area.removeEventListener('pointermove', onMove);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.contact.email}`;
    }
  };

  return (
    <>
      {/* ==================== PARCOURS CHRONOLOGIQUE ==================== */}
      <section
        id="parcours"
        className="relative z-20 scroll-mt-[72px] border-t border-[#0D111A]/8 bg-white text-[#0D111A] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-2.5">
            <h2 className="font-archivo text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.06]">
              Parcours & formation.
            </h2>
            <p className="text-sm leading-relaxed text-[#0D111A]/66">
              De Rufisque au cycle ingénieur de l’ESP de Dakar, avec une priorité donnée à la pratique terrain et aux livraisons réelles.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#0D111A]/10 border-y border-[#0D111A]/10">
            {JOURNEY.map((step) => (
              <div
                key={`${step.period}-${step.title}`}
                className="-mx-3 px-3 rounded-2xl py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline transition-colors hover:bg-[#F4F6F9]/75"
              >
                <div className="sm:col-span-4 flex flex-wrap items-center gap-2 font-mono-tech text-xs">
                  <span className={step.current ? 'font-bold text-[#1B4DFF]' : 'text-[#0D111A]/60'}>
                    {step.period}
                  </span>
                  {step.current && (
                    <span className="rounded-full bg-[#1B4DFF]/10 px-2 py-0.5 font-mono-tech text-[10.5px] font-bold text-[#1B4DFF]">
                      En cours
                    </span>
                  )}
                </div>

                <div className="sm:col-span-8 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bricolage text-lg sm:text-xl font-bold tracking-tight text-[#0D111A]">
                      {step.title}
                    </h3>
                    {step.certificateImage && (
                      <button
                        type="button"
                        onClick={() => setCertPreview(step)}
                        className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full border border-[#0D111A]/14 bg-[#F4F6F9] px-3 py-1 font-mono-tech text-[11px] font-semibold text-[#0D111A]/75 hover:border-[#0D111A]/35 hover:text-[#0D111A] cursor-pointer"
                      >
                        <Certificate size={13} weight="bold" />
                        <span>Voir l’attestation</span>
                      </button>
                    )}
                  </div>
                  <div className="font-mono-tech text-[11px] font-medium text-[#0D111A]/55">
                    {step.place}
                  </div>
                  <p className="pt-1 text-sm leading-relaxed text-[#0D111A]/70">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CONTACT: CURSOR IMAGE TRAIL + PUNCHED TICKET ==================== */}
      <section
        id="contact"
        className="relative z-20 scroll-mt-[72px] bg-[#F4F6F9] text-[#0D111A] pt-10 pb-14 sm:pt-16 sm:pb-20"
      >
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 space-y-8">
          {/* Interactive Cursor Image Trail Canvas (MotionSites depth-and-interaction #5) */}
          <div
            ref={trailAreaRef}
            className="relative overflow-hidden rounded-[32px] sm:rounded-[40px] bg-[#090C12] px-6 py-20 sm:px-12 sm:py-28 text-center text-[#F2F5FA] shadow-[0_28px_80px_rgba(9,12,18,0.22)]"
          >
            {/* Subtle center contrast cushion so copy remains sharp above spawned photo trail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2]"
              style={{
                background:
                  'radial-gradient(56% 58% at 50% 50%, rgba(9, 12, 18, 0.84) 0%, rgba(9, 12, 18, 0.35) 70%, rgba(9, 12, 18, 0.15) 100%)',
              }}
            />

            <div className="relative z-10 mx-auto max-w-3xl space-y-6">
              <h2 className="text-[clamp(2.2rem,5.4vw,4.5rem)] leading-[1.02] tracking-[-0.03em] text-[#F2F5FA]">
                <span className="block font-archivo font-bold">Un projet à livrer</span>
                <span className="block font-bodoni italic font-normal leading-[1.12] pb-1">
                  ou un poste à pourvoir ?
                </span>
              </h2>

              <p className="mx-auto max-w-[52ch] text-sm sm:text-base leading-relaxed text-[#F2F5FA]/74">
                Site vitrine rapide, application métier full-stack ou stage ingénieur autonome à Dakar et à distance. Réponse sous 24 h par WhatsApp ou email.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  className="btn-roll whitespace-nowrap bg-[#F2F5FA] text-[#05070B] text-sm shadow-[0_14px_36px_rgba(27,77,255,0.28)] hover:bg-white"
                >
                  <span className="btn-roll__label">
                    <span className="btn-roll__inner">
                      <span>Démarrer un échange</span>
                      <span>Démarrer un échange</span>
                    </span>
                  </span>
                  <span className="btn-roll__chip bg-[#1B4DFF] text-white">
                    <ArrowRight size={15} weight="bold" />
                  </span>
                </a>

                <a
                  href={PROFILE.contact.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="liquid-glass pressable whitespace-nowrap inline-flex h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-[#F2F5FA] hover:bg-white/12"
                >
                  <WhatsappLogo size={17} weight="fill" className="text-[#4ADE80]" />
                  <span>Écrire sur WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Punched Architectural Contact Ticket + Mechanical Split-Flap (laptop-portfolio.md §6) */}
          <div className="relative overflow-hidden rounded-[26px] border border-[#0D111A]/10 bg-white px-7 py-8 sm:px-12 sm:py-10 shadow-[0_20px_50px_rgba(13,17,26,0.06)]">
            {/* 4 Corner Punch Holes */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-4 h-4 w-4 rounded-full bg-[#ECEFF4] shadow-[inset_0_2px_3px_rgba(13,17,26,0.22)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-4 h-4 w-4 rounded-full bg-[#ECEFF4] shadow-[inset_0_2px_3px_rgba(13,17,26,0.22)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 bottom-4 h-4 w-4 rounded-full bg-[#ECEFF4] shadow-[inset_0_2px_3px_rgba(13,17,26,0.22)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 rounded-full bg-[#ECEFF4] shadow-[inset_0_2px_3px_rgba(13,17,26,0.22)]"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Ticket Left: Split-Flap Status & Coordinates */}
              <div className="lg:col-span-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={PROFILE.portrait}
                      alt={PROFILE.fullName}
                      className="h-8 w-8 rounded-full object-cover object-top ring-1 ring-[#0D111A]/15"
                    />
                    <span className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D111A]/65">
                      MOHAMED FAYE · DAKAR · SN
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFlapIndex((i) => (i + 1) % FLAP_MODES.length)}
                    className="font-mono-tech text-[11px] font-semibold text-[#1B4DFF] hover:underline cursor-pointer"
                  >
                    Changer le statut ↻
                  </button>
                </div>

                {/* Mechanical Split-Flap Bar */}
                <button
                  type="button"
                  onClick={() => setFlapIndex((i) => (i + 1) % FLAP_MODES.length)}
                  className="w-full text-left rounded-2xl bg-[#0B0E14] px-5 py-4 text-white cursor-pointer group"
                >
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/45">
                    STATUT ACTUEL (CLIQUEZ POUR BASCULER)
                  </div>
                  <div
                    key={flapIndex}
                    className="flap-animate mt-1.5 font-mono-tech text-sm sm:text-base font-bold tracking-[0.1em] text-[#64DFC5]"
                  >
                    {FLAP_MODES[flapIndex]}
                  </div>
                </button>

                {/* Dotted Ticket Spec Rows */}
                <div className="space-y-1.5">
                  <div className="flex items-end justify-between gap-3 border-b-[1.5px] border-dotted border-[#0D111A]/30 py-2 font-mono-tech text-xs">
                    <span className="shrink-0 text-[#0D111A]/55">EMAIL</span>
                    <span className="min-w-0 break-all sm:break-normal text-right font-semibold text-[#0D111A]">
                      {PROFILE.contact.email}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-3 border-b-[1.5px] border-dotted border-[#0D111A]/30 py-2 font-mono-tech text-xs">
                    <span className="shrink-0 text-[#0D111A]/55">WHATSAPP</span>
                    <span className="min-w-0 text-right font-semibold text-[#0D111A]">
                      {PROFILE.contact.whatsappDisplay}
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-3 border-b-[1.5px] border-dotted border-[#0D111A]/30 py-2 font-mono-tech text-xs">
                    <span className="shrink-0 text-[#0D111A]/55">LOCALISATION</span>
                    <span className="min-w-0 text-right font-semibold text-[#0D111A]">
                      ESP Dakar · {PROFILE.location}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ticket Right: Direct Verified Links */}
              <div className="lg:col-span-6 lg:border-l lg:border-dashed lg:border-[#0D111A]/15 lg:pl-8 space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full bg-[#0D111A] px-5 py-3 text-xs font-bold text-white shadow-[0_8px_20px_rgba(13,17,26,0.2)] hover:bg-[#1B4DFF] cursor-pointer"
                  >
                    {copied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                    <span>{copied ? 'Email copié !' : 'Copier l’email'}</span>
                  </button>

                  <a
                    href={`mailto:${PROFILE.contact.email}`}
                    className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full border border-[#0D111A]/18 px-5 py-3 text-xs font-bold text-[#0D111A] hover:bg-[#F4F6F9]"
                  >
                    <EnvelopeSimple size={15} weight="bold" />
                    <span>Ouvrir Mail</span>
                  </a>

                  <a
                    href={PROFILE.contact.cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full border border-[#0D111A]/18 px-5 py-3 text-xs font-bold text-[#0D111A] hover:bg-[#F4F6F9]"
                  >
                    <FilePdf size={15} weight="bold" />
                    <span>CV Officiel (PDF)</span>
                  </a>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  <a
                    href={PROFILE.contact.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable flex items-center justify-between rounded-xl border border-[#0D111A]/10 bg-[#F4F6F9] px-3.5 py-3 text-xs font-bold text-[#0D111A] hover:border-[#0D111A]/35"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <GithubLogo size={15} weight="bold" />
                      GitHub
                    </span>
                    <ArrowUpRight size={13} />
                  </a>

                  <a
                    href={PROFILE.contact.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable flex items-center justify-between rounded-xl border border-[#0D111A]/10 bg-[#F4F6F9] px-3.5 py-3 text-xs font-bold text-[#0D111A] hover:border-[#0D111A]/35"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <LinkedinLogo size={15} weight="bold" />
                      LinkedIn
                    </span>
                    <ArrowUpRight size={13} />
                  </a>

                  <a
                    href={PROFILE.contact.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable flex items-center justify-between rounded-xl border border-[#0D111A]/10 bg-[#F4F6F9] px-3.5 py-3 text-xs font-bold text-[#0D111A] hover:border-[#0D111A]/35"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <WhatsappLogo size={15} weight="bold" />
                      WhatsApp
                    </span>
                    <ArrowUpRight size={13} />
                  </a>

                  <a
                    href={PROFILE.contact.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pressable flex items-center justify-between rounded-xl border border-[#0D111A]/10 bg-[#F4F6F9] px-3.5 py-3 text-xs font-bold text-[#0D111A] hover:border-[#0D111A]/35"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <InstagramLogo size={15} weight="bold" />
                      Instagram
                    </span>
                    <ArrowUpRight size={13} />
                  </a>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0D111A]/60">
                  <span>Format classique recrutement :</span>
                  <a
                    href={PROFILE.contact.seriousPortfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 break-all sm:break-normal inline-flex items-center gap-1 font-bold text-[#1B4DFF] hover:underline"
                  >
                    <span>mohamed-faye-portfolio.vercel.app</span>
                    <ArrowUpRight size={13} className="shrink-0" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Footer */}
          <footer className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 text-xs text-[#0D111A]/55">
            <span>© 2026 {PROFILE.fullName} · DIC1 Informatique, ESP Dakar</span>
            <a
              href="#accueil"
              className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#0D111A]/70 hover:text-[#1B4DFF] transition-colors"
            >
              Retour en haut ↑
            </a>
          </footer>
        </div>
      </section>

      {/* ==================== DISCREET CERTIFICATE LIGHTBOX (PORTALED ABOVE NAVBAR) ==================== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {certPreview && certPreview.certificateImage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setCertPreview(null)}
                className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050608]/86 p-4 sm:p-6 backdrop-blur-xl"
              >
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex max-h-[92dvh] w-full max-w-[540px] flex-col rounded-[24px] bg-white p-4 sm:p-5 text-[#0D111A] shadow-2xl"
                >
                  <div className="mb-3 flex items-center justify-between gap-3 shrink-0">
                    <div>
                      <div className="font-bricolage text-base font-bold">{certPreview.title}</div>
                      {certPreview.certificateMeta && (
                        <div className="font-mono-tech text-[11px] text-[#0D111A]/55">
                          {certPreview.certificateMeta}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setCertPreview(null)}
                      aria-label="Fermer l’attestation"
                      className="pressable inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0D111A]/15 text-[#0D111A] hover:bg-[#F4F6F9] cursor-pointer"
                    >
                      <X size={16} weight="bold" />
                    </button>
                  </div>
                  <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-[#0D111A]/10 bg-[#F4F6F9] p-1.5">
                    <img
                      src={certPreview.certificateImage}
                      alt={certPreview.title}
                      className="max-h-[76dvh] w-auto max-w-full rounded-lg object-contain"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
