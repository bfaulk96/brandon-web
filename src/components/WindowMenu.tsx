import { useEffect, useRef, useState } from 'react';

type MenuItem = [label: string, action: () => void];

export function WindowMenu({ menus }: { menus: Record<string, MenuItem[]> }) {
  const [open, setOpen] = useState<string | null>(null);
  const menu = useRef<HTMLElement>(null);

  function closeMenu() {
    menu.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus();
    setOpen(null);
  }

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!menu.current?.contains(event.target as Node)) setOpen(null);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  return (
    <nav
      className="window-menu"
      aria-label="Terminal menu"
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          closeMenu();
        }
      }}>
      {Object.entries(menus).map(([name, items]) => (
        <div key={name} className="menu">
          <button type="button" aria-expanded={open === name} onClick={() => setOpen(open === name ? null : name)}>
            {name}
          </button>
          {open === name && (
            <div className="dropdown">
              {items.map(([label, action]) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => {
                    closeMenu();
                    action();
                  }}>
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}
