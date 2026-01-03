
import React from 'react';
import { Database, ShieldCheck, HelpCircle } from 'lucide-react';

const DatasetInfo: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <section className="space-y-4">
        <div className="flex items-center space-x-3 text-blue-600">
          <Database size={32} />
          <h2 className="text-3xl font-bold">Standard Dataset Structure</h2>
        </div>
        <p className="text-slate-500">
          This system is optimized for the <span className="font-mono text-sm bg-slate-100 px-1 rounded">Womens Clothing E-Commerce Reviews.csv</span>. Below are the key columns analyzed during the ingestion process:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { col: "Review Text", desc: "The main textual body of the customer feedback." },
            { col: "Rating", desc: "Integral scale from 1 (Worst) to 5 (Best)." },
            { col: "Recommended IND", desc: "Binary flag indicating if the reviewer recommends the product." },
            { col: "Department Name", desc: "The category of the item (e.g., Tops, Dresses)." },
            { col: "Positive Feedback Count", desc: "How many other users found this review helpful." },
            { col: "Age", desc: "Age demographic of the customer." }
          ].map((item, i) => (
            <div key={i} className="p-4 bg-white rounded-xl border border-slate-100">
              <span className="font-bold text-slate-800">{item.col}</span>
              <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blue-600 rounded-3xl p-8 text-white">
        <div className="flex items-center space-x-3 mb-6">
          <ShieldCheck size={28} />
          <h3 className="text-2xl font-bold">Sentiment Labeling Logic</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/10 p-4 rounded-xl border border-white/20">
            <h4 className="font-bold text-red-300 mb-2">Negative</h4>
            <p className="text-sm">Ratings: 1 to 2 stars</p>
            <p className="text-xs mt-2 opacity-70">Indicates dissatisfaction or product issues.</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl border border-white/20">
            <h4 className="font-bold text-amber-300 mb-2">Neutral</h4>
            <p className="text-sm">Ratings: 3 stars</p>
            <p className="text-xs mt-2 opacity-70">Mixed feedback or average experience.</p>
          </div>
          <div className="bg-white/10 p-4 rounded-xl border border-white/20">
            <h4 className="font-bold text-green-300 mb-2">Positive</h4>
            <p className="text-sm">Ratings: 4 to 5 stars</p>
            <p className="text-xs mt-2 opacity-70">Highly satisfied customers and advocates.</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-xl font-bold flex items-center">
          <HelpCircle size={20} className="mr-2 text-slate-400" /> Frequently Asked Questions
        </h3>
        <div className="space-y-4">
          <div className="p-6 bg-slate-50 rounded-2xl">
            <p className="font-bold mb-2">What if my Review Text column has a different name?</p>
            <p className="text-sm text-slate-500">Our engine uses fuzzy matching to find the text column, but naming it exactly 'Review Text' is recommended for 100% compatibility.</p>
          </div>
          <div className="p-6 bg-slate-50 rounded-2xl">
            <p className="font-bold mb-2">Are empty reviews counted?</p>
            <p className="text-sm text-slate-500">Rows with empty Review Text or Ratings are skipped to ensure the sentiment metrics remain focused on actual customer feedback.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DatasetInfo;
