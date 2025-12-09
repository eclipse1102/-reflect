import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from 'recharts';
import { ReviewEntry } from '../types';
import { Icons, DEFAULT_TIME_CATEGORIES } from '../constants';

interface HistoryPageProps {
  entries: ReviewEntry[];
  onEdit: (entry: ReviewEntry) => void;
  onDelete: (id: string) => void;
}

const HistoryPage: React.FC<HistoryPageProps> = ({ entries, onEdit, onDelete }) => {
  const [hoveredEntryId, setHoveredEntryId] = useState<string | null>(null);

  // Sort entries by date for charts
  const sortedEntries = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Prepare data for line chart
  const ratingData = sortedEntries.map(e => ({
      date: new Date(e.date).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }),
      rating: e.rating,
      type: e.type
  }));

  // Prepare data for stacked bar chart
  const timeData = sortedEntries.slice(-8).map(e => { 
      const flatTime: any = { date: new Date(e.date).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }) };
      e.timeDistribution.forEach(t => {
          flatTime[t.name] = t.hours;
      });
      return flatTime;
  });

  const getTopTimeCategory = (entry: ReviewEntry) => {
      if (!entry.timeDistribution || entry.timeDistribution.length === 0) return null;
      return entry.timeDistribution.reduce((prev, current) => (prev.hours > current.hours) ? prev : current);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <header className="mb-8">
        <h1 className="text-3xl font-serif text-stone-800 mb-2">时光轴</h1>
        <p className="text-stone-500 font-light">记录每一个成长的脚印。</p>
      </header>

      {/* Visualization Section */}
      {entries.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-50">
                <h3 className="text-lg font-serif text-stone-700 mb-6">评分曲线</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={ratingData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 12}} dy={10} />
                            <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 12}} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontFamily: 'Lato' }}
                            />
                            <Line type="monotone" dataKey="rating" stroke="#818cf8" strokeWidth={3} dot={{r: 4, fill: '#818cf8', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-50">
                <h3 className="text-lg font-serif text-stone-700 mb-6">投入分布</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={timeData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 12}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 12}} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontFamily: 'Lato' }}
                                cursor={{fill: '#fafaf9'}}
                            />
                            <Legend wrapperStyle={{fontSize: '12px', paddingTop: '10px'}} iconType="circle"/>
                            {DEFAULT_TIME_CATEGORIES.map((cat) => (
                                <Bar key={cat.name} dataKey={cat.name} stackId="a" fill={cat.color} radius={[0,0,0,0]} barSize={24} />
                            ))}
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
          </div>
      ) : (
          <div className="bg-stone-50 border border-stone-200/50 rounded-3xl p-12 text-center text-stone-400">
              <p className="font-serif italic text-lg">"千里之行，始于足下。"</p>
              <p className="text-sm mt-2">开始你的第一次复盘吧。</p>
          </div>
      )}

      {/* History List Section */}
      <h3 className="text-xl font-serif text-stone-700 pt-6">详细记录</h3>
      <div className="space-y-4">
          {entries.length === 0 && <p className="text-stone-400 italic">暂无记录。</p>}
          {entries.map((entry) => (
              <div 
                key={entry.id} 
                className="relative bg-white p-6 rounded-2xl border border-stone-100 hover:shadow-lg hover:border-indigo-100 transition-all duration-300 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center group"
                onMouseEnter={() => setHoveredEntryId(entry.id)}
                onMouseLeave={() => setHoveredEntryId(null)}
              >
                  {/* Hover Preview Card - Desktop Only */}
                  {hoveredEntryId === entry.id && (
                      <div className="hidden md:block absolute bottom-full left-0 mb-4 w-[400px] bg-white rounded-2xl shadow-xl border border-stone-100 p-6 z-20 animate-fade-in pointer-events-none">
                          <div className="flex justify-between items-start mb-4">
                              <div>
                                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded ${entry.type === 'Weekly' ? 'bg-indigo-50 text-indigo-500' : 'bg-purple-50 text-purple-500'}`}>
                                      {entry.type === 'Weekly' ? '周复盘' : '月复盘'}
                                  </span>
                                  <p className="text-stone-400 text-xs mt-1">{new Date(entry.date).toLocaleDateString()}</p>
                              </div>
                              <div className="text-right">
                                  <span className="text-2xl font-serif text-stone-800">{entry.rating}</span>
                                  <span className="text-xs text-stone-400">/10</span>
                              </div>
                          </div>
                          
                          <div className="mb-4">
                              <p className="text-sm text-stone-600 font-serif italic leading-relaxed line-clamp-3">
                                  "{entry.summary || '无总结内容'}"
                              </p>
                          </div>

                          {entry.keyEvents && entry.keyEvents.length > 0 && (
                             <div className="mb-3">
                                 <p className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">高光时刻</p>
                                 <ul className="space-y-1">
                                     {entry.keyEvents.slice(0, 3).map((e, i) => (
                                         <li key={i} className="text-xs text-stone-600 truncate flex items-center gap-2">
                                             <span className="w-1 h-1 bg-stone-300 rounded-full"></span>
                                             {e.title}
                                         </li>
                                     ))}
                                     {entry.keyEvents.length > 3 && <li className="text-xs text-stone-400 pl-3">...</li>}
                                 </ul>
                             </div>
                          )}

                          {getTopTimeCategory(entry) && (
                              <div className="flex items-center justify-between pt-3 border-t border-stone-50">
                                  <span className="text-xs text-stone-400">主要时间投入</span>
                                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-stone-50 text-stone-600">
                                      {getTopTimeCategory(entry)?.name} ({getTopTimeCategory(entry)?.hours}h)
                                  </span>
                              </div>
                          )}
                          
                          {/* Decorative Arrow */}
                          <div className="absolute top-full left-10 -mt-2 border-8 border-transparent border-t-white"></div>
                      </div>
                  )}

                  <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${entry.type === 'Weekly' ? 'bg-indigo-50 text-indigo-500' : 'bg-purple-50 text-purple-500'}`}>
                              {entry.type === 'Weekly' ? 'Weekly' : 'Monthly'}
                          </span>
                          <span className="text-stone-400 text-sm font-light">{new Date(entry.date).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                          <span className="flex items-center gap-1 text-sm font-semibold text-stone-600 bg-stone-50 px-2 py-0.5 rounded-full ml-2">
                              {entry.rating}/10
                          </span>
                      </div>
                      <h4 className="text-lg font-medium text-stone-800 mb-1 line-clamp-1 font-serif">{entry.summary || '无标题记录'}</h4>
                      <div className="flex gap-4 text-xs text-stone-400 font-light mt-2">
                          {entry.kissData && <span>Keep: {entry.kissData.keep.filter(Boolean).length}</span>}
                          {entry.graiData && <span>Goals: {entry.graiData.goal.filter(Boolean).length}</span>}
                          <span>Events: {entry.keyEvents.length}</span>
                      </div>
                  </div>
                  
                  <div className="flex gap-3 w-full md:w-auto mt-2 md:mt-0 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onEdit(entry)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-500 hover:bg-stone-50 hover:text-indigo-600 transition-colors shadow-sm"
                      >
                          <Icons.Edit /> 编辑
                      </button>
                      <button 
                        onClick={() => onDelete(entry.id)}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-500 hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 transition-colors shadow-sm"
                      >
                          <Icons.Trash />
                      </button>
                  </div>
              </div>
          ))}
      </div>
    </div>
  );
};

export default HistoryPage;