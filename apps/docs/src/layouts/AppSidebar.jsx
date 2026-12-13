import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Blocks,
  BookOpen,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Palette,
  Search,
} from 'lucide-react';
import { NavLink, useMatch, useNavigate } from 'react-router-dom';
import { buildSidebarSections } from '../navigation/docs-nav.js';
import { getReadyComponent } from '../registry/componentRegistry.js';
import { useShellStore } from '../stores/shellStore.js';
import { useShell } from './useShell.js';
import { paths, routePatterns } from '../routes.js';
import styles from './AppSidebar.module.css';

const STATIC_ICONS = {
  start: BookOpen,
  installation: Download,
  overview: Blocks,
  theming: Palette,
};

function Highlight({ text, term }) {
  if (!term) return text;
  const index = text.toLowerCase().indexOf(term);
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className={styles.mark}>{text.slice(index, index + term.length)}</mark>
      {text.slice(index + term.length)}
    </>
  );
}

function filterSections(sections, term) {
  if (!term) return { sections, matches: new Set() };
  const result = [];
  for (const section of sections) {
    if (section.type === 'static') {
      const items = (section.items || []).filter((item) =>
        `${item.label} ${item.id}`.toLowerCase().includes(term),
      );
      if (items.length) result.push({ ...section, items });
      continue;
    }
    const categories = (section.categories || [])
      .map((category) => ({
        ...category,
        components: (category.components || []).filter((component) =>
          `${component.name} ${component.description} ${component.id}`
            .toLowerCase()
            .includes(term),
        ),
      }))
      .filter((category) => category.components.length);
    if ((section.items || []).length || categories.length) {
      result.push({ ...section, categories });
    }
  }
  return { sections: result, matches: new Set(result.flatMap((section) =>
    (section.categories || []).flatMap((category) =>
      category.components.filter((component) => component.ready).map((component) => component.id),
    ),
  )) };
}

export default function AppSidebar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const shell = useShell();
  const { collapsed, toggleCollapsed, isNarrow, closeMobileDrawer } = shell;
  const playgroundMatch = useMatch(routePatterns.playground);
  const docsMatch = useMatch(routePatterns.component);
  const activeId = playgroundMatch?.params.componentId || docsMatch?.params.componentId || null;
  const currentView = playgroundMatch ? 'playground' : 'docs';
  const onComponentRoute = Boolean(playgroundMatch || docsMatch);

  const [query, setQuery] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState(() => new Set());
  const lastComponentId = useShellStore((state) => state.lastComponentId);
  const lastViewByComponent = useShellStore((state) => state.lastViewByComponent);
  const navRef = useRef(null);
  const searchRef = useRef(null);
  const term = query.trim().toLowerCase();

  const sections = useMemo(() => buildSidebarSections(t), [t]);
  const filtered = useMemo(() => filterSections(sections, term), [sections, term]);

  const targetFor = useCallback(
    (componentId) => {
      const component = getReadyComponent(componentId);
      if (!component) return paths.componentDocs(componentId);
      const remembered = onComponentRoute
        ? currentView
        : lastViewByComponent[componentId] || 'docs';
      return remembered === 'playground'
        ? paths.playground(componentId)
        : paths.componentDocs(componentId);
    },
    [currentView, lastViewByComponent, onComponentRoute],
  );

  const goToComponent = useCallback(
    (componentId) => {
      navigate(targetFor(componentId));
      closeMobileDrawer();
    },
    [closeMobileDrawer, navigate, targetFor],
  );

  const switchView = useCallback(
    (view) => {
      if (onComponentRoute && activeId) {
        const component = getReadyComponent(activeId);
        if (view === 'playground' && component) {
          navigate(paths.playground(activeId));
        } else {
          navigate(paths.componentDocs(activeId));
        }
      } else {
        if (view === 'playground') {
          const component = getReadyComponent(lastComponentId);
          navigate(component ? paths.playground(component.id) : paths.components);
        } else {
          const component = getReadyComponent(lastComponentId);
          navigate(component ? paths.componentDocs(component.id) : paths.docs);
        }
      }
      closeMobileDrawer();
    },
    [activeId, closeMobileDrawer, lastComponentId, navigate, onComponentRoute],
  );

  const onKeyDown = useCallback((event) => {
    if (!navRef.current || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const focusables = [...navRef.current.querySelectorAll('[data-nav-focusable]')];
    if (!focusables.length) return;
    event.preventDefault();
    const index = focusables.indexOf(event.target);
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = focusables.length - 1;
    else if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % focusables.length;
    else next = index <= 0 ? focusables.length - 1 : index - 1;
    focusables[next]?.focus();
  }, []);

  const toggleCategory = useCallback((categoryId) => {
    setCollapsedCategories((current) => {
      const next = new Set(current);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  }, []);

  const clearSearch = useCallback(() => {
    setQuery('');
    searchRef.current?.focus();
  }, []);

  const renderStaticItem = (item) => {
    const Icon = STATIC_ICONS[item.id] || BookOpen;
    return (
      <li key={item.id}>
        <NavLink
          to={item.to}
          end={item.end}
          data-nav-focusable
          className={({ isActive }) => (isActive ? styles.itemActive : styles.item)}
          onClick={closeMobileDrawer}
        >
          <Icon size={14} aria-hidden="true" />
          <span className={styles.labelText}>
            <Highlight text={item.label} term={term} />
          </span>
        </NavLink>
      </li>
    );
  };

  const rail = collapsed && !isNarrow;
  if (rail) {
    return (
      <nav id="docs-sidebar" className={`${styles.sidebar} ${styles.rail}`} aria-label={t('documentation', { ns: 'navigation' })} data-collapsed="true">
        <button
          type="button"
          className={styles.railMode}
          onClick={() => switchView(currentView === 'playground' ? 'docs' : 'playground')}
          aria-label={currentView === 'playground' ? t('documentation', { ns: 'navigation' }) : t('playground', { ns: 'navigation' })}
          title={currentView === 'playground' ? t('documentation', { ns: 'navigation' }) : t('playground', { ns: 'navigation' })}
        >
          {currentView === 'playground' ? <Blocks size={15} /> : <BookOpen size={15} />}
        </button>
        <ul className={styles.railList}>
          {sections.map((section) => {
            const Icon = section.id === 'customization' ? Palette : section.id === 'components' ? Blocks : BookOpen;
            const first = section.items?.[0];
            return (
              <li key={section.id}>
                <NavLink
                  to={section.type === 'components' ? paths.components : first?.to || paths.docs}
                  end
                  className={({ isActive }) => (isActive ? styles.railActive : styles.railLink)}
                  aria-label={section.label}
                  title={section.label}
                >
                  <Icon size={16} aria-hidden="true" />
                </NavLink>
              </li>
            );
          })}
          <li className={styles.railDivider} aria-hidden="true" />
          {sections.flatMap((section) => section.categories || [])
            .flatMap((category) => category.components || [])
            .filter((component) => component.ready)
            .map((component) => (
              <li key={component.id}>
                <button
                  type="button"
                  className={activeId === component.id ? styles.railActive : styles.railLink}
                  onClick={() => goToComponent(component.id)}
                  aria-label={component.name}
                  title={component.name}
                >
                  <span className={styles.railDot} aria-hidden="true" />
                </button>
              </li>
            ))}
        </ul>
        <button type="button" className={styles.collapseBtn} onClick={toggleCollapsed} aria-label={t('expandSidebar', { ns: 'navigation' })} title={t('expandSidebar', { ns: 'navigation' })}>
          <ChevronsRight size={16} aria-hidden="true" />
        </button>
      </nav>
    );
  }

  return (
    <nav
      ref={navRef}
      id="docs-sidebar"
      className={styles.sidebar}
      aria-label={t('documentation', { ns: 'navigation' })}
      data-collapsed="false"
      onKeyDown={onKeyDown}
    >
      <div className={styles.searchRow}>
        <Search size={13} className={styles.searchIcon} aria-hidden="true" />
        <input
          ref={searchRef}
          type="search"
          className={styles.search}
          name="component-search"
          placeholder={t('searchComponents', { ns: 'navigation' })}
          value={query}
          aria-label={t('searchComponents', { ns: 'navigation' })}
          data-sidebar-search
          onChange={(event) => setQuery(event.target.value)}
        />
        {query ? (
          <button type="button" className={styles.clearSearch} aria-label={t('clearSearch', { ns: 'navigation' })} onClick={clearSearch}>×</button>
        ) : null}
      </div>

      <div className={styles.viewSwitch} role="tablist" aria-label={t('documentation', { ns: 'navigation' })}>
        <button
          type="button"
          role="tab"
          aria-selected={currentView === 'docs'}
          className={currentView === 'docs' ? styles.viewActive : styles.viewButton}
          onClick={() => switchView('docs')}
        >
          {t('documentation', { ns: 'navigation' })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={currentView === 'playground'}
          className={currentView === 'playground' ? styles.viewActive : styles.viewButton}
          onClick={() => switchView('playground')}
        >
          {t('playground', { ns: 'navigation' })}
        </button>
      </div>

      <div className={styles.body}>
        {filtered.sections.length === 0 ? (
          <p className={styles.noResults}>{t('noComponents', { ns: 'navigation' })} “{query}”.</p>
        ) : (
          filtered.sections.map((section) => (
            <section className={styles.section} key={section.id} aria-label={section.label}>
              <h2 className={styles.sectionLabel}>{section.label}</h2>
              {section.items?.length ? (
                <ul className={styles.list} role="list">
                  {section.items.map(renderStaticItem)}
                </ul>
              ) : null}
              {(section.categories || []).map((category) => {
                const categoryOpen = term ? true : !collapsedCategories.has(category.id);
                return (
                  <div className={styles.category} key={category.id}>
                    <button
                      type="button"
                      className={styles.categoryToggle}
                      aria-expanded={categoryOpen}
                      onClick={() => toggleCategory(category.id)}
                      data-nav-focusable
                    >
                      <ChevronDown size={12} className={styles.categoryChevron} data-open={categoryOpen} aria-hidden="true" />
                      <span>{category.label}</span>
                    </button>
                    {categoryOpen ? (
                      <ul className={styles.list} role="list">
                        {category.components.map((component) => (
                          <li key={component.id}>
                            {component.ready ? (
                              <button
                                type="button"
                                className={activeId === component.id ? styles.nodeButtonActive : styles.nodeButton}
                                data-nav-focusable
                                data-nav-label={component.name.toLowerCase()}
                                onClick={() => goToComponent(component.id)}
                                title={component.description}
                                aria-current={activeId === component.id ? 'page' : undefined}
                              >
                                <span className={styles.labelText}>
                                  <Highlight text={component.name} term={term} />
                                </span>
                                {activeId === component.id ? <span className={styles.currentDot} aria-hidden="true" /> : null}
                              </button>
                            ) : (
                              <div className={styles.planned} aria-disabled="true">
                                <span className={styles.plannedName}>
                                  <Highlight text={component.name} term={term} />
                                </span>
                                <span className={styles.soonBadge}>{t('soon', { ns: 'common' })}</span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </section>
          ))
        )}
      </div>

      {!isNarrow ? (
        <div className={styles.foot}>
          <span className={styles.counts}>
            <strong>{sections.find((section) => section.id === 'components')?.categories?.flatMap((category) => category.components).filter((component) => component.ready).length || 0}</strong> {t('ready', { ns: 'common' })}
          </span>
          <button type="button" className={styles.collapseBtn} onClick={toggleCollapsed} aria-label={t('collapseSidebar', { ns: 'navigation' })} title={t('collapseSidebar', { ns: 'navigation' })} aria-expanded="true">
            <ChevronsLeft size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </nav>
  );
}
