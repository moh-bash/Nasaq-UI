import { categories } from '../registry/componentRegistry.js';
import { paths } from '../routes.js';

/* Sidebar navigation for the docs shell. */

export const docsNav = [
  {
    label: 'Getting started',
    items: [
      { to: paths.docs, label: 'Start', end: true },
      { to: paths.installation, label: 'Installation' },
    ],
  },
  {
    label: 'Components',
    items: [
      { to: paths.components, label: 'Overview', end: true },
    ],
  },
  {
    label: 'Customization',
    items: [{ to: paths.theming, label: 'Theming & tokens' }],
  },
];

export function buildSidebarSections(t) {
  const sections = [];

  sections.push({
    id: 'getting-started',
    label: t ? t('gettingStarted', { ns: 'navigation' }) : 'Getting started',
    type: 'static',
    items: [
      { id: 'start', to: paths.docs, label: t ? t('start', { ns: 'navigation' }) : 'Start', end: true, kind: 'link' },
      { id: 'installation', to: paths.installation, label: t ? t('installation', { ns: 'navigation' }) : 'Installation', kind: 'link' },
    ],
  });

  sections.push({
    id: 'components',
    label: t ? t('components', { ns: 'navigation' }) : 'Components',
    type: 'components',
    items: [
      { id: 'overview', to: paths.components, label: t ? t('overview', { ns: 'navigation' }) : 'Overview', end: true, kind: 'link' },
    ],
    categories: categories.map((category) => ({
      id: category.id,
      label: t ? t(`categories.${category.id}`, { ns: 'navigation', defaultValue: category.label }) : category.label,
      components: category.components.map((component) => ({
        id: component.id,
        name: t ? t(`names.${component.id}`, { ns: 'components', defaultValue: component.name }) : component.name,
        label: t ? t(`names.${component.id}`, { ns: 'components', defaultValue: component.name }) : component.name,
        description: t ? t(`descriptions.${component.id}`, { ns: 'components', defaultValue: component.description || '' }) : component.description || '',
        status: component.status,
        ready: component.status === 'ready',
      })),
    })),
  });

  sections.push({
    id: 'customization',
    label: t ? t('customization', { ns: 'navigation' }) : 'Customization',
    type: 'static',
    items: [
      { id: 'theming', to: paths.theming, label: t ? t('theming', { ns: 'navigation' }) : 'Theming & tokens', kind: 'link' },
    ],
  });

  return sections;
}

export { categories, readyComponents, countReady, countPlanned } from '../registry/componentRegistry.js';
