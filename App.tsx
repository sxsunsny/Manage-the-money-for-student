import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, View, TransactionType } from './types';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { TransactionForm } from './components/TransactionForm';
import { AIAdvisor } from './components/AIAdvisor';
import { BudgetView } from './components/BudgetView';
import { LayoutDashboard, Receipt, Sparkles, Plus, Wallet, Menu, X, Calendar, GraduationCap, Moon, Sun, Languages } from 'lucide-react';
import { AppProvider, useAppContext } from './context/AppContext';

// Helper to get a date string relative to today
const getDate = (daysOffset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

const MOCK_DATA: Transaction[] = [];

function AppContent() {
  const { theme, language, toggleTheme, toggleLanguage, t, themeClasses } = useAppContext();
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('gemini-finance-transactions');
    return saved ? JSON.parse(saved) : MOCK_DATA;
  });

  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('gemini-finance-transactions', JSON.stringify(transactions));
  }, [transactions]);

  const totalBalance = useMemo(() => {
    return transactions.reduce((acc, t) => {
      return t.type === TransactionType.INCOME ? acc + t.amount : acc - t.amount;
    }, 0);
  }, [transactions]);

  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: Date.now().toString()
    };
    setTransactions(prev => [...prev, transaction]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const NavItem = ({ view, icon: Icon, label }: { view: View, icon: any, label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-medium mb-1 ${
        currentView === view 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30' 
          : `${themeClasses.textMuted} ${themeClasses.hoverBg} hover:${themeClasses.textHeading}`
      }`}
    >
      <Icon size={20} />
      {label}
    </button>
  );

  return (
    <div className={`flex h-screen ${themeClasses.bg} font-sans transition-colors duration-300`}>
      
      {/* Sidebar - Desktop */}
      <aside className={`hidden md:flex w-72 ${themeClasses.sidebar} border-r flex-col fixed inset-y-0 z-10 transition-colors duration-300`}>
        <div className="p-6 flex items-center gap-3">
          <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-indigo-500/30">
            <GraduationCap size={24} />
          </div>
          <h1 className={`text-xl font-bold ${themeClasses.textHeading} tracking-tight`}>WealthWisely</h1>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1">
          <NavItem view={View.DASHBOARD} icon={LayoutDashboard} label={t('overview')} />
          <NavItem view={View.TRANSACTIONS} icon={Receipt} label={t('transactions')} />
          <NavItem view={View.BUDGET} icon={Calendar} label={t('budget')} />
          <NavItem view={View.ADVISOR} icon={Sparkles} label={t('advisor')} />
        </nav>

        {/* Floating Balance Widget in Sidebar */}
        <div className="p-4 mt-auto">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-5 rounded-3xl shadow-xl shadow-indigo-900/20 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Wallet size={64} className="text-white" />
             </div>
             <p className="text-indigo-100 text-sm font-medium mb-1">{t('totalBalance')}</p>
             <h3 className="text-3xl font-bold text-white tracking-tight">฿{totalBalance.toLocaleString()}</h3>
          </div>
          
          <div className="mt-4 flex items-center justify-between px-1 gap-2">
             <button 
                onClick={toggleLanguage}
                className={`flex-1 flex items-center justify-center gap-2 text-xs font-medium px-3 py-2 rounded-xl border transition-all ${themeClasses.buttonSecondary} ${themeClasses.border}`}
             >
               <Languages size={14} />
               <span>{language.toUpperCase()}</span>
             </button>
             
             <button 
                onClick={toggleTheme}
                className={`flex-1 flex items-center justify-center gap-2 text-xs font-medium px-3 py-2 rounded-xl border transition-all ${themeClasses.buttonSecondary} ${themeClasses.border}`}
             >
               {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
               <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
             </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className={`md:hidden fixed top-0 inset-x-0 ${themeClasses.sidebar} border-b ${themeClasses.border} p-4 z-20 flex justify-between items-center shadow-md`}>
         <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <GraduationCap size={20} />
            </div>
            <h1 className={`text-lg font-bold ${themeClasses.textHeading}`}>WealthWisely</h1>
         </div>
         <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className={themeClasses.textMuted}>
                {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className={themeClasses.textMuted}>
               {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
         </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className={`md:hidden fixed inset-0 ${themeClasses.bg} z-10 pt-24 px-4 space-y-4`}>
           <NavItem view={View.DASHBOARD} icon={LayoutDashboard} label={t('overview')} />
           <NavItem view={View.TRANSACTIONS} icon={Receipt} label={t('transactions')} />
           <NavItem view={View.BUDGET} icon={Calendar} label={t('budget')} />
           <NavItem view={View.ADVISOR} icon={Sparkles} label={t('advisor')} />
           <div className="pt-4 border-t border-slate-700/50 flex justify-center">
              <button 
                onClick={toggleLanguage}
                className={`flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl border transition-all ${themeClasses.buttonSecondary} ${themeClasses.border}`}
             >
               <Languages size={16} />
               <span>Switch Language ({language.toUpperCase()})</span>
             </button>
           </div>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 md:ml-72 p-4 md:p-8 overflow-y-auto mt-16 md:mt-0 h-full ${themeClasses.bg} scroll-smooth transition-colors duration-300`}>
        <div className="max-w-6xl mx-auto space-y-8 pb-10">
          
          {/* Only show header actions if not in Dashboard (Dashboard has its own greeting) */}
          {currentView !== View.DASHBOARD && (
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className={`text-2xl font-bold ${themeClasses.textHeading}`}>
                  {currentView === View.TRANSACTIONS && t('transactions')}
                  {currentView === View.BUDGET && t('budget')}
                  {currentView === View.ADVISOR && t('advisor')}
                </h2>
              </div>
              
              <button 
                onClick={() => setIsFormOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                {t('addTransaction')}
              </button>
            </header>
          )}

          <div className="min-h-[500px]">
            {currentView === View.DASHBOARD && <Dashboard transactions={transactions} onAddTransaction={() => setIsFormOpen(true)} />}
            {currentView === View.TRANSACTIONS && <TransactionList transactions={transactions} onDelete={handleDeleteTransaction} />}
            {currentView === View.BUDGET && <BudgetView transactions={transactions} />}
            {currentView === View.ADVISOR && <AIAdvisor transactions={transactions} />}
          </div>
        
        </div>
      </main>

      {isFormOpen && (
        <TransactionForm 
          onAddTransaction={handleAddTransaction} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
