export type ProjectCategory = 'ai' | 'immersive' | 'learning' | 'assistive' | 'trust' | 'civic';

export interface Project {
  id: string;
  number: string;
  type: string;
  title: string;
  description: string;
  category: ProjectCategory;
  glyph: string;
  sourceUrl: string;
  liveUrl?: string;
  caseStudyUrl?: string;
  modules: string[];
  status: 'live' | 'concept' | 'alpha';
  note?: string;
}

export const categories: Array<{ id: ProjectCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All branches' },
  { id: 'ai', label: 'AI and systems' },
  { id: 'immersive', label: 'Immersive' },
  { id: 'learning', label: 'Learning' },
  { id: 'assistive', label: 'Assistive tech' },
  { id: 'trust', label: 'Privacy and trust' },
  { id: 'civic', label: 'Civic life' },
];

export const projects: Project[] = [
  {
    id: 'maestro-ai',
    number: '01',
    type: 'AI · MULTI-SURFACE PRODUCT',
    title: 'Maestro AI and Agent Games',
    description:
      'An AI product, event operations workspace, venue concierge and project board in one connected showcase.',
    category: 'ai',
    glyph: '✳',
    sourceUrl: 'https://github.com/rafia22110/maestroaiagentgames26',
    liveUrl: 'https://openbot-six.vercel.app',
    modules: ['AI assistant', 'events OS', 'concierge', 'task board'],
    status: 'live',
  },
  {
    id: 'hermes-agentic-os',
    number: '02',
    type: 'AGENT SYSTEMS · CONCEPT',
    title: 'HERMES Agentic OS',
    description:
      'A documented architecture for task graphs, agent loops, skill creation and policy controls.',
    category: 'ai',
    glyph: '⌘',
    sourceUrl: 'https://github.com/rafia22110/hermes-agentic-os',
    modules: ['work graph', 'skills', 'quality gates', 'safety'],
    status: 'concept',
  },
  {
    id: 'zume-classroom',
    number: '03',
    type: 'IMMERSIVE CLASSROOM',
    title: 'Zume Metaverse Classroom',
    description:
      'A 3D classroom concept with avatars, learning objects, missions and a Meet extension prototype.',
    category: 'immersive',
    glyph: '❧',
    sourceUrl: 'https://github.com/rafia22110/zume',
    modules: ['3D classroom', 'avatars', 'missions', 'extension'],
    status: 'concept',
  },
  {
    id: 'sukkah-geometry',
    number: '04',
    type: '3D LEARNING EXPERIENCE',
    title: 'Sukkah Geometry',
    description:
      'An interactive Three.js geometry activity connecting spatial exploration with elementary learning.',
    category: 'immersive',
    glyph: '✺',
    sourceUrl: 'https://github.com/rafia22110/---',
    caseStudyUrl: '/work/sukkah-geometry/',
    modules: ['3D geometry', 'guided exploration', 'quiz'],
    status: 'concept',
    note: 'The public repository currently has a legacy punctuation-only name. The project title above is the canonical display name.',
  },
  {
    id: 'eduholo-studio',
    number: '05',
    type: 'TEACHER TOOLKIT · CONCEPT',
    title: 'EduHolo Studio',
    description:
      'A multisensory lesson-making concept combining source material, interactive models and a live teaching stage.',
    category: 'learning',
    glyph: '✧',
    sourceUrl: 'https://github.com/rafia22110/Presentation',
    liveUrl: 'https://presentation-topaz-ten.vercel.app',
    modules: ['lesson builder', '3D models', 'content library'],
    status: 'live',
  },
  {
    id: 'islands-of-light',
    number: '06',
    type: 'COLLABORATIVE LEARNING',
    title: 'Islands of Light',
    description:
      'A classroom learning world with a shared smartboard, six learning islands and a teacher workspace.',
    category: 'learning',
    glyph: '❀',
    sourceUrl: 'https://github.com/rafia22110/SDF',
    liveUrl: 'https://sdf-flame-zeta.vercel.app',
    modules: ['smartboard', 'learning islands', 'games', 'teacher tools'],
    status: 'live',
  },
  {
    id: 'root-relay',
    number: '07',
    type: 'LANGUAGE · GAME-BASED LEARNING',
    title: 'Root Relay Dictionary',
    description:
      'A competitive Hebrew vocabulary game for dictionary skills, word roots and alphabetical ordering.',
    category: 'learning',
    glyph: '❋',
    sourceUrl: 'https://github.com/rafia22110/THE-',
    liveUrl: 'https://the-mocha-alpha.vercel.app',
    modules: ['dictionary explorer', 'relay game', 'word roots'],
    status: 'live',
  },
  {
    id: 'kaitana-pesach',
    number: '08',
    type: 'EDUCATIONAL STORY WORLD',
    title: 'Kaitana Pesach',
    description:
      'A digital Passover journey for sixth grade with escape rooms, daily missions and a Pharaoh AI character.',
    category: 'learning',
    glyph: '✿',
    sourceUrl: 'https://github.com/rafia22110/kaitana-pesach',
    liveUrl: 'https://kaitana-pesach.vercel.app',
    modules: ['escape rooms', 'missions', 'team mode', 'scoreboard'],
    status: 'live',
  },
  {
    id: 'kol-umabat',
    number: '09',
    type: 'ACCESSIBLE COMMUNICATION',
    title: 'Kol U’Mabat AAC 3D',
    description:
      'A tactile, multilingual AAC interface concept with personal audio and profile modes.',
    category: 'assistive',
    glyph: '◉',
    sourceUrl: 'https://github.com/rafia22110/kol-umabat-aac-3d',
    liveUrl: 'https://kol-umabat-aac-3d.vercel.app',
    modules: ['AAC boards', '3D controls', 'recorded voice', 'profiles'],
    status: 'concept',
  },
  {
    id: 'oculoflow',
    number: '10',
    type: 'CAMERA INTERACTION · ALPHA',
    title: 'OculoFlow',
    description:
      'An experimental, on-device camera interaction and biofeedback prototype. Alpha research project; not a medical product.',
    category: 'assistive',
    glyph: '◎',
    sourceUrl: 'https://github.com/rafia22110/beuofdtast',
    liveUrl: 'https://beuofdtast.vercel.app',
    modules: ['camera tracker', 'calibration', 'visual feedback'],
    status: 'alpha',
    note: 'Research prototype only. It is not a diagnostic or medical device.',
  },
  {
    id: 'aegis-mirror',
    number: '11',
    type: 'PRIVACY · ANDROID CONCEPT',
    title: 'Aegis Mirror',
    description:
      'A public mirror of an on-device privacy interface and Android VPN prototype; capabilities remain subject to device and policy testing.',
    category: 'trust',
    glyph: '⬡',
    sourceUrl: 'https://github.com/rafia22110/Aegis-MirrorP',
    liveUrl: 'https://aegis-mirror-p.vercel.app',
    modules: ['privacy dashboard', 'policy routing', 'Android prototype'],
    status: 'alpha',
  },
  {
    id: 'concerned-citizens',
    number: '12',
    type: 'CIVIC PARTICIPATION',
    title: 'Concerned Citizens',
    description:
      'A public education brief paired with an anonymous poll and live community responses.',
    category: 'civic',
    glyph: '❂',
    sourceUrl: 'https://github.com/rafia22110/Concerned-citizens',
    liveUrl: 'https://concerned-citizens.vercel.app',
    modules: ['chapter navigation', 'live poll', 'community comments'],
    status: 'live',
  },
];

export const projectFilters = categories
  .filter((category) => category.id !== 'all')
  .map((category) => ({
    ...category,
    id: category.id as ProjectCategory,
    count: projects.filter((project) => project.category === category.id).length,
  }));

export function getProject(id: string): Project | undefined {
  return projects.find((project) => project.id === id);
}
