import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'dark' | 'light';
type Language = 'en' | 'th';

interface AppContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  t: (key: string) => any;
  themeClasses: any;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const translations: any = {
  en: {
    // Navigation
    overview: "Overview",
    transactions: "Transactions",
    budget: "Budget",
    advisor: "AI Advisor",
    
    // Dashboard
    excellent: "Excellent! 👋",
    overviewSubtitle: "Here is your financial overview for today.",
    totalBalance: "Total Balance",
    income: "Income",
    expense: "Expense",
    savingsRate: "Savings Rate",
    saved: "saved",
    expenseRatio: "Expense Ratio",
    total: "Total",
    recentTransactions: "Recent Transactions",
    noData: "No data",
    noRecords: "No records yet today",
    
    // Transactions
    allHistory: "All History",
    items: "items",
    emptiness: "Emptiness... Let's start noting!",
    date: "Date",
    description: "Description",
    category: "Category",
    amount: "Amount",
    action: "Action",
    
    // Form
    addTransaction: "Add Transaction",
    add: "Add",
    cancel: "Cancel",
    typeIncome: "Income",
    typeExpense: "Expense",
    placeholderDesc: "e.g. Campus Coffee",
    
    // Advisor
    geminiAdvisor: "Gemini Advisor",
    poweredBy: "Powered by Gemini 3.0 Flash",
    askAdvisor: "Ask about your spending...",
    thinking: "Thinking...",
    
    // Budget
    used: "Used",
    
    // Categories (Keys must match the hardcoded categories in English if possible, or we map them)
    "Food & Dining": "Food & Dining",
    "Tuition & Books": "Tuition & Books",
    "Transportation": "Transportation",
    "Rent/Dorm": "Rent/Dorm",
    "Entertainment": "Entertainment",
    "Shopping": "Shopping",
    "Personal Care": "Personal Care",
    "Games": "Games",
    "Others": "Others",
    "Health": "Health",
    "Part-time Job": "Part-time Job",
    "Allowance/Support": "Allowance/Support",
    "Scholarship": "Scholarship",
    "General": "General"
  },
  th: {
    overview: "ภาพรวม",
    transactions: "รายการย้อนหลัง",
    budget: "งบประมาณ",
    advisor: "AI แนะนำ",
    
    excellent: "ยอดเยี่ยมมาก! 👋",
    overviewSubtitle: "นี่คือภาพรวมทางการเงินของคุณ",
    totalBalance: "เงินคงเหลือ",
    income: "รายรับ",
    expense: "รายจ่าย",
    savingsRate: "เงินออม",
    saved: "ออมได้",
    expenseRatio: "สัดส่วนรายจ่าย",
    total: "รวม",
    recentTransactions: "รายการล่าสุด",
    noData: "ไม่มีข้อมูล",
    noRecords: "ยังไม่มีบันทึกวันนี้",
    
    allHistory: "รายการย้อนหลังทั้งหมด",
    items: "รายการ",
    emptiness: "ความว่างเปล่า... เริ่มจดกันเลย!",
    date: "วันที่",
    description: "รายการ",
    category: "หมวดหมู่",
    amount: "จำนวนเงิน",
    action: "จัดการ",
    
    addTransaction: "จดรายการ",
    add: "เพิ่มรายการ",
    cancel: "ยกเลิก",
    typeIncome: "รายรับ",
    typeExpense: "รายจ่าย",
    placeholderDesc: "เช่น กาแฟหน้ามอ",
    
    geminiAdvisor: "AI ผู้ช่วยการเงิน",
    poweredBy: "ขับเคลื่อนโดย Gemini 3.0 Flash",
    askAdvisor: "ถามเกี่ยวกับรายรับรายจ่าย...",
    thinking: "กำลังคิด...",
    
    used: "ใช้ไป",
    
    // Categories Mapping
    "Food & Dining": "ค่าอาหารและเครื่องดื่ม",
    "Tuition & Books": "ค่าเทอม/หนังสือเรียน",
    "Transportation": "ค่าเดินทาง",
    "Rent/Dorm": "ค่าหอพัก/ที่พัก",
    "Entertainment": "สังสรรค์/ความบันเทิง",
    "Shopping": "ช้อปปิ้ง/เสื้อผ้า",
    "Personal Care": "ของใช้ส่วนตัว",
    "Games": "เกม/สตรีมมิ่ง",
    "Others": "อื่นๆ",
    "Health": "สุขภาพ/ยา",
    "Part-time Job": "รายได้พิเศษ/Part-time",
    "Allowance/Support": "เงินทางบ้าน/ค่าขนม",
    "Scholarship": "ทุนการศึกษา",
    "General": "ทั่วไป"
  }
};

const getThemeClasses = (theme: Theme) => ({
  bg: theme === 'dark' ? "bg-[#020617]" : "bg-slate-50",
  sidebar: theme === 'dark' ? "bg-[#0f172a] border-slate-800" : "bg-white border-slate-200 shadow-sm",
  card: theme === 'dark' ? "bg-[#1e293b] border-slate-800" : "bg-white border-slate-200 shadow-sm",
  textHeading: theme === 'dark' ? "text-white" : "text-slate-900",
  text: theme === 'dark' ? "text-slate-200" : "text-slate-700",
  textMuted: theme === 'dark' ? "text-slate-400" : "text-slate-500",
  border: theme === 'dark' ? "border-slate-800" : "border-slate-200",
  input: theme === 'dark' ? "bg-slate-900 border-slate-700 text-white placeholder-slate-600" : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400",
  hoverBg: theme === 'dark' ? "hover:bg-slate-800" : "hover:bg-slate-100",
  buttonSecondary: theme === 'dark' ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-slate-100 text-slate-600 hover:bg-slate-200",
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    const savedLang = localStorage.getItem('language') as Language;
    if (savedTheme) setTheme(savedTheme);
    if (savedLang) setLanguage(savedLang);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'th' : 'en';
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const t = (key: string) => {
    // Check if key is a nested path (simple 1 level support for categories)
    if(key.includes('.')) {
        // Not implemented for this simple structure, keys are flat mostly or specialized.
        // Assuming simple lookups.
        return translations[language][key] || key;
    }
    
    // Direct lookup
    if (translations[language][key]) return translations[language][key];
    
    // Fallback for categories passed directly
    if (translations[language][key]) return translations[language][key];
    
    return key;
  };

  const themeClasses = getThemeClasses(theme);

  return (
    <AppContext.Provider value={{ theme, language, toggleTheme, toggleLanguage, t, themeClasses }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
