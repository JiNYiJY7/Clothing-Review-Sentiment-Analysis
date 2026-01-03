
import React from 'react';

const Help: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <h1 className="text-4xl font-extrabold">Help & Documentation</h1>
      
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold mb-4">Quick Start Guide</h2>
          <ol className="list-decimal list-inside space-y-3 text-slate-600">
            <li>Download the sample CSV or prepare your own with 'Rating' and 'Review Text'.</li>
            <li>Go to the <a href="/#/upload" className="text-blue-600 hover:underline font-semibold">Upload</a> page and drag your file into the box.</li>
            <li>Check the <a href="/#/dashboard" className="text-blue-600 hover:underline font-semibold">Dashboard</a> for immediate statistics.</li>
            <li>Open the Chatbot in the bottom right corner and ask questions like "show me positive reviews".</li>
          </ol>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-xl font-bold mb-4">Troubleshooting</h2>
          <div className="space-y-4">
            <div>
              <p className="font-bold text-slate-800">Why isn't my file uploading?</p>
              <p className="text-slate-500 text-sm">Ensure the file is a CSV and is under 20MB. Check if the headers are on the first row.</p>
            </div>
            <div>
              <p className="font-bold text-slate-800">The chatbot isn't answering data questions.</p>
              <p className="text-slate-500 text-sm">The chatbot only has access to data AFTER an upload is successful. Please complete the upload first.</p>
            </div>
            <div>
              <p className="font-bold text-slate-800">Data looks wrong in the dashboard.</p>
              <p className="text-slate-500 text-sm">Verify that your 'Rating' column contains numbers between 1 and 5. Incorrect ratings might skew results.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
