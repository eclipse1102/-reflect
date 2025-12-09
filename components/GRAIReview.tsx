import React, { useState } from 'react';
import { GRAIData } from '../types';
import { Icons } from '../constants';

interface GRAIReviewProps {
  initialData?: GRAIData;
  onSave: (data: GRAIData) => void;
  onAnalyze: (data: GRAIData) => void;
  isAnalyzing: boolean;
  aiFeedback: string | null;
}

const GRAIReview: React.FC<GRAIReviewProps> = ({ initialData, onSave, onAnalyze, isAnalyzing, aiFeedback }) => {
  const [data, setData] = useState<GRAIData>(initialData || { goal: [], result: [], analysis: [], insight: '' });

  const handleChange = (field: keyof GRAIData, value: string) => {
    if (field === 'insight') {
        setData(prev => ({ ...prev, [field]: value }));
    } else {
        setData(prev => ({ ...prev, [field]: value.split('\n') }));
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto pb-20">
      <div className="flex justify-between items-center border-b pb-4 border-slate-200">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">月复盘 (GRAI)</h2>
           <p className="text-slate-500">Goal, Result, Analysis, Insight. 深入剖析您的进度。</p>
        </div>
        <div className="flex gap-2">
             <button
                onClick={() => onAnalyze(data)}
                disabled={isAnalyzing}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${isAnalyzing ? 'bg-slate-100 text-slate-400' : 'bg-purple-50 text-purple-600 hover:bg-purple-100'}`}
            >
                {isAnalyzing ? (
                    <span className="flex items-center gap-2">思考中...</span>
                ) : (
                    <span className="flex items-center gap-2"><Icons.Sparkles /> AI 分析</span>
                )}
            </button>
            <button
                onClick={() => onSave(data)}
                className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors shadow-sm font-medium"
            >
                <Icons.Save /> 保存复盘
            </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">1. 目标 (Goal)</h3>
            <p className="text-sm text-slate-500 mb-4">这个月您试图达成什么目标？请具体说明。</p>
            <textarea
                className="w-full p-4 bg-slate-50 rounded-xl border-0 focus:ring-2 focus:ring-purple-500 outline-none h-32 resize-none"
                placeholder="例如：在 25 号之前上线新网站..."
                value={data.goal.join('\n')}
                onChange={(e) => handleChange('goal', e.target.value)}
            />
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">2. 结果 (Result)</h3>
            <p className="text-sm text-slate-500 mb-4">实际发生了什么？只陈述事实，先别找借口。</p>
            <textarea
                className="w-full p-4 bg-slate-50 rounded-xl border-0 focus:ring-2 focus:ring-purple-500 outline-none h-32 resize-none"
                placeholder="例如：网站在 28 号上线，但有 3 个严重 Bug..."
                value={data.result.join('\n')}
                onChange={(e) => handleChange('result', e.target.value)}
            />
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">3. 分析 (Analysis)</h3>
            <p className="text-sm text-slate-500 mb-4">为什么目标和结果之间存在差距？根本原因分析。</p>
            <textarea
                className="w-full p-4 bg-slate-50 rounded-xl border-0 focus:ring-2 focus:ring-purple-500 outline-none h-32 resize-none"
                placeholder="例如：低估了支付接口集成的复杂性..."
                value={data.analysis.join('\n')}
                onChange={(e) => handleChange('analysis', e.target.value)}
            />
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6 rounded-2xl shadow-sm border border-purple-100">
            <h3 className="text-lg font-semibold text-purple-900 mb-2">4. 洞察 (Insight)</h3>
            <p className="text-sm text-purple-700 mb-4">您学到了什么？下次会怎么做？</p>
            <textarea
                className="w-full p-4 bg-white rounded-xl border border-purple-200 focus:ring-2 focus:ring-purple-500 outline-none h-32 resize-none"
                placeholder="例如：对于第三方集成，时间预估一定要加倍..."
                value={data.insight}
                onChange={(e) => handleChange('insight', e.target.value)}
            />
        </div>
      </div>

       {aiFeedback && (
        <div className="bg-slate-800 text-slate-50 p-6 rounded-2xl shadow-lg border border-slate-700 animate-slide-up">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2"><Icons.Sparkles /> AI 教练反馈</h3>
             <div className="prose prose-invert prose-sm max-w-none">
                 <pre className="whitespace-pre-wrap font-sans">{aiFeedback}</pre>
            </div>
        </div>
      )}
    </div>
  );
};

export default GRAIReview;