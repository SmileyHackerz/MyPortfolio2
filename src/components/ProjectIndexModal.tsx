import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, GithubLogo, X } from '@phosphor-icons/react';
import { PROJECTS, JOURNEY, PROFILE } from '../data/mohamed';

interface ProjectIndexModalProps {
  open: boolean;
  onClose: () => void;
  onJumpToProject: (index: number) => void;
}

export function ProjectIndexModal({
  open,
  onClose,
  onJumpToProject,
}: ProjectIndexModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-[#05070B]/95 text-[#F2F5FA] backdrop-blur-2xl p-5 sm:p-10"
        >
          <div className="mx-auto max-w-[1260px] space-y-8 pb-12">
            <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-6">
              <div>
                <div className="font-mono-tech text-xs text-[#5B8AFF]">
                  INDEX DU PORTFOLIO · {PROFILE.fullName.toUpperCase()} · DIC1 ESP DAKAR
                </div>
                <h2 className="mt-2 font-archivo text-3xl sm:text-4xl font-bold tracking-tight">
                  Accès direct aux 6 projets
                </h2>
                <p className="mt-1 text-sm text-white/62">
                  Sélectionne un projet pour y accéder instantanément dans la galerie ou ouvre son lien en ligne.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10 cursor-pointer"
                aria-label="Fermer l’index"
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {PROJECTS.map((p, idx) => {
                const primaryScreen = p.screens[0];
                const isContainLight = primaryScreen?.fit === 'contain-light';

                return (
                  <div
                    key={p.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] hover:border-white/28 transition-colors"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToProject(idx);
                        }}
                        className={`relative block aspect-[16/10] w-full overflow-hidden cursor-pointer text-left ${
                          isContainLight ? 'bg-[#F6F8FC] p-2' : 'bg-[#10141C]'
                        }`}
                      >
                        <img
                          src={p.image}
                          alt={p.imageAlt}
                          className={`h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] ${
                            isContainLight ? 'object-contain' : 'object-cover object-top'
                          }`}
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-[#050608]/80 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-white backdrop-blur-md">
                          PROJET {p.code}
                        </span>
                        {p.screens.length > 1 && (
                          <span className="absolute right-3 top-3 rounded-full bg-[#050608]/80 px-2.5 py-1 font-mono-tech text-[10px] text-white/85 backdrop-blur-md">
                            {p.screens.length} vues
                          </span>
                        )}
                      </button>

                      <div className="p-5">
                        <div className="flex items-center justify-between font-mono-tech text-[11px]">
                          <span style={{ color: p.accent }} className="font-semibold">
                            {p.context}
                          </span>
                          <span className="text-white/50">{p.period}</span>
                        </div>
                        <h3 className="mt-2 font-bricolage text-xl font-bold tracking-tight">
                          {p.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-white/68">{p.tagline}</p>
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {p.stack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full bg-white/8 px-2.5 py-0.5 font-mono-tech text-[10px] text-white/78"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mx-5 mb-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onJumpToProject(idx);
                        }}
                        className="pressable whitespace-nowrap inline-flex items-center gap-1.5 rounded-full bg-white text-[#05070B] px-3.5 py-1.5 text-xs font-bold cursor-pointer hover:bg-[#5B8AFF] hover:text-white"
                      >
                        <span>Voir le projet</span>
                        <ArrowUpRight size={13} weight="bold" />
                      </button>

                      <div className="flex items-center gap-3">
                        {p.liveUrl && (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold text-[#64DFC5] hover:underline"
                          >
                            Site live
                          </a>
                        )}
                        {p.githubUrl && (
                          <a
                            href={p.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-white/80 hover:text-white"
                          >
                            <GithubLogo size={14} />
                            <span>Code</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-white/12">
              {JOURNEY.slice(0, 4).map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-white/[0.025] p-4"
                >
                  <div className="font-mono-tech text-[10px] text-[#5B8AFF]">{item.period}</div>
                  <div className="mt-1 text-sm font-bold">{item.title}</div>
                  <div className="mt-0.5 text-xs text-white/55">{item.place}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
