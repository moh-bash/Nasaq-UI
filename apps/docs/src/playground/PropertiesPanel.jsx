import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { getPath } from '../utils/validateConfig.js';
import { makeItemId } from '../utils/ids.js';
import { useTheme } from '../hooks/useTheme.js';
import { PropertyControl, Switch } from './PropertyControl.jsx';
import ThemeEditor from './ThemeEditor.jsx';
import controls from './controls.module.css';
import styles from './PropertiesPanel.module.css';

const OPEN_BY_DEFAULT = new Set(['content', 'appearance', 'colors']);

function fieldVisible(field, config) {
  if (field.dependsOn) return Boolean(getPath(config, field.dependsOn));
  if (field.dependsOnValue) {
    return field.dependsOnValue.values.includes(getPath(config, field.dependsOnValue.path));
  }
  return true;
}

function sameValue(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function ItemsEditor({ items, onChange, itemType = 'accordion' }) {
  const { t } = useTranslation();
  const isTabs = itemType === 'tabs';
  const update = (index, patch) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const move = (index, direction) => {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const remove = (index) => onChange(items.filter((_, i) => i !== index));
  const add = () =>
    onChange([
      ...items,
      isTabs
        ? { id: makeItemId('tab'), label: 'New tab', content: 'Add tab content here.', disabled: false }
        : { id: makeItemId('item'), question: 'New question', answer: 'Write the answer here.', disabled: false },
    ]);

  return (
    <div className={styles.items}>
      {items.length === 0 ? (
        <p className={styles.emptyNote}>{t('noItems', { ns: 'playground' })}</p>
      ) : null}

      {items.map((item, index) => (
        <div className={styles.itemCard} key={item.id}>
          <div className={styles.itemTop}>
            <span className={styles.itemIndex}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.itemSpacer} />
            <button
              type="button"
              className={styles.miniBtn}
              onClick={() => move(index, -1)}
              disabled={index === 0}
              aria-label={`Move item ${index + 1} up`}
            >
              <ArrowUp size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.miniBtn}
              onClick={() => move(index, 1)}
              disabled={index === items.length - 1}
              aria-label={`Move item ${index + 1} down`}
            >
              <ArrowDown size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.miniBtn}
              onClick={() => remove(index)}
              aria-label={`Delete item ${index + 1}`}
            >
              <Trash2 size={13} aria-hidden="true" />
            </button>
          </div>

          <input
            className={controls.textInput}
            name={`item-label-${item.id}`}
            value={isTabs ? item.label : item.question}
            aria-label={`${isTabs ? 'Label' : 'Question'} ${index + 1}`}
            onChange={(event) => update(index, isTabs ? { label: event.target.value } : { question: event.target.value })}
          />
          <textarea
            className={controls.textarea}
            name={`item-content-${item.id}`}
            rows={3}
            value={isTabs ? item.content : item.answer}
            aria-label={`${isTabs ? 'Content' : 'Answer'} ${index + 1}`}
            onChange={(event) => update(index, isTabs ? { content: event.target.value } : { answer: event.target.value })}
          />
          <div className={styles.smallField}>
            <Switch
              checked={item.disabled}
              onChange={(next) => update(index, { disabled: next })}
              hideState
              label={`Disable item ${index + 1}`}
            />
            <span className={styles.smallLabel}>{t('disabled', { ns: 'playground' })}</span>
          </div>
        </div>
      ))}

      <button type="button" className={styles.addBtn} onClick={add}>
        <Plus size={13} aria-hidden="true" />
        {t('addItem', { ns: 'playground' })}
      </button>
    </div>
  );
}

function CollapsibleSection({ section, config, open, onToggle, onReset, modified, controlProps, onItemsChange }) {
  const { t } = useTranslation();
  const sectionLabel = t(section.id, { ns: 'playground', defaultValue: section.label });
  return (
    <section className={styles.section} data-modified={modified ? 'true' : undefined}>
      <div className={styles.sectionHead}>
        <button
          type="button"
          className={styles.sectionToggle}
          aria-expanded={open}
          onClick={onToggle}
        >
          <ChevronRight size={14} className={styles.chevron} data-open={open} aria-hidden="true" />
          <span className={styles.sectionTitle}>{sectionLabel}</span>
          {modified ? (
            <span
              className={styles.modifiedDot}
              title={`${section.label} differs from the defaults`}
              aria-label="Modified"
            />
          ) : null}
        </button>
        {modified ? (
          <button
            type="button"
            className={styles.resetBtn}
            title={`Reset ${section.label.toLowerCase()} to defaults`}
            aria-label={`Reset ${section.label.toLowerCase()} to defaults`}
            onClick={onReset}
          >
            <RotateCcw size={12} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {open ? (
        <div className={styles.sectionBody}>
          {section.fields.map((field) => {
            if (!fieldVisible(field, config)) return null;
            if (field.type === 'items') {
              return (
                <div key={field.path} style={{ paddingTop: 6 }}>
                  <ItemsEditor
                    items={config.content?.items || []}
                    itemType={field.itemType}
                    onChange={onItemsChange}
                  />
                </div>
              );
            }
            return (
              <PropertyControl
                key={field.path}
                field={field}
                value={getPath(config, field.path)}
                resolvedTheme={controlProps.resolvedTheme}
                config={config}
                onChange={(value) => controlProps.onChange(field.path, value, field.label)}
              />
            );
          })}
        </div>
      ) : null}
    </section>
  );
}

export default function PropertiesPanel({ component, config, onChange, onItemsChange, onResetSection, modal = false }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState('component');
  const [query, setQuery] = useState('');
  const [openSections, setOpenSections] = useState(() =>
    Object.fromEntries(component.sections.map((section) => [section.id, OPEN_BY_DEFAULT.has(section.id)])),
  );
  const { theme, resolved, setMode, setToken, resetToken, resetTheme } = useTheme();

  const controlProps = { onChange, resolvedTheme: resolved };
  const search = query.trim().toLowerCase();

  const sections = useMemo(
    () =>
      component.sections
        .map((section) => {
          if (!search) return section;
          const labelMatch = section.label.toLowerCase().includes(search);
          const fields = section.fields.filter((field) => field.label.toLowerCase().includes(search));
          if (!labelMatch && fields.length === 0) return null;
          return { ...section, fields: labelMatch ? section.fields : fields };
        })
        .filter(Boolean),
    [component.sections, search],
  );

  const modifiedSections = useMemo(
    () =>
      new Set(
        component.sections
          .filter((section) => !sameValue(config[section.id], component.defaultConfig[section.id]))
          .map((section) => section.id),
      ),
    [component, config],
  );

  const allOpen = component.sections.every((section) => openSections[section.id]);
  const toggleAll = () => {
    const next = Object.fromEntries(component.sections.map((section) => [section.id, !allOpen]));
    setOpenSections(next);
  };

  return (
    <aside
      className={styles.panel}
      id="properties-inspector"
      aria-label={t('propertiesInspector', { ns: 'playground' })}
      role={modal ? 'dialog' : undefined}
      aria-modal={modal ? 'true' : undefined}
    >
      <div className={styles.head}>
        <div className={styles.tabs} role="tablist" aria-label={t('inspectorMode', { ns: 'playground' })}>
          <button
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={tab === 'component'}
            id="inspector-tab-component"
            aria-controls="inspector-panel"
            onClick={() => setTab('component')}
          >
            {t('component', { ns: 'playground' })}
          </button>
          <button
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={tab === 'theme'}
            id="inspector-tab-theme"
            aria-controls="inspector-panel"
            onClick={() => setTab('theme')}
          >
            {t('theme', { ns: 'playground' })}
          </button>
        </div>
      </div>

      {tab === 'component' ? (
        <div className={styles.filterBar}>
          <label className={styles.search}>
            <Search size={13} aria-hidden="true" />
            <input
              type="search"
              value={query}
              placeholder={t('findProperty', { ns: 'playground' })}
              aria-label={t('findPropertyLabel', { ns: 'playground' })}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button type="button" aria-label={t('clearPropertySearch', { ns: 'playground' })} onClick={() => setQuery('')}>
                <X size={12} aria-hidden="true" />
              </button>
            ) : null}
          </label>
          <button
            type="button"
            className={styles.collapseBtn}
            onClick={toggleAll}
            aria-label={allOpen ? t('collapseAll', { ns: 'playground' }) : t('expandAll', { ns: 'playground' })}
            title={allOpen ? t('collapseAll', { ns: 'playground' }) : t('expandAll', { ns: 'playground' })}
          >
            {allOpen ? <ChevronsDownUp size={14} aria-hidden="true" /> : <ChevronsUpDown size={14} aria-hidden="true" />}
          </button>
        </div>
      ) : null}

      <div className={styles.body} id="inspector-panel" role="tabpanel" aria-labelledby={`inspector-tab-${tab}`}>
        {tab === 'component' ? (
          sections.length === 0 ? (
            <p className={styles.noResults}>{t('noProperties', { ns: 'playground' })} “{query}”.</p>
          ) : (
            sections.map((section) => (
              <CollapsibleSection
                key={section.id}
                section={section}
                config={config}
                open={search ? true : Boolean(openSections[section.id])}
                onToggle={() =>
                  setOpenSections((current) => ({ ...current, [section.id]: !current[section.id] }))
                }
                onReset={() => onResetSection(section.id)}
                modified={modifiedSections.has(section.id)}
                controlProps={controlProps}
                onItemsChange={onItemsChange}
              />
            ))
          )
        ) : (
          <ThemeEditor
            theme={theme}
            resolvedTheme={resolved}
            onMode={setMode}
            onToken={setToken}
            onResetToken={resetToken}
            onResetTheme={resetTheme}
          />
        )}
      </div>
    </aside>
  );
}
