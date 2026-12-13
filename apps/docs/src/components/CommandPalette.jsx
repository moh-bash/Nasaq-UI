import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import {
  BookOpen,
  Boxes,
  Code2,
  Copy,
  ExternalLink,
  Keyboard,
  Monitor,
  Moon,
  Palette,
  Search,
  Sun,
  Wrench,
} from 'lucide-react';
import { allComponents } from '../registry/componentRegistry.js';
import { useShellStore } from '../stores/shellStore.js';
import { useTheme } from '../hooks/useTheme.js';
import { useShell } from '../layouts/useShell.js';
import { paths } from '../routes.js';
import styles from './CommandPalette.module.css';

const GITHUB_URL = 'https://github.com/moh-bash/Nasaq-UI';

export default function CommandPalette() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const open = useShellStore((state) => state.commandOpen);
  const setOpen = useShellStore((state) => state.setCommandOpen);
  const recentIds = useShellStore((state) => state.recentCommandIds);
  const pushRecent = useShellStore((state) => state.pushRecentCommand);
  const setHelpOpen = useShellStore((state) => state.setHelpOpen);
  const { setMode } = useTheme();
  const { focusSidebarSearch, toggleCollapsed } = useShell();

  const commands = useMemo(() => {
    const list = [];

    for (const component of allComponents) {
      const componentName = t(`names.${component.id}`, { ns: 'components', defaultValue: component.name });
      const id = `component:${component.id}:docs`;
      list.push({
        id,
        group: t('components', { ns: 'navigation' }),
        label: `${componentName} ${t('docs', { ns: 'navigation' })}`,
        hint: component.status === 'ready' ? t('documentation', { ns: 'navigation' }) : t('planned', { ns: 'common' }),
        icon: Boxes,
        keywords: `${componentName} ${component.name} ${component.id} ${component.category} ${t(`descriptions.${component.id}`, { ns: 'components', defaultValue: component.description || '' })}`,
        run: () => navigate(paths.componentDocs(component.id)),
      });
      if (component.status === 'ready') {
        list.push({
          id: `component:${component.id}:playground`,
          group: t('components', { ns: 'navigation' }),
          label: i18n.resolvedLanguage === 'en'
            ? `${componentName} playground`
            : `${componentName} ${t('playground', { ns: 'navigation' })}`,
          hint: t('playground', { ns: 'navigation' }),
          icon: Wrench,
          keywords: `${component.name} ${component.id} playground studio`,
          run: () => navigate(paths.playground(component.id)),
        });
      }
    }

    const pages = [
      { label: t('documentation', { ns: 'navigation' }), to: paths.docs, icon: BookOpen },
      { label: t('installation', { ns: 'navigation' }), to: paths.installation, icon: Code2 },
      { label: t('theming', { ns: 'navigation' }), to: paths.theming, icon: Palette },
      { label: t('components', { ns: 'navigation' }), to: paths.components, icon: Boxes },
    ];
    for (const page of pages) {
      list.push({
        id: `page:${page.to}`,
        group: t('documentation', { ns: 'navigation' }),
        label: page.label,
        hint: page.to,
        icon: page.icon,
        keywords: page.label,
        run: () => navigate(page.to),
      });
    }

    list.push(
      {
        id: 'action:theme-light',
        group: t('actions', { ns: 'common' }),
        label: t('lightMode', { ns: 'common' }),
        hint: 'Theme',
        icon: Sun,
        keywords: 'theme light mode appearance',
        run: () => setMode('light'),
      },
      {
        id: 'action:theme-dark',
        group: t('actions', { ns: 'common' }),
        label: t('darkMode', { ns: 'common' }),
        hint: 'Theme',
        icon: Moon,
        keywords: 'theme dark mode appearance',
        run: () => setMode('dark'),
      },
      {
        id: 'action:theme-system',
        group: t('actions', { ns: 'common' }),
        label: 'Follow system theme',
        hint: 'Theme',
        icon: Monitor,
        keywords: 'theme system auto mode appearance',
        run: () => setMode('system'),
      },
      {
        id: 'action:copy',
        group: t('actions', { ns: 'common' }),
        label: 'Copy current generated code',
        hint: '⌘/Ctrl Shift C',
        icon: Copy,
        keywords: 'copy clipboard code',
        run: () => window.dispatchEvent(new CustomEvent('nq:copy-primary')),
      },
      {
        id: 'action:search',
        group: t('actions', { ns: 'common' }),
        label: t('searchComponents', { ns: 'navigation' }),
        hint: '/',
        icon: Search,
        keywords: 'search sidebar find navigate',
        run: () => focusSidebarSearch(),
      },
      {
        id: 'action:sidebar',
        group: t('actions', { ns: 'common' }),
        label: 'Toggle component sidebar',
        hint: '[',
        icon: Boxes,
        keywords: 'sidebar collapse rail toggle',
        run: () => toggleCollapsed(),
      },
      {
        id: 'action:shortcuts',
        group: t('actions', { ns: 'common' }),
        label: 'Keyboard shortcuts',
        hint: '?',
        icon: Keyboard,
        keywords: 'keyboard shortcuts help keys',
        run: () => setHelpOpen(true),
      },
      {
        id: 'action:github',
        group: t('actions', { ns: 'common' }),
        label: 'Open GitHub repository',
        hint: 'External',
        icon: ExternalLink,
        keywords: 'github source repository external',
        run: () => window.open(GITHUB_URL, '_blank', 'noopener,noreferrer'),
      },
    );

    return list;
  }, [focusSidebarSearch, i18n.resolvedLanguage, navigate, setHelpOpen, setMode, t, toggleCollapsed]);

  const commandMap = useMemo(() => new Map(commands.map((entry) => [entry.id, entry])), [commands]);
  const recent = recentIds.map((id) => commandMap.get(id)).filter(Boolean);
  const normal = commands.filter((entry) => !recentIds.includes(entry.id));

  const run = (entry) => {
    if (!entry) return;
    pushRecent(entry.id);
    setOpen(false);
    // Let the dialog finish closing before route changes steal focus.
    requestAnimationFrame(() => entry.run());
  };

  const renderItem = (entry) => {
    const Icon = entry.icon;
    return (
      <Command.Item
        key={entry.id}
        value={`${entry.label} ${entry.keywords || ''} ${entry.hint || ''}`}
        onSelect={() => run(entry)}
      >
        <Icon size={14} aria-hidden="true" />
        <span>{entry.label}</span>
        {entry.hint ? <kbd>{entry.hint}</kbd> : null}
      </Command.Item>
    );
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      loop
      className={styles.dialog}
      overlayClassName={styles.overlay}
      contentClassName={styles.content}
    >
      <div className={styles.inputRow}>
        <Search size={15} aria-hidden="true" />
        <Command.Input placeholder={`${t('searchComponents', { ns: 'navigation' })}…`} autoFocus />
        <kbd>Esc</kbd>
      </div>
      <Command.List className={styles.list}>
        <Command.Empty className={styles.empty}>{t('noComponents', { ns: 'navigation' })}.</Command.Empty>
        {recent.length ? (
          <Command.Group heading={t('recent', { ns: 'common' })} className={styles.group}>
            {recent.map(renderItem)}
          </Command.Group>
        ) : null}
        {[t('components', { ns: 'navigation' }), t('documentation', { ns: 'navigation' }), t('actions', { ns: 'common' })].map((group) => {
          const items = normal.filter((entry) => entry.group === group);
          if (!items.length) return null;
          return (
            <Command.Group key={group} heading={group} className={styles.group}>
              {items.map(renderItem)}
            </Command.Group>
          );
        })}
      </Command.List>
      <div className={styles.footer}>
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> to move
        </span>
        <span>
          <kbd>↵</kbd> to open
        </span>
        <span>Nasaq UI</span>
      </div>
    </Command.Dialog>
  );
}
