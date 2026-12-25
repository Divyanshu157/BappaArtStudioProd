import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const works = ['Durga', 'Saraswati', 'Ram'];
export default function Hero() {
  const [index, setIndex] = useState(0);
  const cycle = (step: number) =>
    setIndex((index + step + works.length) % works.length);
  return (
    <section className="studio-hero" aria-label="Featured sculpture">
      <div className={'hero-art view-' + index}>
        <img
          key={index}
          fetchPriority="high"
          src={'/media-v1/banner' + (index === 2 ? 3 : 2) + '.webp'}
          alt={works[index] + ' in white marble'}
        />
      </div>
      <div className="hero-copy">
        <p className="eyebrow">Marble sculpture studio · Jaipur, India</p>
        <h1>
          Devotion, <br />
          <em>carved in marble.</em>
        </h1>
        <p>
          Hand-carved murtis and bespoke sculptures, shaped by the artisans of
          Jaipur.
        </p>
        <div className="hero-actions">
          <Link className="studio-btn" to="/products">
            Explore Collections <ArrowRight size={18} />
          </Link>
          <Link className="text-link" to="/contact#commission-form">
            Commission a Sculpture
          </Link>
        </div>
      </div>
      <div className="slide-bar">
        <button aria-label="Previous sculpture" onClick={() => cycle(-1)}>
          <ChevronLeft size={19} />
        </button>
        <span aria-live="polite">
          0{index + 1} <i /> 03
        </span>
        <button aria-label="Next sculpture" onClick={() => cycle(1)}>
          <ChevronRight size={19} />
        </button>
      </div>
      <Link className="hero-label" to={'/products?category=' + works[index]}>
        {works[index]} <ArrowRight size={16} />
      </Link>
    </section>
  );
}
