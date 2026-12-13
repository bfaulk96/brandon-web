import { Copy, Minus, Plus, Square, Terminal, X } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { profile } from '../data/profile';
import { views, type ViewMode, type Panel, type Secret } from '../types';
import { TerminalSession, type SessionControls } from './TerminalSession';
import { edges, useWindowFrame } from './useWindowFrame';
import { DesktopRunner } from './DesktopRunner';
import { WindowMenu } from './WindowMenu';

type Props = {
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

export function TerminalWindow({ cat, runner, panel, openPanel, discover, minimized, setMinimized }: Props) {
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
  const session = useRef<SessionControls>(null);
  const nextId = useRef(1);
  const closed = useRef(false);
  const tabStrip = useRef<HTMLDivElement>(null);
  const view = tabs.find((tab) => tab.id === active)!.view;
  const hidden = minimized && panel !== 'help';

  const shortcuts = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || (panel && panel !== 'help')) return;
    const key = event.key.toLowerCase();
    // Browser-reserved shortcuts may never reach the page.
    if (event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && (key === 'n' || key === 'w')) {
      if (!event.cancelable || (key === 'w' && hidden)) return;
      event.preventDefault();
      if (event.repeat) return;
      openPanel(null);
      if (key === 'n') newTab();
      else closeTab(active);
    } else if ((event.metaKey || event.ctrlKey) && key === 'k') {
      event.preventDefault();
      openPanel(panel === 'help' ? null : 'help');
    } else if (event.key === 'Escape' && !panel) {
      if (minimized) setMinimized(false);
      else if (view !== 'home') location.hash = 'home';
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', shortcuts);
    return () => window.removeEventListener('keydown', shortcuts);
  }, []);

  useEffect(() => {
    function navigate() {
      const view = currentView();
      setTabs((current) => current.map((tab) => (tab.id === active ? { ...tab, view } : tab)));
      setMinimized(false);
      openPanel(null);
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, [active, openPanel, setMinimized]);

  useEffect(() => {
    if (panel === 'help') setMinimized(false);
  }, [panel, setMinimized]);

  useEffect(() => {
    if (!hidden) closed.current = false;
    tabStrip.current
      ?.querySelector('[aria-pressed=true]')
      ?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, hidden]);

  function select(tab: { id: number; view: ViewMode }) {
    setActive(tab.id);
    window.history.replaceState(null, '', '#' + tab.view);
  }

  function newTab() {
    setMinimized(false);
    // Closing the last tab already prepared a fresh session for Restore.
    if (closed.current) return;
    const tab = { id: nextId.current++, view: 'home' as const };
    setTabs((current) => [...current, tab]);
    select(tab);
  }

  function closeWindow() {
    closed.current = true;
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
            newTab={newTab}
            closeTab={() => closeTab(tab.id)}
            discover={discover}
            panel={panel}
            openPanel={openPanel}
          />
        ))}
      </section>
    </>
  );
}
