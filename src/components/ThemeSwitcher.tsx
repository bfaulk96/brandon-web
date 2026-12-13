import { Check, Coffee } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMenuDismiss } from './useMenuDismiss';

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
  const { close, onKeyDown } = useMenuDismiss(picker, open, () => setOpen(false));

  useEffect(() => {
    if (open) picker.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
  }, [open]);

  const label = `Switch theme (currently ${theme})`;
  return (
    <div role="group" className="theme-picker" ref={picker} onKeyDown={onKeyDown}>
      <button type="button" title={label} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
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
