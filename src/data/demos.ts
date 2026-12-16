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
  action?: Copy;
  embed?: string;
}
export const events: Edition[] = [
  {
    image: glassConcept,
    label: ['Pier 15 · Glass Concept', 'רציף 15 · Glass Concept'],
    embed: showcase.glass.href + '?embed=true',
  },
  {
    image: emily,
    label: ['Emily', 'אמילי'],
    url: showcase.maestro.href,
    action: ['Talk to Emily ↗', 'דברו עם אמילי ↗'],
  },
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
  id: Exclude<Product, 'maestro' | 'pix'>;
  image: ImageMetadata;
  category: 'apps' | 'sites' | 'agents';
  description: Copy;
  story?: string;
  embed?: string;
}
export const selection: (Selection | { id: 'maestro' | 'pix'; category: 'apps' | 'agents' })[] = [
  { id: 'maestro', category: 'agents' },
  { id: 'pix', category: 'apps' },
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
    id: 'glass',
    image: glassConcept,
    category: 'sites',
    description: ['Explore the waterfront', 'סיור על קו המים'],
    embed: events[0].embed,
  },
  {
    id: 'hub',
    image: glassHub,
    category: 'sites',
    description: ['Meet Ava, the virtual concierge', 'שיחה עם אווה, הקונסיירז׳ הווירטואלית'],
    embed: events[2].embed,
  },
];
