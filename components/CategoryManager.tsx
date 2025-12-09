import React, { useState, useEffect } from 'react';
import { CategoryDefinition } from '../types';
import { Icons } from '../constants';

interface CategoryManagerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryDefinition[];
  onSave: (newCategories: CategoryDefinition[]) => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ isOpen, onClose, categories, onSave }) => {
  const [localCategories, setLocalCategories] = useState<CategoryDefinition[]>([]);

  useEffect(() => {
    if (isOpen) {
      setLocalCategories(JSON.parse(JSON.stringify(categories)));
    }
  }, [isOpen, categories]);

  if (!isOpen) return null;

  const handleChange = (index: number, field: keyof CategoryDefinition, value: string) => {
    const updated = [...localCategories];
    updated[index] = { ...updated[index], [field]: value };
    setLocalCategories(updated);
  };

  const handleAdd = () => {
    setLocalCategories([
      ...localCategories,
      { id: Date.now().toString(), name: 'New Category', color: '#a8a29e' }
    ]);
  };

  const handleDelete = (index: number) => {
    if (localCategories.length <= 1) {
        alert("至少保留一个类别");
        return;
    }
    const updated = localCategories.filter((_, i) => i !== index);
    setLocalCategories(updated);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === localCategories.length - 1)
    ) return;

    const updated = [...localCategories];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
    setLocalCategories(updated);
  };

  const handleSave = () => {
    onSave(localCategories);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/20 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] border border-stone-100">
        <div className="p-8 border-b border-stone-100 flex justify-between items-center bg-white">
          <h3 className="text-2xl font-serif font-bold text-stone-800">分类管理</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 space-y-4 bg-stone-50/50">
          <p className="text-sm text-stone-500 mb-6 font-light">
            定制你的时间色彩。这些设置将应用于所有统计图表。
          </p>

          {localCategories.map((cat, index) => (
            <div key={cat.id} className="flex items-center gap-4 bg-white p-3 pr-4 border border-stone-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col gap-1 text-stone-300">
                <button 
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0}
                    className="hover:text-stone-600 disabled:opacity-30"
                >
                    <Icons.ChevronUp />
                </button>
                <button 
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === localCategories.length - 1}
                    className="hover:text-stone-600 disabled:opacity-30"
                >
                    <Icons.ChevronDown />
                </button>
              </div>
              
              <div className="relative group overflow-hidden rounded-full w-10 h-10 ring-2 ring-stone-100">
                <input 
                    type="color" 
                    value={cat.color}
                    onChange={(e) => handleChange(index, 'color', e.target.value)}
                    className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] cursor-pointer border-0 p-0 m-0"
                />
              </div>

              <input 
                type="text" 
                value={cat.name}
                onChange={(e) => handleChange(index, 'name', e.target.value)}
                className="flex-1 p-2 bg-transparent border-b border-transparent focus:border-stone-300 focus:bg-stone-50 outline-none text-stone-700 font-medium transition-colors"
                placeholder="Name"
              />

              <button 
                onClick={() => handleDelete(index)}
                className="p-2 text-stone-300 hover:text-rose-400 hover:bg-rose-50 rounded-lg transition-colors"
                title="Remove"
              >
                <Icons.Trash />
              </button>
            </div>
          ))}

          <button 
            onClick={handleAdd}
            className="w-full py-4 border border-dashed border-stone-300 rounded-2xl text-stone-400 font-medium hover:border-stone-400 hover:text-stone-600 hover:bg-white transition-all flex items-center justify-center gap-2 mt-4"
          >
            <Icons.Plus /> 添加分类
          </button>
        </div>

        <div className="p-6 border-t border-stone-100 bg-white flex justify-end gap-4">
          <button 
            onClick={onClose}
            className="px-6 py-3 rounded-full text-stone-500 font-medium hover:bg-stone-100 transition-colors"
          >
            取消
          </button>
          <button 
            onClick={handleSave}
            className="px-8 py-3 rounded-full bg-stone-800 text-stone-50 font-medium hover:bg-stone-700 shadow-lg shadow-stone-200 transition-all"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;