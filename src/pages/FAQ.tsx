import StudioPage from '../components/layout/StudioPage';
import { Link } from 'react-router-dom';
const questions = [
  [
    'How do I choose the right moorti size for a home mandir?',
    'Measure the inside width, depth and height up to the lowest point of the arch. Check the combined height of the base and crown, and the width of any extended hands or ornaments.',
  ],
  [
    'What affects the price of a marble moorti?',
    'Size, marble selection, the number of figures and the intricacy of the carving and paintwork all affect a quote. Include your delivery city so you can discuss packing and transport costs too.',
  ],
  [
    'Which marble do you use?',
    'We work with Makrana and other white marbles. Ask about the natural grain, colour and available sizes for the design you have chosen.',
  ],
  [
    'Can I choose the facial expression and ornaments?',
    'Yes. For custom work, describe the posture, expression, ornaments and colours you prefer. A reference image can help the artisan understand the details.',
  ],
  [
    'How long does a custom murti take to carve?',
    'As a guide, a two-foot moorti typically takes four to six weeks. Large temple installations can take three to six months. Confirm the current schedule and shipping time before fixing an installation date.',
  ],
  [
    'Can you help with placement?',
    'Share the planned position and measurements of the platform. The studio can discuss suitable dimensions, orientation and traditional placement preferences.',
  ],
  [
    'Do you ship outside India?',
    'Yes. The studio uses wooden crates and protective wrapping. Share your city, country and postal code to confirm freight charges, insurance, customs responsibilities and expected delivery.',
  ],
  [
    'Can an older marble murti be restored?',
    'Often, yes. The condition of the marble and earlier repairs affect what is possible. Take full-length and close-up photographs before contacting the studio.',
  ],
];
export default function FAQ() {
  return (
    <StudioPage
      section="Client guide"
      title="Marble moorti FAQs"
      intro="Planning a home mandir or a temple commission? Start with the dimensions, then discuss the marble, carving and delivery arrangements."
      action="Ask the studio"
      to="contact#commission-form"
    >
      <section className="journal-body">
        <div>
          <h2>Ordering & delivery</h2>
          <Link className="text-link mt-6" to="/signature-crafting">
            How we carve a murti
          </Link>
        </div>
        <div>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </StudioPage>
  );
}
