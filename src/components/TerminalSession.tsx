import { ArrowLeft, ArrowUpRight, Mail, Search } from 'lucide-react';
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  type Ref,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { grepPhrase } from '../terminal/grep';
import { experiences, profile } from '../data/profile';
import type { Panel, Secret, ViewMode } from '../types';
import { Modal } from './Modal';
import { CoffeeCorner, FeaturedProject, ProjectGrid, transcriptSearch } from './ProjectGrid';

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
  ['help', 'Show all commands'],
];
const aliases: Record<string, string> = {
  cd: 'home',
  'cd projects': 'projects',
  'cd experience': 'experience',
  'cd contact': 'contact',
  'cd coffee-corner': 'cat featured.md',
  'resume.pdf': 'resume',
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

function CommandMenu({ run }: { run: (command: string) => void }) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const matches = commands
    .filter((item) => item.join(' ').toLowerCase().includes(query))
    .sort(([a], [b]) => Number(b.startsWith(query)) - Number(a.startsWith(query)));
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
            if (event.key === 'Enter' && !event.nativeEvent.isComposing && matches.length) run(matches[0][0]);
          }}
        />
      </label>
      {matches.map(([name, detail]) => (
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

type Entry = { view: ViewMode; command: string; output: ReactNode };

export function TerminalSession({ ref, view, active, discover, panel, openPanel }: SessionProps) {
  const [welcome, setWelcome] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const scrollPositions = useRef<Partial<Record<ViewMode, number>>>({});
  const history = useRef<string[]>([]);
  const position = useRef(0);
  const draft = useRef('');
  const pendingOutput = useRef(false);
  const cleared = !welcome && view === 'home';
  useLayoutEffect(() => {
    if (active && window.matchMedia('(pointer: fine)').matches) field.current?.focus({ preventScroll: true });
    if (content.current && !pendingOutput.current) content.current.scrollTop = scrollPositions.current[view] ?? 0;
  }, [view, active]);

  useEffect(() => {
    if (pendingOutput.current && content.current) {
      content.current.scrollTop = content.current.scrollHeight;
      pendingOutput.current = false;
    }
  }, [entries, view]);

  function clear() {
    scrollPositions.current = {};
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
    else if (content.current) content.current.scrollTop = 0;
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
    setInput('');
    openPanel(null);
    const query = grepPhrase(command);
    if (query !== undefined) {
      window.open(transcriptSearch(query), '_blank', 'noreferrer');
      return;
    }
    const lower = command
      .toLowerCase()
      .replace(/^cd\s+(?:~\/|\.\/)?/, 'cd ')
      .replace(/\/$/, '')
      .trim();
    const name = Object.hasOwn(aliases, lower) ? aliases[lower] : lower;
    let output: ReactNode;

    switch (name) {
      case 'help':
      case 'secrets':
        openPanel(name);
        return;
      case 'home':
        home();
        return;
      case 'clear':
        clear();
        return;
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
      default:
        output = (
          <>
            Command not found. Try{' '}
            <button className="link" onClick={() => run('help')}>
              help
            </button>
            .
          </>
        );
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
        onScroll={(event) => {
          scrollPositions.current[view] = event.currentTarget.scrollTop;
        }}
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
              <button type="button" onClick={() => (cleared ? run('home') : openPanel('help'))}>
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
        <Modal title="Commands" onClose={() => openPanel(null)}>
          <CommandMenu run={run} />
        </Modal>
      )}
    </>
  );
}
