import React from 'react';
import { Transaction, TransactionType } from '../types';
import { Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete }) => {
  const { t, themeClasses, theme } = useAppContext();
  
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className={`${themeClasses.card} rounded-3xl border ${themeClasses.border} overflow-hidden shadow-sm transition-colors duration-300`}>
      <div className={`p-6 border-b ${themeClasses.border} flex justify-between items-center`}>
        <h3 className={`text-xl font-bold ${themeClasses.textHeading}`}>{t('allHistory')}</h3>
        <div className={`text-sm ${themeClasses.textMuted}`}>
            {transactions.length} {t('items')}
        </div>
      </div>
      
      {sortedTransactions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
             <div className={`w-16 h-16 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} rounded-full flex items-center justify-center ${themeClasses.textMuted} mb-4`}>
                 <TrendingUp size={24} />
             </div>
             <p className={`${themeClasses.textMuted} text-lg`}>{t('emptiness')}</p>
          </div>
      ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className={`${theme === 'dark' ? 'bg-[#0f172a]' : 'bg-slate-50'} ${themeClasses.textMuted} font-medium text-xs uppercase tracking-wider`}>
                <tr>
                  <th className="px-6 py-4 rounded-tl-lg">{t('date')}</th>
                  <th className="px-6 py-4">{t('description')}</th>
                  <th className="px-6 py-4">{t('category')}</th>
                  <th className="px-6 py-4 text-right">{t('amount')}</th>
                  <th className="px-6 py-4 text-center rounded-tr-lg">{t('action')}</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${themeClasses.border}`}>
                {sortedTransactions.map((tItem) => (
                    <tr key={tItem.id} className={`${themeClasses.hoverBg} transition-colors group`}>
                      <td className={`px-6 py-4 ${themeClasses.textMuted} whitespace-nowrap text-sm`}>
                        {new Date(tItem.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${tItem.type === TransactionType.INCOME ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                            {tItem.type === TransactionType.INCOME ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                          </div>
                          <span className={`font-medium ${themeClasses.text}`}>{tItem.description}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full ${theme === 'dark' ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'} text-xs font-medium border ${themeClasses.border}`}>
                          {t(tItem.category)}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-right font-bold text-sm ${tItem.type === TransactionType.INCOME ? 'text-emerald-500' : themeClasses.textHeading}`}>
                        {tItem.type === TransactionType.INCOME ? '+' : '-'}฿{tItem.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => onDelete(tItem.id)}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-2 rounded-full hover:bg-rose-500/10 opacity-0 group-hover:opacity-100"
                          title="Delete Transaction"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
      )}
    </div>
  );
};
