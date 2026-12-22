import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';

const MANIFESTO_TEXT =
  '« Je construis des logiciels complets pensés pour le terrain : du schéma UML et de la base PostgreSQL jusqu’aux animations fluides qui rendent chaque outil évident à utiliser. »';

const WORDS = MANIFESTO_TEXT.split(' ');

const FACTS = [
  {
    value: '06',
    label: 'Projets complets',
    detail: 'Stage Autoroutes du Sénégal, clients à Dakar et dépôts publics vérifiables.',
  },
  {
    value: 'DIC1',
    label: 'Cycle Ingénieur · ESP',
    detail: 'École Supérieure Polytechnique de Dakar, après obtention du DUT (2026).',
  },
  {
    value: 'Full-Stack',
    label: 'Autonome de A à Z',
    detail: 'React, TypeScript, NestJS, Prisma, PostgreSQL et déploiement Docker.',
  },
];

function LitWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = (index / total) * 0.78;
  const end = Math.min(1, start + 0.16);
  const opacity = useTransform(progress, [start, end], [0.18, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.28em]">
      {word}
    </motion.span>
  );
}

export function ScrollManifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'end 0.45'],
  });

  return (
    <section
      id="manifeste"
      ref={sectionRef}
      className="relative scroll-mt-[72px] bg-[#05070B] text-[#F2F5FA] py-24 sm:py-36"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="max-w-5xl">
          <p className="hang-quotes font-archivo text-[clamp(1.7rem,3.8vw,3.3rem)] font-medium leading-[1.2] tracking-[-0.025em] text-[#F2F5FA]">
            {WORDS.map((word, idx) => (
              <LitWord
                key={`${word}-${idx}`}
                word={word}
                index={idx}
                total={WORDS.length}
                progress={scrollYProgress}
              />
            ))}
          </p>
        </div>

        {/* Hairline Architectural Proof Strip */}
        <div className="mt-16 sm:mt-24 grid grid-cols-1 md:grid-cols-3 border-t border-white/12">
          {FACTS.map((fact, idx) => (
            <div
              key={fact.label}
              className={`py-8 sm:py-10 ${
                idx > 0 ? 'border-t md:border-t-0 md:border-l border-white/12 md:pl-8' : ''
              } ${idx < FACTS.length - 1 ? 'md:pr-8' : ''}`}
            >
              <div className="font-mono-tech text-3xl sm:text-4xl font-bold tracking-tight text-[#F2F5FA]">
                {fact.value}
              </div>
              <div className="mt-2 font-archivo text-sm font-semibold text-white/92">
                {fact.label}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-white/60">
                {fact.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
