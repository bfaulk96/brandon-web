import { useEffect, useEffectEvent, type RefObject } from 'react';

export function useMenuDismiss(root: RefObject<HTMLElement | null>, open: boolean, dismiss: () => void) {
  function close() {
    root.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus({ preventScroll: true });
    dismiss();
  }

  const onDismiss = useEffectEvent(dismiss);
  const onEscape = useEffectEvent(close);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) onDismiss();
    }
    // Pointer clicks can leave focus outside the menu. Handle Escape before the window shortcut.
    function keyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.stopPropagation();
      onEscape();
    }
    document.addEventListener('keydown', keyDown);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', keyDown);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open, root]);

  return close;
}
