import React, { useMemo } from 'react';
import { Transaction, TransactionType } from '../types';
import { useAppContext } from '../context/AppContext';

interface BudgetViewProps {
  transactions: Transaction[];
}

// Fixed budget categories from the screenshot
const BUDGET_CATEGORIES = [
  { name: 'Food & Dining', limit: 3000 },
  { name: 'Tuition & Books', limit: 3000 },
  { name: 'Transportation', limit: 3000 },
  { name: 'Rent/Dorm', limit: 3000 },
  { name: 'Entertainment', limit: 3000 },
  { name: 'Shopping', limit: 100 },
  { name: 'Personal Care', limit: 3000 },
  { name: 'Games', limit: 3000 },
  { name: 'Others', limit: 3000 }
];

export const BudgetView: React.FC<BudgetViewProps> = ({ transactions }) => {
  const { t, themeClasses, theme } = useAppContext();
  const currentMonth = new Date().getMonth();
  
  // Calculate current spending per category for this month
  const spending = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach(t => {
      if (t.type === TransactionType.EXPENSE && new Date(t.date).getMonth() === currentMonth) {
        // Map general categories if names don't match perfectly
        const catName = t.category; 
        map[catName] = (map[catName] || 0) + t.amount;
      }
    });
    return map;
  }, [transactions, currentMonth]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
      {BUDGET_CATEGORIES.map((cat) => {
        const spent = spending[cat.name] || 0;
        const progress = Math.min((spent / cat.limit) * 100, 100);
        
        return (
          <div key={cat.name} className={`${themeClasses.card} p-6 rounded-3xl border ${themeClasses.border} flex flex-col justify-between h-[140px]`}>
            <div className="flex justify-between items-start mb-2">
              <span className={`${themeClasses.textHeading} font-bold text-lg`}>{t(cat.name)}</span>
              <div className={`${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-slate-100'} px-3 py-1 rounded-lg ${themeClasses.textMuted} font-mono text-sm border ${themeClasses.border}`}>
                {cat.limit}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className={`flex justify-between text-xs ${themeClasses.textMuted}`}>
                 <span>{t('used')} ฿{spent.toLocaleString()}</span>
                 <span>/ ฿{cat.limit.toLocaleString()}</span>
              </div>
              <div className={`h-3 w-full ${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-slate-100'} rounded-full overflow-hidden`}>
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${progress > 90 ? 'bg-rose-500' : 'bg-indigo-500'}`} 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
