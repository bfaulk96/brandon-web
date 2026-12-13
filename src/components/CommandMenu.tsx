import { Search } from 'lucide-react';
import { useState } from 'react';
import { commands } from '../terminal/commands';

export function CommandMenu({ run }: { run: (command: string) => void }) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const matches = commands
    .filter(({ name, detail }) => (name + ' ' + detail).toLowerCase().includes(query))
    .sort((a, b) => Number(b.name.startsWith(query)) - Number(a.name.startsWith(query)));
  return (
    <>
      <label className="search">
        <Search size={17} />
        <input
          data-initial-focus
          aria-label="Search commands"
          placeholder="Search commands"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing && matches.length) run(matches[0].name);
          }}
        />
      </label>
      {matches.map(({ name, detail }) => (
        <button className="command" key={name} onClick={() => run(name)}>
          <code>{name}</code>
          {detail}
        </button>
      ))}
      {!matches.length && <p>No matching commands.</p>}
      <p className="keys">Tab completes a command · ↑ ↓ browse history · Esc returns home</p>
    </>
  );
}
