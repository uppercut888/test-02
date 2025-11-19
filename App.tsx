import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { ClusterScatter, ClusterBar } from './components/Charts';
import { parseCSV, aggregateData } from './utils/dataProcessor';
import { analyzeAndCluster } from './services/geminiService';
import { AnalysisResult } from './types';
import { BrainCircuit, Loader2, PieChart, FileText, AlertCircle } from 'lucide-react';

function App() {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'upload' | 'processing' | 'result'>('upload');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    setStep('processing');

    try {
      // 1. Parse CSV
      const rawData = await parseCSV(file);
      
      // 2. Aggregate Data
      const aggregated = aggregateData(rawData);
      
      if (aggregated.length === 0) {
        throw new Error("ไม่พบข้อมูลที่ถูกต้องในไฟล์ CSV");
      }

      // 3. AI Analysis
      const analysisResult = await analyzeAndCluster(aggregated);
      
      setResult(analysisResult);
      setStep('result');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "เกิดข้อผิดพลาดในการประมวลผล");
      setStep('upload');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 md:p-12 bg-slate-900 text-slate-100 font-sans selection:bg-primary selection:text-white">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-12 border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-primary to-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
            <BrainCircuit className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            BA Cluster AI Analyst
          </h1>
        </div>
        <p className="text-slate-400 text-lg max-w-2xl">
          อัปโหลด CSV (H_ZCSR181H) เพื่อให้ AI วิเคราะห์พฤติกรรมและจัดกลุ่ม (Cluster) Business Area โดยอัตโนมัติ
        </p>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto">
        
        {/* Error Banner */}
        {error && (
          <div className="mb-8 p-4 bg-red-900/30 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Upload */}
        {step === 'upload' && (
          <div className="flex flex-col items-center justify-center py-20 animate-in fade-in zoom-in duration-500">
             <FileUpload onFileSelect={handleFileSelect} disabled={loading} />
          </div>
        )}

        {/* Step 2: Processing */}
        {step === 'processing' && (
          <div className="flex flex-col items-center justify-center py-32 space-y-6 text-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
              <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-white">กำลังวิเคราะห์ข้อมูล...</h2>
              <p className="text-slate-400 mt-2">Gemini AI กำลังพิจารณาพฤติกรรมการทำธุรกรรมและจัดกลุ่ม</p>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {step === 'result' && result && (
          <div className="space-y-8 animate-in slide-in-from-bottom-10 duration-700">
            
            {/* Summary Card */}
            <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-secondary" />
                <h2 className="text-xl font-semibold text-white">บทสรุปจาก AI</h2>
              </div>
              <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                {result.summary}
              </p>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ClusterScatter data={result.data} clusters={result.clusters} />
              <ClusterBar data={result.data} clusters={result.clusters} />
            </div>

            {/* Cluster Details Cards */}
            <div>
              <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-2">
                <PieChart className="w-6 h-6 text-primary" />
                รายละเอียดกลุ่ม (Cluster Insights)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {result.clusters.map((cluster) => (
                  <div 
                    key={cluster.id} 
                    className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all hover:shadow-lg hover:shadow-slate-900/50 flex flex-col h-full"
                    style={{ borderTop: `4px solid ${cluster.color}` }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-bold text-white">{cluster.name}</h3>
                      <span className="text-xs font-mono bg-slate-900 px-2 py-1 rounded text-slate-400">ID: {cluster.id}</span>
                    </div>
                    <p className="text-slate-400 text-sm mb-4 flex-grow">{cluster.description}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                      <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-2 font-semibold">เกณฑ์การจัดกลุ่ม</h4>
                      <p className="text-sm text-slate-300">{cluster.criteria}</p>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span>จำนวน BA: {result.data.filter(d => d.clusterId === cluster.id).length}</span>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cluster.color }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center pt-12 pb-6">
              <button 
                onClick={() => { setStep('upload'); setResult(null); }}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-600"
              >
                เริ่มวิเคราะห์ไฟล์ใหม่
              </button>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;
