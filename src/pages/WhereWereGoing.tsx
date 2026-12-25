import StudioPage from '../components/layout/StudioPage';
export default function WhereWereGoing() {
  return (
    <StudioPage
      section="The studio"
      title="The path ahead"
      intro="Our plans for the workshop centre on the next generation of artisans and the families who commission their work."
      image="banner3"
      alt="Marble sculptures from the studio"
      heading="Our priorities"
      items={[
        [
          'Learning in the workshop',
          'We want more opportunities for younger makers to learn carving, painting and polishing alongside experienced hands.',
        ],
        [
          'A closer look from afar',
          'We aim to show more angles, detail photographs and measurements so clients overseas can better judge proportions and finish.',
        ],
        [
          'Keeping marble in use',
          'We want to make it easier for families to explore restoration and learn how to care for a sculpture over time.',
        ],
      ]}
      action="Visit the collection"
      to="products"
    />
  );
}
