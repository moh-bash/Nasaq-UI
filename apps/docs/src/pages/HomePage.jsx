import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Blocks, Code2, Palette } from 'lucide-react';
import coverUrl from '../assets/cover.png';
import { readyComponents } from '../registry/componentRegistry.js';
import { paths } from '../routes.js';
import styles from './page.module.css';

export default function HomePage() {
  const { t } = useTranslation();
  const steps = [
    { icon: Palette, title: t('themeFirst', { ns: 'documentation' }), body: t('themeFirstBody', { ns: 'documentation' }) },
    { icon: Blocks, title: t('accessibleBlocks', { ns: 'documentation' }), body: t('accessibleBlocksBody', { ns: 'documentation' }) },
    { icon: Code2, title: t('exportCode', { ns: 'documentation' }), body: t('exportCodeBody', { ns: 'documentation' }) },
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
          <div className={styles.coverFrame}>
            <img
              src={coverUrl}
              alt="Nasaq UI React Components Library"
              className={styles.coverImage}
            />
          </div>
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

      <section className={styles.sectionBlock}>
        <h2 className={styles.sectionTitle}>{t('howItWorks', { ns: 'documentation' })}</h2>
        <div className={styles.grid}>
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className={styles.cardFeature}>
                <div className={styles.featureIconWrap}>
                  <Icon size={18} aria-hidden="true" />
                </div>
                <span className={styles.cardName}>{step.title}</span>
                <p className={styles.cardDesc}>{step.body}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
