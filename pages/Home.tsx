
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, TrendingUp, Cpu } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="space-y-12 py-4">
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
          Clothing Review <span className="text-blue-600">Sentiment Analysis</span>
        </h1>
        <p className="text-xl text-slate-500 leading-relaxed">
          Upload your e-commerce datasets to uncover deep insights into customer satisfaction using our rating-based sentiment engine and real-time chatbot.
        </p>
        <div className="flex justify-center space-x-4">
          <Link to="/upload" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-blue-200 transition">
            Get Started
          </Link>
          <Link to="/help" className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-8 py-3 rounded-lg font-bold transition">
            View Documentation
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: ShoppingBag, title: "Retail Focus", desc: "Optimized for women's clothing e-commerce data structures." },
          { icon: Star, title: "Rating Based", desc: "Accurate labeling using 1-5 star ratings for sentiment logic." },
          { icon: TrendingUp, title: "Live Insights", desc: "Real-time query performance even on large CSV datasets." },
          { icon: Cpu, title: "Hybrid AI", desc: "Intent-based chatbot that searches review text instantly." }
        ].map((feat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
              <feat.icon size={24} />
            </div>
            <h3 className="font-bold text-lg mb-2">{feat.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </section>

      <section className="bg-indigo-900 rounded-3xl p-12 text-white overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl font-bold mb-4">Interactive Chatbot Experience</h2>
          <p className="text-indigo-100 text-lg mb-8">
            Ask our bot to "show negative reviews" or "find reviews about quality" to see the data in action without scrolling through spreadsheets.
          </p>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
            <p className="italic text-indigo-50 flex items-center">
              <Star size={16} className="mr-2 text-yellow-400 fill-yellow-400" />
              "Show me reviews about sizing and delivery speed"
            </p>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-1/3 h-full bg-indigo-800 -skew-x-12 opacity-50"></div>
      </section>
    </div>
  );
};

export default Home;
