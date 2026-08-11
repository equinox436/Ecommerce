import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiArrowRight, HiSparkles, HiStar, HiShoppingBag } from 'react-icons/hi';

const floatingCards = [
  { icon: '🤖', label: 'AI Powered', x: '10%', y: '15%', delay: 0.2 },
  { icon: '⭐', label: 'Top Rated', x: '75%', y: '10%', delay: 0.4 },
  { icon: '🚀', label: 'Free Shipping', x: '80%', y: '60%', delay: 0.6 },
  { icon: '🔥', label: 'Trending', x: '5%', y: '55%', delay: 0.3 },
];

export default function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-100/20 to-purple-100/20 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-12 md:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-6"
            >
              <HiSparkles className="w-4 h-4" />
              Powered by Advanced AI
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6"
            >
              Discover Products{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-700 bg-clip-text text-transparent">
                Smarter
              </span>{' '}
              with AI
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg text-gray-600 mb-8 max-w-lg"
            >
              Experience the future of shopping. Our AI-powered platform recommends,
              searches, and helps you find exactly what you need — instantly.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap gap-4"
            >
              <Link
                to="/products"
                className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-xl font-semibold text-lg hover:shadow-xl hover:shadow-indigo-200 transition-all"
              >
                <HiShoppingBag className="w-5 h-5" />
                Shop Now
                <HiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/ai-features"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-lg hover:border-indigo-300 hover:text-indigo-600 transition-all"
              >
                <HiSparkles className="w-5 h-5" />
                Explore AI Features
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-8 mt-12 pt-8 border-t border-gray-200"
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['SJ', 'MC', 'ER', 'DK'].map((initials, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold ring-2 ring-white"
                    >
                      {initials}
                    </div>
                  ))}
                </div>
                <span className="text-sm text-gray-500">
                  <span className="text-gray-900 font-semibold">10K+</span> Happy Customers
                </span>
              </div>
              <div className="flex items-center gap-1">
                <HiStar className="w-5 h-5 text-yellow-400" />
                <span className="text-sm text-gray-500">
                  <span className="text-gray-900 font-semibold">4.9</span> Rating
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Side - Visual Showcase */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative flex items-center justify-center"
          >
            {/* Main Product Display */}
            <div className="relative w-full max-w-md">
              <div className="aspect-square bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-100/50">
                <div className="text-center">
                  <div className="w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <HiShoppingBag className="w-16 h-16 md:w-20 md:h-20 text-white" />
                  </div>
                  <p className="text-gray-600 font-medium">AI-Powered Shopping</p>
                  <p className="text-gray-400 text-sm">Smart Recommendations</p>
                </div>
              </div>

              {/* Floating Cards */}
              {floatingCards.map((card) => (
                <motion.div
                  key={card.label}
                  className="absolute bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg shadow-indigo-100/50 border border-white/50"
                  style={{ left: card.x, top: card.y }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + card.delay, duration: 0.4 }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{card.icon}</span>
                    <span className="text-sm font-medium text-gray-700">{card.label}</span>
                  </div>
                </motion.div>
              ))}

              {/* AI Recommendation Panel */}
              <motion.div
                className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-5 shadow-xl shadow-indigo-100/50 border border-gray-100 max-w-[200px]"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.5 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <HiSparkles className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-semibold text-indigo-600">AI Pick</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-100 to-purple-100 rounded-xl flex items-center justify-center">
                    <span className="text-lg">🎧</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Wireless Headphones</p>
                    <p className="text-xs text-gray-500">85% match</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <HiStar key={i} className="w-3 h-3 text-yellow-400" />
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}