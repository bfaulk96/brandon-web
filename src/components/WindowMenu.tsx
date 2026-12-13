import { useRef, useState } from 'react';
import { useMenuDismiss } from './useMenuDismiss';

type MenuItem = [label: string, action: () => void];

export function WindowMenu({ menus }: { menus: Record<string, MenuItem[]> }) {
  const [open, setOpen] = useState<string | null>(null);
  const menu = useRef<HTMLElement>(null);

  const { close, onKeyDown } = useMenuDismiss(menu, open !== null, () => setOpen(null));

  return (
    <nav className="window-menu" aria-label="Terminal menu" ref={menu} onKeyDown={onKeyDown}>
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
                    close();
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
