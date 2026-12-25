import StudioPage from '../components/layout/StudioPage';
export default function WhyWeExist() {
  return (
    <StudioPage
      section="The studio"
      title="Why we carve"
      intro="A familiar expression, the tilt of a crown or a particular arrangement of hands can hold a family’s memories. Our work begins with those details."
      image="banner2"
      alt="Details of two marble sculptures"
      heading="The purpose of our workshop"
      items={[
        [
          'Devotion',
          'A murti for a home mandir is seen up close every day. We listen to the family’s preferences for posture, expression and ornamentation.',
        ],
        [
          'Tradition',
          'A reference from a family temple can guide the proportions and iconography of a new carving.',
        ],
        [
          'Preservation',
          'Sometimes a family wants to keep the sculpture it already has. Our restoration service starts with the original work and its history.',
        ],
      ]}
      action="Discover our craft"
      to="signature-crafting"
    />
  );
}
