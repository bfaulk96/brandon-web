import { ArrowLeft } from 'lucide-react';
import {
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  type Ref,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { commands, completions, completeCommand, commandName, hireCommand } from '../terminal/commands';
import { CommandMenu } from './CommandMenu';
import { grepPhrase, transcriptSearch } from '../terminal/grep';
import { Bio, Contact, Experience, Role, Shortcuts } from './PortfolioViews';
import { profile } from '../data/profile';
import { secrets, type Panel, type Secret, type ViewMode } from '../types';
import { FileExplorer } from './FileExplorer';
import { CareerLog, Neofetch, Help } from './ShellOutput';
import { suggest } from '../terminal/suggest';
import { CoffeeCorner, FeaturedProject, ProjectGrid, TerminalProject } from './ProjectGrid';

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
  paletteOpen: boolean;
  openPanel: (panel: Panel | null) => void;
};

function Prompt({ children, view = 'home' }: { children?: ReactNode; view?: ViewMode }) {
  return (
    <div className="prompt">
      <span className="path">
        <span className="user">{profile.username}@portfolio</span>:
        <span className="directory">~{view !== 'home' && '/' + view}</span>$
      </span>
      {children && <span className="typed">{children}</span>}
    </div>
  );
}

type Entry = { view: ViewMode; command: string; output: ReactNode };

export function TerminalSession({ ref, view, active, discover, paletteOpen, openPanel }: SessionProps) {
  const [welcome, setWelcome] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const scrollPositions = useRef<Partial<Record<ViewMode, number>>>({});
  const history = useRef<string[]>([]);
  const position = useRef(0);
  const draft = useRef('');
  // Clipboard results can arrive while another tab or view is visible.
  const pendingOutput = useRef(new Set<ViewMode>());
  const cleared = !welcome && view === 'home';
  function focusPrompt() {
    if (matchMedia('(pointer: fine)').matches) field.current?.focus({ preventScroll: true });
  }
  const focusOnActivation = useEffectEvent(() => {
    if (!paletteOpen) focusPrompt();
  });
  useLayoutEffect(() => {
    if (active) focusOnActivation();
    if (content.current) content.current.scrollTop = scrollPositions.current[view] ?? 0;
  }, [view, active]);

  useLayoutEffect(() => {
    if (active && content.current && pendingOutput.current.has(view)) {
      content.current.scrollTop = content.current.scrollHeight;
      pendingOutput.current.delete(view);
    }
  }, [entries, view, active]);

  function clear() {
    pendingOutput.current.clear();
    scrollPositions.current = {};
    setEntries([]);
    setWelcome(false);
    setInput('');
    position.current = history.current.length;
    if (view !== 'home') location.hash = 'home';
    focusPrompt();
  }

  function home() {
    setWelcome(true);
    if (view !== 'home') location.hash = 'home';
    else if (content.current) content.current.scrollTop = 0;
    focusPrompt();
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
    const name = commandName(command);
    const secret = secrets.find((item) => item.command === name);
    if (secret) {
      discover(secret.command);
      return;
    }
    function append(output: ReactNode) {
      pendingOutput.current.add(view);
      setEntries((current) => [...current, { view, command, output }]);
    }
    let output: ReactNode;

    switch (name) {
      case 'help':
        output = <Help run={run} palette={() => openPanel('palette')} />;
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
        const report = (copied: boolean) =>
          append(
            <span>
              {copied ? 'Copied' : 'Select and copy'} <code>{profile.email}</code>
            </span>,
          );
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
      case 'grep': {
        const query = grepPhrase(command);
        if (query) {
          window.open(transcriptSearch(query), '_blank', 'noreferrer');
          return;
        }
        output = (
          <span>
            Search the Ghostrunners library with <code>grep your phrase</code>.
          </span>
        );
        break;
      }
      case 'pwd':
        output = '/home/' + profile.username + (view === 'home' ? '' : '/' + view);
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
            {Object.values(profile.socials).map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer">
                {item.label} ↗
              </a>
            ))}
          </div>
        );
        break;
      case hireCommand:
        output = (
          <span>
            Root access denied.{' '}
            <a href={'mailto:' + profile.email + '?subject=' + encodeURIComponent('Hello ' + profile.firstName)}>
              Start a conversation instead ↗
            </a>
          </span>
        );
        break;
      case '!!':
        output = 'No previous command.';
        break;
      default: {
        const guess = suggest(
          name,
          commands.map(({ name }) => name),
        );
        output = (
          <span>
            Command not found. {guess ? 'Did you mean' : 'Try'}{' '}
            <button className="link" onClick={() => run(guess ?? 'help')}>
              {guess ?? 'help'}
            </button>
            {guess ? '?' : '.'}
          </span>
        );
      }
    }
    append(output);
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
      const match = completeCommand(input);
      if (match) {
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
      <div className="transcript">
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
        {paletteOpen && (
          <CommandMenu
            run={(name) => {
              focusPrompt();
              run(name);
            }}
            close={() => openPanel(null)}
          />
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
    </>
  );
}
