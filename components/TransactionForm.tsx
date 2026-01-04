import React, { useState } from 'react';
import { Transaction, TransactionType } from '../types';
import { PlusCircle, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface TransactionFormProps {
  onAddTransaction: (t: Omit<Transaction, 'id'>) => void;
  onClose: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction, onClose }) => {
  const { t, themeClasses, theme } = useAppContext();
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [category, setCategory] = useState('General');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !date) return;

    onAddTransaction({
      description,
      amount: parseFloat(amount),
      date,
      type,
      category
    });
    onClose();
  };

  const categories = [
    'Food & Dining', 
    'Transportation', 
    'Rent/Dorm', 
    'Tuition & Books', 
    'Entertainment', 
    'Shopping', 
    'Personal Care',
    'Health',
    'Games', 
    'Part-time Job', 
    'Allowance/Support', 
    'Scholarship',
    'Others',
    'General'
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`${themeClasses.card} rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up border ${themeClasses.border}`}>
        <div className={`flex justify-between items-center p-6 border-b ${themeClasses.border}`}>
          <h3 className={`text-xl font-bold ${themeClasses.textHeading}`}>{t('addTransaction')}</h3>
          <button onClick={onClose} className={`${themeClasses.textMuted} hover:${themeClasses.textHeading} transition-colors`}>
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setType(TransactionType.INCOME)}
              className={`p-3 rounded-xl text-sm font-semibold transition-all ${type === TransactionType.INCOME ? 'bg-emerald-500/20 text-emerald-500 ring-2 ring-emerald-500' : `${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} ${themeClasses.textMuted} hover:opacity-80`}`}
            >
              {t('typeIncome')}
            </button>
            <button
              type="button"
              onClick={() => setType(TransactionType.EXPENSE)}
              className={`p-3 rounded-xl text-sm font-semibold transition-all ${type === TransactionType.EXPENSE ? 'bg-rose-500/20 text-rose-500 ring-2 ring-rose-500' : `${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} ${themeClasses.textMuted} hover:opacity-80`}`}
            >
               {t('typeExpense')}
            </button>
          </div>

          <div>
            <label className={`block text-sm font-medium ${themeClasses.textMuted} mb-1`}>{t('amount')}</label>
            <input
              type="number"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl ${themeClasses.input} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
              placeholder="0.00"
            />
          </div>

          <div>
            <label className={`block text-sm font-medium ${themeClasses.textMuted} mb-1`}>{t('description')}</label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl ${themeClasses.input} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
              placeholder={t('placeholderDesc')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium ${themeClasses.textMuted} mb-1`}>{t('date')}</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl ${themeClasses.input} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${theme === 'dark' ? 'color-scheme-dark' : ''}`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium ${themeClasses.textMuted} mb-1`}>{t('category')}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl ${themeClasses.input} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
              >
                {categories.map(c => <option key={c} value={c}>{t(c)}</option>)}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 mt-6"
          >
            <PlusCircle size={20} />
            {t('add')}
          </button>

        </form>
      </div>
    </div>
  );
};
