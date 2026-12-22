import { useRef } from 'react';
import { CaretRight, CheckCircle, GlobeHemisphereWest, MapPin } from '@phosphor-icons/react';
import { PROFILE, SKILL_GROUPS } from '../data/mohamed';

const PASS_ROWS = [
  { label: 'NOM', value: 'MOHAMED FAYE' },
  { label: 'CURSUS', value: 'DIC1 INFORMATIQUE' },
  { label: 'ÉCOLE', value: 'ESP DAKAR' },
  { label: 'DIPLÔME', value: 'DUT INFO · 2026' },
];

export function SkillsAndPass() {
  const lanyardSwingRef = useRef<HTMLDivElement>(null);

  // Damped pendulum impulse layered over gentle idle sway (MotionSites laptop-portfolio.md §8)
  const triggerSwing = () => {
    const el = lanyardSwingRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    el.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(-6.2deg)', offset: 0.22 },
        { transform: 'rotate(4.1deg)', offset: 0.52 },
        { transform: 'rotate(-2.0deg)', offset: 0.78 },
        { transform: 'rotate(0deg)' },
      ],
      {
        duration: 1350,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        composite: 'add',
      },
    );
  };

  return (
    <section
      id="competences"
      className="relative z-20 scroll-mt-[72px] border-t border-[#0D111A]/8 bg-[#F4F6F9] text-[#0D111A] py-20 sm:py-28 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
        {/* Left 7 Columns: Clean Architectural Craft Pillars + Languages (zero networking highlight) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-2.5">
            <h2 className="font-archivo text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04]">
              Stack technique & profil.
            </h2>
            <p className="max-w-[54ch] text-sm sm:text-base leading-relaxed text-[#0D111A]/66">
              Une stack full-stack orientée produit : interfaces rapides et typées côté client, API structurées côté serveur et déploiement propre en conteneurs.
            </p>
          </div>

          <div className="divide-y divide-[#0D111A]/10 border-y border-[#0D111A]/10">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.code}
                className="group -mx-3 px-3 rounded-2xl py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start transition-colors hover:bg-white/70"
              >
                <div className="sm:col-span-5 flex items-start gap-3">
                  <span className="font-mono-tech text-xs font-bold text-[#1B4DFF] pt-1">
                    {group.code}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-1.5 font-bricolage text-xl font-bold tracking-tight text-[#0D111A]">
                      <span>{group.title}</span>
                      <CaretRight
                        size={15}
                        weight="bold"
                        className="text-[#1B4DFF] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                      />
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#0D111A]/60">
                      {group.summary}
                    </p>
                  </div>
                </div>

                <div className="sm:col-span-7 flex flex-wrap gap-1.5 sm:justify-end">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#0D111A]/10 bg-white px-3 py-1.5 font-mono-tech text-[11px] font-medium text-[#0D111A]/82 transition-colors group-hover:border-[#0D111A]/22"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Discreet Real Spoken Languages Strip from Official CV */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-[#0D111A]/70">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D111A]/48">
              <GlobeHemisphereWest size={14} weight="bold" />
              <span>Langues</span>
            </span>
            {PROFILE.languages.map((lang) => (
              <span key={lang.name} className="inline-flex items-center gap-1.5">
                <strong className="font-semibold text-[#0D111A]">{lang.name}</strong>
                <span className="font-mono-tech text-[11px] text-[#0D111A]/55">({lang.level})</span>
              </span>
            ))}
          </div>
        </div>

        {/* Right 5 Columns: Swinging Physical Lanyard ID Badge with Real Portrait (MotionSites laptop-portfolio.md) */}
        <div className="lg:col-span-5 flex flex-col items-center lg:pt-2">
          <div className="relative w-full max-w-[366px] rounded-[32px] border border-[#0D111A]/10 bg-[#0B0E14] px-6 pb-9 pt-0 shadow-[0_28px_70px_rgba(13,17,26,0.16)] overflow-hidden">
            {/* Subtle radial top ambient lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(80% 55% at 50% 0%, rgba(27, 77, 255, 0.24) 0%, rgba(11, 14, 20, 0) 70%)',
              }}
            />

            {/* Swinging Lanyard Assembly anchored at top center */}
            <div
              ref={lanyardSwingRef}
              onPointerEnter={triggerSwing}
              onClick={triggerSwing}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerSwing();
                }
              }}
              aria-label="Badge ingénieur Mohamed Faye. Survole ou clique pour le faire balancer."
              className="lanyard-sway relative mx-auto flex flex-col items-center cursor-grab active:cursor-grabbing focus-visible:outline-white"
            >
              {/* Woven Lanyard Strap */}
              <div className="relative h-16 w-7 bg-gradient-to-b from-[#161B26] via-[#1E2636] to-[#121620] shadow-md flex items-center justify-center">
                <span className="h-full w-[2px] bg-[#1B4DFF]/75" />
                <span className="absolute bottom-2 font-mono-tech text-[7px] tracking-[0.22em] text-white/45 uppercase">
                  ESP
                </span>
              </div>

              {/* Brushed Metal Swivel Clasp */}
              <div className="relative z-10 -mt-1 flex flex-col items-center">
                <div className="h-3.5 w-9 rounded-sm bg-gradient-to-b from-[#DCE2EC] to-[#8C96A6] shadow-sm" />
                <div className="h-4 w-3 rounded-b-full border-2 border-[#C8D0DC] bg-transparent -mt-0.5" />
              </div>

              {/* Clear Plastic Sleeve + Laminated Card */}
              <div className="relative -mt-1.5 w-full max-w-[278px] rounded-[20px] border border-white/25 bg-white/10 p-2 backdrop-blur-md shadow-[0_22px_50px_rgba(0,0,0,0.45)]">
                {/* Punch slot on sleeve */}
                <div className="mx-auto mb-1.5 h-2 w-12 rounded-full bg-[#0B0E14]/80 ring-1 ring-white/25" />

                {/* Inner Printed Card (cool slate white matching page hue) */}
                <div className="rounded-[14px] bg-[#F8FAFD] p-5 text-[#111520] shadow-inner">
                  <div className="flex items-start justify-between">
                    <div className="font-archivo text-[22px] font-extrabold leading-[0.95] tracking-[-0.03em]">
                      ENGINEER
                      <br />
                      PASS
                    </div>
                    <span className="font-mono-tech text-[11px] font-bold text-[#1B4DFF]">
                      2026
                    </span>
                  </div>

                  <div className="mt-2.5 border-t border-[#111520]/80 pt-1.5 font-mono-tech text-[10.5px] font-bold tracking-[0.05em] uppercase text-[#111520]/80">
                    FULL-STACK // DIC1 ESP DAKAR
                  </div>

                  {/* Real Portrait Photo Tile (exact laptop-portfolio.md §5.3 portrait proportions) */}
                  <div className="my-3.5 flex items-center gap-3.5 rounded-xl bg-[#EEF2F7] p-2.5 ring-1 ring-black/8">
                    <div className="h-[88px] w-[76px] shrink-0 overflow-hidden rounded-lg bg-[#D6DDE7] ring-1 ring-black/10 shadow-xs">
                      <img
                        src={PROFILE.portrait}
                        alt="Portrait officiel de Mohamed Faye"
                        draggable={false}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="inline-flex items-center gap-1 rounded-full bg-[#158C72]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#11735D]">
                        <CheckCircle size={12} weight="fill" />
                        <span>Disponible</span>
                      </div>
                      <div className="font-bricolage text-sm font-extrabold leading-tight text-[#111318]">
                        {PROFILE.fullName}
                      </div>
                      <div className="flex items-center gap-1 text-[10.5px] text-[#111318]/65 truncate">
                        <MapPin size={11} weight="fill" />
                        <span>{PROFILE.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Dotted Data Rows (laptop-portfolio.md §5.3) */}
                  <div className="space-y-1">
                    {PASS_ROWS.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-end justify-between border-b-[1.5px] border-dotted border-[#232A38]/55 py-1.5 font-mono-tech text-[10.5px]"
                      >
                        <span className="font-bold text-[#111520]/62">{row.label}</span>
                        <b className="font-semibold text-[#111520]">{row.value}</b>
                      </div>
                    ))}
                  </div>

                  {/* Crisp Serial Strip */}
                  <div className="mt-3.5 flex items-center justify-between pt-1">
                    <div className="flex items-center gap-[2px]" aria-hidden="true">
                      {[3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 2, 3, 1].map((w, i) => (
                        <span
                          key={i}
                          className="block h-5 bg-[#111318]"
                          style={{ width: `${w}px` }}
                        />
                      ))}
                    </div>
                    <span className="font-mono-tech text-[9px] tracking-[0.14em] text-[#111318]/50">
                      DKR-ESP-26
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="relative z-10 mt-5 text-center font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/45">
              Survole ou clique le badge pour le faire osciller
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
