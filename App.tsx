import { useState } from 'react';
import {
  Home,
  BookOpen,
  FileText,
  HelpCircle,
  Trophy,
  MessageSquare,
  Bell,
  MessageCircle,
  User as UserIcon,
  Shield,
  Crown,
} from 'lucide-react';
import { useApp } from './contexts/AppContext';
import { NavTab, SubView } from './types';
import { DEFAULT_LOGO_PATH } from './data/defaults';
import { HomeView } from './components/HomeView';
import { NotesView } from './components/NotesView';
import { PapersView } from './components/PapersView';
import { QuizView } from './components/QuizView';
import { RankView } from './components/RankView';
import { DiscussView } from './components/DiscussView';
import { AuthView } from './components/AuthView';
import { AdminPanel } from './components/AdminPanel';
import {
  CheckoutModal,
  MessagesView,
  NotificationsView,
  PremiumView,
  ProfileView,
  SyllabusView,
} from './components/SecondaryViews';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'होम', icon: Home },
  { id: 'notes', label: 'नोट्स', icon: BookOpen },
  { id: 'papers', label: 'प्रश्न पत्र', icon: FileText },
  { id: 'quiz', label: 'क्विज', icon: HelpCircle },
  { id: 'rank', label: 'रैंक', icon: Trophy },
  { id: 'discuss', label: 'चर्चा', icon: MessageSquare },
];

export default function App() {
  const { user, isAdmin, branding, hasActivePremium } = useApp();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [subView, setSubView] = useState<SubView>(null);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [quizCategory, setQuizCategory] = useState<'all' | 'quiz' | 'mock' | 'series' | 'daily'>('all');
  const [checkoutItem, setCheckoutItem] = useState<{
    itemType: 'pdf' | 'note' | 'mock' | 'series' | 'plan' | 'paper';
    itemId: string;
    itemTitle: string;
    amountInr: number;
  } | null>(null);

  const navigateTab = (tab: NavTab) => {
    setSubView(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSubView = (view: SubView) => {
    setSubView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSubject = (sid: string) => {
    setSubjectFilter(sid);
    navigateTab('notes');
  };

  const handleStartQuizCategory = (cat: 'all' | 'quiz' | 'mock' | 'series' | 'daily') => {
    setQuizCategory(cat);
    navigateTab('quiz');
  };

  const renderMain = () => {
    if (subView === 'auth') return <AuthView onClose={() => setSubView(null)} />;
    if (subView === 'admin') return <AdminPanel onBack={() => setSubView(null)} />;
    if (subView === 'notifications') return <NotificationsView onBack={() => setSubView(null)} />;
    if (subView === 'syllabus') return <SyllabusView onBack={() => setSubView(null)} />;
    if (subView === 'messages') {
      return (
        <MessagesView
          onBack={() => setSubView(null)}
          onRequestAuth={() => openSubView('auth')}
        />
      );
    }
    if (subView === 'premium') {
      return (
        <PremiumView
          onBack={() => setSubView(null)}
          onSelectCheckout={(item) => setCheckoutItem(item)}
        />
      );
    }
    if (subView === 'profile') {
      return (
        <ProfileView
          onBack={() => setSubView(null)}
          onRequestAuth={() => openSubView('auth')}
          onOpenPremium={() => openSubView('premium')}
          onOpenAdmin={() => openSubView('admin')}
        />
      );
    }

    switch (activeTab) {
      case 'notes':
        return (
          <NotesView
            key={`notes-${subjectFilter}`}
            initialSubjectId={subjectFilter}
            onRequestPurchase={(item) => setCheckoutItem(item)}
          />
        );
      case 'papers':
        return <PapersView onRequestPurchase={(item) => setCheckoutItem(item)} />;
      case 'quiz':
        return (
          <QuizView
            key={`quiz-${quizCategory}-${subjectFilter}`}
            initialCategory={quizCategory}
            initialSubjectId={subjectFilter}
            onRequestAuth={() => openSubView('auth')}
            onRequestPurchase={(item) => setCheckoutItem(item)}
          />
        );
      case 'rank':
        return <RankView onRequestAuth={() => openSubView('auth')} />;
      case 'discuss':
        return <DiscussView onRequestAuth={() => openSubView('auth')} />;
      default:
        return (
          <HomeView
            onNavigateTab={navigateTab}
            onOpenSubView={openSubView}
            onSelectSubject={handleSelectSubject}
            onStartQuizCategory={handleStartQuizCategory}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80 h-14 px-4">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4">
          <button
            onClick={() => navigateTab('home')}
            className="flex items-center gap-2.5 min-w-0 shrink-0 text-left"
          >
            <div className="w-8 h-8 rounded-xl overflow-hidden bg-emerald-50 shrink-0 flex items-center justify-center">
              <img
                src={branding.logoUrl || DEFAULT_LOGO_PATH}
                alt={branding.appName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-base font-bold text-gray-900 whitespace-nowrap truncate max-w-[160px] sm:max-w-xs">
              {branding.appName}
            </span>
          </button>

          {/* Desktop 6-tab inline links */}
          <nav className="hidden lg:flex items-center gap-5">
            {NAV_ITEMS.map((item) => {
              const active = !subView && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTab(item.id)}
                  className={`text-sm font-semibold whitespace-nowrap transition-colors py-1 border-b-2 ${
                    active
                      ? 'text-brand border-brand'
                      : 'text-gray-600 border-transparent hover:text-gray-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => openSubView('notifications')}
              aria-label="सूचनाएँ"
              className="w-9 h-9 rounded-xl hover:bg-gray-100 text-gray-600 flex items-center justify-center"
            >
              <Bell className="w-[18px] h-[18px]" />
            </button>
            {branding.privateMessagingEnabled && (
              <button
                onClick={() => openSubView('messages')}
                aria-label="निजी संदेश"
                className="hidden sm:flex w-9 h-9 rounded-xl hover:bg-gray-100 text-gray-600 items-center justify-center"
              >
                <MessageCircle className="w-[18px] h-[18px]" />
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => openSubView('admin')}
                className="px-3 h-9 rounded-xl bg-gray-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">एडमिन</span>
              </button>
            )}
            {user ? (
              <button
                onClick={() => openSubView('profile')}
                aria-label="प्रोफ़ाइल"
                className="w-9 h-9 rounded-xl overflow-hidden bg-emerald-50 text-emerald-700 font-bold text-xs flex items-center justify-center border border-gray-200"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="प्रोफ़ाइल"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIcon className="w-4 h-4" />
                )}
              </button>
            ) : (
              <button
                onClick={() => openSubView('auth')}
                className="btn-brand px-3.5 h-9 rounded-xl text-xs font-semibold whitespace-nowrap"
              >
                लॉगिन
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 pt-4 pb-24 lg:pb-10">
        {!hasActivePremium && subView === null && activeTab !== 'home' && (
          <div className="mb-4 bg-white rounded-2xl px-4 py-2.5 shadow-xs flex items-center justify-between gap-3">
            <div className="text-xs text-gray-600 flex items-center gap-2 min-w-0">
              <Crown className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">सभी प्रीमियम PDF व मॉक टेस्ट अनलॉक करें</span>
            </div>
            <button
              onClick={() => openSubView('premium')}
              className="text-xs font-bold text-brand whitespace-nowrap hover:underline"
            >
              प्लान देखें
            </button>
          </div>
        )}
        {renderMain()}
      </main>

      {/* 6-Button Mobile Bottom Navigation */}
      <nav
        aria-label="मुख्य नेविगेशन"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 pb-safe"
      >
        <div className="grid grid-cols-6 h-16 max-w-xl mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !subView && activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                  active ? 'text-brand font-bold' : 'text-gray-500 font-medium'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
                <span className="text-[10px] leading-tight whitespace-nowrap truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Checkout / Verified Purchase Request Modal */}
      <CheckoutModal
        item={checkoutItem}
        onClose={() => setCheckoutItem(null)}
        onRequestAuth={() => openSubView('auth')}
      />
    </div>
  );
}
