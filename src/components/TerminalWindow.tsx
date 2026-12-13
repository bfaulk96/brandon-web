import { Copy, Minus, Plus, Square, Terminal, X } from 'lucide-react';
import { useEffect, useRef, useState, type RefObject, type ReactNode } from 'react';
import { profile } from '../data/profile';
import { views, type ViewMode, type Panel, type Secret } from '../types';
import { TerminalSession, type SessionControls } from './TerminalSession';
import { edges, useWindowFrame } from './useWindowFrame';
import { DesktopRunner } from './DesktopRunner';
import { WindowMenu } from './WindowMenu';

type Props = {
  session: RefObject<SessionControls | null>;
  cat: ReactNode;
  runner: boolean;
  minimized: boolean;
  setMinimized: (minimized: boolean) => void;
  discover: (secret: Secret) => void;
  panel: Panel | null;
  openPanel: (panel: Panel | null) => void;
};

function currentView(): ViewMode {
  return views.find((view) => view === location.hash.slice(1)) ?? 'home';
}

export function TerminalWindow({ session, cat, runner, panel, openPanel, discover, minimized, setMinimized }: Props) {
  const [tabs, setTabs] = useState(() => [{ id: 0, view: currentView() }]);
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [wide, setWide] = useState(() => matchMedia('(min-width: 1150px) and (min-aspect-ratio: 3/2)').matches);
  useEffect(() => {
    const media = matchMedia('(min-width: 1150px) and (min-aspect-ratio: 3/2)');
    const change = () => setWide(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  const onHill = wide && !expanded;
  const pets = (
    <>
      {cat}
      {runner && <DesktopRunner cat={!!cat} onHill={onHill} />}
    </>
  );
  const frame = useWindowFrame(expanded);
  const nextId = useRef(1);
  const tabStrip = useRef<HTMLDivElement>(null);
  const view = tabs.find((tab) => tab.id === active)!.view;
  const hidden = minimized && panel !== 'help';

  useEffect(() => {
    function navigate() {
      const view = currentView();
      setTabs((current) => current.map((tab) => (tab.id === active ? { ...tab, view } : tab)));
      setMinimized(false);
      openPanel(null);
    }
    function shortcuts(event: KeyboardEvent) {
      if (event.defaultPrevented || (panel && panel !== 'help')) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openPanel(panel === 'help' ? null : 'help');
      } else if (event.key === 'Escape' && !panel) {
        if (minimized) setMinimized(false);
        else if (view !== 'home') location.hash = 'home';
      }
    }
    window.addEventListener('hashchange', navigate);
    window.addEventListener('keydown', shortcuts);
    return () => {
      window.removeEventListener('hashchange', navigate);
      window.removeEventListener('keydown', shortcuts);
    };
  }, [active, minimized, openPanel, panel, view, setMinimized]);

  useEffect(() => {
    if (panel === 'help') setMinimized(false);
  }, [panel, setMinimized]);

  useEffect(() => {
    tabStrip.current
      ?.querySelector('[aria-pressed=true]')
      ?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, hidden]);

  function select(tab: { id: number; view: ViewMode }) {
    setActive(tab.id);
    window.history.replaceState(null, '', '#' + tab.view);
  }

  function newTab() {
    const tab = { id: nextId.current++, view: 'home' as const };
    setTabs([...tabs, tab]);
    select(tab);
  }

  function closeWindow() {
    const tab = { id: nextId.current++, view: 'home' as const };
    setTabs([tab]);
    select(tab);
    setMinimized(true);
    frame.reset();
    setExpanded(false);
  }

  function closeTab(id: number) {
    if (tabs.length === 1) return closeWindow();
    const remaining = tabs.filter((tab) => tab.id !== id);
    if (active === id) select(remaining[Math.max(0, tabs.findIndex((tab) => tab.id === id) - 1)]);
    setTabs(remaining);
  }

  return (
    <>
      {onHill && pets}
      {hidden && (
        <section className="identity">
          <img src={profile.profileImage} alt="" />
          <h1>{profile.name}</h1>
          <p>
            {profile.title} at{' '}
            <a href={profile.companyUrl} target="_blank" rel="noreferrer">
              {profile.company}
            </a>
          </p>
          <button className="action" onClick={() => setMinimized(false)}>
            <Terminal size={18} /> Restore terminal
          </button>
          <a href="#projects" onClick={() => setMinimized(false)}>
            View projects
          </a>
        </section>
      )}
      <section
        {...frame.props}
        hidden={hidden}
        className={'window' + (expanded ? ' expanded' : '') + (view !== 'home' ? ' detail-window' : '')}
        aria-label="Interactive terminal portfolio">
        <header
          className="title-bar"
          onPointerDown={(event) => frame.start(event)}
          onDoubleClick={(event) => {
            if (event.target === event.currentTarget) setExpanded(!expanded);
          }}>
          <WindowMenu
            menus={{
              File: [
                ['New tab', newTab],
                [
                  'Open files',
                  () => {
                    location.hash = 'files';
                  },
                ],
                ['Open résumé PDF', () => window.open(profile.resumePdf, '_blank', 'noreferrer')],
                ['Close tab', () => closeTab(active)],
                ['Close window', closeWindow],
              ],
              Edit: [
                ['Select command', () => session.current?.selectCommand()],
                ['Select output', () => session.current?.selectOutput()],
                ['Clear input', () => session.current?.clearInput()],
                ['Clear terminal', () => session.current?.clear()],
              ],
              View: [
                [
                  'Reset window',
                  () => {
                    frame.reset();
                    setExpanded(false);
                  },
                ],
                ['Home', () => session.current?.home()],
                [
                  'Projects',
                  () => {
                    location.hash = 'projects';
                  },
                ],
                [
                  'Experience',
                  () => {
                    location.hash = 'experience';
                  },
                ],
                [
                  'Contact',
                  () => {
                    location.hash = 'contact';
                  },
                ],
              ],
              Help: [
                ['Command palette', () => openPanel('help')],
                ['Hidden commands', () => openPanel('secrets')],
              ],
            }}
          />
          <span className="window-title">Terminal</span>
          <div className="window-controls">
            <button aria-label="Minimize terminal" title="Minimize" onClick={() => setMinimized(true)}>
              <Minus />
            </button>
            <button
              aria-label={expanded ? 'Restore window size' : 'Maximize terminal'}
              title={expanded ? 'Restore' : 'Maximize'}
              onClick={() => setExpanded(!expanded)}>
              {expanded ? <Copy /> : <Square />}
            </button>
            <button aria-label="Close terminal" title="Close" onClick={closeWindow}>
              <X />
            </button>
          </div>
        </header>
        <div className="tab-bar">
          <div className="tabs" ref={tabStrip}>
            {tabs.map((tab) => (
              <div className="tab" key={tab.id}>
                <button type="button" aria-pressed={tab.id === active} onClick={() => select(tab)}>
                  <Terminal size={16} />
                  <span>{tab.view === 'home' ? '~' : '~/' + tab.view} — bash</span>
                </button>
                <button type="button" aria-label="Close tab" onClick={() => closeTab(tab.id)}>
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
          <button title="New tab" aria-label="New tab" onClick={newTab}>
            <Plus size={17} />
          </button>
          {!onHill && pets}
        </div>
        {!expanded &&
          edges.map((edge) => (
            <span
              key={edge}
              className={'resize ' + edge}
              aria-hidden="true"
              onPointerDown={(event) => frame.start(event, edge)}
            />
          ))}
        {tabs.map((tab) => (
          <TerminalSession
            key={tab.id}
            ref={tab.id === active ? session : null}
            view={tab.view}
            active={!hidden && tab.id === active}
            discover={discover}
            panel={panel}
            openPanel={openPanel}
          />
        ))}
      </section>
    </>
  );
}
