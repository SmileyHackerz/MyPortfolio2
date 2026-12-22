import { motion } from 'motion/react';
import { ArrowUpRight, GridFour } from '@phosphor-icons/react';

export type SectionId = 'accueil' | 'projets' | 'demos' | 'competences' | 'parcours' | 'contact';

const NAV_LINKS: { id: SectionId; href: string; label: string }[] = [
  { id: 'accueil', href: '#accueil', label: 'Accueil' },
  { id: 'projets', href: '#projets', label: 'Projets (6)' },
  { id: 'demos', href: '#demos', label: 'Démos' },
  { id: 'competences', href: '#competences', label: 'Compétences' },
  { id: 'parcours', href: '#parcours', label: 'Parcours' },
];

interface NavbarProps {
  lightMode: boolean;
  activeSection: SectionId;
  scrollProgress: number;
  onOpenIndex: () => void;
}

export function Navbar({
  lightMode,
  activeSection,
  scrollProgress,
  onOpenIndex,
}: NavbarProps) {
  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 h-[64px] border-b backdrop-blur-xl transition-colors duration-300 ${
        lightMode
          ? 'bg-[#F4F6F9]/88 border-[#0D111A]/10 text-[#0D111A]'
          : 'bg-[#05070B]/74 border-white/10 text-[#F2F5FA]'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-2 sm:gap-4 px-4 sm:px-8">
        {/* Identity */}
        <a href="#accueil" className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#1B4DFF] font-bricolage text-xs sm:text-sm font-extrabold text-white">
            MF
          </span>
          <span className="font-archivo text-sm font-bold tracking-tight whitespace-nowrap">
            <span className="sm:hidden">M. Faye</span>
            <span className="hidden sm:inline">Mohamed Faye</span>
          </span>
          <span
            className={`hidden xl:inline font-mono-tech text-[11px] whitespace-nowrap ${
              lightMode ? 'text-[#0D111A]/52' : 'text-white/50'
            }`}
          >
            DIC1 · ESP Dakar
          </span>
        </a>

        {/* Segmented Floating Pill Navigation (MotionSites orvante-agency pattern) */}
        <nav
          aria-label="Navigation principale"
          className={`hidden lg:flex items-center gap-1 rounded-full border p-1 ${
            lightMode
              ? 'border-[#0D111A]/10 bg-white/75'
              : 'border-white/12 bg-white/[0.05]'
          }`}
        >
          {NAV_LINKS.map((link) => {
            const active = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors ${
                  active
                    ? lightMode
                      ? 'text-white'
                      : 'text-[#050608]'
                    : lightMode
                      ? 'text-[#0D111A]/68 hover:text-[#0D111A]'
                      : 'text-white/70 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
                    className={`absolute inset-0 rounded-full ${
                      lightMode ? 'bg-[#0D111A]' : 'bg-[#F2F5FA]'
                    }`}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Compact Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenIndex}
            className={`pressable inline-flex h-9 items-center gap-1.5 rounded-full border px-3 sm:px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              lightMode
                ? 'border-[#0D111A]/14 bg-white text-[#0D111A] hover:border-[#0D111A]/40'
                : 'border-white/18 bg-white/[0.08] text-white hover:bg-white/15'
            }`}
          >
            <GridFour size={14} weight="bold" />
            <span>Index</span>
          </button>

          <a
            href="#contact"
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1B4DFF] px-3.5 sm:px-4 text-xs font-bold text-white whitespace-nowrap shadow-[0_6px_18px_rgba(27,77,255,0.28)] hover:bg-[#143CE0]"
          >
            <span className="sm:hidden">Contact</span>
            <span className="hidden sm:inline">Me contacter</span>
            <ArrowUpRight size={14} weight="bold" />
          </a>
        </div>
      </div>

      {/* Precision Scroll Progress Hairline */}
      <div
        className={`absolute bottom-0 left-0 h-[2px] w-full ${
          lightMode ? 'bg-[#0D111A]/8' : 'bg-white/10'
        }`}
      >
        <div
          className="h-full bg-[#1B4DFF] transition-[width] duration-75"
          style={{ width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>
    </header>
  );
}
