import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle,
  Eye,
  EyeSlash,
  GithubLogo,
  LockKey,
  Ticket,
  WarningCircle,
} from '@phosphor-icons/react';
import { PROJECTS } from '../data/mohamed';

export type DemoTab = 'mci' | 'jammline' | 'focus';

const TABS: { id: DemoTab; label: string; sub: string }[] = [
  { id: 'mci', label: 'MCI · Autoroutes', sub: 'Workflow verrouillé' },
  { id: 'jammline', label: 'JammLine · Hôpital', sub: 'File temps réel' },
  { id: 'focus', label: 'Focus Bot · OpenCV', sub: 'Radar 3 secondes' },
];

interface InteractiveDemosProps {
  activeTab: DemoTab;
  onSelectTab: (tab: DemoTab) => void;
}

export function InteractiveDemos({ activeTab, onSelectTab }: InteractiveDemosProps) {
  // MCI state
  const [mciStep, setMciStep] = useState(0);
  const [mciMessage, setMciMessage] = useState(
    'Étape 01 active : incident déclaré sur PK-24, conditions météo enregistrées.',
  );

  // JammLine state
  const [nowServing, setNowServing] = useState(41);
  const [myTicket, setMyTicket] = useState<number | null>(null);

  // Focus Bot state
  const [gazeInside, setGazeInside] = useState(true);
  const [awaySec, setAwaySec] = useState(0);

  const mciSteps = PROJECTS[0].steps ?? [];

  useEffect(() => {
    if (activeTab !== 'focus') return;
    if (gazeInside) {
      setAwaySec(0);
      return;
    }
    const id = window.setInterval(() => {
      setAwaySec((prev) => Math.min(3.0, Number((prev + 0.1).toFixed(1))));
    }, 100);
    return () => window.clearInterval(id);
  }, [activeTab, gazeInside]);

  const clickMciStep = (idx: number) => {
    if (idx > mciStep + 1) {
      setMciMessage(
        `Verrouillage actif : validez l’étape 0${mciStep + 1} avant d’accéder à l’étape 0${idx + 1}.`,
      );
      return;
    }
    setMciStep(idx);
    setMciMessage(`Étape 0${idx + 1} (${mciSteps[idx].label}) validée et journalisée.`);
  };

  return (
    <section
      id="demos"
      className="relative z-20 scroll-mt-[72px] border-t border-[#0D111A]/8 bg-[#ECEFF4] text-[#0D111A] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-archivo text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04]">
              Testez la logique en direct.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#0D111A]/68">
              Manipule les règles métier réelles de trois projets clés : verrouillage d’étapes MCI, file hospitalière JammLine et détection 3 secondes Focus Bot.
            </p>
          </div>

          {/* Smooth Spring Segmented Switcher */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-[#DFE5EE] p-1.5 self-start lg:self-auto">
            {TABS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative rounded-xl px-4 py-2.5 text-left cursor-pointer transition-colors ${
                    active ? 'text-[#0D111A]' : 'text-[#0D111A]/60 hover:text-[#0D111A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="demo-tab-bg"
                      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                      className="absolute inset-0 rounded-xl bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10 block font-bricolage text-sm font-bold">
                    {item.label}
                  </span>
                  <span className="relative z-10 block font-mono-tech text-[10px] opacity-65">
                    {item.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Interactive Workbench */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
          className="rounded-[28px] border border-[#0D111A]/10 bg-white p-6 sm:p-9 shadow-[0_24px_60px_rgba(13,17,26,0.06)]"
        >
          {activeTab === 'mci' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0D111A]/10 pb-5">
                <div>
                  <div className="font-mono-tech text-xs font-semibold text-[#C86D14]">
                    MCI · AUTOROUTES DU SÉNÉGAL (ADS)
                  </div>
                  <h3 className="mt-1 font-bricolage text-2xl sm:text-3xl font-extrabold">
                    Workflow incident verrouillé en 4 étapes
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMciStep(0);
                    setMciMessage('Nouvel incident initialisé : étape 01 active.');
                  }}
                  className="pressable whitespace-nowrap rounded-full border border-[#0D111A]/18 px-4 py-2 text-xs font-bold hover:bg-[#0D111A]/5 cursor-pointer"
                >
                  Réinitialiser
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {mciSteps.map((s, idx) => {
                  const done = idx <= mciStep;
                  const next = idx === mciStep + 1;
                  return (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => clickMciStep(idx)}
                      className={`pressable text-left rounded-2xl border p-5 cursor-pointer transition-colors ${
                        done
                          ? 'border-[#158C72] bg-[#158C72]/8 text-[#0D111A]'
                          : next
                            ? 'border-[#1B4DFF] bg-[#1B4DFF]/6 text-[#0D111A]'
                            : 'border-[#0D111A]/10 bg-[#F4F6F9] text-[#0D111A]/52'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                        <span className="font-bold">ÉTAPE {s.code}</span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 font-bold text-[#11735D]">
                            <CheckCircle size={15} weight="fill" />
                            <span>Validée</span>
                          </span>
                        ) : next ? (
                          <span className="text-[#1B4DFF] font-bold">Valider →</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 opacity-75">
                            <LockKey size={13} />
                            <span>Verrouillée</span>
                          </span>
                        )}
                      </div>
                      <div className="mt-3 font-bricolage text-lg font-bold">{s.label}</div>
                      <p className="mt-1.5 text-xs leading-relaxed opacity-80">{s.detail}</p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#0B0E14] px-4 py-3 font-mono-tech text-xs text-[#64DFC5]">
                {mciMessage}
              </div>
            </div>
          )}

          {activeTab === 'jammline' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="font-mono-tech text-xs font-semibold text-[#1B4DFF]">
                  JAMMLINE · PARCOURS PATIENT TEMPS RÉEL
                </div>
                <h3 className="font-bricolage text-2xl sm:text-3xl font-extrabold">
                  Synchronisation Patient et Médecin
                </h3>
                <p className="text-sm sm:text-base text-[#0D111A]/70 leading-relaxed">
                  Prends un ticket comme un patient sur mobile, puis appelle le numéro suivant depuis le poste médecin pour suivre la file en direct.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setMyTicket(nowServing + 3)}
                    className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full bg-[#1B4DFF] px-5 py-3 text-xs font-bold text-white shadow-[0_8px_22px_rgba(27,77,255,0.28)] cursor-pointer"
                  >
                    <Ticket size={16} weight="bold" />
                    <span>Prendre un ticket</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNowServing((n) => n + 1)}
                    className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full border border-[#0D111A]/18 bg-[#F4F6F9] px-5 py-3 text-xs font-bold text-[#0D111A] cursor-pointer hover:bg-[#E4EAF2]"
                  >
                    <span>Médecin : Appeler suivant</span>
                  </button>
                  <a
                    href={PROJECTS[4].liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="whitespace-nowrap inline-flex items-center gap-1 px-2 py-2 text-xs font-bold text-[#1B4DFF] underline underline-offset-4"
                  >
                    <span>Ouvrir JammLine</span>
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#0B0E14] p-6 text-center text-white">
                  <div className="font-mono-tech text-[11px] text-white/55">APPEL EN COURS</div>
                  <div className="mt-2 font-mono-tech text-4xl sm:text-5xl font-bold text-[#64DFC5]">
                    #A-{nowServing}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#0D111A]/12 bg-[#F4F6F9] p-6 text-center">
                  <div className="font-mono-tech text-[11px] text-[#0D111A]/55">MON TICKET</div>
                  <div className="mt-2 font-mono-tech text-4xl sm:text-5xl font-bold text-[#0D111A]">
                    {myTicket ? `#A-${myTicket}` : '--'}
                  </div>
                  <div className="mt-2 font-mono-tech text-xs font-semibold text-[#1B4DFF]">
                    {!myTicket
                      ? 'En attente'
                      : myTicket <= nowServing
                        ? 'C’est votre tour !'
                        : `${myTicket - nowServing} pers. devant vous`}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'focus' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="font-mono-tech text-xs font-semibold text-[#15803D]">
                  FOCUS BOT · PYTHON & OPENCV
                </div>
                <h3 className="font-bricolage text-2xl sm:text-3xl font-extrabold">
                  Détection de distraction après 3 s
                </h3>
                <p className="text-sm sm:text-base text-[#0D111A]/70 leading-relaxed">
                  Survole le cadre radar pour simuler la détection des yeux par classifieur Haar. Sors le curseur pendant 3 secondes pour déclencher l’alerte Focus Bot.
                </p>
                <a
                  href={PROJECTS[5].githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pressable whitespace-nowrap inline-flex items-center gap-2 rounded-full bg-[#0D111A] px-5 py-3 text-xs font-bold text-white"
                >
                  <GithubLogo size={15} weight="bold" />
                  <span>Code source sur GitHub</span>
                </a>
              </div>

              <div className="lg:col-span-7">
                <div
                  onPointerEnter={() => setGazeInside(true)}
                  onPointerLeave={() => setGazeInside(false)}
                  onClick={() => setGazeInside((g) => !g)}
                  className={`rounded-2xl border-2 p-8 text-center transition-colors duration-200 cursor-pointer ${
                    awaySec >= 3
                      ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#991B1B]'
                      : gazeInside
                        ? 'border-[#15803D] bg-[#15803D]/10 text-[#14532D]'
                        : 'border-[#D97706] bg-[#D97706]/10 text-[#92400E]'
                  }`}
                >
                  <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
                    {awaySec >= 3 ? (
                      <WarningCircle size={28} weight="fill" className="text-[#DC2626]" />
                    ) : gazeInside ? (
                      <Eye size={28} weight="fill" className="text-[#15803D]" />
                    ) : (
                      <EyeSlash size={28} weight="fill" className="text-[#D97706]" />
                    )}
                  </div>
                  <div className="mt-4 font-mono-tech text-xl sm:text-2xl font-bold">
                    {awaySec >= 3
                      ? 'ALARME DÉCLENCHÉE (3.0 s)'
                      : gazeInside
                        ? 'REGARD DÉTECTÉ · FOCUS OK'
                        : `HORS CHAMP : ${awaySec.toFixed(1)} s / 3.0 s`}
                  </div>
                  <p className="mt-2 text-xs opacity-80">
                    {gazeInside
                      ? 'Sors le curseur (ou touche la carte) pour lancer le compte à rebours.'
                      : 'Reviens dans la zone (ou touche la carte) pour réinitialiser la détection.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
