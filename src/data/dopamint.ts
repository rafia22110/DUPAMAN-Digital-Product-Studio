export type DopamintKind = 'original' | 'reference';
export type DopamintCategory = 'product' | 'packaging' | 'flavors' | 'sets';
export type DopamintFilter = 'all' | 'originals' | DopamintCategory;

export interface DopamintProvenance {
  source: string;
  creator: string;
  rights: string;
}

export interface DopamintItem {
  file: string;
  title: string;
  category: DopamintCategory;
  alt: string;
  kind: DopamintKind;
  provenance: DopamintProvenance;
  /** Only original, rights-cleared work is included in the public build. */
  published: boolean;
}

export const dopamintCategories: Array<{
  id: DopamintFilter;
  label: string;
  description: string;
}> = [
  {
    id: 'all',
    label: 'All original work',
    description: 'Every original concept currently published in this case study.',
  },
  {
    id: 'originals',
    label: 'DUPAMAN originals',
    description: 'Original AI-assisted concept visualizations created for DUPAMAN.',
  },
  {
    id: 'product',
    label: 'Products',
    description: 'Product forms, tasting rituals and serving ideas.',
  },
  {
    id: 'packaging',
    label: 'Packaging',
    description: 'Original packs, vessels and information systems.',
  },
  {
    id: 'flavors',
    label: 'Flavor cues',
    description: 'Botanical ingredients, color and sensory direction.',
  },
  {
    id: 'sets',
    label: 'Gift sets',
    description: 'Collections, discovery formats and presentation systems.',
  },
];

const originalProvenance: DopamintProvenance = {
  source: 'DUPAMAN original concept visualization',
  creator: 'DUPAMAN — AI-assisted concept imagery with human art direction',
  rights:
    'Copyright © 2026 DUPAMAN. All rights reserved. Created for this portfolio; no third-party reuse is granted. Concept only, not a manufactured product or client engagement.',
};

const referenceProvenance: DopamintProvenance = {
  source: 'User-supplied DOPAMINT research collection',
  creator: 'Not documented',
  rights:
    'Internal reference only. Excluded from the public build until reuse permission is documented.',
};

export const dopamintItems: DopamintItem[] = [
  {
    file: '01-atelier-reserve.jpg',
    title: 'Atelier Reserve',
    category: 'sets',
    alt: 'AI-assisted DUPAMAN concept of a cream and forest-green cinnamon gift box with a glass vial',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '02-mint-infusion.jpg',
    title: 'Mint Infusion',
    category: 'flavors',
    alt: 'AI-assisted DUPAMAN concept of a sage-green cinnamon and mint tin with an amber glass jar',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '03-orange-ritual.jpg',
    title: 'Orange Ritual',
    category: 'packaging',
    alt: 'AI-assisted DUPAMAN concept of an orange and cinnamon gift set with amber glass jars',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '04-botanical-reserve.jpg',
    title: 'Botanical Reserve',
    category: 'product',
    alt: 'AI-assisted DUPAMAN concept of a forest-green botanical cinnamon box with an amber glass jar',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '05-vanilla-ceremony.jpg',
    title: 'Vanilla Ceremony',
    category: 'product',
    alt: 'AI-assisted DUPAMAN concept of a cinnamon and vanilla tasting ritual with a cream and gold package',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '06-midnight-tin.jpg',
    title: 'Midnight Tin',
    category: 'packaging',
    alt: 'AI-assisted DUPAMAN concept of a midnight-green travel tin with gold botanical arches',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '07-citrus-botanical.jpg',
    title: 'Citrus Botanical',
    category: 'flavors',
    alt: 'AI-assisted DUPAMAN concept of dried orange, cinnamon and a terracotta botanical package',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '08-discovery-flight.jpg',
    title: 'Discovery Flight',
    category: 'sets',
    alt: 'AI-assisted DUPAMAN concept of four amber jars in a forest-green discovery box',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  {
    file: '09-atelier-trio.jpg',
    title: 'Atelier Trio',
    category: 'sets',
    alt: 'AI-assisted DUPAMAN concept of three coordinated sage, amber and cream tasting cartons',
    kind: 'original',
    provenance: originalProvenance,
    published: true,
  },
  ...(
    [
      [
        '01-cinnamon-sticks-tray.jpg',
        'Cinnamon sticks in a wooden tray',
        'product',
        'A tray filled with rows of cinnamon sticks on a warm kitchen counter',
      ],
      [
        '02-spiced-stick-closeup.jpg',
        'A close look at spiced snack sticks',
        'product',
        'Close-up of golden spiced snack sticks',
      ],
      [
        '03-cinnamon-in-glass-jar.jpg',
        'Cinnamon sticks in a glass jar',
        'product',
        'Sugared cinnamon sticks standing in a clear glass jar',
      ],
      [
        '04-cinnamon-stack.jpg',
        'Stacked cinnamon sticks',
        'product',
        'A stack of cinnamon sticks photographed on a dark surface',
      ],
      [
        '05-premium-cinnamon-box.jpg',
        'Premium cinnamon gift presentation',
        'packaging',
        'A premium cinnamon gift box with tins and a serving bowl',
      ],
      [
        '06-cinnamon-hill-box.jpg',
        'Cinnamon Hill individual packs',
        'packaging',
        'An open Cinnamon Hill box with individually wrapped cinnamon sticks',
      ],
      [
        '07-individually-wrapped-sticks.jpg',
        'Cinnamon sticks in a kraft pouch',
        'packaging',
        'A standing kraft pouch of individually wrapped cinnamon sticks',
      ],
      [
        '08-botanical-cinnamon-pouch.jpg',
        'Botanical spice pouch',
        'packaging',
        'A botanical kraft pouch design for cinnamon sticks',
      ],
      [
        '09-spice-tasting-set.jpg',
        'A boxed tasting collection',
        'sets',
        'A black tasting box displaying small spice tubes and a booklet',
      ],
      [
        '10-flavor-gift-box.jpg',
        'A colorful flavor gift box',
        'sets',
        'A bright gift box with assorted spice and flavor products',
      ],
      [
        '11-flavored-sticks-in-glasses.jpg',
        'A flight of flavored sticks',
        'product',
        'Colorful flavored snack sticks displayed in clear glasses',
      ],
      [
        '12-cinnamon-and-vanilla.jpg',
        'Cinnamon, vanilla and warm spices',
        'flavors',
        'Cinnamon, vanilla pods and whole spices arranged on wood',
      ],
      [
        '13-cinnamon-and-mint.jpg',
        'Cinnamon with fresh mint',
        'flavors',
        'Cinnamon sticks arranged with fresh mint leaves',
      ],
      [
        '14-orange-and-cinnamon.jpg',
        'Orange and cinnamon',
        'flavors',
        'Dried orange slices and cinnamon sticks in warm light',
      ],
      [
        '15-chocolate-and-cinnamon.jpg',
        'Chocolate, cacao and cinnamon',
        'flavors',
        'Dark chocolate and cacao beans beside cinnamon sticks',
      ],
      [
        '16-ceylon-cinnamon-pouch.jpg',
        'Ceylon cinnamon pouch',
        'packaging',
        'A simple illustrated pouch of Ceylon cinnamon sticks',
      ],
      [
        '17-spirit-cinnamon-sticks.jpg',
        'Cinnamon Spirit product scene',
        'packaging',
        'An orange Cinnamon Spirit pouch with loose cinnamon sticks',
      ],
      [
        '18-premium-cinnamon-tin.jpg',
        'Ceylon cinnamon bottle and tin',
        'packaging',
        'A cinnamon bottle, black tin and matching orange box',
      ],
      [
        '19-organic-cinnamon-box.jpg',
        'Organic cinnamon carton',
        'packaging',
        'A colorful organic cinnamon sticks carton with illustrated artwork',
      ],
      [
        '20-ceylon-duo-packs.jpg',
        'Ceylon cinnamon duo',
        'packaging',
        'Two kraft pouches of Ceylon cinnamon sticks in a styled scene',
      ],
      [
        '21-house-of-treats-box.jpg',
        'House of Treats cinnamon sticks',
        'packaging',
        'An orange illustrated carton for handmade cinnamon sticks',
      ],
      [
        '22-knuckles-valley-carton.jpg',
        'Cinnamon sticks in a kraft carton',
        'packaging',
        'An angled kraft carton holding cinnamon sticks',
      ],
      [
        '23-cinnamon-spice-pouch.jpg',
        'Cinnamon Spice pouch',
        'packaging',
        'A deep red Cinnamon Spice pouch surrounded by cinnamon sticks',
      ],
      [
        '24-premium-cinnamon-set.jpg',
        'A premium cinnamon collection',
        'sets',
        'A premium cinnamon gift set with a black box and serving pieces',
      ],
    ] satisfies Array<[string, string, DopamintCategory, string]>
  ).map(([file, title, category, alt]): DopamintItem => ({
    file,
    title,
    category,
    alt,
    kind: 'reference',
    provenance: referenceProvenance,
    published: false,
  })),
];

export const publicDopamintItems = dopamintItems.filter(
  (item) => item.published && item.kind === 'original',
);

export const referenceDopamintItems = dopamintItems.filter((item) => item.kind === 'reference');

export function matchesDopamintFilter(item: DopamintItem, filter: DopamintFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'originals') return item.kind === 'original';
  return item.category === filter;
}

export function countDopamintItems(
  filter: DopamintFilter,
  items: DopamintItem[] = publicDopamintItems,
): number {
  return items.filter((item) => matchesDopamintFilter(item, filter)).length;
}

export function getDopamintItem(file: string): DopamintItem | undefined {
  return dopamintItems.find((item) => item.file === file);
}
