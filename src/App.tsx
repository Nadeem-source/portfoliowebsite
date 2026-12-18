import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AboutSkillsSection } from './components/AboutSkillsSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactSection } from './components/ContactSection';
import { ExperienceTestimonialsSection } from './components/ExperienceTestimonialsSection';
import { HeroSection } from './components/HeroSection';
import {
  CvModal,
  FloatingActions,
  Footer,
  NotFoundView,
  PrivacyPolicyView,
} from './components/ModalsAndExtras';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { ScrollReveal } from './components/ScrollReveal';
import { ServicesSection } from './components/ServicesSection';
import { fetchPortfolio } from './lib/api';
import {
  INITIAL_EXPERIENCE,
  INITIAL_PROJECTS,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_SKILLS,
  INITIAL_TESTIMONIALS,
} from './shared/seedData';
import type { PortfolioData, ThemeMode } from './shared/types';

type AppRoute = 'home' | 'admin' | 'privacy' | 'not-found';

function resolveRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return 'home';
  if (clean === '/admin') return 'admin';
  if (clean === '/privacy' || clean === '/privacy-policy') return 'privacy';
  return 'not-found';
}

const FALLBACK_PORTFOLIO: PortfolioData = {
  settings: INITIAL_SETTINGS,
  skills: INITIAL_SKILLS,
  services: INITIAL_SERVICES,
  projects: INITIAL_PROJECTS,
  testimonials: INITIAL_TESTIMONIALS,
  experience: INITIAL_EXPERIENCE,
  integration: {
    enabled: false,
    appsScriptUrl: '',
    spreadsheetId: '',
    hasAdminSecret: false,
    lastSyncedAt: null,
  },
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => resolveRoute(window.location.pathname));
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('nadeem_portfolio_theme_v2');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage access restrictions
    }
    return 'light';
  });

  const [portfolio, setPortfolio] = useState<PortfolioData>(FALLBACK_PORTFOLIO);
  const [initialLoading, setInitialLoading] = useState(true);
  const [cvOpen, setCvOpen] = useState(false);
  const [prefilledSubject, setPrefilledSubject] = useState('');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('nadeem_portfolio_theme_v2', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshPortfolio = useCallback(async () => {
    try {
      const data = await fetchPortfolio();
      setPortfolio(data);
    } catch {
      // Keep fallback/current portfolio data if API is temporarily unavailable
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  useEffect(() => {
    const base = `${portfolio.settings.name} — ${portfolio.settings.roleTitle}`;
    if (route === 'admin') document.title = `Admin Dashboard · ${portfolio.settings.name}`;
    else if (route === 'privacy') document.title = `Privacy Policy · ${portfolio.settings.name}`;
    else if (route === 'not-found') document.title = `Page Not Found · ${portfolio.settings.name}`;
    else document.title = base;
  }, [route, portfolio.settings.name, portfolio.settings.roleTitle]);

  const navigatePath = useCallback((path: string) => {
    try {
      if (window.location.pathname !== path) {
        window.history.pushState({}, '', path);
      }
    } catch {
      // Fallback safely to in-memory route state if pushState is blocked
    }
    setRoute(resolveRoute(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateSection = useCallback(
    (sectionId: string) => {
      if (route !== 'home') {
        navigatePath('/');
        setTimeout(() => {
          if (sectionId === 'top') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
        return;
      }
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    },
    [route, navigatePath],
  );

  const handleInquiryPrefill = useCallback(
    (subjectText: string) => {
      setPrefilledSubject(subjectText);
      navigateSection('contact');
    },
    [navigateSection],
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  if (initialLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F6F9] dark:bg-[#07080D]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#13184A] via-[#2B2D8F] to-[#5B21B6] text-white shadow-md dark:from-blue-600 dark:via-indigo-600 dark:to-violet-600">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <p className="font-display text-sm font-semibold text-[#0C0B1D] dark:text-white">
            Loading {portfolio.settings.name}&apos;s Portfolio
          </p>
        </div>
      </div>
    );
  }

  if (route === 'admin') {
    return (
      <AdminDashboard
        portfolio={portfolio}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBackToSite={() => navigatePath('/')}
        onRefreshPortfolio={refreshPortfolio}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F6F9] text-[#0C0B1D] dark:bg-[#07080D] dark:text-slate-100">
      <div className="print:hidden">
        <Navbar
          brandName={portfolio.settings.name}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigateSection={navigateSection}
          onOpenAdmin={() => navigatePath('/admin')}
        />
      </div>

      {route === 'home' && (
        <main className="print:hidden">
          <HeroSection
            settings={portfolio.settings}
            theme={theme}
            onToggleTheme={toggleTheme}
            onHireMe={() => navigateSection('contact')}
            onViewProjects={() => navigateSection('projects')}
            onOpenCv={() => setCvOpen(true)}
            onOpenAdmin={() => navigatePath('/admin')}
          />

          <ScrollReveal>
            <AboutSkillsSection settings={portfolio.settings} skills={portfolio.skills} />
          </ScrollReveal>

          <ScrollReveal>
            <ServicesSection
              services={portfolio.services}
              onRequestService={(title) => handleInquiryPrefill(`Inquiry: ${title}`)}
            />
          </ScrollReveal>

          <ScrollReveal>
            <ProjectsSection
              projects={portfolio.projects}
              onInquireProject={(title) => handleInquiryPrefill(`Similar project to: ${title}`)}
            />
          </ScrollReveal>

          <ScrollReveal>
            <ExperienceTestimonialsSection
              experience={portfolio.experience}
              testimonials={portfolio.testimonials}
            />
          </ScrollReveal>

          <ScrollReveal>
            <ContactSection
              settings={portfolio.settings}
              prefilledSubject={prefilledSubject}
            />
          </ScrollReveal>
        </main>
      )}

      {route === 'privacy' && (
        <PrivacyPolicyView
          settings={portfolio.settings}
          onBackHome={() => navigatePath('/')}
        />
      )}

      {route === 'not-found' && (
        <NotFoundView onBackHome={() => navigatePath('/')} />
      )}

      <Footer
        settings={portfolio.settings}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigateSection={navigateSection}
        onOpenPrivacy={() => navigatePath('/privacy')}
        onOpenAdmin={() => navigatePath('/admin')}
      />

      {route === 'home' && (
        <FloatingActions whatsappNumber={portfolio.settings.whatsappNumber} />
      )}

      <CvModal
        open={cvOpen}
        onClose={() => setCvOpen(false)}
        settings={portfolio.settings}
        skills={portfolio.skills}
        experience={portfolio.experience}
      />
    </div>
  );
}
