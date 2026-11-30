import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight, BookOpen, BrainCircuit, CalendarDays, Check,
  ClipboardCheck, GraduationCap, Languages, Palette, ShieldCheck, Smartphone,
  Sparkles, Users, Wallet, Workflow,
} from 'lucide-react';
import { useTranslation } from '@/shared/contexts/LanguageProvider';
import type { TranslationKey } from '@/shared/i18n/translations';

const COMPARISON_ROWS = [1, 2, 3, 4, 5].map((n) => ({
  moment: `landing.why.row${n}Moment`,
  without: `landing.why.row${n}Without`,
  with: `landing.why.row${n}With`,
})) as { moment: TranslationKey; without: TranslationKey; with: TranslationKey }[];

const SPECIAL_POINTS = [
  { icon: Workflow, titleKey: 'landing.why.point1Title', bodyKey: 'landing.why.point1Body' },
  { icon: ShieldCheck, titleKey: 'landing.why.point2Title', bodyKey: 'landing.why.point2Body' },
  { icon: Palette, titleKey: 'landing.why.point3Title', bodyKey: 'landing.why.point3Body' },
] as const satisfies readonly { icon: typeof Workflow; titleKey: TranslationKey; bodyKey: TranslationKey }[];

function EffortGraph() {
  const { t } = useTranslation();
  const titleId = useId();
  const descId = useId();

  return (
    <figure className="landing-graph-card">
      <div className="landing-graph-top">
        <div>
          <h3>{t('landing.graph.title')}</h3>
          <p>{t('landing.graph.subtitle')}</p>
        </div>
      </div>
      <p className="landing-graph-y-label">{t('landing.graph.yLabel')}</p>
      <svg className="landing-graph" viewBox="0 0 640 200" preserveAspectRatio="none" role="img" aria-labelledby={titleId} aria-describedby={descId}>
        <title id={titleId}>{t('landing.graph.svgTitle')}</title>
        <desc id={descId}>
          {t('landing.graph.svgDesc')}
        </desc>
        <g className="landing-graph-grid" aria-hidden="true">
          <line x1="8" y1="15" x2="632" y2="15" vectorEffect="non-scaling-stroke" />
          <line x1="8" y1="60" x2="632" y2="60" vectorEffect="non-scaling-stroke" />
          <line x1="8" y1="105" x2="632" y2="105" vectorEffect="non-scaling-stroke" />
          <line x1="8" y1="150" x2="632" y2="150" vectorEffect="non-scaling-stroke" />
          <line x1="8" y1="185" x2="632" y2="185" vectorEffect="non-scaling-stroke" />
        </g>
        <path className="landing-graph-line landing-graph-line-without" vectorEffect="non-scaling-stroke" d="M8 62 C62 40 102 74 156 58 S242 12 294 36 S382 6 430 28 S540 14 632 40" />
        <path className="landing-graph-line landing-graph-line-with" vectorEffect="non-scaling-stroke" d="M8 138 C72 130 112 120 166 116 S252 102 304 98 S392 88 440 82 S540 74 632 68" />
      </svg>
      <div className="landing-graph-xlabels" aria-hidden="true">
        <span>{t('landing.graph.start')}</span><span>{t('landing.graph.classes')}</span><span>{t('landing.graph.tests')}</span><span>{t('landing.graph.results')}</span><span>{t('landing.graph.review')}</span>
      </div>
      <div className="landing-graph-scale" aria-hidden="true"><span>{t('landing.graph.less')}</span><span>{t('landing.graph.semester')}</span></div>
      <div className="landing-graph-legend">
        <span><i className="legend-without" aria-hidden="true" />{t('landing.why.withoutLabel')}</span>
        <span><i className="legend-with" aria-hidden="true" />{t('landing.graph.legendWith')}</span>
      </div>
      <figcaption>{t('landing.graph.caption')}</figcaption>
    </figure>
  );
}

export function WhyVriddhiSection() {
  const { t } = useTranslation();
  return (
    <section className="landing-why landing-section" id="why-vriddhi" aria-labelledby="why-heading">
      <div className="landing-container">
        <div className="landing-section-heading landing-centered-heading">
          <p className="landing-eyebrow">{t('landing.why.eyebrow')}</p>
          <h2 id="why-heading">{t('landing.why.titleLead')}<br />{t('landing.why.titleTail')}</h2>
          <p>{t('landing.why.description')}</p>
        </div>

        <div className="landing-comparison" role="group" aria-label={t('landing.why.comparisonLabel')}>
          {COMPARISON_ROWS.map((row) => (
            <article key={row.moment} className="landing-comparison-row">
              <h3>{t(row.moment)}</h3>
              <div className="landing-comparison-cell is-without">
                <span className="landing-comparison-label">{t('landing.why.withoutLabel')}</span>
                <p>{t(row.without)}</p>
              </div>
              <div className="landing-comparison-cell is-with">
                <span className="landing-comparison-label"><Check size={14} aria-hidden="true" />{t('landing.why.withLabel')}</span>
                <p>{t(row.with)}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="landing-comparison-note">{t('landing.why.note')}</p>

        <EffortGraph />

        <div className="landing-special-grid">
          {SPECIAL_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <article key={point.titleKey} className="landing-special-card">
                <span className="landing-feature-icon landing-icon-mint"><Icon size={23} strokeWidth={1.7} /></span>
                <h3>{t(point.titleKey)}</h3>
                <p>{t(point.bodyKey)}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const MOBILE_TABS = [
  { id: 'today', labelKey: 'landing.mobile.tabToday' },
  { id: 'learn', labelKey: 'landing.mobile.tabLearn' },
  { id: 'campus', labelKey: 'landing.mobile.tabCampus' },
] as const satisfies readonly { id: string; labelKey: TranslationKey }[];

type MobileTab = (typeof MOBILE_TABS)[number]['id'];

const MOBILE_CARDS: Record<MobileTab, { titleKey: TranslationKey; bodyKey: TranslationKey; icon: typeof CalendarDays }[]> = {
  today: [
    { titleKey: 'landing.mobile.today1Title', bodyKey: 'landing.mobile.today1Body', icon: CalendarDays },
    { titleKey: 'landing.mobile.today2Title', bodyKey: 'landing.mobile.today2Body', icon: ClipboardCheck },
    { titleKey: 'landing.mobile.today3Title', bodyKey: 'landing.mobile.today3Body', icon: BookOpen },
  ],
  learn: [
    { titleKey: 'landing.mobile.learn1Title', bodyKey: 'landing.mobile.learn1Body', icon: GraduationCap },
    { titleKey: 'landing.mobile.learn2Title', bodyKey: 'landing.mobile.learn2Body', icon: Sparkles },
    { titleKey: 'landing.mobile.learn3Title', bodyKey: 'landing.mobile.learn3Body', icon: BookOpen },
  ],
  campus: [
    { titleKey: 'landing.mobile.campus1Title', bodyKey: 'landing.mobile.campus1Body', icon: Wallet },
    { titleKey: 'landing.mobile.campus2Title', bodyKey: 'landing.mobile.campus2Body', icon: BookOpen },
    { titleKey: 'landing.mobile.campus3Title', bodyKey: 'landing.mobile.campus3Body', icon: Users },
  ],
};

export function MobileViewSection() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<MobileTab>('today');
  const cardsId = useId();
  const cards = MOBILE_CARDS[tab];

  return (
    <section className="landing-mobile-view landing-section" id="mobile-view" aria-labelledby="mobile-view-heading">
      <div className="landing-container landing-mobile-view-grid">
        <div className="landing-section-heading">
          <p className="landing-eyebrow">{t('landing.mobile.eyebrow')}</p>
          <h2 id="mobile-view-heading">{t('landing.mobile.titleLead')}<br />{t('landing.mobile.titleTail')}</h2>
          <p>{t('landing.mobile.description')}</p>
          <ul className="landing-mobile-points">
            <li><Check size={16} aria-hidden="true" />{t('landing.mobile.point1')}</li>
            <li><Check size={16} aria-hidden="true" />{t('landing.mobile.point2')}</li>
            <li><Check size={16} aria-hidden="true" />{t('landing.mobile.point3')}</li>
          </ul>
          <Link className="landing-button landing-button-primary" to="/student/login">{t('landing.mobile.cta')} <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>

        <div className="landing-phone-stage">
          <div className="landing-phone" role="group" aria-label={t('landing.mobile.groupLabel')}>
            <div className="landing-phone-notch" aria-hidden="true" />
            <div className="landing-phone-screen">
              <div className="landing-phone-header">
                <span className="landing-phone-logo">V</span>
                <div><strong>Vriddhi</strong><span>{t('landing.mobile.studentWorkspace')}</span></div>
                <Smartphone size={17} aria-hidden="true" />
              </div>
              <div className="landing-phone-tabs" role="group" aria-label={t('landing.mobile.tabsLabel')}>
                {MOBILE_TABS.map((item) => (
                  <button key={item.id} type="button" aria-pressed={tab === item.id} aria-controls={cardsId} onClick={() => setTab(item.id)}>{t(item.labelKey)}</button>
                ))}
              </div>
              <div className="landing-phone-cards" id={cardsId} aria-live="polite" aria-atomic="true">
                {cards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.titleKey} className="landing-phone-card">
                      <span><Icon size={17} aria-hidden="true" /></span>
                      <div><strong>{t(card.titleKey)}</strong><p>{t(card.bodyKey)}</p></div>
                    </div>
                  );
                })}
              </div>
              <div className="landing-phone-footer" aria-hidden="true">{t('landing.mobile.preview')}</div>
            </div>
          </div>
          <p className="landing-phone-note">{t('landing.mobile.note')}</p>
        </div>
      </div>
    </section>
  );
}

const ACCENTS = [
  // The deeper brand teal keeps small white preview text readable (AA).
  { id: 'teal', labelKey: 'landing.custom.accentTeal', value: '#0f766e' },
  { id: 'indigo', labelKey: 'landing.custom.accentIndigo', value: '#4f46e5' },
  { id: 'amber', labelKey: 'landing.custom.accentAmber', value: '#b45309' },
  { id: 'rose', labelKey: 'landing.custom.accentRose', value: '#be123c' },
] as const;

const DEFAULT_COLLEGE_NAME = 'Your college';

export function CustomizationSection() {
  const { t } = useTranslation();
  const [accent, setAccent] = useState<(typeof ACCENTS)[number]['value']>('#0f766e');
  // The field starts empty so the translated placeholder shows; anything typed
  // is the college's own name and is never translated.
  const [collegeName, setCollegeName] = useState('');
  const previewName = collegeName.trim() || t('landing.custom.namePlaceholder');

  return (
    <section className="landing-custom landing-section" id="customise" aria-labelledby="custom-heading">
      <div className="landing-container landing-custom-grid">
        <div className="landing-section-heading">
          <p className="landing-eyebrow">{t('landing.custom.eyebrow')}</p>
          <h2 id="custom-heading">{t('landing.custom.titleLead')}<br />{t('landing.custom.titleTail')}</h2>
          <p>{t('landing.custom.description')}</p>
          <div className="landing-custom-options">
            <div><Palette size={19} aria-hidden="true" /><span><strong>{t('landing.custom.identityTitle')}</strong>{t('landing.custom.identityBody')}</span></div>
            <div><ShieldCheck size={19} aria-hidden="true" /><span><strong>{t('landing.custom.accessTitle')}</strong>{t('landing.custom.accessBody')}</span></div>
            <div><Workflow size={19} aria-hidden="true" /><span><strong>{t('landing.custom.rulesTitle')}</strong>{t('landing.custom.rulesBody')}</span></div>
            <div><Languages size={19} aria-hidden="true" /><span><strong>{t('landing.custom.languageTitle')}</strong>{t('landing.custom.languageBody')}</span></div>
          </div>
        </div>

        <div className="landing-custom-preview-card">
          <div className="landing-custom-controls">
            <label htmlFor="college-preview-name">{t('landing.custom.nameLabel')}</label>
            <input id="college-preview-name" type="text" value={collegeName} maxLength={32} onChange={(event) => setCollegeName(event.target.value)} placeholder={t('landing.custom.namePlaceholder')} />
            <span className="landing-custom-swatch-label" id="accent-label">{t('landing.custom.accentLabel')}</span>
            <div className="landing-custom-swatches" role="group" aria-labelledby="accent-label">
              {ACCENTS.map((item) => (
                <button key={item.id} type="button" aria-label={t('landing.custom.accentAria', { accent: t(item.labelKey) })} aria-pressed={accent === item.value} style={{ background: item.value }} onClick={() => setAccent(item.value)} />
              ))}
            </div>
          </div>
          <div className="landing-custom-preview" style={{ borderTopColor: accent }}>
            <div className="landing-custom-preview-header" style={{ background: accent }}>
              <span className="landing-custom-preview-logo" aria-hidden="true">{previewName.slice(0, 1).toUpperCase()}</span>
              <div><strong>{previewName}</strong><span>{t('landing.custom.previewConnected')}</span></div>
            </div>
            <div className="landing-custom-preview-body">
              <div className="landing-custom-preview-row"><span style={{ background: accent }} /><div><strong>{t('landing.custom.welcomeTitle')}</strong><p>{t('landing.custom.welcomeBody')}</p></div></div>
              <div className="landing-custom-preview-row"><span style={{ background: accent }} /><div><strong>{t('landing.custom.todayTitle')}</strong><p>{t('landing.custom.todayBody')}</p></div></div>
            </div>
          </div>
          <p className="landing-custom-note">{t('landing.custom.note')}</p>
        </div>
      </div>
    </section>
  );
}

const AI_HELP = [
  { icon: BrainCircuit, titleKey: 'landing.ai.card1Title', bodyKey: 'landing.ai.card1Body' },
  { icon: ClipboardCheck, titleKey: 'landing.ai.card2Title', bodyKey: 'landing.ai.card2Body' },
  { icon: Languages, titleKey: 'landing.ai.card3Title', bodyKey: 'landing.ai.card3Body' },
] as const satisfies readonly { icon: typeof BrainCircuit; titleKey: TranslationKey; bodyKey: TranslationKey }[];

export function AiSection() {
  const { t } = useTranslation();
  return (
    <section className="landing-ai landing-section" id="ai" aria-labelledby="ai-heading">
      <div className="landing-container">
        <div className="landing-section-heading landing-centered-heading">
          <p className="landing-eyebrow">{t('landing.ai.eyebrow')}</p>
          <h2 id="ai-heading">{t('landing.ai.titleLead')}<br />{t('landing.ai.titleTail')}</h2>
          <p>{t('landing.ai.description')}</p>
        </div>
        <div className="landing-ai-grid">
          {AI_HELP.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.titleKey} className="landing-ai-card">
                <span className="landing-feature-icon landing-icon-peach"><Icon size={23} strokeWidth={1.7} /></span>
                <h3>{t(item.titleKey)}</h3>
                <p>{t(item.bodyKey)}</p>
              </article>
            );
          })}
        </div>
        <ol className="landing-ai-flow" aria-label={t('landing.ai.flowLabel')}>
          <li>{t('landing.ai.flowAsk')}</li>
          <li>{t('landing.ai.flowDraft')}</li>
          <li className="is-human">{t('landing.ai.flowReview')}</li>
          <li>{t('landing.ai.flowUse')}</li>
        </ol>
        <p className="landing-ai-note"><ShieldCheck size={16} aria-hidden="true" />{t('landing.ai.note')}</p>
      </div>
    </section>
  );
}
