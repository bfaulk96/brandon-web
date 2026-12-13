import { Check, Coffee } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export const themes = ['Water', 'Matcha', 'Chai', 'Mocha'] as const;
export type Theme = (typeof themes)[number];

export function ThemeSwitcher({
  theme,
  drinks,
  onChange,
}: {
  theme: Theme;
  drinks: readonly Theme[];
  onChange: (theme: Theme) => void;
}) {
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!picker.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    picker.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  const label = `Switch theme (currently ${theme})`;
  return (
    <div
      role="group"
      className="theme-picker"
      ref={picker}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.stopPropagation();
          close();
        }
      }}>
      <button
        type="button"
        ref={trigger}
        title={label}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}>
        <Coffee size={17} />
      </button>
      {open && (
        <div className="theme-options" role="group" aria-label="Theme">
          {drinks.map((drink) => (
            <button
              key={drink}
              type="button"
              aria-pressed={theme === drink}
              onClick={() => {
                onChange(drink);
                close();
              }}>
              <span className="swatch" data-theme={drink} />
              {drink}
              {theme === drink && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
