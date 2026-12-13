import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getComponent, getReadyComponent, readyComponents } from '../registry/componentRegistry.js';
import ComponentPreview from '../components/ui/ComponentPreview.jsx';
import PropTable from '../components/docs/PropTable.jsx';
import CodeBlock from '../components/docs/CodeBlock.jsx';
import PageToc from '../components/docs/PageToc.jsx';
import SectionHeading from '../components/docs/SectionHeading.jsx';
import VariantGallery from '../components/docs/VariantGallery.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { useShellStore } from '../stores/shellStore.js';
import { paths } from '../routes.js';
import styles from './page.module.css';

export default function ComponentDocsPage() {
  const { t } = useTranslation();
  const { componentId } = useParams();
  const component = getComponent(componentId);
  const ready = getReadyComponent(componentId);
  const { resolved } = useTheme();
  const setLastView = useShellStore((state) => state.setLastView);

  useEffect(() => {
    if (ready) setLastView(ready.id, 'docs');
  }, [ready, setLastView]);

  const usage = useMemo(() => {
    if (!ready) return '';
    const output = ready.generators.css(ready.defaultConfig, resolved);
    return output.files.find((file) => file.id === 'usage')?.code || '';
  }, [ready, resolved]);

  if (!component) {
    return (
      <div className={styles.notFound}>
        <h1 className={styles.display}>{t('notInLibrary', { ns: 'documentation' })}</h1>
        <p className={styles.lede}>{t('registeredError', { ns: 'documentation' })} “{componentId}”.</p>
        <div className={styles.actions} style={{ justifyContent: 'center' }}>
          <Link to={paths.components} className={styles.primaryAction}>
            {t('backToComponents', { ns: 'documentation' })}
          </Link>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className={styles.page}>
        <Link to={paths.components} className={styles.back}>
          <ArrowLeft size={14} aria-hidden="true" />
          {t('components', { ns: 'navigation' })}
        </Link>
        <section className={styles.docsHead}>
          <div>
            <h1 className={styles.docsTitle}>{t(`names.${component.id}`, { ns: 'components', defaultValue: component.name })}</h1>
            <p className={styles.docsOverview}>{t(`descriptions.${component.id}`, { ns: 'components', defaultValue: component.description })}</p>
          </div>
          <span className={styles.soon}>{t('onTheBench', { ns: 'documentation' })}</span>
        </section>
        <div className={styles.panel}>
          <p className={styles.cardDesc}>
            {t(`names.${component.id}`, { ns: 'components', defaultValue: component.name })} {t('plannedText', { ns: 'documentation' })}
          </p>
        </div>
      </div>
    );
  }

  const index = readyComponents.findIndex((entry) => entry.id === component.id);
  const prev = readyComponents[index - 1] || null;
  const next = readyComponents[index + 1] || null;
  const hasVariants = component.sections.some((section) =>
    section.fields.some(
      (field) =>
        field.type === 'select' &&
        !field.path.includes('.') &&
        ['variant', 'size', 'tone', 'style'].includes(field.path) &&
        field.options?.length > 1,
    ),
  );

  const toc = [
    { id: 'overview', label: t('overview', { ns: 'documentation' }) },
    { id: 'preview', label: t('preview', { ns: 'common' }) },
    ...(hasVariants ? [{ id: 'variants', label: t('variants', { ns: 'documentation' }) }] : []),
    { id: 'props', label: t('props', { ns: 'documentation' }) },
    { id: 'usage', label: t('usage', { ns: 'documentation' }) },
    { id: 'notes', label: t('notes', { ns: 'documentation' }) },
  ];

  return (
    <div className={styles.page}>
      <Link to="/docs/components" className={styles.back}>
        <ArrowLeft size={14} aria-hidden="true" />
        {t('components', { ns: 'navigation' })}
      </Link>

      <div className={styles.docsLayout}>
        <article>
          <section className={styles.docsHead} id="overview">
            <div>
              <span className={styles.eyebrow}>{t(`categories.${component.category}`, { ns: 'navigation', defaultValue: component.categoryLabel })}</span>
              <h1 className={styles.docsTitle}>{t(`names.${component.id}`, { ns: 'components', defaultValue: component.name })}</h1>
              <p className={styles.docsOverview}>{t(`docs.${component.id}.overview`, { ns: 'components', defaultValue: component.docs.overview })}</p>
            </div>
            <Link to={paths.playground(component.id)} className={styles.primaryAction}>
              {t('openInPlayground', { ns: 'documentation' })}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>

          <div className={styles.panel}>
            <SectionHeading id="preview" className={styles.panelTitle}>
              {t('preview', { ns: 'common' })}
            </SectionHeading>
            <ComponentPreview
              component={component}
              config={component.defaultConfig}
              className={styles.previewMount}
            />
          </div>

          {hasVariants ? (
            <div className={styles.panel} style={{ marginTop: 28 }}>
              <SectionHeading id="variants" className={styles.panelTitle}>
                {t('variants', { ns: 'documentation' })}
              </SectionHeading>
              <VariantGallery component={component} />
            </div>
          ) : null}

          <div className={styles.twoCol} style={{ marginTop: 28 }}>
            <div className={styles.panel} style={{ marginTop: 0 }}>
              <SectionHeading id="props" className={styles.panelTitle}>
                {t('props', { ns: 'documentation' })}
              </SectionHeading>
              <PropTable props={component.docs.props} />
            </div>

            <div className={styles.panel} style={{ marginTop: 0 }}>
              <SectionHeading id="notes" className={styles.panelTitle}>
                {t('notes', { ns: 'documentation' })}
              </SectionHeading>
              <ul className={styles.notes}>
                {component.docs.notes.map((note, index) => (
                  <li key={note}>{t(`docs.${component.id}.notes.${index}`, { ns: 'components', defaultValue: note })}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className={styles.panel}>
            <SectionHeading id="usage" className={styles.panelTitle}>
              {t('usage', { ns: 'documentation' })}
            </SectionHeading>
            <CodeBlock code={usage} language="jsx" filename="usage.jsx" showLineNumbers />
          </div>

          <nav className={styles.pager}>
            {prev ? (
              <Link to={paths.componentDocs(prev.id)} className={styles.pagerLink}>
                <ArrowLeft size={14} aria-hidden="true" />
                <span>
                  <em>{t('previous', { ns: 'common' })}</em>
                  {t(`names.${prev.id}`, { ns: 'components', defaultValue: prev.name })}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={paths.componentDocs(next.id)} className={styles.pagerLink} data-next>
                <span>
                  <em>{t('next', { ns: 'common' })}</em>
                  {t(`names.${next.id}`, { ns: 'components', defaultValue: next.name })}
                </span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </article>

        <PageToc items={toc} />
      </div>
    </div>
  );
}