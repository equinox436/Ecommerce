import { Link } from 'react-router-dom';
import ChatWidget from '../../../components/Chatbot/ChatWidget';

export default function HomePage() {
  return (
    <div>
      <section className="bg-gradient-to-br from-brand-700 to-brand-900 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">AI-Powered Shopping Experience</h1>
          <p className="text-xl text-brand-100 mb-8 max-w-2xl mx-auto">
            Discover products with intelligent recommendations, conversational search, and visual discovery.
          </p>
          <Link
            to="/products"
            className="inline-block bg-white text-brand-700 px-8 py-3 rounded-lg font-semibold hover:bg-brand-50 transition"
          >
            Browse Products
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-12">Powered by AI</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { title: 'Smart Recommendations', desc: 'Personalized product suggestions based on your preferences.' },
            { title: 'AI Chatbot', desc: 'Get instant help finding products and answering questions.' },
            { title: 'Visual Search', desc: 'Upload an image to find similar products instantly.' },
          ].map((feature) => (
            <div key={feature.title} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chatbot Widget */}
      <ChatWidget />
    </div>
  );
}
