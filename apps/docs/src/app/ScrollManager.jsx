import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const SCROLL_ROOT_SELECTOR = '[data-scroll-restoration]';

function findHashTarget(hash) {
  if (!hash || hash === '#') return null;

  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    return null;
  }
  return document.getElementById(id);
}

function setScrollTop(container, top) {
  const previousBehavior = container.style.scrollBehavior;
  container.style.scrollBehavior = 'auto';
  container.scrollTop = top;
  container.style.scrollBehavior = previousBehavior;
}

function scrollToTarget(container, target) {
  if (!container || !container.contains(target)) {
    target.scrollIntoView({ block: 'start' });
    return;
  }

  const containerTop = container.getBoundingClientRect().top;
  const targetTop = target.getBoundingClientRect().top;
  const marginTop = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  setScrollTop(
    container,
    Math.max(0, container.scrollTop + targetTop - containerTop - marginTop),
  );
}

export default function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  const current = useRef(null);

  useLayoutEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    const previous = current.current;
    const container = document.querySelector(SCROLL_ROOT_SELECTOR);

    if (previous?.container) {
      positions.current.set(previous.location.key, previous.container.scrollTop);
    }

    const hashTarget = findHashTarget(location.hash);
    if (hashTarget) {
      scrollToTarget(container, hashTarget);
    } else if (navigationType === 'POP' && positions.current.has(location.key)) {
      const top = positions.current.get(location.key);
      if (container) setScrollTop(container, top);
    } else if (!previous || previous.location.pathname !== location.pathname) {
      if (container) setScrollTop(container, 0);
    }
    if (container) positions.current.set(location.key, container.scrollTop);
    current.current = { location, container };
  }, [location, navigationType]);

  useLayoutEffect(() => {
    const recordScrollPosition = (event) => {
      const active = current.current;
      if (active?.container === event.target) {
        positions.current.set(active.location.key, active.container.scrollTop);
      }
    };
    document.addEventListener('scroll', recordScrollPosition, true);
    return () => document.removeEventListener('scroll', recordScrollPosition, true);
  }, []);

  return null;
}
