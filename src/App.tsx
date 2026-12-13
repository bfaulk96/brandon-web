import { FileText, Mail, MapPin, SquareTerminal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GitHubIcon, LinkedInIcon } from './components/BrandIcons';
import { GhostRun } from './components/GhostRun';
import { Modal } from './components/Modal';
import { Cat, Mug, type CatMood } from './components/PixelArt';
import { ThemeSwitcher, themes, type Theme } from './components/ThemeSwitcher';
import { Sound } from './components/Sound';
import type { SessionControls } from './components/TerminalSession';
import { TerminalWindow } from './components/TerminalWindow';
import { profile } from './data/profile';
import { secrets, type Secret, type Panel } from './types';

const themeKey = 'portfolio:theme';

function savedTheme() {
  try {
    const saved = localStorage.getItem(themeKey);
    return themes.find((theme) => theme === saved) ?? 'Mocha';
  } catch {
    return 'Mocha';
  }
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
  const session = useRef<SessionControls>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [theme, setTheme] = useState(savedTheme);
  const [cat, setCat] = useState<{ mood: CatMood } | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [found, setFound] = useState(() => {
    try {
      return secrets.filter(({ command }) => localStorage.getItem('secret:' + command)).map(({ command }) => command);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!cat || cat.mood === 'sleeping') return;
    const timer = window.setTimeout(() => setCat({ mood: 'sleeping' }), 4200);
    return () => window.clearTimeout(timer);
  }, [cat]);

  function chooseTheme(drink: Theme) {
    if (cat && drink !== theme) setCat({ mood: 'surprised' });
    setTheme(drink);
    try {
      localStorage.setItem(themeKey, drink);
    } catch {
      /* Keep the selected theme for this visit when storage is blocked. */
    }
  }

  function discover(command: Secret) {
    setFound((current) => (current.includes(command) ? current : [...current, command]));
    try {
      localStorage.setItem('secret:' + command, '1');
    } catch {
      /* Session-only discovery in private browsing. */
    }
    if (command === 'cat') {
      setPanel(null);
      setCat((current) => (current ? null : { mood: 'sleeping' }));
    } else setPanel(command);
  }

  return (
    <div className="desktop" data-theme={theme}>
      <header className="top-bar">
        <a
          href="#home"
          className="brand"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
            setMinimized(false);
            session.current?.home();
          }}>
          <img src={profile.profileImage} alt="" />
          {profile.name}
        </a>
        <nav aria-label="Contact and résumé">
          <a href={profile.socials.github.href} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GitHubIcon size={18} />
            <span>GitHub</span>
          </a>
          <a href={profile.socials.linkedin.href} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedInIcon size={18} />
            <span>LinkedIn</span>
          </a>
          <a href={'mailto:' + profile.email} aria-label="Email Brandon">
            <Mail size={19} />
            <span>Email</span>
          </a>
          <a className="resume" href={profile.resumePdf} target="_blank" rel="noreferrer" aria-label="Résumé PDF">
            <FileText size={17} />
            <span>Résumé</span>
          </a>
        </nav>
      </header>
      <main>
        <TerminalWindow
          session={session}
          cat={cat && <Cat mood={cat.mood} soundOn={soundOn} onPet={() => setCat({ mood: 'happy' })} />}
          minimized={minimized}
          setMinimized={setMinimized}
          discover={discover}
          panel={panel}
          openPanel={setPanel}
        />
      </main>
      <footer className="desktop-footer">
        <LocalTime />
        <div className="footer-actions">
          <Sound playing={soundOn} onChange={setSoundOn} />
          {found.includes('coffee') && <ThemeSwitcher theme={theme} onChange={chooseTheme} />}
          <button type="button" aria-label="Command palette" onClick={() => setPanel('help')}>
            <SquareTerminal size={17} />
            <span>Command palette</span>
            <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
        </div>
      </footer>
      {panel === 'secrets' && (
        <Modal title={`Hidden commands (${found.length}/${secrets.length})`} onClose={() => setPanel(null)}>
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
            {themes.map((drink) => (
              <button key={drink} type="button" aria-pressed={drink === theme} onClick={() => chooseTheme(drink)}>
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
