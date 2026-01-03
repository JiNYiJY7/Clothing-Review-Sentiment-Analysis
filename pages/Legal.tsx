
import React from 'react';

export const Privacy: React.FC = () => (
  <div className="max-w-3xl mx-auto py-12 space-y-6">
    <h2 className="text-3xl font-bold">Privacy Policy</h2>
    <p className="text-slate-600">Last updated: May 2024</p>
    <div className="space-y-4 text-slate-500">
      <p>This Clothing Review Sentiment Analysis System is designed as a demonstration tool. We do not store your uploaded CSV files on any persistent server. All processing is handled in the application's memory during your current browser session.</p>
      <p>Data is purged immediately upon refreshing the page or closing the tab. We do not track individual users or sell any data extracted from your uploads.</p>
    </div>
  </div>
);

export const Contact: React.FC = () => (
  <div className="max-w-3xl mx-auto py-12 space-y-6">
    <h2 className="text-3xl font-bold">Contact Support</h2>
    <p className="text-slate-500">Need help with your analysis or have feature requests? Our engineering team is here to assist.</p>
    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Name</label>
          <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="John Doe" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
          <input type="email" className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="john@example.com" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
        <textarea rows={4} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Describe your inquiry..."></textarea>
      </div>
      <button className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition">Send Message</button>
    </div>
  </div>
);
