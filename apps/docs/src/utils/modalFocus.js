const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function getFocusableElements(container) {
  return container ? [...container.querySelectorAll(FOCUSABLE_SELECTOR)] : [];
}

export function trapTabKey(event, container) {
  if (event.key !== 'Tab') return;

  const focusable = getFocusableElements(container);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const focusOutside = !container.contains(document.activeElement);
  if (event.shiftKey && (document.activeElement === first || focusOutside)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || focusOutside)) {
    event.preventDefault();
    first.focus();
  }
}
