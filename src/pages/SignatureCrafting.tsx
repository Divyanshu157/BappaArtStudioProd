import StudioPage from '../components/layout/StudioPage';
export default function SignatureCrafting() {
  return (
    <StudioPage
      section="Our craft"
      title="Carving a marble moorti"
      intro="A commission starts with the space where your murti will stand. Our Jaipur artisans work from your measurements and references to shape the pose, expression and finish."
      image="mama"
      alt="Artisans working on marble sculptures"
      heading="From drawing to final polish"
      items={[
        [
          'Design & proportions',
          'Share the height, width and depth of your mandir. Include the pedestal, crown and any ornaments that extend beyond the figure. A reference photo helps us understand the expression you want.',
        ],
        [
          'Marble selection',
          'Consider the tone and natural grain of the stone alongside the finish. Ask to see Makrana marble and other available options before deciding.',
        ],
        [
          'Hand carving',
          'The sculptor establishes the silhouette and posture first. Finer chisels bring out the eyelids, fingers and individual folds of the drapery.',
        ],
        [
          'Colour & finish',
          'Decide which details should remain in polished white marble and which should be painted. A light touch of colour at the eyes can change the expression of the entire face.',
        ],
      ]}
      action="Discuss a commission"
      to="contact#commission-form"
    />
  );
}
