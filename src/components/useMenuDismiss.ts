import { useEffect, useEffectEvent, type KeyboardEvent, type RefObject } from 'react';

export function useMenuDismiss(root: RefObject<HTMLElement | null>, open: boolean, dismiss: () => void) {
  const onDismiss = useEffectEvent(dismiss);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) onDismiss();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open, root]);

  function close() {
    root.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus({ preventScroll: true });
    dismiss();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (open && event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  }

  return { close, onKeyDown };
}
