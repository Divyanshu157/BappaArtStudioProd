import StudioPage from '../components/layout/StudioPage';
export default function HeritageRestoration() {
  return (
    <StudioPage
      section="Studio services"
      title="Marble murti restoration"
      intro="A small chip, a deep crack and a faded painted surface each call for a different approach. We start by understanding which parts of the original work you want to preserve."
      image="banner2"
      alt="Marble figures of Saraswati and Durga"
      heading="Planning a restoration"
      items={[
        [
          'Document the condition',
          'Take a photograph of the complete sculpture and close-ups of the damage in daylight. Note the dimensions and any previous repairs.',
        ],
        [
          'Assess the structure',
          'We review cracks, loose sections and the base before discussing surface work. Ask the studio about an assessment before arranging transport.',
        ],
        [
          'Agree on the details',
          'Discuss which stains, missing features or painted areas to address. Older photographs can help the artisan match an original ornament or facial detail.',
        ],
        [
          'Plan ongoing care',
          'Ask which cleaning methods suit the repaired areas and whether any protective finish needs special care.',
        ],
      ]}
      action="Request an assessment"
      to="contact#commission-form"
    />
  );
}
