import StudioPage from '../components/layout/StudioPage';
export default function CareMaintenance() {
  return (
    <StudioPage
      section="Studio guide"
      title="Caring for a marble murti"
      intro="Start with the finish. Polished marble, painted faces and delicate ornaments each need a different touch."
      image="banner3"
      alt="Carved white marble figures"
      heading="Everyday care"
      items={[
        [
          'Dust gently',
          'Use a clean, soft cloth. For unpainted stone, a lightly damp cloth can lift surface dust. Dry the marble with soft cotton.',
        ],
        [
          'Protect painted details',
          'Avoid rubbing painted eyes, gold details or applied ornaments. Keep the piece out of prolonged direct sunlight to help preserve the pigments.',
        ],
        [
          'After abhishek',
          'Check whether your particular finish is suitable for ritual bathing. Where appropriate, gently blot away moisture from folds and the base.',
        ],
        [
          'Dealing with stains',
          'Avoid acidic cleaners such as vinegar or lemon, abrasive pads and metal scrapers. For persistent marks, ask the workshop before trying a deeper clean.',
        ],
      ]}
      action="Explore restoration"
      to="heritage-restoration"
    />
  );
}
