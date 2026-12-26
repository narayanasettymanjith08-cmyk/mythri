export type BottleModelKey = '500ml' | '1l' | '20l';

export interface ProductItem {
  id: BottleModelKey;
  index: string;
  capacity: string;
  name: string;
  shortLabel: string;
  description: string;
  useContext: string;
  priceLabel: string;
  ctaLabel: string;
  /**
   * Replaceable visual asset path.
   * Drop real studio photography in public/assets/products/ to replace fallback visuals without layout edits.
   */
  imageSrc: string;
  imageAlt: string;
  accentHex: string;
  layoutSide: 'left' | 'right';
}

export const PRODUCT_ASSETS = {
  ogShowcase: '/assets/products/og-showcase.png',
  bottle500ml: '/assets/products/bottle-500ml.png',
  bottle1l: '/assets/products/bottle-1l.png',
  bottle20l: '/assets/products/bottle-20l.png',
} as const;

export const PRODUCTS: ProductItem[] = [
  {
    id: '500ml',
    index: 'PRODUCT 01',
    capacity: '500 ML',
    name: '500 ML PET Bottles',
    shortLabel: 'Compact Everyday Format',
    description:
      'A sleek, lightweight transparent PET silhouette proportioned for single-serve drinking water and everyday convenience packaging.',
    useContext: 'Individual & on-the-go packaging enquiries',
    priceLabel: 'Enquire for Price',
    ctaLabel: 'Enquire for Price',
    imageSrc: PRODUCT_ASSETS.bottle500ml,
    imageAlt: 'Crystal-clear empty 500 ML PET water bottle with light teal cap on studio sky background',
    accentHex: '#36B8C8',
    layoutSide: 'left',
  },
  {
    id: '1l',
    index: 'PRODUCT 02',
    capacity: '1 Litre',
    name: '1 Litre PET Bottles',
    shortLabel: 'Signature Balanced Format',
    description:
      'Tall, well-proportioned clear PET bottles designed with refined body grooves for comfortable handling and clean visual presentation.',
    useContext: 'Table, retail & household packaging enquiries',
    priceLabel: 'Enquire for Price',
    ctaLabel: 'Enquire for Price',
    imageSrc: PRODUCT_ASSETS.bottle1l,
    imageAlt: 'Crystal-clear empty 1 Litre PET water bottle with deep blue ribbed cap on studio sky background',
    accentHex: '#1C7E98',
    layoutSide: 'right',
  },
  {
    id: '20l',
    index: 'PRODUCT 03',
    capacity: '20 Litre',
    name: '20 Litre PET Bottles',
    shortLabel: 'Bulk Dispenser Format',
    description:
      'A wide-body transparent PET jar featuring reinforced structural rings, a tapered shoulder, and a sturdy neck collar built for dispenser packaging needs.',
    useContext: 'Home, office & bulk supply packaging enquiries',
    priceLabel: 'Enquire for Price',
    ctaLabel: 'Enquire for Price',
    imageSrc: PRODUCT_ASSETS.bottle20l,
    imageAlt: 'Crystal-clear light sky-tinted 20 Litre PET water dispenser jar with teal cap on studio sky background',
    accentHex: '#123B54',
    layoutSide: 'left',
  },
];
