import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import ReviewForm from './components/ReviewForm';
import HistoryPage from './components/HistoryPage';
import LoginModal from './components/LoginModal';
import { Icons, DEFAULT_TIME_CATEGORIES, DEFAULT_REMINDER_SETTINGS } from './constants';
import { ReviewEntry, TimeCategory, CategoryDefinition, ReminderSettings, User } from './types';
import { generateReviewInsight } from './services/geminiService';
import { authService } from './services/authService';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [reviewType, setReviewType] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [reviewEntries, setReviewEntries] = useState<ReviewEntry[]>([]);
  
  // User Authentication State
  const [user, setUser] = useState<User | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [notification, setNotification] = useState<{message: string} | null>(null);
  
  // Category State
  const [categories, setCategories] = useState<CategoryDefinition[]>(DEFAULT_TIME_CATEGORIES);
  const [currentTimeData, setCurrentTimeData] = useState<TimeCategory[]>([]); 
  
  // Reminder State
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS);

  // Edit Mode State
  const [editingEntry, setEditingEntry] = useState<ReviewEntry | null>(null);

  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Helper to get storage keys based on user
  const getStorageKeys = (userId?: string) => {
      const prefix = userId ? `reflectai_user_${userId}_` : 'reflectai_';
      return {
          entries: `${prefix}entries`,
          categories: `${prefix}categories`,
          reminder: `${prefix}reminder`
      };
  };

  // Load Data Function
  const loadData = (userId?: string) => {
    const keys = getStorageKeys(userId);

    const savedEntries = localStorage.getItem(keys.entries);
    if (savedEntries) {
        try {
            setReviewEntries(JSON.parse(savedEntries));
        } catch (e) {
            console.error("Failed to parse saved entries");
            setReviewEntries([]);
        }
    } else {
        setReviewEntries([]);
    }

    const savedCategories = localStorage.getItem(keys.categories);
    if (savedCategories) {
        try {
            setCategories(JSON.parse(savedCategories));
        } catch (e) {
            console.error("Failed to parse saved categories");
            setCategories(DEFAULT_TIME_CATEGORIES);
        }
    } else {
        setCategories(DEFAULT_TIME_CATEGORIES);
    }

    const savedReminder = localStorage.getItem(keys.reminder);
    if (savedReminder) {
        try {
            setReminderSettings(JSON.parse(savedReminder));
        } catch (e) {
            console.error("Failed to parse saved reminder settings");
            setReminderSettings(DEFAULT_REMINDER_SETTINGS);
        }
    } else {
        setReminderSettings(DEFAULT_REMINDER_SETTINGS);
    }
  };

  // Initialize App
  useEffect(() => {
    // Check for active session
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    loadData(currentUser?.id);
  }, []);

  // Reminder Logic Check
  useEffect(() => {
    if (!reminderSettings.enabled) return;

    const checkReminder = () => {
        const now = new Date();
        const currentDay = now.getDay(); // 0-6
        const currentDate = now.getDate(); // 1-31
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        
        const [remHour, remMinute] = reminderSettings.time.split(':').map(Number);
        
        let shouldRemind = false;

        if (currentHour === remHour && currentMinute === remMinute) {
            if (reminderSettings.frequency === 'Weekly' && currentDay === reminderSettings.day) {
                shouldRemind = true;
            } else if (reminderSettings.frequency === 'Monthly' && currentDate === reminderSettings.day) {
                shouldRemind = true;
            }
        }

        if (shouldRemind && Notification.permission === 'granted') {
             new Notification("ReflectAI 提醒", {
                 body: `是时候进行${reminderSettings.frequency === 'Weekly' ? '周' : '月'}复盘了！回顾这一刻，为了更好的下一刻。`,
                 icon: '/favicon.ico' // Assuming standard icon availability or just omitting
             });
        }
    };

    // Check every minute
    const interval = setInterval(checkReminder, 60000);
    return () => clearInterval(interval);
  }, [reminderSettings]);


  useEffect(() => {
     const latestEntry = reviewEntries[0];
     const baseData = categories.map(cat => {
         const match = latestEntry?.timeDistribution.find(t => t.name === cat.name);
         return {
             name: cat.name,
             color: cat.color,
             hours: match ? match.hours : 0
         };
     });
     setCurrentTimeData(baseData);
  }, [categories, reviewEntries]);

  // Saving Logic Wrappers
  const saveEntries = (newEntries: ReviewEntry[]) => {
      setReviewEntries(newEntries);
      const keys = getStorageKeys(user?.id);
      localStorage.setItem(keys.entries, JSON.stringify(newEntries));
  };

  const updateCategories = (newCategories: CategoryDefinition[]) => {
      setCategories(newCategories);
      const keys = getStorageKeys(user?.id);
      localStorage.setItem(keys.categories, JSON.stringify(newCategories));
  };
  
  const updateReminderSettings = (newSettings: ReminderSettings) => {
      setReminderSettings(newSettings);
      const keys = getStorageKeys(user?.id);
      localStorage.setItem(keys.reminder, JSON.stringify(newSettings));
  };

  // Auth Handlers
  const handleLoginSuccess = (loggedInUser: User) => {
      setUser(loggedInUser);
      loadData(loggedInUser.id); // Reload data for the specific user
      setNotification({ message: '已连接到云端同步' });
      setTimeout(() => setNotification(null), 3000);
  };

  const handleLogout = () => {
      authService.logout();
      setUser(null);
      loadData(undefined); // Load guest data
      setCurrentPage('dashboard');
  };

  const handleCreateReview = (type: 'Weekly' | 'Monthly') => {
      setReviewType(type);
      setEditingEntry(null);
      setCurrentPage('review');
      setAiFeedback(null);
  };

  const handleEditReview = (entry: ReviewEntry) => {
      setEditingEntry(entry);
      setReviewType(entry.type);
      setCurrentPage('review');
      setAiFeedback(entry.aiFeedback || null);
  };

  const handleDeleteReview = (id: string) => {
      if (confirm('确定要删除这条复盘记录吗？')) {
          const newEntries = reviewEntries.filter(e => e.id !== id);
          saveEntries(newEntries);
      }
  };

  const handleReviewSave = (data: Partial<ReviewEntry>) => {
    if (data.id) {
        const updatedEntries = reviewEntries.map(entry => {
            if (entry.id === data.id) {
                return {
                    ...entry,
                    ...data,
                    date: data.date || entry.date,
                    type: data.type as 'Weekly' | 'Monthly' || entry.type,
                    keyEvents: data.keyEvents || entry.keyEvents,
                    summary: data.summary || entry.summary,
                    rating: data.rating || entry.rating,
                    timeDistribution: data.timeDistribution || entry.timeDistribution,
                    aiFeedback: aiFeedback || entry.aiFeedback
                } as ReviewEntry;
            }
            return entry;
        });
        saveEntries(updatedEntries);
        alert('复盘已更新！');
    } else {
        const newEntry: ReviewEntry = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            type: data.type as 'Weekly' | 'Monthly',
            kissData: data.kissData,
            graiData: data.graiData,
            keyEvents: data.keyEvents || [],
            summary: data.summary || '',
            rating: data.rating || 0,
            timeDistribution: data.timeDistribution || [], 
            aiFeedback: aiFeedback || undefined
        };
        saveEntries([newEntry, ...reviewEntries]);
        alert(`${newEntry.type === 'Weekly' ? '周' : '月'}复盘已保存！`);
    }

    setCurrentPage('dashboard');
    setEditingEntry(null);
    setAiFeedback(null);
  };

  const handleAIAnalysis = async (data: Partial<ReviewEntry>) => {
    setIsAnalyzing(true);
    setAiFeedback(null);
    const feedback = await generateReviewInsight(data as ReviewEntry);
    setAiFeedback(feedback);
    setIsAnalyzing(false);
  };

  const NavButton = ({ id, icon, label, onClick }: { id: string, icon: React.ReactNode, label: string, onClick?: () => void }) => (
    <button
      onClick={onClick || (() => {
          setCurrentPage(id);
          setAiFeedback(null); 
          setEditingEntry(null);
      })}
      className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
        currentPage === id 
          ? 'bg-stone-800 text-stone-50 shadow-md' 
          : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'
      }`}
    >
      <span className={currentPage === id ? 'text-stone-50' : 'text-stone-400 group-hover:text-stone-600'}>
        {icon}
      </span>
      <span>{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-[#fafaf9] overflow-hidden text-stone-700 relative">
      {notification && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 bg-stone-800 text-white px-6 py-3 rounded-full shadow-xl z-[70] animate-fade-in flex items-center gap-3 font-medium transition-all duration-300">
           <Icons.Cloud />
           <span>{notification.message}</span>
        </div>
      )}

      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Sidebar (Desktop) */}
      <aside className="w-72 bg-white border-r border-stone-100 hidden md:flex flex-col p-6 justify-between shadow-[4px_0_24px_rgb(0,0,0,0.02)] z-10">
        <div>
          <div className="flex items-center space-x-3 px-2 mb-10 mt-2">
            <div className="w-10 h-10 bg-stone-800 rounded-xl flex items-center justify-center shadow-lg shadow-stone-200">
              <span className="text-white font-serif font-bold text-xl italic">R</span>
            </div>
            <span className="text-2xl font-serif font-bold text-stone-800 tracking-tight">ReflectAI</span>
          </div>

          <nav className="space-y-2">
            <NavButton id="dashboard" icon={<Icons.Dashboard />} label="概览 Dashboard" />
            <NavButton id="history" icon={<Icons.Clock />} label="时光轴 History" />
            <div className="pt-6 pb-3">
                 <p className="px-4 text-xs font-bold text-stone-300 uppercase tracking-widest">Create</p>
            </div>
            <NavButton 
                id="weekly_nav" 
                icon={<Icons.Weekly />} 
                label="周复盘 Weekly" 
                onClick={() => handleCreateReview('Weekly')}
            />
            <NavButton 
                id="monthly_nav" 
                icon={<Icons.Monthly />} 
                label="月复盘 Monthly" 
                onClick={() => handleCreateReview('Monthly')}
            />
          </nav>
        </div>

        <div className="space-y-4">
            {/* User Profile Section */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100 flex items-center justify-between">
                {user ? (
                    <div className="flex items-center gap-3 w-full">
                        <img src={user.avatar} alt="Avatar" className="w-10 h-10 rounded-full border border-white shadow-sm" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-stone-800 truncate">{user.name}</p>
                            <p className="text-xs text-stone-400 truncate">已同步</p>
                        </div>
                        <button onClick={handleLogout} className="text-stone-400 hover:text-rose-400 p-1 transition-colors" title="退出登录">
                            <Icons.LogOut />
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center text-stone-400">
                                <Icons.User />
                             </div>
                             <div className="flex-1">
                                <p className="text-sm font-bold text-stone-700">访客模式</p>
                                <p className="text-xs text-stone-400">本地存储</p>
                             </div>
                        </div>
                        <button 
                            onClick={() => setShowLoginModal(true)}
                            className="text-xs font-bold text-indigo-500 hover:text-indigo-700 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                        >
                            登录
                        </button>
                    </div>
                )}
            </div>
            
            <div className="px-5">
                <p className="text-xs text-stone-300 font-bold uppercase mb-2 tracking-wider">Daily Quote</p>
                <p className="text-xs text-stone-500 font-serif italic leading-relaxed">
                    "Life is not what one lived, but what one remembers."
                </p>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#fafaf9] relative">
        {/* Mobile Header (Simplified with User Icon) */}
        <div className="md:hidden bg-white border-b border-stone-100 p-4 flex justify-between items-center shadow-sm z-20 sticky top-0">
           <span className="font-serif font-bold text-stone-800 text-xl tracking-tight">ReflectAI</span>
           <button onClick={() => !user ? setShowLoginModal(true) : handleLogout()} className="text-stone-600">
               {user ? <img src={user.avatar} className="w-8 h-8 rounded-full border border-stone-200" alt="User" /> : <Icons.User />}
           </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-10 scroll-smooth pb-28 md:pb-10">
            <div className="max-w-6xl mx-auto">
                {currentPage === 'dashboard' && (
                    <Dashboard 
                        entries={reviewEntries} 
                        currentTimeData={currentTimeData} 
                        categories={categories}
                        onUpdateCategories={updateCategories}
                        onNavigate={setCurrentPage} 
                        onCreate={handleCreateReview}
                        reminderSettings={reminderSettings}
                        onUpdateReminderSettings={updateReminderSettings}
                    />
                )}

                {currentPage === 'history' && (
                    <HistoryPage 
                        entries={reviewEntries} 
                        onEdit={handleEditReview}
                        onDelete={handleDeleteReview}
                    />
                )}
                
                {currentPage === 'review' && (
                    <ReviewForm 
                        type={reviewType}
                        initialData={editingEntry}
                        categories={categories}
                        onUpdateCategories={updateCategories}
                        onSave={handleReviewSave}
                        onAnalyze={handleAIAnalysis}
                        isAnalyzing={isAnalyzing}
                        aiFeedback={aiFeedback}
                    />
                )}
            </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-stone-200 shadow-[0_-4px_20px_rgb(0,0,0,0.03)] z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
            <div className="flex justify-around items-center h-16">
                <button 
                    onClick={() => { setCurrentPage('dashboard'); setAiFeedback(null); setEditingEntry(null); }}
                    className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${currentPage === 'dashboard' ? 'text-stone-800' : 'text-stone-300'}`}
                >
                    <div className={currentPage === 'dashboard' ? 'scale-110 transition-transform' : ''}><Icons.Dashboard /></div>
                    <span className="text-[10px] font-bold tracking-wide">概览</span>
                </button>
                <button 
                    onClick={() => { setCurrentPage('history'); setAiFeedback(null); setEditingEntry(null); }}
                    className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${currentPage === 'history' ? 'text-stone-800' : 'text-stone-300'}`}
                >
                    <div className={currentPage === 'history' ? 'scale-110 transition-transform' : ''}><Icons.Clock /></div>
                    <span className="text-[10px] font-bold tracking-wide">历史</span>
                </button>
                
                <div className="w-px h-6 bg-stone-100"></div>

                <button 
                    onClick={() => handleCreateReview('Weekly')}
                    className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${reviewType === 'Weekly' && currentPage === 'review' ? 'text-indigo-600' : 'text-stone-300'}`}
                >
                    <div className={reviewType === 'Weekly' && currentPage === 'review' ? 'scale-110 transition-transform' : ''}><Icons.Weekly /></div>
                    <span className="text-[10px] font-bold tracking-wide">周复盘</span>
                </button>
                 <button 
                    onClick={() => handleCreateReview('Monthly')}
                    className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${reviewType === 'Monthly' && currentPage === 'review' ? 'text-purple-600' : 'text-stone-300'}`}
                >
                    <div className={reviewType === 'Monthly' && currentPage === 'review' ? 'scale-110 transition-transform' : ''}><Icons.Monthly /></div>
                    <span className="text-[10px] font-bold tracking-wide">月复盘</span>
                </button>
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;