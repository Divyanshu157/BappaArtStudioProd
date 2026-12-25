import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import ReviewCarousel from '../components/sections/ReviewCarousel';
export default function Testimonials() {
  return (
    <Layout>
      <div className="atelier stories">
        <ReviewCarousel standalone />
        <div className="journal-end">
          <Link className="studio-btn" to="/contact#commission-form">
            Share your story
          </Link>
          <Link className="text-link" to="/products">
            Browse sculptures
          </Link>
        </div>
      </div>
    </Layout>
  );
}
