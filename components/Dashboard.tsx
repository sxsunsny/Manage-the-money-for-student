import React, { useMemo, useState } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip
} from 'recharts';
import { Transaction, TransactionType } from '../types';
import { TrendingUp, TrendingDown, Wallet, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface DashboardProps {
  transactions: Transaction[];
  onAddTransaction?: () => void;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

export const Dashboard: React.FC<DashboardProps> = ({ transactions, onAddTransaction }) => {
  const { t, themeClasses, theme } = useAppContext();
  const [currentDate, setCurrentDate] = useState(new Date());

  // Filter transactions for the selected month
  const monthlyTransactions = useMemo(() => {
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === currentDate.getMonth() && 
             tDate.getFullYear() === currentDate.getFullYear();
    });
  }, [transactions, currentDate]);

  const summary = useMemo(() => {
    const income = monthlyTransactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = monthlyTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      income,
      expense,
      savings: income - expense,
      savingsRate: income > 0 ? ((income - expense) / income) * 100 : 0
    };
  }, [monthlyTransactions]);

  const categoryData = useMemo(() => {
    const expenses = monthlyTransactions.filter(t => t.type === TransactionType.EXPENSE);
    const catMap: Record<string, number> = {};
    expenses.forEach(t => {
      // Use translated category name for display if available
      const displayCat = t.category; 
      catMap[displayCat] = (catMap[displayCat] || 0) + t.amount;
    });
    return Object.entries(catMap).map(([name, value]) => ({ name: t(name), value }));
  }, [monthlyTransactions, t]);

  // Recent transactions (last 5)
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)));
  };

  const monthName = currentDate.toLocaleString(t('language') === 'th' ? 'th-TH' : 'default', { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className={`text-3xl font-bold ${themeClasses.textHeading} mb-1`}>{t('excellent')}</h1>
           <p className={themeClasses.textMuted}>{t('overviewSubtitle')}</p>
        </div>
        
        {/* Month Selector Pill */}
        <div className={`flex items-center ${theme === 'dark' ? 'bg-[#1e293b]' : 'bg-white'} rounded-full p-1 border ${themeClasses.border}`}>
            <button onClick={handlePrevMonth} className={`p-2 rounded-full ${themeClasses.textMuted} ${themeClasses.hoverBg} hover:${themeClasses.textHeading} transition-colors`}>
                <ChevronLeft size={16} />
            </button>
            <span className={`px-4 text-sm font-medium ${themeClasses.text} min-w-[140px] text-center`}>{monthName}</span>
            <button onClick={handleNextMonth} className={`p-2 rounded-full ${themeClasses.textMuted} ${themeClasses.hoverBg} hover:${themeClasses.textHeading} transition-colors`}>
                <ChevronRight size={16} />
            </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Income */}
        <div className={`${themeClasses.card} p-6 rounded-3xl border ${themeClasses.border} relative overflow-hidden`}>
          <div className="flex justify-between items-start mb-4">
            <span className={`${themeClasses.textMuted} font-medium`}>{t('income')}</span>
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
               <TrendingUp size={20} />
            </div>
          </div>
          <h3 className={`text-3xl font-bold ${themeClasses.textHeading}`}>฿{summary.income.toLocaleString()}</h3>
        </div>

        {/* Expense */}
        <div className={`${themeClasses.card} p-6 rounded-3xl border ${themeClasses.border} relative overflow-hidden`}>
          <div className="flex justify-between items-start mb-4">
            <span className={`${themeClasses.textMuted} font-medium`}>{t('expense')}</span>
            <div className="p-2 bg-rose-500/10 rounded-lg text-rose-500">
               <TrendingDown size={20} />
            </div>
          </div>
          <h3 className={`text-3xl font-bold ${themeClasses.textHeading}`}>฿{summary.expense.toLocaleString()}</h3>
        </div>

        {/* Savings */}
        <div className={`${themeClasses.card} p-6 rounded-3xl border ${themeClasses.border} relative overflow-hidden`}>
          <div className="flex justify-between items-start mb-4">
            <span className={`${themeClasses.textMuted} font-medium`}>{t('savingsRate')}</span>
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
               <Wallet size={20} />
            </div>
          </div>
          <h3 className={`text-3xl font-bold ${themeClasses.textHeading}`}>{summary.savingsRate.toFixed(1)}%</h3>
          <p className={`text-sm mt-1 ${summary.savings >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
            {summary.savings >= 0 ? '+' : ''}฿{summary.savings.toLocaleString()} {t('saved')}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Expense Ratio (Left Panel) */}
        <div className={`${themeClasses.card} p-6 rounded-3xl border ${themeClasses.border} h-[400px] flex flex-col`}>
          <h4 className={`text-lg font-bold ${themeClasses.textHeading} mb-6`}>{t('expenseRatio')}</h4>
          
          {categoryData.length > 0 ? (
            <div className="flex-1 flex items-center justify-center relative">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie 
                     data={categoryData} 
                     innerRadius={80} 
                     outerRadius={120} 
                     paddingAngle={5} 
                     dataKey="value"
                     stroke="none"
                   >
                     {categoryData.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                   </Pie>
                   <RechartsTooltip 
                      formatter={(value: number) => `฿${value.toLocaleString()}`}
                      contentStyle={{
                          backgroundColor: theme === 'dark' ? '#0f172a' : '#fff', 
                          borderColor: theme === 'dark' ? '#334155' : '#e2e8f0',
                          color: theme === 'dark' ? '#fff' : '#0f172a',
                          borderRadius: '12px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }} 
                      itemStyle={{color: theme === 'dark' ? '#fff' : '#0f172a'}}
                   />
                 </PieChart>
               </ResponsiveContainer>
               <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className={`text-3xl font-bold ${themeClasses.textHeading}`}>฿{summary.expense.toLocaleString()}</span>
                  <span className={`text-sm ${themeClasses.textMuted}`}>{t('total')}</span>
               </div>
            </div>
          ) : (
            <div className={`flex-1 flex flex-col items-center justify-center ${themeClasses.textMuted}`}>
              <p>{t('noData')}</p>
            </div>
          )}
        </div>

        {/* Recent Transactions (Right Panel) */}
        <div className={`${themeClasses.card} p-6 rounded-3xl border ${themeClasses.border} h-[400px] flex flex-col`}>
           <div className="flex justify-between items-center mb-6">
             <h4 className={`text-lg font-bold ${themeClasses.textHeading}`}>{t('recentTransactions')}</h4>
             <button onClick={onAddTransaction} className="text-indigo-500 hover:text-indigo-400 transition-colors">
                <Plus size={20} />
             </button>
           </div>
           
           <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {recentTransactions.length > 0 ? (
                <div className="space-y-4">
                  {recentTransactions.map(t => (
                    <div key={t.id} className="flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                t.type === TransactionType.INCOME 
                                ? 'bg-emerald-500/10 text-emerald-500' 
                                : 'bg-rose-500/10 text-rose-500'
                            }`}>
                                {t.type === TransactionType.INCOME ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                            </div>
                            <div>
                                <p className={`${themeClasses.textHeading} font-medium`}>{t.description}</p>
                                <p className={`text-xs ${themeClasses.textMuted}`}>{new Date(t.date).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <span className={`font-bold ${t.type === TransactionType.INCOME ? 'text-emerald-500' : themeClasses.text}`}>
                            {t.type === TransactionType.INCOME ? '+' : '-'}฿{t.amount.toLocaleString()}
                        </span>
                    </div>
                  ))}
                </div>
              ) : (
                 <div className={`h-full flex flex-col items-center justify-center ${themeClasses.textMuted}`}>
                    <p>{t('noRecords')}</p>
                 </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};
