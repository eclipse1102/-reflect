import React, { useState } from 'react';
import { KISSData, TimeCategory } from '../types';
import { Icons } from '../constants';

interface KISSReviewProps {
  initialData?: KISSData;
  timeData: TimeCategory[];
  onSave: (data: KISSData, timeData: TimeCategory[]) => void;
  onAnalyze: (data: KISSData) => void;
  isAnalyzing: boolean;
  aiFeedback: string | null;
}

const KISSReview: React.FC<KISSReviewProps> = ({ initialData, timeData, onSave, onAnalyze, isAnalyzing, aiFeedback }) => {
  const [data, setData] = useState<KISSData>(initialData || { keep: [], improve: [], start: [], stop: [] });
  const [categories, setCategories] = useState<TimeCategory[]>(timeData);

  const handleChange = (field: keyof KISSData, value: string) => {
    setData(prev => ({ ...prev, [field]: value.split('\n') }));
  };

  const handleTimeChange = (index: number, hours: number) => {
    const newCategories = [...categories];
    newCategories[index].hours = hours;
    setCategories(newCategories);
  };

  const colors = {
    keep: 'bg-green-50 border-green-200 text-green-800 focus:ring-green-500',
    improve: 'bg-yellow-50 border-yellow-200 text-yellow-800 focus:ring-yellow-500',
    start: 'bg-blue-50 border-blue-200 text-blue-800 focus:ring-blue-500',
    stop: 'bg-red-50 border-red-200 text-red-800 focus:ring-red-500',
  };

  const renderSection = (title: string, field: keyof KISSData, placeholder: string, colorClass: string) => (
    <div className="flex flex-col h-full">
      <label className="text-xs font-bold uppercase tracking-wider mb-2 text-slate-500">{title}</label>
      <textarea
        className={`w-full flex-grow p-4 rounded-xl border outline-none focus:ring-2 resize-none transition-all duration-200 ${colorClass}`}
        placeholder={placeholder}
        value={data[field].join('\n')}
        onChange={(e) => handleChange(field, e.target.value)}
      />
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto pb-20">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">周复盘 (KISS)</h2>
           <p className="text-slate-500">Keep, Improve, Start, Stop. 简单至上。</p>
        </div>
        <div className="flex gap-2">
             <button
                onClick={() => onAnalyze(data)}
                disabled={isAnalyzing}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${isAnalyzing ? 'bg-slate-100 text-slate-400' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
            >
                {isAnalyzing ? (
                    <span className="flex items-center gap-2">思考中...</span>
                ) : (
                    <span className="flex items-center gap-2"><Icons.Sparkles /> AI 分析</span>
                )}
            </button>
            <button
                onClick={() => onSave(data, categories)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
            >
                <Icons.Save /> 保存复盘
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[500px]">
        {renderSection('Keep (保持 - 做得好的)', 'keep', '早晨的专注度很好...', colors.keep)}
        {renderSection('Improve (改进 - 需要调整的)', 'improve', '需要减少分心的时间...', colors.improve)}
        {renderSection('Start (开始 - 新的尝试)', 'start', '尝试番茄工作法...', colors.start)}
        {renderSection('Stop (停止 - 需要摒弃的)', 'stop', '停止在上午 10 点前查邮件...', colors.stop)}
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">更新时间分配（小时）</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, idx) => (
                <div key={cat.name}>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">{cat.name}</label>
                    <input 
                        type="number" 
                        min="0"
                        value={cat.hours}
                        onChange={(e) => handleTimeChange(idx, parseFloat(e.target.value) || 0)}
                        className="w-full p-2 border rounded-lg text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                </div>
            ))}
        </div>
      </div>

      {aiFeedback && (
        <div className="bg-indigo-900 text-indigo-50 p-6 rounded-2xl shadow-lg border border-indigo-700">
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2"><Icons.Sparkles /> AI 洞察</h3>
            <div className="prose prose-invert prose-sm max-w-none">
                 <pre className="whitespace-pre-wrap font-sans">{aiFeedback}</pre>
            </div>
        </div>
      )}
    </div>
  );
};

export default KISSReview;