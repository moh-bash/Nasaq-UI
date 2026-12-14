import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Blocks, Code2, Palette, Accessibility, WandSparkles, Braces } from 'lucide-react';
import { Button, Tabs } from 'nasaq-react';
import { readyComponents } from '../registry/componentRegistry.js';
import { paths } from '../routes.js';
import styles from './page.module.css';

export default function HomePage() {
  const { t } = useTranslation();
  const steps = [
    { icon: Accessibility, title: t('accessibleBlocks', { ns: 'documentation' }), body: t('accessibleBlocksBody', { ns: 'documentation' }) },
    { icon: WandSparkles, title: 'Multiple visual styles', body: 'Shape components as modern, glass, soft, candy, minimal, casual, brutalist or gradient.' },
    { icon: Palette, title: t('themeFirst', { ns: 'documentation' }), body: t('themeFirstBody', { ns: 'documentation' }) },
    { icon: Blocks, title: 'Live component playground', body: 'Tune every property, preview instantly, and share an exact design configuration.' },
    { icon: Braces, title: t('exportCode', { ns: 'documentation' }), body: t('exportCodeBody', { ns: 'documentation' }) },
    { icon: Code2, title: 'Developer-friendly API', body: 'Predictable props, isolated styles, typed exports, and CSS or Tailwind output.' },
  ];
  const componentName = (component) => t(`names.${component.id}`, { ns: 'components', defaultValue: component.name });
  const componentDescription = (component) => t(`descriptions.${component.id}`, { ns: 'components', defaultValue: component.description });
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.kickerRow}>
            <span className={styles.eyebrow}>Nasaq UI</span>
            <span className={styles.pill}>{t('heroKicker', { ns: 'documentation' })}</span>
          </div>
          <h1 className={styles.display}>{t('heroTitle', { ns: 'documentation' })}</h1>
          <p className={styles.lede}>
            {t('heroBody', { ns: 'documentation' })}
          </p>
          <div className={styles.actions}>
            <Link to={paths.docs} className={styles.primaryAction}>
              {t('getStarted', { ns: 'documentation' })}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to={paths.playground('accordion')} className={styles.secondaryAction}>
              {t('openPlayground', { ns: 'documentation' })}
            </Link>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.showcase} aria-label="Live component preview">
            <div className={styles.showcaseTop}>
              <span className={styles.windowDots} aria-hidden="true"><i /><i /><i /></span>
              <span>Component preview</span>
              <span className={styles.liveBadge}>Live</span>
            </div>
            <div className={styles.showcaseBody}>
              <Tabs
                items={[
                  { id: 'overview', label: 'Overview', content: <div className={styles.previewStack}><span className={styles.previewLabel}>Build with Nasaq</span><div className={styles.previewActions}><Button variant="primary">Get started</Button><Button variant="outline">Preview</Button></div></div> },
                  { id: 'states', label: 'States', content: <div className={styles.previewStack}><span className={styles.previewLabel}>Every state considered</span><div className={styles.previewActions}><Button variant="primary" loading>Loading</Button><Button variant="secondary" disabled>Disabled</Button></div></div> },
                ]}
                defaultActiveId="overview"
                variant="pill"
              />
            </div>
          </div>
        </div>
      </section>

      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionKicker}>Design system</span>
            <h2 className={styles.sectionTitle}>Built for serious product work</h2>
          </div>
          <p>Accessible foundations, flexible identity, and exports that stay in sync.</p>
        </div>
        <div className={styles.featureGrid}>
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <article key={step.title} className={styles.cardFeature}>
                <div className={styles.featureIconWrap}><Icon size={18} aria-hidden="true" /></div>
                <span className={styles.cardName}>{step.title}</span>
                <p className={styles.cardDesc}>{step.body}</p>
              </article>
            );
          })}
          </div>
      </section>

      <section className={styles.sectionBlock}>
        <h2 className={styles.sectionTitle}>
          {t('inTheKit', { ns: 'documentation' })}
          <span className={styles.sectionNote}>{readyComponents.length} {t('ready', { ns: 'common' })}</span>
        </h2>
        <div className={styles.grid}>
          {readyComponents.map((component) => (
            <Link key={component.id} to={paths.componentDocs(component.id)} className={styles.card}>
              <div className={styles.cardHead}>
                <span className={styles.cardName}>{componentName(component)}</span>
                <span className={styles.cardCategory}>{t(`categories.${component.category}`, { ns: 'navigation', defaultValue: component.categoryLabel })}</span>
              </div>
              <p className={styles.cardDesc}>{componentDescription(component)}</p>
              <div className={styles.tags}>
                {component.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className={styles.tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}
