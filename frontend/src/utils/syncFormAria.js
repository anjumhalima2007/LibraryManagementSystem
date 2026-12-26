// Synchronizes aria-invalid and aria-describedby with :user-invalid
// and provides a single polite live region for error announcements.
export function initFormAriaSync() {
  if (typeof document === 'undefined') return;

  const linkError = (el, shown) => {
    const errorId = el.dataset?.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const supportsUserInvalid =
    typeof CSS !== 'undefined' && CSS.supports?.('selector(:user-invalid)');

  const flagged = new WeakSet();

  const syncAria = (el) => {
    if (!el?.matches?.('input, select, textarea')) return;
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : el.classList.contains('user-invalid-fallback');

    if (invalid) {
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
    }
  };

  document.addEventListener('blur', (e) => syncAria(e.target), true);
  document.addEventListener('input', (e) => {
    if (e.target?.hasAttribute?.('aria-invalid')) syncAria(e.target);
  });
  document.addEventListener('change', (e) => syncAria(e.target), true);
  document.addEventListener('invalid', (e) => syncAria(e.target), true);
  document.addEventListener(
    'reset',
    (e) => {
      setTimeout(() => {
        const controls = e.target?.elements || [];
        for (const control of controls) syncAria(control);
      });
    },
    true
  );
}
