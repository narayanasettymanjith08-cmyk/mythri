export const BRAND = {
  name: 'MYTHRI PET INDUSTRIES',
  shortName: 'MYTHRI',
  category: 'PET Bottle Manufacturing',
  tagline: 'Shaping Every Drop. One Bottle at a Time.',
  supportingLine: 'Precision-crafted PET bottles for everyday packaging needs.',
  phoneDisplay: '9908846242',
  phoneFormatted: '+91 99088 46242',
  phoneHref: 'tel:+919908846242',
  email: 'srinidhiindustries1986@gmail.com',
  emailHref: 'mailto:srinidhiindustries1986@gmail.com',
  addressLines: [
    'Sy. No. 116, APIIC Industrial Estate,',
    'Kusulapuram, Etcherla Mandal,',
    'Srikakulam District, Andhra Pradesh, India.',
  ],
  addressSingleLine:
    'Sy. No. 116, APIIC Industrial Estate, Kusulapuram, Etcherla Mandal, Srikakulam District, Andhra Pradesh, India.',
  locationShort: 'Srikakulam, Andhra Pradesh, India.',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Mythri+Pet+Industries+Kusulapuram+Etcherla+Srikakulam',
  navLinks: [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Products', href: '#products' },
    { label: 'Contact', href: '#contact' },
  ],
} as const;

export function buildProductEmailHref(productName: string): string {
  const subject = encodeURIComponent(`Enquiry — ${productName} | Mythri Pet Industries`);
  const body = encodeURIComponent(
    `Hello Mythri Pet Industries,\n\nI would like to enquire about ${productName} (pricing and order details).\n\nThank you.`
  );
  return `mailto:${BRAND.email}?subject=${subject}&body=${body}`;
}

export const FORMATION_BEATS = [
  {
    index: '01',
    label: 'Preform',
    title: 'A compact beginning.',
    body: 'Every bottle begins as a thick-walled, molded PET preform engineered around a finished neck profile.',
  },
  {
    index: '02',
    label: 'Transformation',
    title: 'Shaped by air and form.',
    body: 'Stylized expansion stretches the body outward and downward into a clear, balanced silhouette.',
  },
  {
    index: '03',
    label: 'Cap Attachment',
    title: 'Sealed to completion.',
    body: 'A ribbed cap aligns axially above the neck ring and rotates cleanly into position.',
  },
  {
    index: '04',
    label: 'Finished Bottle',
    title: 'Clarity in every contour.',
    body: 'Transparent walls, subtle structural grip bands, and consistent geometry ready for everyday packaging.',
  },
] as const;

export const ABOUT_PILLARS = [
  {
    index: '01',
    title: 'Product Variety',
    description:
      'Focused on three essential capacities — 500 ML, 1 Litre, and 20 Litre PET bottles — suited to everyday individual and bulk water packaging requirements.',
  },
  {
    index: '02',
    title: 'Manufacturing Focus',
    description:
      'Based in APIIC Industrial Estate, Kusulapuram, our operations center strictly on clear PET bottle manufacturing with attention to clean form and consistent finish.',
  },
  {
    index: '03',
    title: 'Customer Enquiries',
    description:
      'Connect directly by phone or email to discuss bottle formats, pricing, and order requirements for your business.',
  },
] as const;
