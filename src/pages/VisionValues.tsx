import StudioPage from '../components/layout/StudioPage';
export default function VisionValues() {
  return (
    <StudioPage
      section="The studio"
      title="Vision & values"
      intro="Our aim is to keep Jaipur’s marble carving traditions alive in the spaces where people gather, pray and celebrate."
      image="mama"
      alt="Sculptors at work in Jaipur"
      heading="What guides our work"
      items={[
        [
          'Craftsmanship',
          'We pay close attention to the small carving decisions that bring expression to a face or movement to a garment.',
        ],
        [
          'Clarity',
          'We encourage families to discuss the stone, dimensions, finish and delivery arrangements before commissioning a piece.',
        ],
        [
          'Continuity',
          'Working alongside experienced artisans gives younger makers a way to learn techniques that are difficult to capture in a drawing.',
        ],
        [
          'Responsible use of stone',
          'Careful planning and restoration help us make considered use of marble and extend the life of existing pieces.',
        ],
      ]}
      action="Meet the artisans"
      to="faces-behind"
    />
  );
}
