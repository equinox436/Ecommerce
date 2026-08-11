import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { HiArrowRight, HiFire } from 'react-icons/hi';

function CountdownTimer({ targetDate }: { targetDate: Date }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;
      if (distance <= 0) {
        clearInterval(interval);
        return;
      }
      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="flex gap-3 md:gap-4">
      {[
        { value: pad(timeLeft.days), label: 'Days' },
        { value: pad(timeLeft.hours), label: 'Hours' },
        { value: pad(timeLeft.minutes), label: 'Minutes' },
        { value: pad(timeLeft.seconds), label: 'Seconds' },
      ].map((unit) => (
        <div key={unit.label} className="text-center">
          <div className="w-14 h-14 md:w-16 md:h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
            <span className="text-2xl md:text-3xl font-bold text-white">{unit.value}</span>
          </div>
          <span className="text-xs text-white/80 mt-1 block">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function SpecialOffers() {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 7);

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-700 to-pink-600">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>

          <div className="relative p-8 md:p-16 lg:p-20 flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Left Side */}
            <div className="text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-6"
              >
                <HiFire className="w-4 h-4 text-yellow-300" />
                Limited Time Offer
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4"
              >
                Summer Mega Sale
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-lg text-white/80 max-w-md mb-8"
              >
                Up to <span className="text-yellow-300 font-bold">50% off</span> on premium products. 
                Exclusive AI-curated deals just for you.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                <Link
                  to="/deals"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-700 rounded-xl font-semibold text-lg hover:shadow-xl hover:shadow-black/20 transition-all group"
                >
                  Shop the Sale
                  <HiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            </div>

            {/* Right Side - Countdown */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <p className="text-white/80 text-sm font-medium mb-4">Offer ends in</p>
              <CountdownTimer targetDate={targetDate} />
              <p className="text-white/60 text-xs mt-4">Don't miss out on these amazing deals</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}