import React, { useState, useEffect } from 'react';
import { ReminderSettings } from '../types';
import { Icons } from '../constants';

interface ReminderSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ReminderSettings;
  onSave: (settings: ReminderSettings) => void;
}

const ReminderSettingsModal: React.FC<ReminderSettingsProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [localSettings, setLocalSettings] = useState<ReminderSettings>(settings);

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleTestNotification = async () => {
    if (!('Notification' in window)) {
        alert("您的浏览器不支持通知功能。");
        return;
    }

    if (Notification.permission === 'granted') {
        new Notification("ReflectAI", { body: "这是一个测试提醒。该是复盘的时候了！" });
    } else if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            new Notification("ReflectAI", { body: "权限已获取！您将收到复盘提醒。" });
        }
    } else {
        alert("请在浏览器设置中允许通知权限。");
    }
  };

  const daysOfWeek = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const daysOfMonth = Array.from({length: 31}, (_, i) => i + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/20 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-stone-100 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-white">
          <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 text-indigo-500 rounded-xl">
                <Icons.Bell />
              </div>
              <h3 className="text-2xl font-serif font-bold text-stone-800">复盘提醒</h3>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition-colors">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-8 bg-stone-50/50 space-y-8">
            <div className="flex items-center justify-between">
                <label className="text-stone-700 font-bold">启用提醒</label>
                <button 
                    onClick={() => setLocalSettings({...localSettings, enabled: !localSettings.enabled})}
                    className={`w-14 h-8 rounded-full transition-colors relative ${localSettings.enabled ? 'bg-indigo-500' : 'bg-stone-300'}`}
                >
                    <span className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${localSettings.enabled ? 'translate-x-6' : ''}`} />
                </button>
            </div>

            <div className={`space-y-6 transition-opacity duration-300 ${localSettings.enabled ? 'opacity-100 pointer-events-auto' : 'opacity-40 pointer-events-none'}`}>
                 <div>
                    <label className="block text-sm font-bold text-stone-500 mb-2 uppercase tracking-wide">频率</label>
                    <div className="flex gap-2">
                        {['Weekly', 'Monthly'].map((type) => (
                            <button
                                key={type}
                                onClick={() => setLocalSettings({...localSettings, frequency: type as 'Weekly' | 'Monthly', day: type === 'Weekly' ? 0 : 1})}
                                className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${localSettings.frequency === type ? 'bg-white border-indigo-200 text-indigo-600 shadow-sm' : 'bg-transparent border-transparent text-stone-400 hover:bg-white hover:text-stone-600'}`}
                            >
                                {type === 'Weekly' ? '每周' : '每月'}
                            </button>
                        ))}
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-bold text-stone-500 mb-2 uppercase tracking-wide">日期</label>
                        <select 
                            value={localSettings.day}
                            onChange={(e) => setLocalSettings({...localSettings, day: parseInt(e.target.value)})}
                            className="w-full p-3 bg-white rounded-xl border border-stone-200 text-stone-700 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all appearance-none"
                        >
                            {localSettings.frequency === 'Weekly' ? (
                                daysOfWeek.map((day, idx) => (
                                    <option key={idx} value={idx}>{day}</option>
                                ))
                            ) : (
                                daysOfMonth.map((day) => (
                                    <option key={day} value={day}>{day}日</option>
                                ))
                            )}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-stone-500 mb-2 uppercase tracking-wide">时间</label>
                        <input 
                            type="time" 
                            value={localSettings.time}
                            onChange={(e) => setLocalSettings({...localSettings, time: e.target.value})}
                            className="w-full p-3 bg-white rounded-xl border border-stone-200 text-stone-700 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all"
                        />
                    </div>
                 </div>

                 <button 
                    onClick={handleTestNotification}
                    className="text-sm text-indigo-500 font-medium hover:text-indigo-700 underline underline-offset-4"
                 >
                     发送测试通知以确认权限
                 </button>
            </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-stone-100 bg-white flex justify-end gap-3">
             <button 
                onClick={onClose}
                className="px-6 py-3 rounded-full text-stone-500 font-medium hover:bg-stone-100 transition-colors"
            >
                取消
            </button>
            <button 
                onClick={() => {
                    if (localSettings.enabled && Notification.permission !== 'granted') {
                        Notification.requestPermission();
                    }
                    onSave(localSettings);
                    onClose();
                }}
                className="px-8 py-3 rounded-full bg-stone-800 text-stone-50 font-medium hover:bg-stone-700 shadow-lg shadow-stone-200 transition-all"
            >
                保存设置
            </button>
        </div>
      </div>
    </div>
  );
};

export default ReminderSettingsModal;