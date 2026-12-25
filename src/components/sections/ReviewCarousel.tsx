import { useEffect, useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Star } from 'lucide-react';
import { reviews } from '../../reviews';

export default function ReviewCarousel({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const [samples, setSamples] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const section = useRef<HTMLElement>(null);
  const touch = useRef<number | null>(null);
  const items = [
    ...reviews,
    ...samples.map((text, i) => ({
      name: 'Sample ' + (i + 1),
      role: 'Local preview only',
      text,
    })),
  ];
  const count = items.length;
  const running = playing && !hover && visible;
  const Heading = standalone ? 'h1' : 'h2';
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setPlaying(!media.matches);
    motion();
    media.addEventListener('change', motion);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(section.current!);
    const controller = new AbortController();
    if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      fetch('/__studio-review-samples.json', { signal: controller.signal })
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setSamples(data);
        })
        .catch(() => {
          /* Samples are optional on local servers. */
        });
    }
    return () => {
      observer.disconnect();
      controller.abort();
      media.removeEventListener('change', motion);
    };
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [running, count]);
  function choose(i: number) {
    setPlaying(false);
    setIndex((i + count) % count);
  }
  return (
    <section
      ref={section}
      className="voices"
      aria-label="Client testimonials"
      aria-roledescription="carousel"
    >
      <Heading>Testimonials</Heading>
      <div
        className="review-window"
        aria-live={running ? 'off' : 'polite'}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 50) choose(index - Math.sign(dx));
        }}
      >
        {items.map(({ name, text, role }, i) => {
          const distance = (i - index + count) % count;
          const offset = distance > count / 2 ? distance - count : distance;
          return (
            <figure
              key={name}
              aria-hidden={offset !== 0}
              data-offset={Math.max(-2, Math.min(2, offset))}
              className={offset === 0 ? 'highlight' : ''}
            >
              <div className="review-stars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={18} fill="currentColor" strokeWidth={1} />
                ))}
              </div>
              {i >= reviews.length && (
                <strong className="sample-label">Sample · local preview</strong>
              )}
              <blockquote>{text}</blockquote>
              <figcaption>
                {name}
                <small>{role}</small>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <div className="review-controls">
        <button aria-label="Previous review" onClick={() => choose(index - 1)}>
          <ChevronLeft />
        </button>
        <div className="review-dots">
          {items.map(({ name }, i) => (
            <button
              key={name}
              aria-label={'Review ' + (i + 1)}
              aria-current={index === i ? 'true' : undefined}
              onClick={() => choose(i)}
            />
          ))}
        </div>
        <button aria-label="Next review" onClick={() => choose(index + 1)}>
          <ChevronRight />
        </button>
        <button
          aria-label={playing ? 'Pause reviews' : 'Play reviews'}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      </div>
    </section>
  );
}
