import React, { useState, useEffect, useRef } from 'react';
import { KISSData, GRAIData, TimeCategory, KeyEvent, ReviewEntry, CategoryDefinition } from '../types';
import { Icons } from '../constants';
import CategoryManager from './CategoryManager';
import html2canvas from 'html2canvas';

interface ReviewFormProps {
  type: 'Weekly' | 'Monthly';
  initialData?: ReviewEntry | null; // For editing
  categories: CategoryDefinition[];
  onUpdateCategories: (cats: CategoryDefinition[]) => void;
  onSave: (entry: Partial<ReviewEntry>) => void;
  onAnalyze: (entry: Partial<ReviewEntry>) => void;
  isAnalyzing: boolean;
  aiFeedback: string | null;
}

// 动态列表组件：莫奈风格优化 & 移动端适配 & 焦点态增强
const DynamicList = ({ items, onChange, placeholder, colorClass, label, badgeColor, focusClass }: { items: string[], onChange: (items: string[]) => void, placeholder: string, colorClass: string, label: string, badgeColor: string, focusClass?: string }) => {
    const handleAdd = () => onChange([...items, '']);
    
    const handleChange = (idx: number, val: string) => {
        const newItems = [...items];
        newItems[idx] = val;
        onChange(newItems);
    };
    
    const handleRemove = (idx: number) => {
        const newItems = items.filter((_, i) => i !== idx);
        onChange(newItems);
    };

    return (
        <div className="flex flex-col h-full bg-white/60 backdrop-blur-md rounded-3xl p-4 md:p-6 border border-white/60 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_-4px_rgba(0,0,0,0.04)] transition-all duration-500 group/card">
             <div className="flex items-center gap-3 mb-4 opacity-80 group-hover/card:opacity-100 transition-opacity">
                <div className={`w-2 h-2 rounded-full ${badgeColor}`}></div>
                <label className="text-lg font-serif font-medium text-stone-700 tracking-wide">{label}</label>
            </div>
            <div className="space-y-3 flex-grow">
                {items.map((item, idx) => (
                    <div key={idx} className="flex gap-3 group items-start">
                         <div className="mt-3.5 w-1 h-1 rounded-full bg-stone-300 shrink-0 opacity-50"></div>
                        <textarea 
                            rows={1}
                            className={`flex-1 px-3 py-2 bg-transparent border border-transparent rounded-xl outline-none text-stone-600 transition-all duration-300 resize-none overflow-hidden font-light leading-relaxed placeholder:font-serif placeholder:italic placeholder:opacity-40 text-sm md:text-base min-w-0 ${colorClass} ${focusClass || 'focus:bg-white focus:shadow-sm focus:border-stone-100'}`}
                            value={item}
                            placeholder={placeholder}
                            onChange={(e) => {
                                handleChange(idx, e.target.value);
                                e.target.style.height = 'auto';
                                e.target.style.height = e.target.scrollHeight + 'px';
                            }}
                            // Min-height increased to accommodate wrapped placeholders on mobile
                            style={{minHeight: '42px'}}
                        />
                        <button 
                            onClick={() => handleRemove(idx)} 
                            className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-rose-400 p-2 transition-all duration-300"
                            title="删除"
                        >
                            <Icons.Trash />
                        </button>
                    </div>
                ))}
            </div>
            <button 
                onClick={handleAdd} 
                className="mt-4 w-full py-3 border border-dashed border-stone-200 rounded-xl text-sm text-stone-400 hover:text-stone-600 hover:border-stone-300 hover:bg-white/50 transition-all flex items-center justify-center gap-2 opacity-60 hover:opacity-100"
            >
                <Icons.Plus /> <span className="font-serif italic">添加想法</span>
            </button>
        </div>
    );
};

const ReviewForm: React.FC<ReviewFormProps> = ({ type, initialData, categories, onUpdateCategories, onSave, onAnalyze, isAnalyzing, aiFeedback }) => {
  // --- States ---
  const [summary, setSummary] = useState('');
  const [rating, setRating] = useState(7);
  const [keyEvents, setKeyEvents] = useState<KeyEvent[]>([]);
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventTitle, setNewEventTitle] = useState('');
  
  // Time data
  const [timeData, setTimeData] = useState<TimeCategory[]>([]);
  
  // Method data
  const [kissData, setKissData] = useState<KISSData>({ keep: [''], improve: [''], start: [''], stop: [''] });
  const [graiData, setGraiData] = useState<GRAIData>({ goal: [''], result: [''], analysis: [''], insight: '' });
  
  // UI Toggles
  const [showKISS, setShowKISS] = useState(type === 'Weekly'); 
  const [showGRAI, setShowGRAI] = useState(type === 'Monthly'); 
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [isFeedbackVisible, setIsFeedbackVisible] = useState(false);

  // Export State
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const feedbackRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Initialize
  useEffect(() => {
    if (initialData) {
        setSummary(initialData.summary || '');
        setRating(initialData.rating || 7);
        setKeyEvents(initialData.keyEvents || []);
        
        const mergedTimeData = categories.map(cat => {
            const existing = initialData.timeDistribution.find(t => t.name === cat.name);
            return {
                name: cat.name,
                color: cat.color,
                hours: existing ? existing.hours : 0
            };
        });
        setTimeData(mergedTimeData);

        if (initialData.kissData) {
            setKissData(initialData.kissData);
            setShowKISS(true);
        }
        if (initialData.graiData) {
            setGraiData(initialData.graiData);
            setShowGRAI(true);
        }
    } else {
        setSummary('');
        setRating(7);
        setKeyEvents([]);
        setTimeData(categories.map(c => ({ name: c.name, color: c.color, hours: 0 })));
        setKissData({ keep: [''], improve: [''], start: [''], stop: [''] });
        setGraiData({ goal: [''], result: [''], analysis: [''], insight: '' });
        setShowKISS(type === 'Weekly');
        setShowGRAI(type === 'Monthly');
    }
  }, [initialData, type, categories]); 

  // Feedback Scroll
  useEffect(() => {
    if (aiFeedback) {
        setIsFeedbackVisible(true);
        setTimeout(() => {
            feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    }
  }, [aiFeedback]);

  // --- Handlers ---
  const addKeyEvent = () => {
      if (!newEventDate || !newEventTitle) return;
      setKeyEvents([...keyEvents, { id: Date.now().toString(), date: newEventDate, title: newEventTitle }]);
      setNewEventTitle('');
  };

  const removeKeyEvent = (id: string) => {
      setKeyEvents(keyEvents.filter(e => e.id !== id));
  };

  const handleTimeChange = (index: number, hours: number) => {
      const newCategories = [...timeData];
      newCategories[index].hours = hours;
      setTimeData(newCategories);
  };

  const gatherData = (): Partial<ReviewEntry> => ({
      id: initialData?.id, 
      type,
      date: initialData?.date || new Date().toISOString(), 
      summary,
      rating,
      keyEvents,
      timeDistribution: timeData,
      kissData,
      graiData,
  });

  const handleExport = async (format: 'png' | 'jpeg') => {
      if (!formRef.current) return;
      setShowExportMenu(false);
      setIsExporting(true);

      try {
          await new Promise(resolve => setTimeout(resolve, 100));
          const canvas = await html2canvas(formRef.current, {
              backgroundColor: '#fafaf9',
              scale: 2,
              useCORS: true,
              logging: false
          });
          const link = document.createElement('a');
          const timestamp = new Date().toISOString().slice(0, 10);
          link.download = `ReflectAI_${type}_${timestamp}.${format}`;
          link.href = canvas.toDataURL(`image/${format}`, 0.9);
          link.click();
      } catch (error) {
          console.error("Export failed:", error);
          alert("导出失败，请重试");
      } finally {
          setIsExporting(false);
      }
  };

  return (
    <div ref={formRef} className="max-w-4xl mx-auto space-y-12 pb-32 animate-fade-in text-stone-700 p-4 md:p-12 relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-b from-indigo-50/40 to-transparent rounded-full blur-3xl -z-10 pointer-events-none mix-blend-multiply opacity-60" />
      <div className="absolute top-40 left-[-100px] w-[400px] h-[400px] bg-gradient-to-r from-rose-50/40 to-transparent rounded-full blur-3xl -z-10 pointer-events-none mix-blend-multiply opacity-60" />

      <CategoryManager 
        isOpen={showCategoryManager} 
        onClose={() => setShowCategoryManager(false)}
        categories={categories}
        onSave={onUpdateCategories}
      />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-stone-200/60 pb-8 gap-6">
        <div>
           <span className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400 mb-2 block pl-1">Reflect & Grow</span>
           <h2 className="text-4xl md:text-5xl font-serif font-medium text-stone-800 tracking-tight">
               {initialData ? 'Edit Journal' : (type === 'Weekly' ? 'Weekly Review' : 'Monthly Review')}
           </h2>
           <p className="text-stone-400 font-serif italic mt-2 text-lg">
               {type === 'Weekly' ? '回顾这一周的细微时刻。' : '审视这一个月的成长轨迹。'}
           </p>
        </div>
        
        {/* Actions Toolbar */}
        <div className="flex gap-3 items-center" data-html2canvas-ignore>
             {/* Export Button */}
             <div className="relative">
                 <button
                    onClick={() => setShowExportMenu(!showExportMenu)}
                    disabled={isExporting}
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-stone-200 text-stone-500 hover:border-stone-300 hover:text-stone-700 transition-all shadow-sm"
                    title="导出"
                >
                    <Icons.Download />
                </button>
                {showExportMenu && (
                    <div className="absolute top-full right-0 mt-2 w-32 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 overflow-hidden z-20 animate-fade-in p-1">
                        <button 
                            onClick={() => handleExport('png')}
                            className="w-full text-left px-4 py-2 hover:bg-stone-100/50 rounded-xl text-stone-600 text-sm font-medium transition-colors"
                        >
                            PNG 影像
                        </button>
                        <button 
                            onClick={() => handleExport('jpeg')}
                            className="w-full text-left px-4 py-2 hover:bg-stone-100/50 rounded-xl text-stone-600 text-sm font-medium transition-colors"
                        >
                            JPG 影像
                        </button>
                    </div>
                )}
             </div>

             <button
                onClick={() => onAnalyze(gatherData())}
                disabled={isAnalyzing}
                className={`flex items-center px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-500 ${isAnalyzing ? 'bg-stone-100 text-stone-400' : 'bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-600 border border-indigo-100 hover:shadow-md hover:from-indigo-100 hover:to-blue-100'}`}
            >
                {isAnalyzing ? (
                    <span className="flex items-center gap-2">Thinking...</span>
                ) : (
                    <span className="flex items-center gap-2"><Icons.Sparkles /> AI 洞察</span>
                )}
            </button>
            <button
                onClick={() => onSave(gatherData())}
                className="flex items-center gap-2 bg-stone-800 text-stone-50 px-6 py-2.5 rounded-full hover:bg-stone-700 hover:shadow-lg transition-all shadow-md font-medium text-sm tracking-wide"
            >
                <Icons.Save /> {initialData ? '更新' : '保存'}
            </button>
        </div>
      </div>

      {/* 1. Summary & Rating (Journal Style) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-8 bg-white p-8 rounded-[2rem] shadow-[0_4px_24px_rgb(0,0,0,0.02)] border border-stone-100 group/summary">
              <label className="block text-xl font-serif text-stone-800 mb-4 flex items-center gap-3">
                  <span className="w-8 h-[1px] bg-stone-300 group-focus-within/summary:bg-stone-400 transition-colors"></span> 
                  本期总结 
                  <span className="text-stone-300 text-sm font-sans font-normal group-focus-within/summary:text-stone-400 transition-colors">Summary</span>
              </label>
              <div className="relative rounded-xl transition-all duration-300 focus-within:ring-1 focus-within:ring-stone-200/50 focus-within:shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-1 -m-1">
                <textarea 
                    rows={4}
                    className="w-full p-0 bg-transparent border-0 focus:ring-0 outline-none text-lg leading-loose text-stone-600 resize-none placeholder:text-stone-300 placeholder:font-serif placeholder:italic transition-colors"
                    placeholder="写下最深刻的感受，或是那些未曾说出口的想法..."
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    style={{backgroundImage: 'linear-gradient(transparent 96%, #f5f5f4 96%)', backgroundSize: '100% 2rem', lineHeight: '2rem'}}
                />
              </div>
          </div>
          
          <div className="md:col-span-4 bg-white p-8 rounded-[2rem] shadow-[0_4px_24px_rgb(0,0,0,0.02)] border border-stone-100 flex flex-col justify-between relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-rose-50/30 via-transparent to-indigo-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
               <label className="block text-lg font-serif text-stone-800 relative z-10 text-center">状态评分</label>
               <div className="flex-1 flex flex-col items-center justify-center relative z-10">
                   <div className="relative mb-2">
                       <span className="text-7xl font-serif text-stone-800 font-medium">{rating}</span>
                   </div>
                   <div className="flex gap-4 items-center">
                        <button onClick={() => setRating(Math.max(1, rating - 1))} className="w-8 h-8 rounded-full border border-stone-200 text-stone-400 hover:bg-stone-50 hover:text-stone-600 active:scale-95 transition-all flex items-center justify-center pb-0.5">-</button>
                        <div className="h-1 w-16 bg-stone-100 rounded-full overflow-hidden">
                            <div className="h-full bg-stone-800 transition-all duration-300" style={{width: `${rating * 10}%`}}></div>
                        </div>
                        <button onClick={() => setRating(Math.min(10, rating + 1))} className="w-8 h-8 rounded-full border border-stone-200 text-stone-400 hover:bg-stone-50 hover:text-stone-600 active:scale-95 transition-all flex items-center justify-center pb-0.5">+</button>
                   </div>
               </div>
          </div>
      </div>

      {/* 2. Key Events */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-[0_4px_24px_rgb(0,0,0,0.02)] border border-stone-100">
          <div className="flex items-center justify-between mb-8">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500/80">
                    <Icons.Calendar />
                </div>
                <h3 className="text-xl font-serif font-medium text-stone-800">高光时刻 <span className="text-stone-300 font-sans text-sm font-normal ml-2">Highlights</span></h3>
             </div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="flex-1 bg-stone-50/50 rounded-2xl p-2 sm:p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border border-stone-100 focus-within:bg-white focus-within:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] focus-within:border-stone-200 transition-all duration-300">
                <input 
                    type="date" 
                    className="p-2.5 bg-transparent rounded-xl text-stone-500 text-sm border-none outline-none font-medium hover:bg-white focus:bg-white transition-colors w-full sm:w-auto"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                />
                <div className="hidden sm:block w-[1px] h-6 bg-stone-200"></div>
                <div className="flex items-center gap-2 flex-1 w-full">
                    <input 
                        type="text" 
                        placeholder="记录一件值得纪念的小事..."
                        className="flex-1 p-2.5 bg-transparent border-none outline-none text-stone-700 placeholder:text-stone-400 text-sm md:text-base min-w-0"
                        value={newEventTitle}
                        onChange={(e) => setNewEventTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addKeyEvent()}
                    />
                    <button 
                        onClick={addKeyEvent}
                        className="p-2.5 bg-white text-stone-400 hover:text-stone-800 rounded-xl shadow-sm hover:shadow transition-all active:scale-95 shrink-0"
                    >
                        <Icons.Plus />
                    </button>
                </div>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {keyEvents.length === 0 && (
                  <div className="col-span-full py-8 text-center border-2 border-dashed border-stone-100 rounded-2xl">
                      <p className="text-stone-300 font-serif italic">"生活不是这一天，而是记忆中的这一天。"</p>
                  </div>
              )}
              {keyEvents.map(event => (
                  <div key={event.id} className="flex items-center gap-4 p-4 pl-5 bg-white border border-stone-100 rounded-2xl hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group">
                      <div className="flex flex-col items-center">
                          <span className="text-[10px] font-bold tracking-widest text-stone-300 uppercase leading-none">{event.date.split('-')[1]}月</span>
                          <span className="text-lg font-serif font-bold text-stone-700 leading-none mt-1">{event.date.split('-')[2]}</span>
                      </div>
                      <div className="w-[1px] h-8 bg-stone-100"></div>
                      <span className="flex-1 text-stone-600 font-light">{event.title}</span>
                      <button onClick={() => removeKeyEvent(event.id)} className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-rose-400 transition-all p-2"><Icons.Trash /></button>
                  </div>
              ))}
          </div>
      </div>

      {/* 3. Time Distribution */}
      <div className="bg-white p-8 rounded-[2rem] shadow-[0_4px_24px_rgb(0,0,0,0.02)] border border-stone-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none scale-150">
              <Icons.Clock />
          </div>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-serif font-medium text-stone-800 flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50/50 rounded-2xl flex items-center justify-center text-indigo-400">
                    <Icons.Clock />
                </div>
                时间花园 
                <span className="text-stone-300 text-sm font-sans font-normal ml-2 hidden md:inline">Time Allocation</span>
            </h3>
            <button 
                onClick={() => setShowCategoryManager(true)}
                className="text-xs font-bold uppercase tracking-wider text-stone-400 hover:text-indigo-500 px-4 py-2 rounded-full hover:bg-stone-50 transition-colors"
            >
                调整分类
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {timeData.map((cat, idx) => (
                <div key={cat.name} className="bg-stone-50/30 p-5 rounded-3xl border border-stone-100/50 hover:border-stone-200 hover:bg-white hover:shadow-md transition-all duration-300 group focus-within:bg-white focus-within:ring-2 focus-within:ring-stone-100 focus-within:shadow-lg">
                    <label className="text-xs font-bold text-stone-400 mb-2 flex items-center gap-2 uppercase tracking-wider group-hover:text-stone-500 transition-colors">
                        <span className="w-2 h-2 rounded-full shadow-sm" style={{backgroundColor: cat.color}}></span>
                        {cat.name}
                    </label>
                    <div className="flex items-baseline gap-1">
                        <input 
                            type="number" 
                            min="0"
                            value={cat.hours}
                            onChange={(e) => handleTimeChange(idx, parseFloat(e.target.value) || 0)}
                            className="w-full text-3xl font-serif bg-transparent outline-none text-stone-700 p-0 m-0"
                        />
                        <span className="text-xs text-stone-300 font-medium">h</span>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* 4. KISS Method */}
      <div className="relative">
          <div className={`bg-white/40 backdrop-blur-md rounded-[2.5rem] p-1 border border-white/60 shadow-sm transition-all duration-500 ${showKISS ? 'shadow-xl bg-white/60' : 'hover:bg-white/60'}`}>
             <button 
                onClick={() => setShowKISS(!showKISS)}
                className="w-full flex justify-between items-center p-6 md:p-8 outline-none group"
            >
                <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-serif transition-colors duration-500 ${showKISS ? 'bg-emerald-50 text-emerald-600 shadow-inner' : 'bg-white text-stone-300 shadow-sm'}`}>
                        K
                    </div>
                    <div className="text-left">
                        <h3 className="text-2xl font-serif text-stone-800">KISS 复盘法</h3>
                        <p className="text-stone-400 text-sm mt-1 font-light">Keep, Improve, Start, Stop</p>
                    </div>
                </div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 ${showKISS ? 'bg-stone-800 text-white border-stone-800 rotate-180' : 'bg-white text-stone-300 border-stone-100 group-hover:border-stone-300'}`}>
                    <Icons.ChevronDown />
                </div>
            </button>
            
            <div className={`overflow-hidden transition-all duration-700 ease-in-out ${showKISS ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-4 md:p-8 pt-0 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <DynamicList 
                        label="Keep 保持" 
                        badgeColor="bg-emerald-400"
                        items={kissData.keep} 
                        onChange={(v) => setKissData({...kissData, keep: v})} 
                        placeholder="哪些做得好，值得继续保持？" 
                        colorClass="text-emerald-900 placeholder:text-emerald-800/20" 
                        focusClass="focus:bg-white focus:ring-2 focus:ring-emerald-100"
                    />
                    <DynamicList 
                        label="Improve 改进" 
                        badgeColor="bg-amber-400"
                        items={kissData.improve} 
                        onChange={(v) => setKissData({...kissData, improve: v})} 
                        placeholder="哪些地方不尽如人意？" 
                        colorClass="text-amber-900 placeholder:text-amber-800/20" 
                        focusClass="focus:bg-white focus:ring-2 focus:ring-amber-100"
                    />
                    <DynamicList 
                        label="Start 开始" 
                        badgeColor="bg-sky-400"
                        items={kissData.start} 
                        onChange={(v) => setKissData({...kissData, start: v})} 
                        placeholder="计划开始做哪些新尝试？" 
                        colorClass="text-sky-900 placeholder:text-sky-800/20" 
                        focusClass="focus:bg-white focus:ring-2 focus:ring-sky-100"
                    />
                    <DynamicList 
                        label="Stop 停止" 
                        badgeColor="bg-rose-400"
                        items={kissData.stop} 
                        onChange={(v) => setKissData({...kissData, stop: v})} 
                        placeholder="哪些行为阻碍了你，需要停止？" 
                        colorClass="text-rose-900 placeholder:text-rose-800/20" 
                        focusClass="focus:bg-white focus:ring-2 focus:ring-rose-100"
                    />
                </div>
            </div>
          </div>
      </div>

      {/* 5. GRAI Method */}
      <div className="relative">
          <div className={`bg-white/40 backdrop-blur-md rounded-[2.5rem] p-1 border border-white/60 shadow-sm transition-all duration-500 ${showGRAI ? 'shadow-xl bg-white/60' : 'hover:bg-white/60'}`}>
             <button 
                onClick={() => setShowGRAI(!showGRAI)}
                className="w-full flex justify-between items-center p-6 md:p-8 outline-none group"
            >
                <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-serif transition-colors duration-500 ${showGRAI ? 'bg-purple-50 text-purple-600 shadow-inner' : 'bg-white text-stone-300 shadow-sm'}`}>
                        G
                    </div>
                    <div className="text-left">
                        <h3 className="text-2xl font-serif text-stone-800">GRAI 复盘法</h3>
                        <p className="text-stone-400 text-sm mt-1 font-light">Goal, Result, Analysis, Insight</p>
                    </div>
                </div>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500 ${showGRAI ? 'bg-stone-800 text-white border-stone-800 rotate-180' : 'bg-white text-stone-300 border-stone-100 group-hover:border-stone-300'}`}>
                    <Icons.ChevronDown />
                </div>
            </button>
            
            <div className={`overflow-hidden transition-all duration-700 ease-in-out ${showGRAI ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-4 md:p-8 pt-0 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <DynamicList 
                            label="Goal 目标"
                            badgeColor="bg-purple-400"
                            items={graiData.goal} 
                            onChange={(v) => setGraiData({...graiData, goal: v})} 
                            placeholder="回顾你的初心..." 
                            colorClass="placeholder:text-purple-900/20" 
                            focusClass="focus:bg-white focus:ring-2 focus:ring-purple-100"
                        />
                        <DynamicList 
                            label="Result 结果"
                            badgeColor="bg-indigo-400"
                            items={graiData.result} 
                            onChange={(v) => setGraiData({...graiData, result: v})} 
                            placeholder="实事求是地记录结果..." 
                            colorClass="placeholder:text-indigo-900/20" 
                            focusClass="focus:bg-white focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>
                    <DynamicList 
                        label="Analysis 差异分析"
                        badgeColor="bg-stone-400"
                        items={graiData.analysis} 
                        onChange={(v) => setGraiData({...graiData, analysis: v})} 
                        placeholder="深入剖析原因..." 
                        colorClass="placeholder:text-stone-800/20" 
                        focusClass="focus:bg-white focus:ring-2 focus:ring-stone-100"
                    />
                    
                    <div className="bg-amber-50/40 rounded-3xl p-6 md:p-8 border border-amber-100/50 relative overflow-hidden group focus-within:bg-amber-50/70 focus-within:shadow-md focus-within:ring-2 focus-within:ring-amber-100/50 transition-all duration-300">
                         <div className="absolute -right-10 -bottom-10 text-amber-100 opacity-20 group-hover:scale-110 transition-transform duration-700">
                             <svg width="200" height="200" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"></path></svg>
                         </div>
                        <div className="flex items-center gap-3 mb-4 relative z-10">
                            <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
                                <Icons.Sparkles />
                            </div>
                            <label className="text-xl font-serif font-bold text-amber-900/80">Insight 规律与洞察</label>
                        </div>
                        <textarea
                            className="w-full p-0 bg-transparent border-0 focus:ring-0 outline-none min-h-[120px] resize-none text-lg text-stone-600 leading-relaxed placeholder:text-amber-800/30 placeholder:italic relative z-10"
                            placeholder="你学到了什么？下次如何做得更好？这是最有价值的部分..."
                            value={graiData.insight}
                            onChange={(e) => setGraiData({...graiData, insight: e.target.value})}
                        />
                    </div>
                </div>
            </div>
          </div>
      </div>

      {/* AI Feedback Display (Monet Aesthetic Update) */}
      {aiFeedback && isFeedbackVisible && (
        <div ref={feedbackRef} className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_60px_-10px_rgba(79,70,229,0.1)] border border-white/60 animate-fade-in my-8 overflow-hidden relative ring-1 ring-white/60">
            {/* Top decorative gradient mesh */}
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-50/50 via-purple-50/30 to-transparent pointer-events-none" />
            
            <div className="p-8 md:p-12 relative z-10">
                {/* Header */}
                <div className="flex justify-between items-start mb-8">
                     <h3 className="text-3xl font-serif text-stone-800 flex items-center gap-4">
                        <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-500 shadow-inner border border-white/50">
                            <Icons.Sparkles />
                        </span> 
                        AI Coach
                     </h3>
                     <button 
                        onClick={() => setIsFeedbackVisible(false)}
                        className="text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors p-3 rounded-full"
                        title="关闭反馈"
                     >
                         <Icons.Close />
                     </button>
                </div>

                {/* Content */}
                <div className="prose prose-stone prose-lg max-w-none">
                     <div className="whitespace-pre-wrap font-sans font-light tracking-wide leading-loose text-stone-600">
                        {aiFeedback}
                     </div>
                </div>
                
                <div className="mt-10 pt-6 border-t border-indigo-50 flex items-center justify-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-[0.2em]">
                    <Icons.Sparkles />
                    <span>Generated by Gemini</span>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default ReviewForm;