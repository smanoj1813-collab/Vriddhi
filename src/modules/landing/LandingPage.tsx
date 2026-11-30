import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, CalendarDays,
  Check, CheckCheck, ChevronDown, ClipboardCheck, GraduationCap,
  Layers3, Mail, Menu, Play, ShieldCheck, Sparkles, Users, Workflow, X,
} from 'lucide-react';
import VriddhiLogo from '@/shared/components/VriddhiLogo';
import { ROLE_ICONS } from './roleIcons';
import Campus3D from '@/shared/visuals/Campus3D';
import DrilldownDialog from './DrilldownDialog';
import { AiSection, CustomizationSection, MobileViewSection, WhyVriddhiSection } from './LandingAdvantage';
import type { DrilldownSelection } from './drilldowns';
import { LANDING_ROLES, type LandingRoleId } from './roles';
import { useTranslation } from '@/shared/contexts/LanguageProvider';
import LanguageSwitcher from '@/shared/components/LanguageSwitcher';
import { contactMailtoUrl, hasContactEmail } from '@/shared/constants/contact';
import './landing.css';

const NAVIGATION = [
  { key: 'landing.nav.platform', href: '#platform' },
  { key: 'landing.nav.why', href: '#why-vriddhi' },
  { key: 'landing.nav.mobile', href: '#mobile-view' },
  { key: 'landing.nav.role', href: '#roles' },
  { key: 'landing.nav.customise', href: '#customise' },
  { key: 'landing.nav.ai', href: '#ai' },
  { key: 'landing.nav.upskilling', href: '#upskilling' },
  { key: 'landing.nav.faqs', href: '#faqs' },
  { key: 'landing.contact.navLabel', href: '#contact' },
] as const;

const QUESTIONS = [
  { q: 'landing.faq.q1', a: 'landing.faq.a1' },
  { q: 'landing.faq.q2', a: 'landing.faq.a2' },
  { q: 'landing.faq.q3', a: 'landing.faq.a3' },
  { q: 'landing.faq.q4', a: 'landing.faq.a4' },
  { q: 'landing.faq.q5', a: 'landing.faq.a5' },
  { q: 'landing.faq.q6', a: 'landing.faq.a6' },
  { q: 'landing.faq.q7', a: 'landing.faq.a7' },
  { q: 'landing.faq.q8', a: 'landing.faq.a8' },
  { q: 'landing.faq.q9', a: 'landing.faq.a9' },
] as const;

function Brand({ footer = false }: { footer?: boolean }) {
  const { t } = useTranslation();
  return (
    <Link to="/" className={`landing-brand${footer ? ' landing-brand-footer' : ''}`} aria-label={t('landing.home')}>
      <VriddhiLogo variant="horizontal" height={43} title="Vriddhi Institutions" />
    </Link>
  );
}

function LearningPreview() {
  const { t } = useTranslation();
  return (
    <div className="learning-preview" aria-hidden="true">
      <div className="learning-orbit learning-orbit-one" />
      <div className="learning-orbit learning-orbit-two" />
      <div className="learning-back-card"><Layers3 size={26} /></div>
      <div className="learning-window">
        <div className="learning-window-top">
          <span className="learning-window-icon"><GraduationCap size={21} /></span>
          <span>{t('landing.preview.space')}</span>
          <span className="learning-window-dots">•••</span>
        </div>
        <div className="learning-video"><span><Play size={25} fill="currentColor" /></span></div>
        <div className="learning-skeleton"><i /><i /></div>
        <div className="learning-lesson"><span className="lesson-check"><Check size={13} /></span><span>{t('landing.preview.lesson1')}</span><BookOpen size={15} /></div>
        <div className="learning-lesson"><span className="lesson-number">02</span><span>{t('landing.preview.lesson2')}</span><ArrowUpRight size={15} /></div>
        <div className="learning-progress"><span /></div>
        <div className="learning-progress-label"><span>{t('landing.preview.progress')}</span><Sparkles size={13} /></div>
      </div>
      <div className="learning-growth-badge"><span><Sparkles size={21} /></span><div>{t('landing.preview.growthLead')}<strong>{t('landing.preview.growthStrong')}</strong></div></div>
      <span className="learning-spark"><Sparkles size={30} strokeWidth={1.5} /></span>
    </div>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();
  const contactHref = hasContactEmail ? contactMailtoUrl(t('landing.contact.emailSubject')) : undefined;
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<LandingRoleId>('principal');
  const [drilldown, setDrilldown] = useState<DrilldownSelection | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const activeRole = LANDING_ROLES.find((role) => role.id === selectedRole)!;
  const signInLabel = t('signInLabelKey' in activeRole ? activeRole.signInLabelKey : activeRole.labelKey);

  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.getAttribute('content') ?? '';
    document.title = 'Vriddhi — A connected campus. A brighter next step.';
    description?.setAttribute('content', 'One connected platform for principals, HODs, faculty, operations, finance, and students. Simplify campus life and grow with upskill courses.');
    return () => {
      document.title = previousTitle;
      if (previousDescription !== undefined) description?.setAttribute('content', previousDescription);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  function onRoleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % LANDING_ROLES.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + LANDING_ROLES.length) % LANDING_ROLES.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = LANDING_ROLES.length - 1;
    else return;
    event.preventDefault();
    setSelectedRole(LANDING_ROLES[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="landing" id="top">
      <a className="landing-skip" href="#main-content">{t('landing.skip')}</a>
      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <Brand />
          <nav className="landing-desktop-nav" aria-label={t('landing.nav.main')}>
            {NAVIGATION.map((item) => <a key={item.href} href={item.href}>{t(item.key)}</a>)}
          </nav>
          <div className="landing-header-actions">
            <LanguageSwitcher compact className="landing-language-switcher" />
            <Link className="landing-button landing-button-small landing-button-outline" to="/login">{t('landing.signIn')} <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <button ref={menuButtonRef} className="landing-menu-toggle" type="button" aria-label={menuOpen ? t('landing.nav.close') : t('landing.nav.open')} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-navigation" className="landing-mobile-nav" aria-label={t('landing.nav.mobileLabel')}>
            {NAVIGATION.map((item) => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{t(item.key)}<ArrowUpRight size={16} aria-hidden="true" /></a>)}
            {/* On narrow screens the header bar drops the sign-in button to fit, so
                it lives here instead of disappearing. */}
            <Link className="landing-mobile-nav-signin" to="/login" onClick={() => setMenuOpen(false)}>{t('landing.signIn')}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </nav>
        )}
      </header>

      <main id="main-content">
        <section className="landing-hero" aria-labelledby="hero-heading">
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <div className="landing-eyebrow landing-hero-eyebrow"><span className="landing-status-dot" /> {t('landing.hero.eyebrow')}</div>
              <h1 id="hero-heading">{t('landing.hero.titleLead')}<br />{t('landing.hero.titleTail')} <span>{t('landing.hero.titleEmphasis')}</span></h1>
              <p className="landing-hero-description">{t('landing.hero.description')}</p>
              <div className="landing-hero-actions">
                <a className="landing-button landing-button-primary" href="#platform">{t('landing.hero.ctaPrimary')} <ArrowRight size={18} aria-hidden="true" /></a>
                <a className="landing-button landing-button-text" href="#roles">{t('landing.hero.ctaSecondary')} <ArrowUpRight size={18} aria-hidden="true" /></a>
              </div>
              <div className="landing-hero-note"><ShieldCheck size={17} aria-hidden="true" /><span>{t('landing.hero.note')}</span></div>
            </div>
            <div className="landing-hero-art landing-hero-art-3d">
              <Campus3D />
              <div className="landing-art-badge landing-art-badge-top" aria-hidden="true"><span><CheckCheck size={20} /></span><div>{t('landing.hero.badgeOneLead')}<strong>{t('landing.hero.badgeOneStrong')}</strong></div></div>
              <div className="landing-art-badge landing-art-badge-bottom" aria-hidden="true"><span><GraduationCap size={23} /></span><div>{t('landing.hero.badgeTwoLead')}<strong>{t('landing.hero.badgeTwoStrong')}</strong></div></div>
              <span className="landing-art-caption" aria-hidden="true">{t('landing.hero.caption')}</span>
            </div>
          </div>
          <div className="landing-container landing-hero-bottom"><span>{t('landing.hero.marqueeLeft')}</span><a href="#platform" aria-label={t('landing.hero.discover')}><ArrowDown size={17} aria-hidden="true" /></a><span>{t('landing.hero.marqueeRight')}</span></div>
        </section>

        <section className="landing-platform landing-section" id="platform" aria-labelledby="platform-heading">
          <div className="landing-container">
            <div className="landing-section-heading landing-split-heading">
              <div><p className="landing-eyebrow">{t('landing.platform.eyebrow')}</p><h2 id="platform-heading">{t('landing.platform.titleLead')}<br />{t('landing.platform.titleTail')}</h2></div>
              <p>{t('landing.platform.description')}</p>
            </div>
            <div className="landing-feature-grid">
              <article className="landing-feature-card">
                <span className="landing-feature-icon landing-icon-mint"><CalendarDays size={25} strokeWidth={1.7} /></span>
                <h3>{t('landing.platform.academicsTitle')}</h3>
                <p>{t('landing.platform.academicsBody')}</p>
                <div className="landing-feature-tags"><span>{t('landing.platform.academicsTag1')}</span><span>{t('landing.platform.academicsTag2')}</span><span>{t('landing.platform.academicsTag3')}</span></div>
                <button type="button" className="landing-drilldown-trigger" aria-haspopup="dialog" onClick={() => setDrilldown({ kind: 'platform', id: 'academics' })}>{t('landing.platform.academicsCta')} <ArrowRight size={16} aria-hidden="true" /></button>
              </article>
              <article className="landing-feature-card">
                <span className="landing-feature-icon landing-icon-peach"><ClipboardCheck size={25} strokeWidth={1.7} /></span>
                <h3>{t('landing.platform.assessmentsTitle')}</h3>
                <p>{t('landing.platform.assessmentsBody')}</p>
                <div className="landing-feature-tags"><span>{t('landing.platform.assessmentsTag1')}</span><span>{t('landing.platform.assessmentsTag2')}</span><span>{t('landing.platform.assessmentsTag3')}</span></div>
                <button type="button" className="landing-drilldown-trigger" aria-haspopup="dialog" onClick={() => setDrilldown({ kind: 'platform', id: 'assessments' })}>{t('landing.platform.assessmentsCta')} <ArrowRight size={16} aria-hidden="true" /></button>
              </article>
              <article className="landing-feature-card">
                <span className="landing-feature-icon landing-icon-lilac"><Workflow size={25} strokeWidth={1.7} /></span>
                <h3>{t('landing.platform.operationsTitle')}</h3>
                <p>{t('landing.platform.operationsBody')}</p>
                <div className="landing-feature-tags"><span>{t('landing.platform.operationsTag1')}</span><span>{t('landing.platform.operationsTag2')}</span><span>{t('landing.platform.operationsTag3')}</span></div>
                <button type="button" className="landing-drilldown-trigger" aria-haspopup="dialog" onClick={() => setDrilldown({ kind: 'platform', id: 'campus-operations' })}>{t('landing.platform.operationsCta')} <ArrowRight size={16} aria-hidden="true" /></button>
              </article>
            </div>
          </div>
        </section>

        <WhyVriddhiSection />
        <MobileViewSection />

        <section className="landing-roles landing-section" id="roles" aria-labelledby="roles-heading">
          <div className="landing-container">
            <div className="landing-section-heading landing-centered-heading">
              <p className="landing-eyebrow">{t('landing.roles.eyebrow')}</p>
              <h2 id="roles-heading">{t('landing.roles.title')}</h2>
              <p>{t('landing.roles.description')}</p>
            </div>
            <ol className="landing-entry-steps" aria-label={t('landing.roles.stepsLabel')}>
              <li><span>1</span><strong>{t('landing.roles.step1')}</strong></li>
              <li><span>2</span><strong>{t('landing.roles.step2')}</strong></li>
              <li><span>3</span><strong>{t('landing.roles.step3')}</strong></li>
            </ol>
            <div className="landing-role-tabs" role="tablist" aria-label={t('landing.roles.tabsLabel')}>
              {LANDING_ROLES.map((role, index) => {
                const Icon = ROLE_ICONS[role.id];
                const selected = selectedRole === role.id;
                return (
                  <button key={role.id} ref={(node) => { tabRefs.current[index] = node; }} id={`role-tab-${role.id}`} type="button" role="tab" aria-selected={selected} aria-controls="role-panel" tabIndex={selected ? 0 : -1} className={`landing-role-tab${selected ? ' is-selected' : ''}`} onClick={() => setSelectedRole(role.id)} onKeyDown={(event) => onRoleKeyDown(event, index)}>
                    <span className="landing-role-icon"><Icon size={25} strokeWidth={1.65} /></span>
                    <strong>{t(role.labelKey)}</strong><span className="landing-role-tagline">{t(role.taglineKey)}</span>
                    <ArrowUpRight className="landing-role-tab-arrow" size={15} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <div className="landing-role-panel" id="role-panel" role="tabpanel" aria-labelledby={`role-tab-${selectedRole}`} tabIndex={0}>
              <div className="landing-role-panel-copy" key={selectedRole}>
                <span className="landing-role-panel-label">{t('landing.roles.panelLabel')}</span>
                <h3>{t(activeRole.headingKey)}</h3>
                <p>{t(activeRole.descriptionKey)}</p>
                <ul>{activeRole.featureKeys.map((featureKey) => <li key={featureKey}><Check size={15} aria-hidden="true" />{t(featureKey)}</li>)}</ul>
              </div>
              <div className="landing-role-panel-action">
                <Link className="landing-button landing-button-primary" to={activeRole.loginPath}>{t('landing.roles.signInAs', { role: signInLabel })} <ArrowRight size={17} aria-hidden="true" /></Link>
                <button type="button" className="landing-role-explore" aria-haspopup="dialog" aria-label={t('landing.roles.exploreLabel', { role: t(activeRole.labelKey) })} onClick={() => setDrilldown({ kind: 'role', id: selectedRole })}>{t('landing.roles.explore')} <ArrowRight size={15} aria-hidden="true" /></button>
                <span>{t('landing.roles.managed')}</span>
              </div>
            </div>
            <p className="landing-roles-note"><Users size={16} aria-hidden="true" /> {t('landing.roles.note')}</p>
          </div>
        </section>

        <CustomizationSection />
        <AiSection />

        <section className="landing-upskilling landing-section" id="upskilling" aria-labelledby="upskilling-heading">
          <div className="landing-container">
            <div className="landing-upskill-panel">
              <div className="landing-upskill-copy">
                <span className="landing-upskill-badge"><Sparkles size={14} aria-hidden="true" /> {t('landing.upskill.badge')}</span>
                <h2 id="upskilling-heading">{t('landing.upskill.titleLead')}<br /><span>{t('landing.upskill.titleEmphasis')}</span></h2>
                <p>{t('landing.upskill.description')}</p>
                <div className="landing-upskill-features"><span><Check size={15} /> {t('landing.upskill.feature1')}</span><span><Check size={15} /> {t('landing.upskill.feature2')}</span><span><Check size={15} /> {t('landing.upskill.feature3')}</span></div>
                <div className="landing-upskill-actions">
                  <Link className="landing-button landing-button-light" to="/student/login?next=courses">{t('landing.upskill.cta')} <ArrowUpRight size={18} aria-hidden="true" /></Link>
                  <button type="button" className="landing-drilldown-trigger landing-drilldown-trigger-light" aria-haspopup="dialog" onClick={() => setDrilldown({ kind: 'upskilling' })}>{t('landing.upskill.ctaSecondary')} <ArrowRight size={16} aria-hidden="true" /></button>
                </div>
                <span className="landing-upskill-note">{t('landing.upskill.note')}</span>
              </div>
              <LearningPreview />
            </div>
          </div>
        </section>

        <section className="landing-faq landing-section" id="faqs" aria-labelledby="faq-heading">
          <div className="landing-container landing-faq-grid">
            <div className="landing-section-heading"><p className="landing-eyebrow">{t('landing.faq.eyebrow')}</p><h2 id="faq-heading">{t('landing.faq.titleLead')}<br />{t('landing.faq.titleTail')}</h2><p>{t('landing.faq.intro')}</p></div>
            <div className="landing-faq-list">
              {QUESTIONS.map((item) => <details key={item.q} className="landing-faq-item"><summary>{t(item.q)}<ChevronDown size={19} aria-hidden="true" /></summary><p>{t(item.a)}</p></details>)}
            </div>
          </div>
        </section>

        <section className="landing-contact landing-section" id="contact" aria-labelledby="contact-heading">
          <div className="landing-container landing-contact-inner">
            <div className="landing-section-heading">
              <p className="landing-eyebrow">{t('landing.contact.eyebrow')}</p>
              <h2 id="contact-heading">{t('landing.contact.title')}</h2>
              <p>{t('landing.contact.description')}</p>
            </div>
            <div className="landing-contact-actions">
              {contactHref ? (
                <a className="landing-button landing-button-primary" href={contactHref}>
                  <Mail size={17} aria-hidden="true" /> {t('landing.contact.emailLabel')}
                </a>
              ) : (
                // No address configured yet: state that plainly instead of
                // shipping a mailto with no recipient.
                <p className="landing-contact-pending">{t('landing.contact.emailPending')}</p>
              )}
              <p className="landing-contact-faq">{t('landing.contact.faqPrompt')} <a href="#faqs">{t('landing.contact.faqLink')}</a></p>
            </div>
          </div>
        </section>

        <section className="landing-closing" aria-labelledby="closing-heading">
          <div className="landing-container landing-closing-inner"><div><span className="landing-eyebrow">{t('landing.closing.eyebrow')}</span><h2 id="closing-heading">{t('landing.closing.titleLead')}<br />{t('landing.closing.titleTail')}</h2></div><a className="landing-button landing-button-primary" href="#roles">{t('landing.closing.cta')} <ArrowUpRight size={18} aria-hidden="true" /></a><GraduationCap className="landing-closing-decoration" size={220} strokeWidth={0.65} aria-hidden="true" /></div>
        </section>
      </main>

      <footer className="landing-footer"><div className="landing-container landing-footer-main"><div><Brand footer /><p>{t('landing.footer.tagline')}</p></div><nav aria-label={t('landing.nav.footer')}>{NAVIGATION.map((item) => <a key={item.href} href={item.href}>{t(item.key)}</a>)}</nav><a className="landing-back-top" href="#top">{t('landing.backToTop')} <ArrowUpRight size={16} aria-hidden="true" /></a></div><div className="landing-container landing-footer-bottom"><span>{t('landing.footer.rights', { year: new Date().getFullYear() })}</span><span>{t('landing.footer.built')}</span></div></footer>
      {drilldown && <DrilldownDialog selection={drilldown} onClose={() => setDrilldown(null)} />}
    </div>
  );
}
