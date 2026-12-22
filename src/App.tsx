import { useCallback, useRef, useState } from 'react';
import { useScroll, useMotionValueEvent } from 'motion/react';
import { Navbar, type SectionId } from './components/Navbar';
import { CinematicHero } from './components/CinematicHero';
import { ScrollManifesto } from './components/ScrollManifesto';
import { RunwayProjectGallery } from './components/RunwayProjectGallery';
import { InteractiveDemos, type DemoTab } from './components/InteractiveDemos';
import { SkillsAndPass } from './components/SkillsAndPass';
import { JourneyAndContact } from './components/JourneyAndContact';
import { ProjectIndexModal } from './components/ProjectIndexModal';

const TRACKED_SECTIONS: SectionId[] = [
  'accueil',
  'projets',
  'demos',
  'competences',
  'parcours',
  'contact',
];

export default function App() {
  const [lightNav, setLightNav] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('accueil');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [indexOpen, setIndexOpen] = useState(false);
  const [activeDemoTab, setActiveDemoTab] = useState<DemoTab>('mci');

  const lightZoneRef = useRef<HTMLDivElement>(null);
  const jumpToProjectRef = useRef<(index: number) => void>(() => {});

  const { scrollYProgress } = useScroll();
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setScrollProgress(latest);

    // Deterministic polarity flip right as the curved light Runway sheet crosses the 64px navbar
    const lightZone = lightZoneRef.current;
    if (lightZone) {
      const isLight = lightZone.getBoundingClientRect().top <= 72;
      setLightNav((prev) => (prev === isLight ? prev : isLight));
    }

    // Active section tracker for segmented navbar pill
    let current: SectionId = 'accueil';
    for (const id of TRACKED_SECTIONS) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= 160) {
        current = id;
      }
    }
    setActiveSection((prev) => (prev === current ? prev : current));
  });

  const registerJumpHandler = useCallback((fn: (idx: number) => void) => {
    jumpToProjectRef.current = fn;
  }, []);

  const handleJumpToProject = useCallback((idx: number) => {
    jumpToProjectRef.current(idx);
  }, []);

  return (
    <div className="relative min-h-[100svh] bg-[#05070B] text-[#F2F5FA]">
      <Navbar
        lightMode={lightNav}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onOpenIndex={() => setIndexOpen(true)}
      />

      <main>
        {/* 1. Full-bleed Prism Ring Cinema Hero + Dakar GMT Clock + Masked Bodoni Headline */}
        <CinematicHero />

        {/* 2. Scroll-Scrubbed Word-by-Word Editorial Manifesto + Tabular Facts */}
        <ScrollManifesto />

        {/* 3. Curved Light Gallery Sheet: 7-Stop Optical Runway, Live Demos, Skills + Lanyard Pass, Timeline & Cursor Trail Contact */}
        <div ref={lightZoneRef} className="relative z-20">
          <RunwayProjectGallery
            onOpenIndex={() => setIndexOpen(true)}
            onSelectDemo={setActiveDemoTab}
            registerJumpHandler={registerJumpHandler}
          />
          <InteractiveDemos activeTab={activeDemoTab} onSelectTab={setActiveDemoTab} />
          <SkillsAndPass />
          <JourneyAndContact />
        </div>
      </main>

      <ProjectIndexModal
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        onJumpToProject={handleJumpToProject}
      />
    </div>
  );
}
