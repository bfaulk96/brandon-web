import { ArrowRight, ArrowUpRight, GitFork, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import coffeeCover from '../assets/coffee-corner.webp';
import terminalCover from '../assets/portfolio.webp';
import { coffeeCorner, profile } from '../data/profile';

type GitHubRepo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
};

export function FeaturedProject() {
  return (
    <a className="featured" href="#coffee-corner">
      <span>
        <strong>
          {coffeeCorner.name} <ArrowRight size={17} />
        </strong>
        <span>{coffeeCorner.description}</span>
      </span>
    </a>
  );
}

export function transcriptSearch(query: string) {
  const url = new URL('library', coffeeCorner.href);
  url.searchParams.set('search', query);
  return url.href;
}

export function CoffeeCorner() {
  return (
    <article className="detail">
      <div className="page-heading">
        <h2>{coffeeCorner.name}</h2>
      </div>
      <img className="case-cover" src={coffeeCover} alt="Brandon’s Coffee Corner" />
      <p>
        Remember the joke but forget the episode? I built a search engine for the Ghostrunners podcast. Pick a result to
        jump to the highlighted passage in the transcript.
      </p>
      <div className="project-actions">
        <a className="action" href={coffeeCorner.href} target="_blank" rel="noreferrer">
          Visit Coffee Corner <ArrowUpRight size={17} />
        </a>
        <a href={transcriptSearch('coffee')} target="_blank" rel="noreferrer">
          <code>grep coffee</code> <ArrowUpRight size={16} />
        </a>
      </div>
      <p className="tip">
        Try <code>grep</code> with any phrase below to search the live library.
      </p>
      <h3>From a phrase to a passage</h3>
      <p>
        Episode titles rarely contain the line you remember. I show matching transcript excerpts in the results and keep
        the search terms highlighted when you open an episode, so you can pick up where you left off.
      </p>
      <h3>Transcribing long episodes</h3>
      <p>
        My Python pipeline splits audio into six-minute chunks with FFmpeg, transcribes them in parallel and checks for
        gaps before stitching the text back together in order.
      </p>
      <div className="stack">{coffeeCorner.stack.join(' · ')}</div>
      <a href="#projects">
        All projects <ArrowRight size={16} />
      </a>
    </article>
  );
}

const github = profile.socials[0].href;
export function TerminalProject() {
  return (
    <article className="detail">
      <h2>Terminal portfolio</h2>
      <img
        className="case-cover"
        src={terminalCover}
        alt="Bash-style portfolio with the bio, shortcuts and featured project visible on launch"
      />
      <p>
        I wanted developers to feel at home at a prompt and everyone else to find my résumé in one click. The first
        screen doubles as a working example of three commands.
      </p>
      <div className="project-actions">
        <a className="action" href={github + '/brandon-web'} target="_blank" rel="noreferrer">
          View source <ArrowUpRight size={16} />
        </a>
        <a href="#files">
          Browse files <ArrowRight size={16} />
        </a>
      </div>
      <h3>One URL, independent tabs</h3>
      <p>
        Each tab keeps its own command history and unfinished input. The active tab sets the URL, so I can share a
        project directly without including any private session state.
      </p>
      <h3>A game inside the shell</h3>
      <p>
        Ghost Run draws the mascot with moving SVG limbs. A separate collision box lets players time a jump without
        worrying about which foot happens to be in front.
      </p>
      <div className="stack">React · TypeScript · SVG · Vite</div>
      <a href="#projects">
        All projects <ArrowRight size={16} />
      </a>
    </article>
  );
}

// Terminal tabs unmount their views. Keep successful results for this page visit.
let cachedRepos: GitHubRepo[] | undefined;

export function ProjectGrid() {
  const [repos, setRepos] = useState(cachedRepos);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (repos) return;
    const controller = new AbortController();
    fetch('https://api.github.com/users/bfaulk96/repos?sort=pushed&per_page=12', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('GitHub returned ' + response.status);
        return response.json();
      })
      .then((data: GitHubRepo[]) => {
        if (controller.signal.aborted) return;
        const other = data.filter(
          (repo) => !repo.fork && !['brandon-web', 'brandons-coffee-corner', 'ghostrunners'].includes(repo.name),
        );
        cachedRepos = other.sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 6);
        setRepos(cachedRepos);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [repos, attempt]);

  return (
    <section className="detail">
      <h2>Projects</h2>
      <div className="showcase">
        <a href="#coffee-corner">
          <img src={coffeeCover} alt="" />
          <strong>
            {coffeeCorner.name} <ArrowRight size={16} />
          </strong>
          <span>{coffeeCorner.description}</span>
          <small>React · Python · FFmpeg</small>
        </a>
        <a href="#terminal">
          <img src={terminalCover} alt="" />
          <strong>
            Terminal portfolio <ArrowRight size={16} />
          </strong>
          <span>A desktop you can explore with a mouse or a shell prompt.</span>
          <small>React · TypeScript · SVG</small>
        </a>
      </div>
      <h3>More on GitHub</h3>
      {failed ? (
        <p role="status">
          Couldn’t load more repositories from GitHub.{' '}
          <button
            className="link"
            onClick={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}>
            Retry
          </button>
        </p>
      ) : !repos ? (
        <p role="status">Loading GitHub repositories…</p>
      ) : (
        repos.length === 0 && <p>No other recent public repositories.</p>
      )}
      {repos?.map((repo) => (
        <a className="repo" key={repo.name} href={repo.html_url} target="_blank" rel="noreferrer">
          <strong>
            {repo.name} <ArrowUpRight size={16} />
          </strong>
          {repo.description && <span>{repo.description}</span>}
          <small>
            {repo.language} <Star size={13} />
            {repo.stargazers_count} <GitFork size={13} />
            {repo.forks_count}
          </small>
        </a>
      ))}
      <a href={github + '?tab=repositories'} target="_blank" rel="noreferrer">
        All GitHub repositories <ArrowUpRight size={16} />
      </a>
    </section>
  );
}
