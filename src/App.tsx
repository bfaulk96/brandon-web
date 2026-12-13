import { Mail, MapPin, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GitHubIcon, LinkedInIcon } from './components/BrandIcons';
import { GhostRun } from './components/GhostRun';
import { Modal } from './components/Modal';
import { Ghost, Mug } from './components/PixelArt';
import { Sound } from './components/Sound';
import { TerminalWindow } from './components/TerminalWindow';
import { profile } from './data/profile';
import { views, type ViewMode, type Secret, type Panel } from './types';

const secrets = [
  { command: 'cat', hint: 'Someone is sleeping on the job.', name: 'Cat nap' },
  { command: 'coffee', hint: 'Order a drink at the prompt.', name: 'Coffee shop' },
  { command: 'ghost', hint: 'What’s running in Ghostrunners?', name: 'Ghost Run' },
] as const;

function currentView(): ViewMode {
  return views.find((view) => view === location.hash.slice(1)) ?? 'home';
}

const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Kentucky/Louisville',
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
});

function LocalTime() {
  const [time, setTime] = useState(() => clock.format());
  useEffect(() => {
    const timer = window.setInterval(() => setTime(clock.format()), 10000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <span className="clock">
      <MapPin size={16} />
      {profile.location}
      <span>·</span>
      {time}
    </span>
  );
}

export default function App() {
  const [view, setView] = useState(currentView);
  const [hidden, setHidden] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [theme, setTheme] = useState('Mocha');
  const [awake, setAwake] = useState(false);
  const [found, setFound] = useState(() => {
    try {
      return secrets.filter(({ command }) => localStorage.getItem('secret:' + command)).map(({ command }) => command);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    function navigate() {
      setView(currentView());
      setHidden(false);
      setPanel(null);
    }
    function shortcuts(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setHidden(false);
        setPanel((current) => (current === 'help' ? null : 'help'));
      } else if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        if (hidden) setHidden(false);
        else if (view !== 'home') location.hash = 'home';
      }
    }
    window.addEventListener('hashchange', navigate);
    window.addEventListener('keydown', shortcuts);
    return () => {
      window.removeEventListener('hashchange', navigate);
      window.removeEventListener('keydown', shortcuts);
    };
  }, [hidden, view]);

  useEffect(() => {
    if (!awake) return;
    const timer = window.setTimeout(() => setAwake(false), 4200);
    return () => window.clearTimeout(timer);
  }, [awake]);

  function discover(command: Secret) {
    setFound((current) => (current.includes(command) ? current : [...current, command]));
    try {
      localStorage.setItem('secret:' + command, '1');
    } catch {
      /* Session-only discovery in private browsing. */
    }
    if (command === 'cat') {
      setAwake(true);
      setPanel(null);
      setHidden(false);
      if (view !== 'home') location.hash = 'home';
    } else setPanel(command);
  }

  return (
    <div className="desktop" data-theme={theme}>
      <div className="landscape" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <header className="top-bar">
        <a href="#home" className="brand" onClick={() => setHidden(false)}>
          <Terminal strokeWidth={3} />
          brandon.sh
        </a>
        <nav aria-label="Social links">
          <a href={profile.socials[0].href} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GitHubIcon />
          </a>
          <a href={profile.socials[1].href} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedInIcon />
          </a>
          <a href={'mailto:' + profile.email} aria-label="Email Brandon">
            <Mail />
          </a>
          <Sound />
        </nav>
      </header>
      <main>
        <TerminalWindow
          view={view}
          hidden={hidden}
          onHide={setHidden}
          awake={awake}
          discover={discover}
          panel={panel}
          openPanel={setPanel}
        />
      </main>
      <footer className="desktop-footer">
        <LocalTime />
        <button type="button" onClick={() => setPanel('secrets')}>
          <Ghost />
          Secrets {found.length}/{secrets.length}
        </button>
      </footer>
      {panel === 'secrets' && (
        <Modal title="Hidden commands" onClose={() => setPanel(null)}>
          <p>
            Try these clues at the prompt. Type <code>ls -a</code> for a hint.
          </p>
          {secrets.map(({ command, hint, name }) =>
            found.includes(command) ? (
              <button key={command} className="secret" onClick={() => discover(command)}>
                <code>{command}</code> {name} ↗
              </button>
            ) : (
              <div key={command} className="secret">
                <code>???</code> {hint}
              </div>
            ),
          )}
        </Modal>
      )}
      {panel === 'ghost' && (
        <Modal title="Ghost Run" onClose={() => setPanel(null)}>
          <GhostRun />
        </Modal>
      )}
      {panel === 'coffee' && (
        <Modal title="Coffee shop" onClose={() => setPanel(null)}>
          <p>Pick a drink to change the desktop colors.</p>
          <div className="drinks">
            {['Mocha', 'Matcha', 'Chai'].map((drink) => (
              <button key={drink} type="button" aria-pressed={drink === theme} onClick={() => setTheme(drink)}>
                <Mug />
                {drink}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
