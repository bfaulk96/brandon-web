import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  FileText,
  Folder,
  Mail,
  Maximize,
  Minimize,
  Minus,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { experiences, profile } from '../data/profile';
import type { Panel, Secret, ViewMode } from '../types';
import { Modal } from './Modal';
import { Cat } from './PixelArt';
import { CoffeeCorner, FeaturedProject, ProjectGrid, transcriptSearch } from './ProjectGrid';

type TerminalWindowProps = {
  view: ViewMode;
  hidden: boolean;
  onHide: (hidden: boolean) => void;
  awake: boolean;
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
  ['ls -a', 'Reveal hidden commands'],
  ['clear', 'Clear the terminal'],
  ['!!', 'Repeat the last command'],
  ['help', 'Show all commands'],
];
const aliases: Record<string, string> = {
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

function Prompt({ children }: { children?: ReactNode }) {
  return (
    <div className="prompt">
      <ChevronRight aria-hidden="true" strokeWidth={3.5} />
      <span aria-hidden="true">~</span>
      {children}
    </div>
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
      <a href="#projects">
        <Folder />
        projects
      </a>
      <a href="#experience">
        <BriefcaseBusiness />
        experience
      </a>
      <a href={profile.resumePdf} target="_blank" rel="noreferrer">
        <FileText />
        resume
        <ArrowUpRight />
      </a>
      <a href="#contact">
        <Mail />
        contact
      </a>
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

type Entry = { command: string; output: ReactNode };

export function TerminalWindow({ view, hidden, onHide, awake, discover, panel, openPanel }: TerminalWindowProps) {
  const [expanded, setExpanded] = useState(false);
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
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';

  useEffect(() => {
    if (!hidden && window.matchMedia('(pointer: fine)').matches) field.current?.focus({ preventScroll: true });
    if (content.current && !pendingOutput.current) content.current.scrollTop = 0;
  }, [view, hidden]);

  useEffect(() => {
    if (view === 'home' && pendingOutput.current && content.current) {
      content.current.scrollTop = content.current.scrollHeight;
      pendingOutput.current = false;
    }
  }, [entries, view]);

  useEffect(() => {
    if (awake) {
      setWelcome(true);
      if (content.current) content.current.scrollTop = 0;
    }
  }, [awake]);

  function reset(showWelcome: boolean) {
    setEntries([]);
    setWelcome(showWelcome);
    setInput('');
    if (view !== 'home') location.hash = 'home';
  }

  function run(raw: string) {
    const command = raw.trim() === '!!' ? (history.current.at(-1) ?? '!!') : raw.trim();
    if (!command) return;
    if (command !== '!!') history.current.push(command);
    position.current = history.current.length;
    setInput('');
    openPanel(null);
    const lower = command.toLowerCase();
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
      case 'help':
        openPanel('help');
        return;
      case 'home':
        reset(true);
        field.current?.focus();
        return;
      case 'clear':
        reset(false);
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
        output = (
          <>
            <Role />
            <p>
              Based in {profile.location}. I’ve spent 8+ years building software, from mobile apps to search tools. I
              studied computer science at Southern Illinois University Edwardsville.
            </p>
            <span>{profile.skills.join(' · ')}</span>
          </>
        );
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
    if (view !== 'home') location.hash = 'home';
    pendingOutput.current = true;
    setEntries((current) => [...current, { command, output }]);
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
      reset(false);
    }
  }

  if (hidden)
    return (
      <section className="identity">
        <img src={profile.profileImage} alt="" />
        <h1>{profile.name}</h1>
        <Role />
        <button className="action" onClick={() => onHide(false)}>
          <Terminal size={18} /> Restore terminal
        </button>
        <a href="#projects" onClick={() => onHide(false)}>
          View projects
        </a>
      </section>
    );

  return (
    <section
      className={'window' + (expanded ? ' expanded' : '') + (view !== 'home' ? ' detail-window' : '')}
      aria-label="Interactive terminal portfolio">
      <header className="title-bar">
        <div className="lights">
          <button
            aria-label="Close terminal"
            title="Close"
            onClick={() => {
              setEntries([]);
              setWelcome(true);
              setInput('');
              history.current = [];
              position.current = 0;
              setExpanded(false);
              onHide(true);
            }}>
            <X />
          </button>
          <button aria-label="Minimize terminal" title="Minimize" onClick={() => onHide(true)}>
            <Minus />
          </button>
          <button
            aria-label={expanded ? 'Restore window size' : 'Maximize terminal'}
            title={expanded ? 'Restore' : 'Maximize'}
            onClick={() => setExpanded(!expanded)}>
            {expanded ? <Minimize /> : <Maximize />}
          </button>
        </div>
        <span>
          <Terminal size={16} />
          <span className={view !== 'home' ? 'host' : undefined}>brandon@portfolio: </span>~
          {view !== 'home' && '/' + view}
        </span>
        <button type="button" aria-label="Commands" title="Commands (⌘/Ctrl + K)" onClick={() => openPanel('help')}>
          {shortcut}
        </button>
      </header>
      <div className="terminal" ref={content}>
        {view !== 'home' ? (
          <>
            <button
              type="button"
              className="back"
              onClick={() => {
                setWelcome(true);
                location.hash = 'home';
              }}>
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
                <section className="intro">
                  <Prompt>whoami</Prompt>
                  <h1>{profile.name}</h1>
                  <Role />
                  <Cat awake={awake} onPet={() => discover('cat')} />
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
            <div role="log">
              {entries.map(({ command, output }, i) => (
                <div className="entry" key={i}>
                  <Prompt>{command}</Prompt>
                  <div>{output}</div>
                </div>
              ))}
            </div>
          </>
        )}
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
        <Prompt />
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
              {cleared ? 'to return' : 'for commands'}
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
    </section>
  );
}
