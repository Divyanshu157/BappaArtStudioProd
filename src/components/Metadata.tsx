import type { Product } from '../data';

export const site = 'https://www.bappaartstudio.com';
export const pages: Record<string, [string, string]> = {
  '/': [
    'Marble Moorti Manufacturer in Jaipur | Bappa Art Studio',
    'Explore hand-carved marble murtis from our Jaipur workshop. Browse Ganesha, Radha Krishna and Durga sculptures or commission a custom marble moorti.',
  ],
  '/products': [
    'Marble Moorti Collection | Bappa Art Studio, Jaipur',
    'Find a marble murti for a home mandir or temple. Compare dimensions, marble types and deity designs, then request a quote from the Jaipur studio.',
  ],
  '/contact': [
    'Request a Custom Marble Moorti Quote | Bappa Art Studio',
    'Contact our Jaipur sculptors about size, finish, delivery and custom marble murti orders for your home or temple.',
  ],
  '/signature-crafting': [
    'Custom Marble Moorti Carving in Jaipur',
    'Learn how Bappa Art Studio artisans shape marble sculptures, from the first carving to the final details.',
  ],
  '/faces-behind': [
    'Meet Our Marble Artisans in Jaipur',
    'Meet the people behind Bappa Art Studio and their work in traditional marble sculpture.',
  ],
  '/vision-values': [
    'Our Vision & Values',
    'Explore the traditions and values guiding our marble workshop in Jaipur.',
  ],
  '/why-we-exist': [
    'Our Purpose',
    'Learn why our artisans create devotional sculptures for homes and temples.',
  ],
  '/where-were-going': [
    'The Future of Our Studio',
    'Discover how Bappa Art Studio plans to carry its marble craft forward.',
  ],
  '/heritage-restoration': [
    'Heritage & Marble Sculpture Restoration',
    'Explore restoration services for marble idols and heritage sculptures from our Jaipur studio.',
  ],
  '/care-maintenance': [
    'How to Care for a Marble Murti',
    'Read the studio guide to cleaning, handling and preserving your marble sculpture.',
  ],
  '/faq': [
    'Marble Murti Ordering & Delivery FAQs',
    'Answers to questions about custom carving timelines, marble, packaging and international shipping.',
  ],
  '/testimonials': [
    'Client Stories',
    'Read customer experiences of commissioning marble sculptures with Bappa Art Studio.',
  ],
};
export default function Metadata({
  path,
  product,
}: {
  path: string;
  product?: Product;
}) {
  const url = site + path;
  const image = new URL(product?.imageUrl || '/media-v1/banner2.webp', site)
    .href;
  const [title, description] = product
    ? [
        product.title +
          (/moorti|murti/i.test(product.title) ? '' : ' Marble Moorti') +
          ' | Bappa Art Studio',
        product.description,
      ]
    : pages[path] || [
        'Artwork | Bappa Art Studio',
        'Explore the marble sculpture collection.',
      ];
  const schema = product
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.title,
          image,
          description,
          url,
          sku: String(product.id),
          material: product.materials,
          category: product.category,
          brand: { '@type': 'Brand', name: 'Bappa Art Studio' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: ['Home', 'Collections', product.title].map(
            (name, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name,
              item: [site + '/', site + '/products', url][i],
            }),
          ),
        },
      ]
    : null;
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
          }}
        />
      )}
    </>
  );
}
