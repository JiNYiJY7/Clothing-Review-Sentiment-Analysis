import React, { useMemo, useRef, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { dataStore } from '../services/dataStore';
import { Link } from 'react-router-dom';
import { AlertTriangle, Info, Download, ArrowRight } from 'lucide-react';

import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const Dashboard: React.FC = () => {
  const summary = dataStore.getSummary();
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const generatedAt = useMemo(() => new Date(), []);

  const sentimentData = useMemo(() => {
    if (!summary) return [];
    return [
      { name: 'Positive', value: summary.sentimentCounts.positive, color: '#10b981' },
      { name: 'Neutral', value: summary.sentimentCounts.neutral, color: '#f59e0b' },
      { name: 'Negative', value: summary.sentimentCounts.negative, color: '#ef4444' },
    ];
  }, [summary]);

  const distributionData = useMemo(() => {
    if (!summary) return [];
    return [
      { name: 'Pos', percentage: summary.sentimentPercentages.positive },
      { name: 'Neu', percentage: summary.sentimentPercentages.neutral },
      { name: 'Neg', percentage: summary.sentimentPercentages.negative },
    ];
  }, [summary]);

  const report = useMemo(() => {
    if (!summary) return { summaryLines: [], nextSteps: [] as string[] };

    const pos = summary.sentimentPercentages.positive;
    const neu = summary.sentimentPercentages.neutral;
    const neg = summary.sentimentPercentages.negative;

    const dominant =
      pos >= neu && pos >= neg ? 'Positive' : neg >= neu && neg >= pos ? 'Negative' : 'Neutral';

    const netSentiment = pos - neg;
    const netLabel = netSentiment >= 20 ? 'Strong' : netSentiment >= 0 ? 'Mixed' : 'Concerning';

    const riskLevel =
      neg >= 40 ? 'High risk' : neg >= 25 ? 'Moderate risk' : neg >= 15 ? 'Watchlist' : 'Healthy';

    const summaryLines = [
      `Dominant sentiment: ${dominant} (Positive ${pos.toFixed(1)}%, Negative ${neg.toFixed(1)}%).`,
      `Net sentiment (Positive − Negative): ${netSentiment.toFixed(1)} points → ${netLabel}.`,
      `Issue level based on negative share: ${riskLevel}.`,
    ];

    const nextSteps: string[] = [];
    if (neg >= 25) {
      nextSteps.push(
        'Prioritize negative reviews and identify recurring complaints (e.g., sizing, quality, delivery).'
      );
    } else {
      nextSteps.push('Monitor negative reviews regularly to detect emerging issues early.');
    }

    if (neu <= 10) {
      nextSteps.push(
        'Neutral share is low: users have clear opinions—focus on fixing critical pain points to reduce negatives.'
      );
    } else {
      nextSteps.push(
        'Neutral share is meaningful: improve clarity (product descriptions, sizing guide) to shift neutrals to positive.'
      );
    }

    nextSteps.push(
      'Create an improvement loop: 1) Fix top issue, 2) Validate changes, 3) Track sentiment shift over time.'
    );

    return { summaryLines, nextSteps };
  }, [summary]);

  // ---------- PDF EXPORT (SECTION-BASED, NO “HALF-HALF”) ----------
  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    // Wait for charts/layout to update (double rAF)
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    // Let charts finish layout
    await new Promise((r) => setTimeout(r, 120));

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const margin = 10;
    const gap = 6; // gap between sections in PDF
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    let cursorY = margin;

    // Capture each section separately so we can page-break cleanly
    const sections = Array.from(
      reportRef.current.querySelectorAll<HTMLElement>('[data-pdf-section="true"]')
    );

    const renderToCanvas = async (el: HTMLElement) => {
      return await html2canvas(el, {
        scale: 2.5,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        scrollX: 0,
        scrollY: 0,
        windowWidth: el.scrollWidth,
        windowHeight: el.scrollHeight,
      });
    };

    const addCanvasSliced = (canvas: HTMLCanvasElement) => {
      const imgWidthMm = usableWidth;
      const pxPerMm = canvas.width / imgWidthMm;
      const pageContentHeightPx = Math.floor(usableHeight * pxPerMm);
      let offsetY = 0;
      while (offsetY < canvas.height) {
        const sliceHeight = Math.min(pageContentHeightPx, canvas.height - offsetY);
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = sliceHeight;
        const ctx = sliceCanvas.getContext('2d');
        if (!ctx) break;
        ctx.drawImage(canvas, 0, offsetY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);
        const sliceData = sliceCanvas.toDataURL('image/png');
        if (cursorY !== margin) {
          pdf.addPage();
          cursorY = margin;
        }
        const sliceHeightMm = sliceHeight / pxPerMm;
        pdf.addImage(sliceData, 'PNG', margin, cursorY, imgWidthMm, sliceHeightMm, undefined, 'FAST');
        offsetY += sliceHeight;
        if (offsetY < canvas.height) {
          pdf.addPage();
          cursorY = margin;
        }
      }
      cursorY = margin;
    };

    for (const section of sections) {
      const canvas = await renderToCanvas(section);
      const imgWidthMm = usableWidth;
      const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;
      if (imgHeightMm > usableHeight) {
        addCanvasSliced(canvas);
        pdf.addPage();
        cursorY = margin;
        continue;
      }
      if (cursorY + imgHeightMm > margin + usableHeight) {
        pdf.addPage();
        cursorY = margin;
      }
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', margin, cursorY, imgWidthMm, imgHeightMm, undefined, 'FAST');
      cursorY += imgHeightMm + gap;
    }
    const fileDate = new Date().toISOString().slice(0, 10);
    pdf.save(`clothing_sentiment_report_${fileDate}.pdf`);
    setIsExporting(false);
  };
  // ---------- END PDF EXPORT ----------

  if (!summary) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <AlertTriangle size={48} className="text-amber-500" />
        <h2 className="text-2xl font-bold">No Data Uploaded</h2>
        <p className="text-slate-500 max-w-md">
          Please upload a dataset on the Upload page to view sentiment analytics and visualizations.
        </p>
        <Link to="/upload" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold">
          Upload Now
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Top bar (NOT exported) */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-500">Analytics view + report export</p>
        </div>

        <button
          data-html2canvas-ignore="true"
          onClick={handleDownloadPDF}
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-bold hover:bg-slate-800 transition"
        >
          <Download size={16} />
          Download PDF
        </button>
      </div>

      {/* REPORT ROOT */}
      <div
        ref={reportRef}
        className={`space-y-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-8 pb-12${isExporting ? ' pointer-events-none select-none' : ''}`}
        style={isExporting ? { userSelect: 'none' } : undefined}
      >
        {/* Header */}
        <div data-pdf-section="true" className="border-b border-slate-100 pb-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                Clothing Review Sentiment Analysis
              </h1>
              <p className="text-sm text-slate-500">Dataset Summary & Sentiment Analytics Report</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Generated</p>
              <p className="text-sm font-semibold text-slate-800">{generatedAt.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Executive Summary + Scope */}
        <div data-pdf-section="true" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-50 border border-slate-100 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Info size={16} className="text-slate-400" />
              <h3 className="font-extrabold text-slate-900">Executive Summary</h3>
            </div>
            <ul className="space-y-2 text-sm text-slate-700">
              {report.summaryLines.map((line, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="mt-[6px] w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6">
            <h3 className="font-extrabold text-slate-900 mb-3">Scope</h3>
            <div className="text-sm text-slate-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Total reviews</span>
                <span className="font-semibold">{summary.rowCount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Positive</span>
                <span className="font-semibold text-green-600">
                  {summary.sentimentPercentages.positive.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Negative</span>
                <span className="font-semibold text-red-600">
                  {summary.sentimentPercentages.negative.toFixed(1)}%
                </span>
              </div>

              <div className="pt-3 text-xs text-slate-500">
                Tip: Use this report to prioritize product improvements and track changes over time.
              </div>
            </div>
          </div>
        </div>

        {/* Overview KPIs */}
        <div data-pdf-section="true">
          <div className="mb-3">
            <h3 className="font-extrabold text-slate-900">Overview</h3>
            <p className="text-sm text-slate-500">High-level indicators from the uploaded dataset.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-sm text-slate-500 mb-1">Total Reviews Processed</p>
              <p className="text-3xl font-extrabold">{summary.rowCount.toLocaleString()}</p>
              <div className="mt-4 flex items-center text-xs text-green-600 font-bold bg-green-50 px-2 py-1 rounded w-fit">
                Ready for Analysis
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-sm text-slate-500 mb-1">Positive Sentiment</p>
              <p className="text-3xl font-extrabold text-green-600">
                {summary.sentimentPercentages.positive.toFixed(1)}%
              </p>
              <p className="text-xs text-slate-400 mt-2">Target satisfaction &gt; 80%</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-sm text-slate-500 mb-1">Critical Issues (Negative)</p>
              <p className="text-3xl font-extrabold text-red-600">
                {summary.sentimentCounts.negative.toLocaleString()}
              </p>
              <p className="text-xs text-slate-400 mt-2">Actionable feedback found</p>
            </div>
          </div>
        </div>

        {/* Distribution (Charts) */}
        <div data-pdf-section="true">
          <div className="mb-3">
            <h3 className="font-extrabold text-slate-900">Distribution</h3>
            <p className="text-sm text-slate-500">
              Donut chart shows share; bar chart compares percentages.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Donut */}
            <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden ${isExporting ? 'p-10 h-[480px]' : 'p-8 h-[400px]'}`}
              style={isExporting ? { paddingBottom: 56 } : undefined}>
              <h4 className="font-bold mb-4 flex items-center">
                Sentiment Share <Info size={16} className="ml-2 text-slate-300" />
              </h4>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%" minHeight={isExporting ? 440 : 380}>
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={78}
                      outerRadius={isExporting ? 104 : 112}
                      paddingAngle={5}
                      dataKey="value"
                      isAnimationActive={!isExporting}
                    >
                      {sentimentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    {!isExporting && <Tooltip />}
                    <Legend layout="vertical" verticalAlign="bottom" align="right" wrapperStyle={isExporting ? { marginBottom: 32, paddingBottom: 32 } : undefined} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar */}
            <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col overflow-hidden ${isExporting ? 'p-10 h-[480px]' : 'p-8 h-[400px]'}`}
              style={isExporting ? { paddingBottom: 56 } : undefined}>
              <h4 className="font-bold mb-4">Sentiment Percentages</h4>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%" minHeight={isExporting ? 440 : 380}>
                  <BarChart
                    data={distributionData}
                    margin={{ top: 10, right: 40, left: 10, bottom: isExporting ? 56 : 24 }}
                  >
                    <XAxis dataKey="name" interval={0} tickMargin={8} />
                    <YAxis unit="%" />
                    {!isExporting && <Tooltip />}
                    <Bar
                      dataKey="percentage"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                      isAnimationActive={!isExporting}
                      barSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Insights + Next steps */}
        <div data-pdf-section="true" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900 mb-3">Key Insights</h3>
            <div className="space-y-2 text-sm text-slate-700">
              {report.summaryLines.map((line, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="mt-[6px] w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900 mb-3">Recommended Next Steps</h3>
            <div className="space-y-2 text-sm text-slate-700">
              {report.nextSteps.map((step, idx) => (
                <div key={idx} className="flex gap-2">
                  <ArrowRight size={16} className="mt-[2px] text-slate-400 shrink-0" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Breakdown Table */}
        <div data-pdf-section="true">
          <div className="mb-3">
            <h3 className="font-extrabold text-slate-900">Breakdown</h3>
            <p className="text-sm text-slate-500">Counts and percentages by sentiment type.</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-4">Sentiment Type</th>
                  <th className="px-6 py-4">Total Count</th>
                  <th className="px-6 py-4">Percentage</th>
                  {/* UI-only */}
                  <th className="px-6 py-4" data-html2canvas-ignore="true">
                    Action (UI only)
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {sentimentData.map((item) => (
                  <tr key={item.name} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-semibold flex items-center">
                      <span
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </td>
                    <td className="px-6 py-4">{item.value.toLocaleString()}</td>
                    <td className="px-6 py-4 font-mono">
                      {((item.value / summary.rowCount) * 100).toFixed(2)}%
                    </td>

                    {/* UI-only */}
                    <td className="px-6 py-4" data-html2canvas-ignore="true">
                      <Link
                        to={`/reviews?sentiment=${item.name.toLowerCase()}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        Explore Samples
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="px-6 py-4 text-xs text-slate-400">
              Note: “Explore Samples” is available in the web UI. In the PDF export, use the Reviews
              page filters to inspect examples.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div data-pdf-section="true" className="pt-4 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
          <span>Clothing Review Sentiment Analysis Report</span>
          <span>Generated: {generatedAt.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
