import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { ReviewEntry, TimeCategory, CategoryDefinition, ReminderSettings } from '../types';
import { Icons } from '../constants';
import CategoryManager from './CategoryManager';
import ReminderSettingsModal from './ReminderSettings';

interface DashboardProps {
  entries: ReviewEntry[];
  currentTimeData: TimeCategory[];
  categories: CategoryDefinition[];
  onUpdateCategories: (cats: CategoryDefinition[]) => void;
  onNavigate: (page: string) => void;
  onCreate: (type: 'Weekly' | 'Monthly') => void;
  reminderSettings: ReminderSettings;
  onUpdateReminderSettings: (settings: ReminderSettings) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
    entries, 
    currentTimeData, 
    categories, 
    onUpdateCategories, 
    onNavigate, 
    onCreate,
    reminderSettings,
    onUpdateReminderSettings
}) => {
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [showReminderSettings, setShowReminderSettings] = useState(false);

  // Simple stats
  const totalReviews = entries.length;
  const latestEntry = entries[0]; 

  // Mock trend data
  const trendData = entries.slice(0, 5).reverse().map((e, idx) => ({
      name: `R${entries.length - idx}`, // Shorten name
      rating: e.rating,
      date: new Date(e.date).toLocaleDateString()
  }));

  const displayTrendData = trendData.length > 0 ? trendData : [
    { name: 'S1', rating: 6 },
    { name: 'S2', rating: 7 },
    { name: 'S3', rating: 8 },
    { name: 'S4', rating: 7.5 },
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12" onClick={() => showCreateMenu && setShowCreateMenu(false)}>
      <CategoryManager 
        isOpen={showCategoryManager} 
        onClose={() => setShowCategoryManager(false)}
        categories={categories}
        onSave={onUpdateCategories}
      />
      
      <ReminderSettingsModal 
        isOpen={showReminderSettings}
        onClose={() => setShowReminderSettings(false)}
        settings={reminderSettings}
        onSave={onUpdateReminderSettings}
      />

      <header className="mb-10 flex justify-between items-end">
        <div>
            <h1 className="text-4xl font-serif font-medium text-stone-800 mb-2">欢迎回来</h1>
            <p className="text-stone-500 font-light">愿你今天也有新的收获。</p>
        </div>
        <button 
            onClick={() => setShowReminderSettings(true)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-300 border ${
                reminderSettings.enabled 
                ? 'bg-white border-indigo-100 text-indigo-600 shadow-sm hover:shadow-md' 
                : 'bg-white/50 border-transparent text-stone-400 hover:bg-white hover:shadow-sm hover:text-stone-600'
            }`}
        >
            <div className="relative">
                <Icons.Bell />
                {reminderSettings.enabled && <span className="absolute top-0 right-0 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-white"></span>}
            </div>
            <span className="font-medium text-sm">
                {reminderSettings.enabled ? '提醒已开启' : '设置提醒'}
            </span>
        </button>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-50 flex items-center space-x-6 hover:shadow-lg transition-all duration-300">
          <div className="p-4 bg-indigo-50/50 text-indigo-400 rounded-2xl">
            <Icons.Stats />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-400 font-semibold mb-1">复盘总数</p>
            <p className="text-3xl font-serif text-stone-700">{totalReviews}</p>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-50 flex items-center space-x-6 hover:shadow-lg transition-all duration-300">
           <div className="p-4 bg-emerald-50/50 text-emerald-400 rounded-2xl">
            <Icons.Sparkles />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-400 font-semibold mb-1">最新记录</p>
            <p className="text-lg font-serif text-stone-700 truncate max-w-[150px]">
              {latestEntry ? (latestEntry.type === 'Weekly' ? '周复盘' : '月复盘') : '暂无'}
            </p>
          </div>
        </div>

        <div className="relative h-full">
            <div 
                className="bg-white p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-50 flex items-center space-x-6 hover:shadow-lg transition-all duration-300 cursor-pointer h-full group" 
                onClick={(e) => {
                    e.stopPropagation();
                    setShowCreateMenu(!showCreateMenu);
                }}
            >
            <div className="p-4 bg-rose-50/50 text-rose-400 rounded-2xl group-hover:bg-rose-100/50 transition-colors">
                <Icons.Plus />
            </div>
            <div>
                <p className="text-xs uppercase tracking-widest text-stone-400 font-semibold mb-1">开始行动</p>
                <p className="text-xl font-serif text-rose-500 font-medium">新建复盘</p>
            </div>
            </div>
            
            {showCreateMenu && (
                <div className="absolute top-full right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-stone-100 z-10 overflow-hidden animate-fade-in p-2">
                    <button 
                        onClick={() => onCreate('Weekly')}
                        className="w-full text-left px-4 py-3 hover:bg-stone-50 rounded-xl text-stone-600 font-medium flex items-center gap-3 transition-colors"
                    >
                        <span className="text-indigo-400"><Icons.Weekly /></span> 周复盘
                    </button>
                    <button 
                        onClick={() => onCreate('Monthly')}
                        className="w-full text-left px-4 py-3 hover:bg-stone-50 rounded-xl text-stone-600 font-medium flex items-center gap-3 transition-colors mt-1"
                    >
                        <span className="text-purple-400"><Icons.Monthly /></span> 月复盘
                    </button>
                </div>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Time Allocation Chart */}
        <div className="bg-white p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-50 relative group">
          <div className="flex justify-between items-center mb-6">
             <h3 className="text-xl font-serif text-stone-700">时间分配</h3>
             <button 
                onClick={() => setShowCategoryManager(true)}
                className="text-stone-300 hover:text-stone-500 p-2 rounded-full hover:bg-stone-50 transition-colors"
            >
                <Icons.Settings />
             </button>
          </div>
          <div className="h-72 w-full">
            {currentTimeData.reduce((acc, curr) => acc + curr.hours, 0) === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-stone-300 gap-2">
                     <Icons.Clock />
                     <span className="text-sm font-light">暂无数据</span>
                 </div>
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                    data={currentTimeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="hours"
                    nameKey="name"
                    stroke="none"
                    cornerRadius={4}
                    >
                    {currentTimeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                    </Pie>
                    <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', fontFamily: 'Lato' }}
                        itemStyle={{ color: '#57534e' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle"/>
                </PieChart>
                </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Trend Chart */}
        <div className="bg-white p-8 rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-stone-50">
          <h3 className="text-xl font-serif text-stone-700 mb-6">状态趋势</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displayTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#a8a29e', fontSize: 12}} domain={[0, 10]} />
                <Tooltip 
                    cursor={{fill: '#fafaf9'}}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', fontFamily: 'Lato' }}
                />
                <Bar dataKey="rating" name="自我评分" fill="#a78bfa" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;