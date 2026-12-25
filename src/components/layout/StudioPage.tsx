import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Layout from './Layout';

interface StudioProps {
  section: string;
  title: string;
  intro: string;
  image?: string;
  alt?: string;
  heading?: string;
  items?: [string, string][];
  action: string;
  to: string;
  children?: ReactNode;
}
export default function StudioPage({
  section,
  title,
  intro,
  image,
  alt,
  heading,
  items,
  action,
  to,
  children,
}: StudioProps) {
  const path = useLocation().pathname;
  const theme: Record<string, string> = {
    '/signature-crafting': 'carving',
    '/faces-behind': 'city',
    '/heritage-restoration': 'arcade',
    '/care-maintenance': 'garden',
    '/faq': 'library',
    '/vision-values': 'garden',
    '/why-we-exist': 'arcade',
    '/where-were-going': 'city',
  };
  return (
    <Layout>
      <div className="atelier journal" data-page={path}>
        <section className={'painted-banner ' + theme[path]}>
          <div className="wrap">
            <div>
              <p className="eyebrow">{section}</p>
              <h1>{title}</h1>
            </div>
            <p>{intro}</p>
          </div>
        </section>
        <div className="wrap">
          {image && path === '/why-we-exist' && (
            <img
              className={'journal-photo ' + image}
              src={'/media-v1/' + image + '.webp'}
              alt={alt || ''}
              fetchPriority="high"
            />
          )}
          {items && (
            <section className="journal-body">
              <h2>{heading}</h2>
              <ol className="studio-notes">
                {items.map(([label, body], i) => (
                  <li key={label}>
                    <span>0{i + 1}</span>
                    <div>
                      <h3>{label}</h3>
                      <p>{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {children}
        </div>
        <div className="journal-end">
          <Link to={'/' + to} className="studio-btn">
            {action}
            <ArrowRight size={18} />
          </Link>
          <Link
            className="text-link"
            to={to === 'products' ? '/contact' : '/products'}
          >
            {to === 'products' ? 'Contact the studio' : 'Browse sculptures'}
          </Link>
        </div>
      </div>
    </Layout>
  );
}
