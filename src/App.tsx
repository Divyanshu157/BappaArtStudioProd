import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { HelmetProvider } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Home from '@/src/pages/Home';
import StudioLoader from './components/ui/StudioLoader';
const Products = React.lazy(() => import('./pages/Products'));
const ProductDetails = React.lazy(() => import('./pages/ProductDetails'));
const VisionValues = React.lazy(() => import('./pages/VisionValues'));
const FacesBehind = React.lazy(() => import('./pages/FacesBehind'));
const WhyWeExist = React.lazy(() => import('./pages/WhyWeExist'));
const WhereWereGoing = React.lazy(() => import('./pages/WhereWereGoing'));
const SignatureCrafting = React.lazy(() => import('./pages/SignatureCrafting'));
const HeritageRestoration = React.lazy(
  () => import('./pages/HeritageRestoration'),
);
const CareMaintenance = React.lazy(() => import('./pages/CareMaintenance'));
const FAQ = React.lazy(() => import('./pages/FAQ'));
const Testimonials = React.lazy(() => import('./pages/Testimonials'));
const Contact = React.lazy(() => import('./pages/Contact'));

const Admin = React.lazy(() => import('./pages/Admin'));

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.slice(1));
      if (element) {
        window.requestAnimationFrame(() => {
          element.scrollIntoView({ behavior: 'instant', block: 'start' });
        });
        return;
      }
    }

    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    });
  }, [location.pathname, location.hash]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <React.Suspense key={location.pathname} fallback={<StudioLoader page />}>
        <Routes location={location}>
          <Route path="/admin" element={<Admin />} />
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/vision-values" element={<VisionValues />} />
          <Route path="/faces-behind" element={<FacesBehind />} />
          <Route path="/why-we-exist" element={<WhyWeExist />} />
          <Route path="/where-were-going" element={<WhereWereGoing />} />
          <Route path="/signature-crafting" element={<SignatureCrafting />} />
          <Route
            path="/heritage-restoration"
            element={<HeritageRestoration />}
          />
          <Route path="/care-maintenance" element={<CareMaintenance />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/testimonials" element={<Testimonials />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="*"
            element={
              <main className="atelier p-20">
                <meta name="robots" content="noindex" />
                <h1>Page not found</h1>
                <Link to="/products">Browse the collection</Link>
              </main>
            }
          />
        </Routes>
      </React.Suspense>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <Router>
        <ScrollToTop />
        <AnimatedRoutes />
      </Router>
    </HelmetProvider>
  );
}
