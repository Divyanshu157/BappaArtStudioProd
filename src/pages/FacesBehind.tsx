import StudioPage from '../components/layout/StudioPage';
const team = [
  [
    'Chandra Prakash Sharma',
    'Founder & chief sculptor',
    'mama',
    'With over 30 years of experience, Chandra Prakash leads the carving work, shaping the proportions and expression of each figure.',
  ],
  [
    'Priyanshu Sharma',
    'Lead painter & detailer',
    'Priyanshu',
    'Priyanshu works with traditional colours, bringing definition to the eyes and fine patterns to the ornaments.',
  ],
  [
    'Divyanshu Sharma',
    'Finishing & operations',
    'Divyanshu',
    'Divyanshu oversees final polishing and coordinates the journey from our workshop to the client.',
  ],
];
export default function FacesBehind() {
  return (
    <StudioPage
      section="The Jaipur workshop"
      title="Meet the artisans"
      intro="Each marble sculpture passes through several pairs of hands. Meet the people responsible for the carving, painted details and final finish."
      action="Explore our craft"
      to="signature-crafting"
    >
      <div className="studio-team">
        {team.map(([name, role, image, desc]) => (
          <article key={name}>
            <img
              src={'/media-v1/' + image + '.webp'}
              alt={image === 'mama' ? 'Carving in the Jaipur workshop' : name}
            />
            <p className="eyebrow">{role}</p>
            <h2>{name}</h2>
            <p>{desc}</p>
          </article>
        ))}
      </div>
      <a
        className="text-link mb-12"
        href="https://www.instagram.com/bappa_arts/"
      >
        Visit the studio on Instagram ↗
      </a>
    </StudioPage>
  );
}
