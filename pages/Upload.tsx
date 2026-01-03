
import React, { useState } from 'react';
import { Upload as UploadIcon, FileText, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dataStore } from '../services/dataStore';
import { DatasetSummary } from '../types';

const Upload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<DatasetSummary | null>(dataStore.getSummary());

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    
    // Simulate server processing delay
    setTimeout(async () => {
      try {
        const result = await dataStore.uploadCSV(file);
        setSummary(result);
        setLoading(false);
      } catch (err) {
        alert("Error parsing CSV. Ensure it follows standard formatting.");
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-6">Import Reviews Dataset</h2>
        <div className="border-2 border-dashed border-slate-200 rounded-xl p-12 flex flex-col items-center justify-center space-y-4 hover:border-blue-400 transition cursor-pointer bg-slate-50">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
            <UploadIcon size={32} />
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-slate-700">
              {file ? file.name : "Choose CSV File"}
            </p>
            <p className="text-sm text-slate-500">
              Womens Clothing E-Commerce Reviews.csv or similar format
            </p>
          </div>
          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileChange} 
            className="hidden" 
            id="file-upload" 
          />
          <label 
            htmlFor="file-upload" 
            className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition"
          >
            Select File
          </label>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="bg-slate-900 hover:bg-black text-white px-10 py-3 rounded-lg font-bold disabled:bg-slate-300 transition flex items-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Analyzing Data...
              </>
            ) : "Start Analysis"}
          </button>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-5">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <div className="flex items-center space-x-2 mb-4 text-green-600">
              <CheckCircle2 size={24} />
              <h3 className="text-lg font-bold">Analysis Complete</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">Row Count</p>
                <p className="text-2xl font-bold">{summary.rowCount.toLocaleString()}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">Columns</p>
                <p className="text-2xl font-bold">{summary.columns.length}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">Missing Text</p>
                <p className="text-2xl font-bold text-amber-600">{summary.missingReviewText}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">Sentiment Log</p>
                <p className="text-lg font-bold">Generated</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link to="/dashboard" className="flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl transition font-medium">
                  View Distribution Dashboard <ArrowRight size={18} />
                </Link>
                <Link to="/reviews?sentiment=negative" className="flex items-center justify-between p-3 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl transition font-medium">
                  Explore Negative Reviews <ArrowRight size={18} />
                </Link>
              </div>
            </div>
            <div className="mt-6 flex items-start space-x-3 text-sm text-slate-400 bg-slate-50 p-3 rounded-lg">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <p>Labels derived from Ratings: 1-2 Negative, 3 Neutral, 4-5 Positive.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Upload;
