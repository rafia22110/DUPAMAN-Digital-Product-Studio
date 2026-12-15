import jazz from '../assets/exhibits/jazz.jpg';
import sosana from '../assets/exhibits/sosana.jpg';
import emily from '../assets/exhibits/emily.jpg';
import glassHub from '../assets/exhibits/glassHub.jpg';
import glassConcept from '../assets/exhibits/glassConcept.jpg';
import wine from '../assets/exhibits/wine.jpg';
import { showcase, type Product } from './showcase';
import type { ImageMetadata } from 'astro';
type Copy = [string, string];
export interface Edition {
  image: ImageMetadata;
  label: Copy;
  url?: string;
  embed?: string;
}
export const events: Edition[] = [
  {
    image: glassConcept,
    label: ['Pier 15 · Glass Concept', 'רציף 15 · Glass Concept'],
    embed: showcase.glass.href + '?embed=true',
  },
  { image: emily, label: ['Emily', 'אמילי'], url: showcase.maestro.href },
  { image: glassHub, label: ['Glass Hub', 'Glass Hub'], embed: showcase.hub.href + '?embed=true' },
];
interface Demo {
  id: Product;
  label: Copy;
  lead: Copy;
  note: Copy;
  views: Edition[];
}
export const demos: Demo[] = [
  {
    id: 'wine',
    label: ['Immersive website', 'אתר חווייתי'],
    lead: ['As the glass fills, the vineyard comes into view.', 'כוס היין מתמלאת והכרם מתגלה.'],
    note: ['Winery concept · No sales or reservations', 'הדגמה ליקב · ללא מכירה או הזמנות'],
    views: [{ image: wine, label: ['Dopamine Wine', 'Dopamine Wine'], url: showcase.wine.href }],
  },
];
interface Selection {
  id: Product;
  image?: ImageMetadata;
  category: 'apps' | 'sites' | 'agents';
  description: Copy;
  story?: string;
  embed?: string;
}
export const selection: Selection[] = [
  {
    id: 'pix',
    image: jazz,
    category: 'apps',
    description: ['A 3D sculpture made of 38,000 particles', 'פסל תלת־ממדי מ־38,000 חלקיקים'],
  },
  {
    id: 'sosana',
    image: sosana,
    category: 'apps',
    description: ['Astra Jazz · Nocturne', 'שושנה · ג׳אז לילי בתנועה'],
  },
  {
    id: 'wine',
    image: wine,
    category: 'sites',
    description: ['An interactive winery', 'ביקור אינטראקטיבי ביקב'],
    story: '/work/demos/wine/',
  },
  {
    id: 'maestro',
    image: emily,
    category: 'agents',
    description: ['An event planning assistant', 'אמילי · סוכנת לתכנון אירועים'],
    story: '/work/maestro/',
  },
  {
    id: 'beuofdbak',
    category: 'apps',
    description: ['Vercel sign-in required', 'נדרשת כניסה ל־Vercel'],
  },
  {
    id: 'glass',
    image: glassConcept,
    category: 'sites',
    description: ['San Francisco · The Observatory at dusk', 'סן פרנסיסקו · המצפה בשעת דמדומים'],
    embed: events[0].embed,
    story: '/work/maestro/?demo=view-0',
  },
  {
    id: 'hub',
    image: glassHub,
    category: 'sites',
    description: ['San Francisco · Fisher Bay Observatory', 'סן פרנסיסקו · מצפה פישר ביי'],
    embed: events[2].embed,
    story: '/work/maestro/?demo=view-2',
  },
];
