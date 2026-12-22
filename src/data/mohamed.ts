export interface ProjectScreen {
  src: string;
  label: string;
  alt: string;
  fit: 'cover' | 'contain-light' | 'mobile-phone';
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  urlLabel: string;
  category: string;
  tagline: string;
  summary: string;
  role: string;
  period: string;
  context: string;
  status: string;
  image: string;
  imageAlt: string;
  screens: ProjectScreen[];
  stack: string[];
  accent: string;
  liveUrl?: string;
  githubUrl?: string;
  demoTab?: 'mci' | 'jammline' | 'focus';
  deliverables: string[];
  steps?: { code: string; label: string; detail: string }[];
}

export interface JourneyItem {
  period: string;
  title: string;
  place: string;
  detail: string;
  current: boolean;
  certificateImage?: string;
  certificateMeta?: string;
}

export const HERO_MEDIA = {
  // MotionSites Media Shelf #55 : Prism Ring (optical glass light refraction on deep obsidian)
  videoUrl:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260806_133255_956f653f-5d80-4b06-abd5-0f46c98b60fa.mp4',
} as const;

export const PROFILE = {
  fullName: 'Mohamed Faye',
  firstName: 'Mohamed',
  lastName: 'Faye',
  initials: 'MF',
  portrait: '/assets/portrait-mohamed.webp',
  role: 'Développeur Full-Stack',
  degree: 'DIC1 Informatique',
  degreeFull: 'Diplôme d’Ingénieur de Conception (DIC)',
  school: 'École Supérieure Polytechnique (ESP), Dakar',
  schoolShort: 'ESP Dakar',
  location: 'Dakar, Sénégal',
  status: 'Disponible pour projets & stages',
  bioShort:
    'Étudiant en DIC1 Informatique à l’ESP de Dakar, diplômé d’un DUT Informatique (2026). Je conçois des logiciels complets, de la base de données jusqu’à l’interface animée.',
  languages: [
    { name: 'Français', level: 'Courant' },
    { name: 'Anglais', level: 'C1' },
    { name: 'Wolof', level: 'Langue maternelle' },
  ],
  contact: {
    email: 'fayemohamed82@gmail.com',
    whatsappDisplay: '+221 78 525 99 28',
    whatsappUrl: 'https://wa.me/221785259928',
    telUrl: 'tel:+221785259928',
    linkedinUrl: 'https://www.linkedin.com/in/mohamed-faye-1420663a8',
    githubUrl: 'https://github.com/SmileyHackerz',
    instagramUrl: 'https://www.instagram.com/mouh_negro/',
    cvUrl: '/cv-mohamed-faye.pdf',
    cvDownloadName: 'CV-Mohamed-Faye-DIC1-ESP.pdf',
    seriousPortfolioUrl: 'https://mohamed-faye-portfolio.vercel.app/',
  },
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'mci',
    code: '01',
    title: 'MCI, Main Courante Informatisée',
    shortTitle: 'MCI · ADS',
    urlLabel: 'ads-control-room · mci',
    category: 'Plateforme Full-Stack',
    tagline: 'Digitalisation du suivi des incidents autoroutiers pour Autoroutes du Sénégal.',
    summary:
      'Livrée en autonomie complète lors de mon stage de fin d’études chez Autoroutes du Sénégal : authentification par matricule, gestion des rôles, tableau de bord temps réel (météo et synoptique A1/A2), workflow verrouillé en quatre étapes et historique filtrable avec export Excel.',
    role: 'Développeur full-stack, stage',
    period: 'Mai à juillet 2026',
    context: 'Autoroutes du Sénégal (ADS)',
    status: 'Projet interne',
    image: '/assets/mci-dashboard.webp',
    imageAlt: 'Tableau de bord ADS Control Room du module MCI montrant la météo, le synoptique A1/A2 et les incidents en cours',
    screens: [
      {
        src: '/assets/mci-dashboard.webp',
        label: 'Tableau de bord',
        alt: 'ADS Control Room : moniteur météo, synoptique réseau A1/A2 et alertes en direct',
        fit: 'contain-light',
      },
      {
        src: '/assets/mci-auth.webp',
        label: 'Connexion Agent',
        alt: 'Écran d’authentification ADS Traffic Control par matricule agent',
        fit: 'cover',
      },
      {
        src: '/assets/mci-historique.webp',
        label: 'Historique & Excel',
        alt: 'Historique filtrable des incidents MCI avec bouton Exporter Excel',
        fit: 'contain-light',
      },
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Prisma', 'PostgreSQL', 'Docker'],
    accent: '#1B4DFF',
    demoTab: 'mci',
    deliverables: [
      'Authentification par matricule et rôles opérateur / superviseur',
      'Workflow incident verrouillé en quatre étapes',
      'Moniteur météo et synoptique temps réel A1 / A2',
      'Historique multi-filtres et export Excel au format ADS',
      'Déploiement Docker Compose et suivi Git / GitLab',
    ],
    steps: [
      { code: '01', label: 'Déclaration', detail: 'Saisie terrain horodatée, point kilométrique et météo en direct.' },
      { code: '02', label: 'Suivi', detail: 'Prise en charge par le poste de contrôle avec historique verrouillé.' },
      { code: '03', label: 'Actions', detail: 'Patrouilles, dépannage et consignes tracées par rôle.' },
      { code: '04', label: 'Résolution', detail: 'Clôture contrôlée et export Excel conforme au format ADS.' },
    ],
  },
  {
    id: 'cabinet-mame-fary',
    code: '02',
    title: 'Cabinet Dentaire Mame Fary',
    shortTitle: 'Mame Fary',
    urlLabel: 'cabinetdentairemamefary.com',
    category: 'Application Métier',
    tagline: 'Site vitrine et gestion complète de cabinet : patients, soins et rendez-vous.',
    summary:
      'Plateforme conçue pour le Cabinet Dentaire Mame Fary de la Docteure Ndiaye (Rufisque Ouest, Dakar) : prise de rendez-vous en ligne, catalogue complet des soins et spécialités, dossiers patients et agenda praticien sécurisé.',
    role: 'Développeur full-stack',
    period: '2026',
    context: 'Client, cabinet dentaire',
    status: 'En ligne',
    image: '/assets/mame-fary-hero.webp',
    imageAlt: 'Page d’accueil réelle du Cabinet Dentaire Mame Fary avec prise de rendez-vous en ligne',
    screens: [
      {
        src: '/assets/mame-fary-hero.webp',
        label: 'Accueil & RDV',
        alt: 'Vitrine du Cabinet Dentaire Mame Fary avec la Docteure Ndiaye et réservation en ligne',
        fit: 'cover',
      },
      {
        src: '/assets/mame-fary-soins.webp',
        label: 'Soins & Spécialités',
        alt: 'Catalogue filtrable des soins et spécialités dentaires du cabinet',
        fit: 'cover',
      },
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Prisma', 'JWT'],
    accent: '#7C3AED',
    liveUrl: 'https://cabinetdentairemamefary.com',
    deliverables: [
      'Vitrine publique et prise de rendez-vous rapide en ligne',
      'Catalogue interactif des soins et spécialités dentaires',
      'Dossiers patients, actes pratiqués et agenda praticien',
      'API NestJS sécurisée par authentification JWT',
    ],
  },
  {
    id: 'amsa-shop',
    code: '03',
    title: 'Amsa Shop',
    shortTitle: 'Amsa Shop',
    urlLabel: 'amsashop.com · almadies',
    category: 'E-Commerce & 3D',
    tagline: 'Vitrine digitale d’une boutique de prêt-à-porter, accessoires et parfums aux Almadies.',
    summary:
      'Direction artistique éditoriale pensée mobile-first pour les visiteurs venant d’Instagram et TikTok : trois univers distincts (vêtements, accessoires, parfums), mode clair/sombre, commande WhatsApp directe et catalogue NestJS / PostgreSQL.',
    role: 'Développeur full-stack',
    period: '2026',
    context: 'Client, boutique Amsa Shop',
    status: 'Bientôt en ligne',
    image: '/assets/amsa-shop-hero.webp',
    imageAlt: 'Écran d’accueil réel d’Amsa Shop aux Almadies avec typographie éditoriale sur fond boutique',
    screens: [
      {
        src: '/assets/amsa-shop-hero.webp',
        label: 'Vitrine Hero',
        alt: 'Page d’accueil Amsa Shop Almadies 2, Dakar avec accès collection et WhatsApp',
        fit: 'cover',
      },
      {
        src: '/assets/amsa-shop-univers.webp',
        label: 'Trois univers',
        alt: 'Section éditoriale Trois univers, une seule adresse en mode clair',
        fit: 'cover',
      },
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'Tailwind CSS', 'NestJS', 'Prisma', 'PostgreSQL'],
    accent: '#B88326',
    deliverables: [
      'Direction visuelle éditoriale et mode clair / sombre',
      'Trois univers : prêt-à-porter, accessoires et parfums',
      'Parcours rapide relié à WhatsApp pour le trafic social',
      'Backend NestJS, Prisma et base PostgreSQL',
    ],
  },
  {
    id: 'pencc-mi',
    code: '04',
    title: 'Pencc Mi',
    shortTitle: 'Pencc Mi',
    urlLabel: 'pencc-mi · média indépendant',
    category: 'Média & CMS',
    tagline: 'Site d’actualités indépendant doté d’un système complet de gestion de contenu.',
    summary:
      'Conçue pour le journalisme indépendant : consultation publique par rubriques (Culture, Éducation, Politique, Sport, Technologie), moteur de recherche intégré et CMS maison complet pour créer, éditer et modérer les articles par rôle.',
    role: 'Développeur',
    period: '2025',
    context: 'Projet académique',
    status: 'Code public',
    image: '/assets/pencc-mi-hero.webp',
    imageAlt: 'Page d’accueil réelle du média indépendant Pencc Mi avec recherche et rubriques',
    screens: [
      {
        src: '/assets/pencc-mi-hero.webp',
        label: 'Une éditoriale',
        alt: 'Bannière principale Pencc Mi : L’information à sa source, sans compromis',
        fit: 'cover',
      },
      {
        src: '/assets/pencc-mi-articles.webp',
        label: 'Fil d’articles',
        alt: 'Grille de lecture publique des articles classés par rubrique',
        fit: 'cover',
      },
    ],
    stack: ['PHP', 'MySQL', 'JavaScript', 'HTML / CSS'],
    accent: '#C83A32',
    githubUrl: 'https://github.com/SmileyHackerz/Pencc-Mi',
    deliverables: [
      'Consultation publique classée par rubriques et recherche',
      'CMS sur mesure : ajout, édition et suppression d’articles',
      'Séparation des rôles éditeur et administrateur',
    ],
  },
  {
    id: 'jammline',
    code: '05',
    title: 'JammLine',
    shortTitle: 'JammLine',
    urlLabel: 'jammline-app.vercel.app',
    category: 'Application Temps Réel',
    tagline: 'Gestion des files d’attente hospitalières pour fluidifier le parcours patient.',
    summary:
      'Trois interfaces dédiées : suivi du ticket et de la position en temps réel sur téléphone côté patient, poste de consultation côté médecin pour appeler les patients et espace administrateur pour superviser l’affluence.',
    role: 'Développeur frontend',
    period: '2025',
    context: 'Projet académique',
    status: 'En ligne',
    image: '/assets/jammline-medecin.webp',
    imageAlt: 'Interface réelle Espace Médical de JammLine affichant la file d’attente et le ticket T010',
    screens: [
      {
        src: '/assets/jammline-medecin.webp',
        label: 'Espace Médecin',
        alt: 'Tableau de bord médecin JammLine avec patients en attente, en cours et terminés',
        fit: 'cover',
      },
      {
        src: '/assets/jammline-login.webp',
        label: 'Connexion Rôles',
        alt: 'Écran de connexion JammLine avec sélecteur Patient, Médecin et Admin',
        fit: 'cover',
      },
      {
        src: '/assets/jammline-patient-mobile.webp',
        label: 'Mobile Patient',
        alt: 'Vue mobile patient JammLine affichant le ticket T010 et sa progression',
        fit: 'mobile-phone',
      },
    ],
    stack: ['React', 'Next.js', 'Tailwind CSS'],
    accent: '#0E9F8B',
    liveUrl: 'https://jammline-app.vercel.app/',
    githubUrl: 'https://github.com/SmileyHackerz/JammLine',
    demoTab: 'jammline',
    deliverables: [
      'Interface mobile patient avec progression du ticket en direct',
      'Poste soignant pour démarrer ou annuler une consultation',
      'Sélecteur de rôles Patient, Médecin et Administrateur',
    ],
  },
  {
    id: 'focus-bot',
    code: '06',
    title: 'Focus Bot',
    shortTitle: 'Focus Bot',
    urlLabel: 'focus-bot.py · python opencv',
    category: 'Vision par Ordinateur',
    tagline: 'Assistant de concentration silencieux par détection du regard via webcam.',
    summary:
      'Programme Python tournant en arrière-plan sans fenêtre : un classifieur Haar surveille les yeux sur chaque frame. Après trois secondes sans regard détecté, un thread déclenche une alarme sonore et ouvre une fenêtre OpenCV.',
    role: 'Développeur',
    period: '2025',
    context: 'Projet personnel',
    status: 'Code public',
    image: '/assets/focus-bot.jpg',
    imageAlt: 'Objectif optique noir mat usiné sur socle en ardoise représentant la détection webcam de Focus Bot',
    screens: [
      {
        src: '/assets/focus-bot.jpg',
        label: 'Optique & OpenCV',
        alt: 'Illustration optique représentant la surveillance webcam silencieuse de Focus Bot',
        fit: 'cover',
      },
    ],
    stack: ['Python', 'OpenCV', 'Vision par ordinateur'],
    accent: '#16A34A',
    githubUrl: 'https://github.com/SmileyHackerz/Focus-Bot',
    demoTab: 'focus',
    steps: [
      { code: '01', label: 'Flux webcam', detail: 'Capture vidéo continue en arrière-plan.' },
      { code: '02', label: 'Détection yeux · Haar', detail: 'Analyse de chaque image via classifieur en cascade.' },
      { code: '03', label: '3 s sans regard', detail: 'Chronomètre d’inattention franchissant le seuil critique.' },
      { code: '04', label: 'Alarme + fenêtre', detail: 'Thread sonore en boucle et alerte OpenCV.' },
    ],
    deliverables: [
      'Analyse vidéo temps réel par classifieur Haar',
      'Exécution silencieuse en arrière-plan',
      'Thread asynchrone pour alarme sonore',
    ],
  },
];

// Real authentic project captures sprayed by the closing Cursor Image Trail
export const TRAIL_IMAGES: string[] = [
  '/assets/mci-auth.webp',
  '/assets/amsa-shop-hero.webp',
  '/assets/mame-fary-hero.webp',
  '/assets/pencc-mi-hero.webp',
  '/assets/jammline-medecin.webp',
  '/assets/mci-dashboard.webp',
  '/assets/amsa-shop-univers.webp',
  '/assets/jammline-login.webp',
];

export const SKILL_GROUPS = [
  {
    code: '01',
    title: 'Frontend & Motion',
    summary: 'Interfaces rapides, typées, fluides et responsives.',
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'JavaScript', 'Motion', 'Three.js', 'HTML / CSS'],
  },
  {
    code: '02',
    title: 'Backend & Programmation',
    summary: 'Architectures serveur propres, API métiers et algorithmique.',
    items: ['NestJS', 'Prisma', 'PHP', 'API REST', 'JWT', 'Java', 'Langage C', 'Python'],
  },
  {
    code: '03',
    title: 'Bases de données & Modélisation',
    summary: 'Schémas relationnels rigoureux et requêtes optimisées.',
    items: ['PostgreSQL', 'MySQL', 'SQL', 'UML', 'Prisma ORM'],
  },
  {
    code: '04',
    title: 'Outils & Environnement',
    summary: 'Du poste de développement jusqu’au déploiement conteneurisé.',
    items: ['Docker', 'Docker Compose', 'Git', 'GitHub', 'GitLab', 'Linux (Bash)', 'VS Code', 'OpenCV'],
  },
];

export const JOURNEY: JourneyItem[] = [
  {
    period: '2026 à aujourd’hui',
    title: 'Diplôme d’Ingénieur de Conception (DIC1 Informatique)',
    place: 'École Supérieure Polytechnique (ESP), Dakar',
    detail: 'Cycle ingénieur en génie informatique : architectures logicielles, systèmes distribués et conception d’applications à grande échelle.',
    current: true,
  },
  {
    period: 'Mai à juillet 2026',
    title: 'Stage Développeur Full-Stack',
    place: 'Autoroutes du Sénégal (ADS)',
    detail: 'Conception et développement en autonomie de MCI (ADS Control Room) : authentification par matricule, gestion des rôles, tableau de bord temps réel et export Excel.',
    current: false,
  },
  {
    period: '2024 à 2026',
    title: 'Diplôme Universitaire de Technologie (DUT Informatique)',
    place: 'École Supérieure Polytechnique (ESP), Dakar',
    detail: 'Technicien supérieur en informatique : développement full-stack, bases de données relationnelles, génie logiciel et administration Linux.',
    current: false,
  },
  {
    period: 'Mai 2025',
    title: 'Certificat HCIA-Datacom V1.0',
    place: 'Huawei Talent Online',
    detail: 'Attestation de validation de la formation aux fondamentaux réseaux IP, routage et commutation.',
    current: false,
    certificateImage: '/assets/certificat-hcia-datacom.webp',
    certificateMeta: 'Émis le 04 mai 2025 · Code EBG20250504000231',
  },
  {
    period: '2024',
    title: 'Baccalauréat Scientifique (S2), mention Bien',
    place: 'Lycée Ama School, Rufisque',
    detail: 'Série scientifique : mathématiques, physique-chimie et sciences de la vie et de la terre.',
    current: false,
  },
];
