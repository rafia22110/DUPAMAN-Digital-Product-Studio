export type Exhibit = {
  title: string;
  href: string;
  youtubeUrl: `https://www.youtube.com/watch?v=${string}` | null;
  transcript?: string;
  captions?: string;
};
export const showcase = {
  pix: { title: 'Astra Jazz', href: 'https://pix-picture-nwjc.vercel.app/', youtubeUrl: null },
  wine: {
    title: 'Dopamine Wine',
    href: 'https://rococo-unicorn-de81ea.netlify.app/',
    youtubeUrl: null,
  },
  maestro: {
    title: 'Maestro + Emily',
    href: 'https://flpqnd3pcejr.run.agentplace.io/#10',
    youtubeUrl: null,
  },
  sosana: { title: 'Sosana', href: 'https://sosana-mu.vercel.app/', youtubeUrl: null },
  beuofdbak: {
    title: 'Beuofdbak',
    href: 'https://beuofdbak-e50q6ee6t-rafeals-projects-2598239a.vercel.app/app/',
    youtubeUrl: null,
  },
  glass: {
    title: 'Pier 15 · Glass Concept',
    href: 'https://01a1e821-b203-74c6-aa1f-a2d8b5450f44.arena.site/',
    youtubeUrl: null,
  },
  hub: {
    title: 'Exploratorium · Glass Hub',
    href: 'https://01a1e821-b203-702f-b75d-d4343021d98e.arena.site/',
    youtubeUrl: null,
  },
  yam: { title: 'Yam LaChaim', href: 'https://yam-lachaim.vercel.app/', youtubeUrl: null },
  dopamint: { title: 'DOPAMINT', href: '/projects/dopamint/', youtubeUrl: null },
  reveal: { title: 'REVEAL', href: '/work/lab/living-interface/', youtubeUrl: null },
} satisfies Record<string, Exhibit>;
export type Product = keyof typeof showcase;
