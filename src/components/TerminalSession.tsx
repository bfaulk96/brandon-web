import { ArrowLeft, ArrowUpRight, Mail, Search } from 'lucide-react';
import { useEffect, useImperativeHandle, type Ref, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { experiences, profile } from '../data/profile';
import type { Panel, Secret, ViewMode } from '../types';
import { CareerLog, Neofetch, Help, FileExplorer } from './ShellOutput';
import { suggest } from '../terminal/suggest';
import { CoffeeCorner, FeaturedProject, ProjectGrid, TerminalProject, transcriptSearch } from './ProjectGrid';

export type SessionControls = {
  selectCommand: () => void;
  selectOutput: () => void;
  clearInput: () => void;
  clear: () => void;
  home: () => void;
};

type SessionProps = {
  ref: Ref<SessionControls>;
  view: ViewMode;
  active: boolean;
  newTab: () => void;
  closeTab: () => void;
  discover: (secret: Secret) => void;
  panel: Panel | null;
  openPanel: (panel: Panel | null) => void;
};

const commands = [
  ['projects', 'Browse projects and GitHub repos'],
  ['experience', 'See work history and skills'],
  ['resume', 'Open résumé PDF ↗'],
  ['contact', 'Email and social profiles'],
  ['cat featured.md', 'Explore Brandon’s Coffee Corner'],
  ['grep coffee', 'Search Ghostrunners for “coffee” ↗'],
  ['open .', 'Browse portfolio files'],
  ['git log', 'Show career history'],
  ['neofetch', 'Show profile and stack'],
  ['copy email', 'Copy email address'],
  ['newtab', 'New tab'],
  ['exit', 'Close tab'],
  ['bio', 'Read a short introduction'],
  ['whoami', 'Show name and role'],
  ['social_media', 'List social profiles'],
  ['home', 'Return to the welcome screen'],
  ['ls', 'List shortcuts'],
  ['pwd', 'Print the current directory'],
  ['history', 'Show commands from this tab'],
  ['ls -a', 'Reveal hidden commands'],
  ['secrets', 'Show hidden command clues'],
  ['clear', 'Clear the terminal'],
  ['!!', 'Repeat the last command'],
  ['help', 'Show quick help'],
];
const aliases: Record<string, string> = {
  'new tab': 'newtab',
  'close tab': 'exit',
  cd: 'home',
  'cd projects': 'projects',
  'cd experience': 'experience',
  'cd terminal': 'terminal',
  'cat terminal.md': 'terminal',
  'cd contact': 'contact',
  'cd coffee-corner': 'cat featured.md',
  'resume.pdf': 'resume',
  files: 'open .',
  about: 'bio',
  jobs: 'experience',
  repos: 'projects',
  social: 'social_media',
  'cd ..': 'home',
  'cd ~': 'home',
  featured: 'cat featured.md',
  ghostrunners: 'cat featured.md',
};
const completions = [
  ...commands.map(([name]) => (name === 'grep coffee' ? 'grep ' : name)),
  ...Object.keys(aliases),
  'coffee',
  'cat',
  'ghost',
  'caffeinate',
  'sudo hire brandon',
];

function Prompt({ children, view = 'home' }: { children?: ReactNode; view?: ViewMode }) {
  return (
    <div className="prompt">
      <span className="path">
        <span className="user">brandon@portfolio</span>:
        <span className="directory">~{view !== 'home' && '/' + view}</span>$
      </span>
      {children && <span className="typed">{children}</span>}
    </div>
  );
}

function Bio({ heading = false }: { heading?: boolean }) {
  return (
    <dl className="bio">
      <div>
        <dt>Name</dt>
        <dd>{heading ? <h1>{profile.name}</h1> : <strong>{profile.name}</strong>}</dd>
      </div>
      <div>
        <dt>Role</dt>
        <dd>{profile.title}</dd>
      </div>
      <div>
        <dt>Company</dt>
        <dd>
          <a href={profile.companyUrl} target="_blank" rel="noreferrer">
            {profile.company} <ArrowUpRight size={15} />
          </a>
        </dd>
      </div>
      <div>
        <dt>Experience</dt>
        <dd>8+ years</dd>
      </div>
      <div>
        <dt>Education</dt>
        <dd>B.S. in Computer Science</dd>
      </div>
      <div>
        <dt>Core stack</dt>
        <dd>{profile.skills.slice(0, 4).join(', ')}, AWS</dd>
      </div>
    </dl>
  );
}

function Role() {
  return (
    <div className="role">
      {profile.title} at{' '}
      <a href={profile.companyUrl} target="_blank" rel="noreferrer">
        {profile.company}
        <ArrowUpRight size={16} />
      </a>
    </div>
  );
}

function Shortcuts() {
  return (
    <nav aria-label="Portfolio" className="shortcuts">
      <a href="#projects">projects</a>
      <a href="#experience">experience</a>
      <a href={profile.resumePdf} target="_blank" rel="noreferrer">
        resume.pdf <ArrowUpRight size={15} />
      </a>
      <a href="#contact">contact</a>
    </nav>
  );
}

function Experience() {
  return (
    <section className="detail">
      <div className="page-heading">
        <h2>Experience</h2>
        <a href={profile.resumePdf} target="_blank" rel="noreferrer">
          Résumé PDF <ArrowUpRight size={16} />
        </a>
      </div>
      <article className="job">
        <Role />
        <small>Current</small>
        <p>Building user interfaces at SpecterOps. Remind me to update this with what I’ve shipped.</p>
      </article>
      {experiences.map((job) => (
        <article className="job" key={job.company}>
          <strong>{job.company}</strong>
          <small>{job.period}</small>
          <span>{job.role}</span>
          <p>{job.summary}</p>
        </article>
      ))}
      <h3>Skills</h3>
      <p>{profile.skills.join(' · ')}</p>
      <h3>Education</h3>
      <p>
        BS in Computer Science, minor in Mathematics
        <br />
        Southern Illinois University Edwardsville · 2018
      </p>
    </section>
  );
}

function Contact() {
  return (
    <section className="detail">
      <h2>Contact</h2>
      <a className="repo" href={'mailto:' + profile.email}>
        <strong>
          Email <Mail size={16} />
        </strong>
        {profile.email}
      </a>
      {profile.socials.map((item) => (
        <a className="repo" key={item.label} href={item.href} target="_blank" rel="noreferrer">
          <strong>
            {item.label} <ArrowUpRight size={16} />
          </strong>
          {item.value}
        </a>
      ))}
    </section>
  );
}

function CommandMenu({ run, close }: { run: (command: string) => void; close: () => void }) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(0);
  const menu = useRef<HTMLDivElement>(null);
  const query = search.trim().toLowerCase();
  const matches = commands
    .filter((item) => item.join(' ').toLowerCase().includes(query))
    .sort(([a], [b]) => Number(b.startsWith(query)) - Number(a.startsWith(query)));
  useEffect(() => {
    menu.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
  }, [selected, search]);

  useEffect(() => {
    menu.current?.querySelector('input')?.focus({ preventScroll: true });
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
              run(matches[selected][0]);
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
        {matches.map(([name, detail], index) => (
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

type Entry = { view: ViewMode; command: string; output: ReactNode };

export function TerminalSession({ ref, view, active, newTab, closeTab, discover, panel, openPanel }: SessionProps) {
  const [welcome, setWelcome] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]);
  const position = useRef(0);
  const draft = useRef('');
  const pendingOutput = useRef(false);
  const cleared = !welcome && view === 'home';
  useEffect(() => {
    if (active && window.matchMedia('(pointer: fine)').matches) field.current?.focus({ preventScroll: true });
    if (content.current && !pendingOutput.current) content.current.scrollTop = 0;
  }, [view, active]);

  useEffect(() => {
    if (pendingOutput.current && content.current) {
      content.current.scrollTop = content.current.scrollHeight;
      pendingOutput.current = false;
    }
  }, [entries, view]);

  function clear() {
    setEntries([]);
    setWelcome(false);
    setInput('');
    position.current = history.current.length;
    if (view !== 'home') location.hash = 'home';
    field.current?.focus();
  }

  function home() {
    setWelcome(true);
    if (view !== 'home') location.hash = 'home';
    if (content.current) content.current.scrollTop = 0;
    field.current?.focus();
  }

  useImperativeHandle(ref, () => ({
    selectCommand() {
      field.current?.focus();
      field.current?.select();
    },
    selectOutput() {
      if (content.current) window.getSelection()?.selectAllChildren(content.current);
    },
    clearInput() {
      setInput('');
      position.current = history.current.length;
      field.current?.focus();
    },
    clear,
    home,
  }));

  function run(raw: string) {
    const command = raw.trim() === '!!' ? (history.current.at(-1) ?? '!!') : raw.trim();
    if (!command) return;
    if (command !== '!!') history.current.push(command);
    position.current = history.current.length;
    if (panel !== 'help' || command !== 'newtab') setInput('');
    openPanel(null);
    const lower = command
      .toLowerCase()
      .replace(/^cd\s+(?:~\/|\.\/)?/, 'cd ')
      .replace(/\/$/, '')
      .trim();
    const name = Object.hasOwn(aliases, lower) ? aliases[lower] : lower;
    if (lower.startsWith('grep ')) {
      const query = command
        .slice(5)
        .trim()
        .replace(/^(['"])(.*)\1$/, '$2');
      window.open(transcriptSearch(query), '_blank', 'noreferrer');
      return;
    }
    let output: ReactNode;

    switch (name) {
      case 'newtab':
        newTab();
        return;
      case 'exit':
        closeTab();
        return;
      case 'help':
        output = <Help run={run} palette={() => openPanel('help')} />;
        break;
      case 'git log':
        output = <CareerLog />;
        break;
      case 'neofetch':
        output = <Neofetch />;
        break;
      case 'open .':
        location.hash = 'files';
        return;
      case 'copy email': {
        const report = (copied: boolean) => {
          pendingOutput.current = true;
          setEntries((current) => [
            ...current,
            {
              view,
              command,
              output: (
                <span>
                  {copied ? 'Copied' : 'Select and copy'} <code>{profile.email}</code>
                </span>
              ),
            },
          ]);
        };
        if (!navigator.clipboard) report(false);
        else
          navigator.clipboard.writeText(profile.email).then(
            () => report(true),
            () => report(false),
          );
        return;
      }
      case 'secrets':
        openPanel(name);
        return;
      case 'home':
        home();
        return;
      case 'clear':
        clear();
        return;
      case 'terminal':
      case 'projects':
      case 'experience':
      case 'contact':
        location.hash = name;
        return;
      case 'cat featured.md':
        location.hash = 'coffee-corner';
        return;
      case 'resume':
        window.open(profile.resumePdf, '_blank', 'noreferrer');
        return;
      case 'caffeinate':
      case 'cat':
      case 'ghost':
      case 'coffee':
        discover(name);
        return;
      case 'grep':
        output = (
          <span>
            Search the Ghostrunners library with <code>grep your phrase</code>.
          </span>
        );
        break;
      case 'pwd':
        output = '/home/brandon' + (view === 'home' ? '' : '/' + view);
        break;
      case 'history':
        output = <pre>{history.current.map((line, index) => index + 1 + '  ' + line).join('\n')}</pre>;
        break;
      case 'ls':
        output = <Shortcuts />;
        break;
      case 'ls -a':
        output = (
          <div className="command-links">
            {completions.map((item) => (
              <button type="button" key={item} onClick={() => run(item)}>
                {item}
              </button>
            ))}
          </div>
        );
        break;
      case 'bio':
        output = <Bio />;
        break;
      case 'whoami':
        output = (
          <>
            {profile.name}
            <Role />
          </>
        );
        break;
      case 'social_media':
        output = (
          <div className="command-links">
            {profile.socials.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
                {item.label} ↗
              </a>
            ))}
          </div>
        );
        break;
      case 'sudo hire brandon':
        output = (
          <span>
            Root access denied.{' '}
            <a href={'mailto:' + profile.email + '?subject=Hello%20Brandon'}>Start a conversation instead ↗</a>
          </span>
        );
        break;
      case '!!':
        output = 'No previous command.';
        break;
      default: {
        const guess = suggest(
          lower,
          commands.map(([name]) => name),
        );
        output = (
          <span>
            Command not found. {guess ? 'Did you mean' : 'Try'}{' '}
            <button
              className="link"
              onClick={() => {
                // Require Enter before a correction can discard the active session.
                if (guess === 'exit') {
                  setInput(guess);
                  field.current?.focus();
                } else run(guess ?? 'help');
              }}>
              {guess ?? 'help'}
            </button>
            {guess ? '?' : '.'}
          </span>
        );
      }
    }
    pendingOutput.current = true;
    setEntries((current) => [...current, { view, command, output }]);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const list = history.current;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (position.current === list.length) draft.current = input;
      position.current = Math.max(0, Math.min(list.length, position.current + (event.key === 'ArrowUp' ? -1 : 1)));
      setInput(list[position.current] ?? draft.current);
    } else if (event.key === 'Tab' && !event.shiftKey && input) {
      const match = completions.find((item) => item.startsWith(input.toLowerCase()));
      if (match && !completions.includes(input)) {
        event.preventDefault();
        setInput(match);
      }
    } else if (event.ctrlKey && event.key === 'l') {
      event.preventDefault();
      clear();
    }
  }

  if (!active) return null;
  return (
    <>
      <div
        className="terminal"
        ref={content}
        onPointerUp={(event) => {
          if (
            event.pointerType === 'mouse' &&
            !(event.target as Element).closest('button,a') &&
            !window.getSelection()?.toString()
          ) {
            field.current?.focus({ preventScroll: true });
          }
        }}>
        {view !== 'home' ? (
          <>
            <button type="button" className="back" onClick={home}>
              <ArrowLeft size={16} /> Home
            </button>
            {view === 'terminal' && <TerminalProject />}
            {view === 'files' && <FileExplorer />}
            {view === 'projects' && <ProjectGrid />}
            {view === 'coffee-corner' && <CoffeeCorner />}
            {view === 'experience' && <Experience />}
            {view === 'contact' && <Contact />}
          </>
        ) : (
          <>
            {welcome && (
              <div className="welcome">
                <section>
                  <Prompt>bio</Prompt>
                  <Bio heading />
                </section>
                <section>
                  <Prompt>ls</Prompt>
                  <Shortcuts />
                </section>
                <section>
                  <Prompt>cat featured.md</Prompt>
                  <FeaturedProject />
                </section>
              </div>
            )}
          </>
        )}
        <div role="log">
          {entries
            .filter((entry) => entry.view === view)
            .map(({ command, output }, i) => (
              <div className="entry" key={i}>
                <Prompt view={view}>{command}</Prompt>
                <div>{output}</div>
              </div>
            ))}
        </div>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(input);
        }}
        onPointerDown={(event) => {
          if (!(event.target as Element).closest('button,input')) {
            event.preventDefault();
            field.current?.focus();
          }
        }}>
        <Prompt view={view} />
        <div className="field">
          <input
            ref={field}
            aria-label="Terminal command"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              position.current = history.current.length;
            }}
            onKeyDown={handleKey}
          />
          {!input && (
            <span className="placeholder">
              Type{' '}
              <button type="button" onClick={() => run(cleared ? 'home' : 'help')}>
                {cleared ? 'home' : 'help'}
              </button>{' '}
              <span className="hint-tail">{cleared ? 'to return' : 'for commands'}</span>
            </span>
          )}
        </div>
        {input && (
          <button className="enter" type="submit" aria-label="Run command">
            ↵
          </button>
        )}
      </form>
      {panel === 'help' && (
        <CommandMenu
          run={(name) => {
            field.current?.focus({ preventScroll: true });
            run(name);
          }}
          close={() => {
            openPanel(null);
            field.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
