import { Search } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { commands } from '../terminal/commands';

export function CommandMenu({ run, close }: { run: (command: string) => void; close: () => void }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(0);
  const menu = useRef<HTMLDivElement>(null);
  const query = search.trim().toLowerCase();
  const matches = commands
    .filter(({ name, detail }) => (name + ' ' + detail).toLowerCase().includes(query))
    .sort((a, b) => Number(b.name.startsWith(query)) - Number(a.name.startsWith(query)));
  useEffect(() => {
    menu.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }, [selected, search]);

  useLayoutEffect(() => {
    const palette = menu.current!;
    const opener = document.activeElement;
    palette.querySelector('input')?.focus({ preventScroll: true });
    return () => {
      if (palette.contains(document.activeElement) && opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (
        !menu.current?.contains(event.target as Node) &&
        !(event.target as Element).closest('[aria-label="Command palette"]')
      )
        close();
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [close]);

  return (
    <div className="palette" ref={menu}>
      <div className="search">
        <Search size={16} />
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls="command-options"
          aria-activedescendant={matches.length ? 'option-' + selected : undefined}
          aria-label="Search commands"
          placeholder="Search commands"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setSelected(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (
              event.key === 'Escape' ||
              event.key === 'Tab' ||
              ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')
            ) {
              event.preventDefault();
              event.stopPropagation();
              close();
            } else if (matches.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
              event.preventDefault();
              setSelected((selected + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length);
            } else if (event.key === 'Enter' && matches.length) {
              event.preventDefault();
              run(matches[selected].name);
            }
          }}
        />
        <button type="button" onClick={close} aria-label="Close command palette">
          Esc
        </button>
      </div>
      {/* A searchable combobox needs a listbox that can render both command and description. */}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <div role="listbox" id="command-options" aria-label="Commands">
        {matches.map(({ name, detail }, index) => (
          <button
            role="option"
            tabIndex={-1}
            id={'option-' + index}
            aria-selected={index === selected}
            key={name}
            className="command"
            onClick={() => run(name)}>
            <code>{name}</code>
            <span>{detail}</span>
          </button>
        ))}
        {!matches.length && <p>No matching commands</p>}
      </div>
    </div>
  );
}
