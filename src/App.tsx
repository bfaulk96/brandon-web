import { FileText, Mail, MapPin, SquareTerminal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GitHubIcon, LinkedInIcon } from './components/BrandIcons';
import { runnerThreshold } from './components/DesktopRunner';
import { GhostRun } from './components/GhostRun';
import { Modal } from './components/Modal';
import { Cat, Mug, type CatMood } from './components/PixelArt';
import { ThemeSwitcher, themes, type Theme } from './components/ThemeSwitcher';
import { Sound } from './components/Sound';
import type { SessionControls } from './components/TerminalSession';
import { TerminalWindow } from './components/TerminalWindow';
import { profile } from './data/profile';
import { secrets, type Secret, type Panel } from './types';

const themeKey = 'portfolio:drink';
const scoreKey = 'portfolio:ghost-best';
function savedBest() {
  try {
    const score = Number(localStorage.getItem(scoreKey));
    return Number.isSafeInteger(score) && score > 0 ? score : 0;
  } catch {
    return 0;
  }
}

function savedTheme() {
  try {
    const saved = localStorage.getItem(themeKey);
    return themes.find((theme) => theme === saved) ?? 'Water';
  } catch {
    return 'Water';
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
  const [best, setBest] = useState(savedBest);
  const [cat, setCat] = useState<{ mood: CatMood } | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [found, setFound] = useState(() => {
    try {
      return secrets.filter(({ command }) => localStorage.getItem('secret:' + command)).map(({ command }) => command);
    } catch {
      return [];
    }
  });

  const unlocked = found.length === secrets.length;
  const drinks = unlocked ? themes : themes.slice(0, -1);
  const currentTheme = theme === 'Mocha' && !unlocked ? 'Water' : theme;
  function record(score: number) {
    const next = Math.max(score, savedBest());
    setBest((current) => Math.max(current, next));
    try {
      localStorage.setItem(scoreKey, String(next));
    } catch {
      /* Keep the record for this visit. */
    }
  }
  useEffect(() => {
    if (!cat || cat.mood === 'sleeping') return;
    const timer = window.setTimeout(() => setCat({ mood: 'sleeping' }), cat.mood === 'caffeinated' ? 6500 : 4200);
    return () => window.clearTimeout(timer);
  }, [cat]);

  function chooseTheme(drink: Theme) {
    if (cat && drink !== currentTheme) setCat({ mood: 'surprised' });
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
    if (command === 'caffeinate') {
      setPanel(null);
      setCat({ mood: 'caffeinated' });
    } else if (command === 'cat') {
      setPanel(null);
      setCat((current) => (current ? null : { mood: 'sleeping' }));
    } else setPanel(command);
  }

  return (
    <div className="desktop" data-theme={currentTheme}>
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
          runner={best >= runnerThreshold && panel !== 'ghost'}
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
          {found.includes('coffee') && <ThemeSwitcher drinks={drinks} theme={currentTheme} onChange={chooseTheme} />}
          <button type="button" aria-label="Command palette" onClick={() => setPanel(panel === 'help' ? null : 'help')}>
            <SquareTerminal size={17} />
            <span>Command palette</span>
            <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
        </div>
      </footer>
      {panel === 'secrets' && (
        <Modal title={`Hidden commands (${found.length}/${secrets.length})`} onClose={() => setPanel(null)}>
          <p>
            Try <code>ls -a</code> for a hint.{' '}
            {unlocked ? 'Mocha is available in the theme picker.' : 'Find all four to unlock a new theme.'}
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
          <GhostRun best={best} onRecord={record} />
        </Modal>
      )}
      {panel === 'coffee' && (
        <Modal title="Coffee shop" onClose={() => setPanel(null)}>
          <p>Pick a drink to change the desktop colors.</p>
          <div className="drinks">
            {drinks.map((drink) => (
              <button
                key={drink}
                type="button"
                aria-pressed={drink === currentTheme}
                onClick={() => chooseTheme(drink)}>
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
