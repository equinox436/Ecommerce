import { useEffect } from 'react';
import Hero from '../../components/Hero/Hero';
import TrustSection from '../../components/Shared/TrustSection';
import FeaturedProducts from '../../components/Products/FeaturedProducts';
import Categories from '../../components/Categories/Categories';
import AIFeatures from '../../components/Shared/AIFeatures';
import AIRecommendations from '../../components/Shared/AIRecommendations';
import SpecialOffers from '../../components/Shared/SpecialOffers';
import Testimonials from '../../components/Testimonials/Testimonials';
import Newsletter from '../../components/Newsletter/Newsletter';
import ChatWidget from '../../components/Chatbot/ChatWidget';

export default function HomePage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      <Hero />
      <TrustSection />
      <FeaturedProducts />
      <Categories />
      <AIFeatures />
      <AIRecommendations />
      <SpecialOffers />
      <Testimonials />
      <Newsletter />
      <ChatWidget />
    </div>
  );
}