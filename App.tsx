
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Wallet, 
  Users, 
  BadgeDollarSign, 
  PiggyBank, 
  Printer,
  ShieldCheck,
  LogOut,
  User as UserIcon,
  Globe,
  Bell,
  BellRing,
  X,
  Settings,
  RotateCcw,
  Menu,
  Check,
  XCircle,
  FileText,
  UserCheck,
  Cloud,
  CloudOff,
  RefreshCw,
  ChevronRight
} from 'lucide-react';
import { AppView, Transaction, MarketCost, Loan, Salary, Savings, FamilyContribution, User, Language, Notification, BrandSettings, DeletionRequest, Attendance } from './types';
import { translations } from './translations';
import Dashboard from './components/Dashboard';
import TransactionManager from './components/TransactionManager';
import MarketManager from './components/MarketManager';
import LoanManager from './components/LoanManager';
import SalaryManager from './components/SalaryManager';
import SavingsManager from './components/SavingsManager';
import AdminPanel from './components/AdminPanel';
import ReportSummary from './components/ReportSummary';
import AttendanceManager from './components/AttendanceManager';
import Login from './components/Login';
import ProfileSettings from './components/ProfileSettings';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('nurtech_auth_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('nurtech_lang');
    return (saved as Language) || 'bn';
  });

  const [brandSettings, setBrandSettings] = useState<BrandSettings>(() => {
    const saved = localStorage.getItem('nurtech_brand');
    return saved ? JSON.parse(saved) : {
      companyName: 'NurTech IT Solution',
      companyLogoType: 'ICON',
      themeColor: 'indigo'
    };
  });

  const [currentView, setCurrentView] = useState<AppView>('DASHBOARD');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  const storageKey = (key: string) => `nurtech_${currentUser?.id}_${key}`;
  const t = translations[lang];

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [marketCosts, setMarketCosts] = useState<MarketCost[]>([]);
  const [familyContributions, setFamilyContributions] = useState<FamilyContribution[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loanPersons, setLoanPersons] = useState<string[]>([]);
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [savings, setSavings] = useState<Savings[]>([]);
  const [deletionRequests, setDeletionRequests] = useState<DeletionRequest[]>([]);
  const [attendanceData, setAttendanceData] = useState<Attendance[]>([]);

  useEffect(() => {
    const goOnline = () => { setIsOnline(true); triggerSync(); };
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const triggerSync = async () => {
    if (!navigator.onLine || isSyncing) return;
    setIsSyncing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSyncing(false);
  };

  useEffect(() => {
    localStorage.setItem('nurtech_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('nurtech_brand', JSON.stringify(brandSettings));
  }, [brandSettings]);

  useEffect(() => {
    if (!currentUser) return;
    const load = (key: string, def: any) => {
      const saved = localStorage.getItem(storageKey(key));
      return saved ? JSON.parse(saved) : def;
    };
    setTransactions(load('transactions', []));
    setMarketCosts(load('marketCosts', []));
    setFamilyContributions(load('familyContributions', []));
    setLoans(load('loans', []));
    setLoanPersons(load('loanPersons', ['Abdur Rob', 'Md Fazlul', 'Faisal', 'Obayed']));
    setSalaries(load('salaries', []));
    setSavings(load('savings', []));
    setAttendanceData(load('attendance', []));
    const savedRequests = localStorage.getItem('nurtech_global_deletion_requests');
    setDeletionRequests(savedRequests ? JSON.parse(savedRequests) : []);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || currentUser.role === 'VIEWER') return;
    localStorage.setItem(storageKey('transactions'), JSON.stringify(transactions));
    localStorage.setItem(storageKey('marketCosts'), JSON.stringify(marketCosts));
    localStorage.setItem(storageKey('familyContributions'), JSON.stringify(familyContributions));
    localStorage.setItem(storageKey('loans'), JSON.stringify(loans));
    localStorage.setItem(storageKey('loanPersons'), JSON.stringify(loanPersons));
    localStorage.setItem(storageKey('salaries'), JSON.stringify(salaries));
    localStorage.setItem(storageKey('savings'), JSON.stringify(savings));
    localStorage.setItem(storageKey('attendance'), JSON.stringify(attendanceData));
    localStorage.setItem('nurtech_global_deletion_requests', JSON.stringify(deletionRequests));
    
    if (isOnline) triggerSync();
  }, [transactions, marketCosts, familyContributions, loans, loanPersons, salaries, savings, attendanceData, deletionRequests, isOnline]);

  const notifications = useMemo((): Notification[] => {
    const list: Notification[] = [];
    if (!currentUser) return list;

    const totalSavings = savings.reduce((acc, curr) => curr.type === 'DEPOSIT' ? acc + curr.amount : acc - curr.amount, 0);
    if (totalSavings < 1000 && totalSavings > 0) {
      list.push({ id: 'sav-low', type: 'SAVINGS', level: 'WARNING', messageBn: translations.bn.low_savings_alert, messageEn: translations.en.low_savings_alert, timestamp: new Date().toISOString() });
    }

    const totalLoanDue = loans.reduce((acc, curr) => acc + (curr.takenAmount - curr.repaymentAmount), 0);
    if (totalLoanDue > 5000) {
      list.push({ id: 'loan-high', type: 'LOAN', level: 'ALERT', messageBn: translations.bn.loan_reminder, messageEn: translations.en.loan_reminder, timestamp: new Date().toISOString() });
    }

    if (currentUser.role === 'ADMIN') {
      deletionRequests.filter(req => req.status === 'PENDING').forEach(req => {
        list.push({
          id: `del-req-${req.id}`,
          type: 'DELETION_APPROVAL',
          level: 'REQUEST',
          messageBn: translations.bn.request_for.replace('{name}', req.personName).replace('{user}', req.requestedBy),
          messageEn: translations.en.request_for.replace('{name}', req.personName).replace('{user}', req.requestedBy),
          timestamp: req.timestamp,
          data: req
        });
      });
    }

    return list;
  }, [savings, loans, deletionRequests, currentUser]);

  const handleApproveDeletion = (req: DeletionRequest) => {
    if (currentUser?.role !== 'ADMIN') return;
    setLoanPersons(prev => prev.filter(p => p !== req.personName));
    setLoans(prev => prev.filter(l => l.personName !== req.personName));
    setDeletionRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: 'APPROVED' } : r));
  };

  const handleRejectDeletion = (req: DeletionRequest) => {
    if (currentUser?.role !== 'ADMIN') return;
    setDeletionRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: 'REJECTED' } : r));
  };

  if (!currentUser) return <Login onLogin={setCurrentUser} lang={lang} />;

  const canAccess = (view: AppView): boolean => {
    const r = currentUser.role;
    if (r === 'ADMIN') return true;
    if (r === 'EDITOR' || r === 'VIEWER') return view !== 'ADMIN_PANEL';
    if (r === 'BAZAR_VIEWER') return ['DASHBOARD', 'MARKET', 'LOAN', 'PROFILE', 'REPORTS', 'ATTENDANCE'].includes(view);
    if (r === 'EMPLOYEE') return ['DASHBOARD', 'SALARY', 'PROFILE', 'ATTENDANCE'].includes(view);
    return false;
  };

  const navItems = [
    { id: 'DASHBOARD', label: t.dashboard, icon: LayoutDashboard },
    { id: 'SALES_EXPENSE', label: t.sales_expense, icon: Wallet },
    { id: 'MARKET', label: t.market, icon: ShoppingCart },
    { id: 'LOAN', label: t.loan, icon: Users },
    { id: 'SALARY', label: t.salary, icon: BadgeDollarSign },
    { id: 'SAVINGS', label: t.savings, icon: PiggyBank },
    { id: 'REPORTS', label: t.reports, icon: FileText },
    { id: 'ATTENDANCE', label: t.attendance, icon: UserCheck },
    ...(currentUser.role === 'ADMIN' ? [{ id: 'ADMIN_PANEL', label: t.admin, icon: ShieldCheck }] : []),
  ].filter(item => canAccess(item.id as AppView));

  const handleViewChange = (view: AppView) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
    if (navigator.vibrate) navigator.vibrate(5);
  };

  const renderView = () => {
    const props = { role: currentUser.role, lang };
    return (
      <div className="page-transition">
        {(() => {
          switch (currentView) {
            case 'DASHBOARD': return <Dashboard transactions={transactions} loans={loans} salaries={salaries} savings={savings} marketCosts={marketCosts} lang={lang} onNavigate={handleViewChange} />;
            case 'SALES_EXPENSE': return <TransactionManager transactions={transactions} setTransactions={setTransactions} {...props} />;
            case 'MARKET': return <MarketManager marketCosts={marketCosts} setMarketCosts={setMarketCosts} familyContributions={familyContributions} setFamilyContributions={setFamilyContributions} {...props} />;
            case 'LOAN': return <LoanManager loans={loans} setLoans={setLoans} loanPersons={loanPersons} setLoanPersons={setLoanPersons} deletionRequests={deletionRequests} setDeletionRequests={setDeletionRequests} currentUser={currentUser} {...props} />;
            case 'SALARY': return <SalaryManager salaries={salaries} setSalaries={setSalaries} {...props} />;
            case 'SAVINGS': return <SavingsManager savings={savings} setSavings={setSavings} {...props} />;
            case 'REPORTS': return <ReportSummary transactions={transactions} marketCosts={marketCosts} savings={savings} lang={lang} />;
            case 'ATTENDANCE': return <AttendanceManager attendanceData={attendanceData} setAttendanceData={setAttendanceData} currentUser={currentUser} lang={lang} />;
            case 'ADMIN_PANEL': return currentUser.role === 'ADMIN' ? <AdminPanel lang={lang} /> : null;
            case 'PROFILE': return <ProfileSettings currentUser={currentUser} lang={lang} setLang={setLang} onUpdate={setCurrentUser} brandSettings={brandSettings} setBrandSettings={setBrandSettings} />;
            default: return <Dashboard transactions={transactions} loans={loans} salaries={salaries} savings={savings} marketCosts={marketCosts} lang={lang} onNavigate={handleViewChange} />;
          }
        })()}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-['Noto_Sans_Bengali'] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 h-screen sticky top-0 bg-white border-r border-slate-200 flex-col px-6 py-8 no-print">
        <div onClick={() => handleViewChange('DASHBOARD')} className="flex items-center gap-3 mb-10 cursor-pointer group">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center font-black italic shadow-lg shadow-indigo-100 text-white text-xl group-hover:rotate-6 transition-transform">
            {brandSettings.companyName.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800 tracking-tighter leading-none">{brandSettings.companyName}</h1>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-1">Digital Accounts Pro</p>
          </div>
        </div>
        <nav className="flex-1 space-y-2 overflow-y-auto pr-2 no-scrollbar">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => handleViewChange(item.id as AppView)} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${currentView === item.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'}`}>
              <item.icon size={22} />
              <span className="font-bold text-base">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="pt-6 mt-6 border-t border-slate-100 space-y-2">
          <button onClick={() => handleViewChange('PROFILE')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${currentView === 'PROFILE' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500 hover:bg-slate-50'}`}>
            <Settings size={22} />
            <span className="font-bold text-base">{t.settings}</span>
          </button>
          <button onClick={() => { localStorage.removeItem('nurtech_auth_user'); setCurrentUser(null); }} className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-rose-500 hover:bg-rose-50 transition-all">
            <LogOut size={22} />
            <span className="font-bold text-base">{t.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[100] no-print">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="absolute top-0 left-0 bottom-0 w-[280px] bg-white shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col">
             <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-white text-lg">
                    {brandSettings.companyName.charAt(0)}
                  </div>
                  <span className="font-black text-slate-800">{brandSettings.companyName}</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg">
                  <X size={20} />
                </button>
             </div>
             <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                  <button 
                    key={item.id} 
                    onClick={() => handleViewChange(item.id as AppView)} 
                    className={`w-full flex items-center justify-between px-4 py-4 rounded-xl transition-all ${currentView === item.id ? 'bg-indigo-50 text-indigo-600 font-black' : 'text-slate-500 font-bold'}`}
                  >
                    <div className="flex items-center gap-4">
                      <item.icon size={20} />
                      <span className="text-sm">{item.label}</span>
                    </div>
                    {currentView === item.id && <ChevronRight size={16} />}
                  </button>
                ))}
             </nav>
             <div className="p-4 border-t border-slate-50 space-y-1">
                <button onClick={() => handleViewChange('PROFILE')} className="w-full flex items-center gap-4 px-4 py-4 rounded-xl text-slate-500 font-bold">
                  <Settings size={20} />
                  <span className="text-sm">{t.settings}</span>
                </button>
                <button onClick={() => { localStorage.removeItem('nurtech_auth_user'); setCurrentUser(null); }} className="w-full flex items-center gap-4 px-4 py-4 rounded-xl text-rose-500 font-bold">
                  <LogOut size={20} />
                  <span className="text-sm">{t.logout}</span>
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0 h-screen overflow-hidden">
        <header className="h-16 md:h-20 px-4 md:px-10 flex items-center justify-between sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200 no-print flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-all active:scale-90 border border-slate-200">
              <Menu size={24} strokeWidth={2.5} />
            </button>
            <div className="flex items-center gap-2" onClick={() => handleViewChange('DASHBOARD')}>
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-white text-base shadow-lg shadow-indigo-100">
                {brandSettings.companyName.charAt(0)}
              </div>
              <span className="font-black text-slate-800 text-base tracking-tight truncate max-w-[150px]">{brandSettings.companyName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-100">
              {isSyncing ? (
                <RefreshCw size={14} className="text-indigo-600 animate-spin" />
              ) : isOnline ? (
                <Cloud size={14} className="text-emerald-500" />
              ) : (
                <CloudOff size={14} className="text-rose-500" />
              )}
              <span className="text-[9px] font-black uppercase tracking-tighter text-slate-500 hidden sm:inline">
                {isSyncing ? 'Syncing...' : isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            
            <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-all border border-slate-100 lg:border-none">
              {notifications.length > 0 ? <BellRing size={20} className="text-amber-500" /> : <Bell size={20} />}
              {notifications.length > 0 && <span className="absolute top-1.5 right-1.5 bg-rose-500 text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white">{notifications.length}</span>}
            </button>
          </div>
        </header>

        {/* main container */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:p-8 lg:p-10 no-print">
          <div className="max-w-7xl mx-auto space-y-10">{renderView()}</div>
        </main>

        {/* Mobile Tab Bar */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-4 py-2 flex justify-between items-center z-50 no-print shadow-[0_-8px_30px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom,12px)]">
          {[
            { id: 'DASHBOARD', icon: LayoutDashboard, label: t.dashboard },
            { id: 'SALES_EXPENSE', icon: Wallet, label: t.sales_expense },
            { id: 'MARKET', icon: ShoppingCart, label: t.market },
            { id: 'LOAN', icon: Users, label: t.loan },
            { id: 'ATTENDANCE', icon: UserCheck, label: t.attendance },
          ].filter(item => canAccess(item.id as AppView)).map((item) => (
            <button 
              key={item.id} 
              onClick={() => handleViewChange(item.id as AppView)} 
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all active:scale-90 ${currentView === item.id ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-400'}`}
            >
              <item.icon size={22} className={currentView === item.id ? 'scale-110' : ''} />
              <span className="text-[10px] font-black tracking-tight uppercase truncate max-w-[60px]">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default App;
