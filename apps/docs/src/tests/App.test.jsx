import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../app/App.jsx';
import { useShellStore } from '../stores/shellStore.js';
import { readJSON } from '../stores/safeStorage.js';

function sidebar() {
  return screen.getByRole('navigation', { name: /documentation/i });
}

describe('App shell', () => {
  it('renders the landing page and points to the docs start page', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /get started/i })).toHaveAttribute('href', '/docs');
  });

  it('renders the docs start page at /docs', async () => {
    window.history.pushState({}, '', '/docs');
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Build with Nasaq UI' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Quick install')).toBeInTheDocument();
  });

  it('redirects legacy /components to /docs/components', async () => {
    window.history.pushState({}, '', '/components');
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Components' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Accordion').length).toBeGreaterThan(0);
  });

  it('redirects legacy /components/accordion to component docs', async () => {
    window.history.pushState({}, '', '/components/accordion');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Accordion' })).toBeInTheDocument();
    expect(screen.getAllByText('Props').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Usage').length).toBeGreaterThan(0);
  });

  it('redirects legacy /theme to the theming docs', async () => {
    window.history.pushState({}, '', '/theme');
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: /theming/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Live editor')).toBeInTheDocument();
  });

  it('redirects legacy /playground to the first ready component playground', async () => {
    window.history.pushState({}, '', '/playground');
    render(<App />);
    await waitFor(() => {
      expect(window.location.pathname).toBe('/docs/components/accordion/playground');
    });
  });

  it('redirects legacy /playground/button to component playground', async () => {
    window.history.pushState({}, '', '/playground/button');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Button' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/docs/components/button/playground');
  });

  it('redirects legacy /components/tabs to component docs', async () => {
    window.history.pushState({}, '', '/components/tabs');
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Tabs' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/docs/components/tabs');
  });

  it('has exactly one navigation landmark and no Docs/Playground switch in the header', async () => {
    window.history.pushState({}, '', '/docs/components/accordion');
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Accordion' });

    const header = screen.getByRole('banner');
    expect(within(header).queryByRole('link', { name: 'Playground' })).not.toBeInTheDocument();
    expect(within(header).queryByRole('link', { name: 'Docs' })).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /documentation/i })).toBeInTheDocument();
    expect(within(header).queryByRole('tab', { name: 'Playground' })).not.toBeInTheDocument();
  });

  it('uses one sidebar entry per ready component', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs');
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Build with Nasaq UI' });

    const nav = sidebar();
    const buttonNode = within(nav).getByRole('button', { name: 'Button' });
    await user.click(buttonNode);

    expect(window.location.pathname).toBe('/docs/components/button');
    expect(within(nav).queryByRole('link', { name: 'Docs' })).not.toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Playground' })).not.toBeInTheDocument();
  });

  it('switches from docs to playground for the selected component', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs/components/accordion');
    render(<App />);
    const nav = await screen.findByRole('navigation', { name: /documentation/i });
    nav.scrollTop = 140;
    await user.click(within(nav).getByRole('tab', { name: /playground/i }));

    expect(window.location.pathname).toBe('/docs/components/accordion/playground');
    expect(sidebar()).toBe(nav);
    expect(sidebar()).toHaveProperty('scrollTop', 140);
  });

  it('keeps the component view when moving between components', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs/components/accordion/playground');
    render(<App />);

    const buttonNode = within(sidebar()).getByRole('button', { name: 'Button' });
    await user.click(buttonNode);
    expect(window.location.pathname).toBe('/docs/components/button/playground');
  });

  it('resets the main docs scroller when navigating to another component', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs/components/accordion');
    render(<App />);
    const main = document.getElementById('main-content');
    main.scrollTop = 480;

    await user.click(within(sidebar()).getByRole('button', { name: 'Tabs' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Tabs' })).toBeInTheDocument();
    expect(main.scrollTop).toBe(0);
  });

  it('restores the prior main scroll position on browser back and forward', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs/components/accordion');
    render(<App />);
    const main = document.getElementById('main-content');
    main.scrollTop = 480;

    await user.click(within(sidebar()).getByRole('button', { name: 'Tabs' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Tabs' })).toBeInTheDocument();

    window.history.back();
    expect(await screen.findByRole('heading', { level: 1, name: 'Accordion' })).toBeInTheDocument();
    expect(main.scrollTop).toBe(480);

    window.history.forward();
    expect(await screen.findByRole('heading', { level: 1, name: 'Tabs' })).toBeInTheDocument();
    expect(main.scrollTop).toBe(0);
  });

  it('scrolls the main docs scroller to a direct hash target', async () => {
    window.history.pushState({}, '', '/docs/components/accordion#usage');
    const getBounds = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function getBounds() {
        if (this.id === 'main-content') return { top: 0 };
        if (this.id === 'usage') return { top: 420 };
        return { top: 0 };
      });

    try {
      render(<App />);
      const main = document.getElementById('main-content');
      await screen.findByRole('heading', { level: 1, name: 'Accordion' });

      expect(main.scrollTop).toBeGreaterThan(0);
      expect(main.scrollTop).toBeLessThanOrEqual(420);
    } finally {
      getBounds.mockRestore();
    }
  });

  it('switches modes back to docs without losing the selected component', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs/components/accordion/playground');
    render(<App />);

    await user.click(within(sidebar()).getByRole('tab', { name: /documentation/i }));
    expect(window.location.pathname).toBe('/docs/components/accordion');
  });

  it('uses the last ready component when switching to playground outside component pages', async () => {
    const user = userEvent.setup();
    useShellStore.getState().setLastComponent('tabs');
    window.history.pushState({}, '', '/docs');
    render(<App />);

    await user.click(await screen.findByRole('tab', { name: /playground/i }));
    expect(window.location.pathname).toBe('/docs/components/tabs/playground');
  });

  it('lands on the last used view for a component from another section', async () => {
    const user = userEvent.setup();
    useShellStore.getState().setLastView('button', 'playground');
    window.history.pushState({}, '', '/docs/theming');
    render(<App />);

    const buttonNode = within(sidebar()).getByRole('button', { name: 'Button' });
    await user.click(buttonNode);
    expect(window.location.pathname).toBe('/docs/components/button/playground');
  });

  it('collapses to an icon rail that can always be expanded again', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs/components/accordion');
    render(<App />);
    const collapseBtn = await screen.findByRole('button', { name: /collapse sidebar/i });
    await user.click(collapseBtn);

    expect(useShellStore.getState().sidebarCollapsed).toBe(true);
    expect(readJSON('nq.shell.v1').state.sidebarCollapsed).toBe(true);
    const expandBtn = await screen.findByRole('button', { name: /expand sidebar/i });
    await user.click(expandBtn);
    expect(useShellStore.getState().sidebarCollapsed).toBe(false);
    expect(readJSON('nq.shell.v1').state.sidebarCollapsed).toBe(false);
  });

  it('filters the sidebar and keeps the matching component expanded', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/docs');
    render(<App />);
    const search = await screen.findByLabelText(/search components/i);
    await user.type(search, 'tabs');

    const nav = sidebar();
    expect(within(nav).queryByRole('button', { name: /accordion/i })).not.toBeInTheDocument();
    const tabsNode = within(nav).getByRole('button', { name: /tabs/i });
    expect(tabsNode).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Navigation' })).toHaveAttribute('aria-expanded', 'true');
    expect(nav.querySelector('mark')).toHaveTextContent(/tabs/i);
  });

  it('shows planned components as disabled, non-focusable rows', async () => {
    window.history.pushState({}, '', '/docs');
    render(<App />);
    const nav = sidebar();
    const planned = within(nav).getByText('Stack').closest('[aria-disabled="true"]');
    expect(planned).toBeInTheDocument();
    expect(planned).not.toHaveAttribute('tabindex');
    expect(within(planned).getByText(/soon/i)).toBeInTheDocument();
  });

  it('handles unknown component URLs gracefully', async () => {
    window.history.pushState({}, '', '/docs/components/not-a-component');
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Not in the library' }),
    ).toBeInTheDocument();
  });

  it('does not open a planned component playground', async () => {
    window.history.pushState({}, '', '/docs/components/stack/playground');
    render(<App />);
    await waitFor(() => {
      expect(window.location.pathname).toBe('/docs/components');
    });
  });
});
