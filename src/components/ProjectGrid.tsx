import { ArrowRight, ArrowUpRight, GitFork, Star } from 'lucide-react';
import { useRepositories } from './useRepositories';
import { transcriptSearch } from '../terminal/grep';
import coffeeCover from '../assets/coffee-corner.webp';
import terminalCover from '../assets/portfolio.webp';
import { coffeeCorner, profile, terminalProject } from '../data/profile';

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

export function CoffeeCorner() {
  return (
    <article className="detail">
      <div className="page-heading">
        <h2>{coffeeCorner.name}</h2>
      </div>
      <img className="case-cover" src={coffeeCover} alt={coffeeCorner.name} />
      <p>{coffeeCorner.overview}</p>
      <div className="project-actions">
        <a className="action" href={coffeeCorner.href} target="_blank" rel="noreferrer">
          Visit {coffeeCorner.shortName} <ArrowUpRight size={17} />
        </a>
        <a href={transcriptSearch('coffee')} target="_blank" rel="noreferrer">
          <code>grep coffee</code> <ArrowUpRight size={16} />
        </a>
      </div>
      <p className="tip">
        Try <code>grep</code> with any phrase below to search the live library.
      </p>
      <h3>From a phrase to a passage</h3>
      <p>{coffeeCorner.search}</p>
      <h3>Transcribing long episodes</h3>
      <p>{coffeeCorner.pipeline}</p>
      <div className="stack">{coffeeCorner.stack.join(' · ')}</div>
      <a href="#projects">
        All projects <ArrowRight size={16} />
      </a>
    </article>
  );
}

const { github } = profile.socials;
export function TerminalProject() {
  return (
    <article className="detail">
      <h2>{terminalProject.name}</h2>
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
        <a className="action" href={github.href + '/' + profile.repository} target="_blank" rel="noreferrer">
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
      <div className="stack">{terminalProject.stack.join(' · ')}</div>
      <a href="#projects">
        All projects <ArrowRight size={16} />
      </a>
    </article>
  );
}

export function ProjectGrid() {
  const { repos, failed, retry } = useRepositories();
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
          <small>{coffeeCorner.stack.join(' · ')}</small>
        </a>
        <a href="#terminal">
          <img src={terminalCover} alt="" />
          <strong>
            {terminalProject.name} <ArrowRight size={16} />
          </strong>
          <span>A desktop you can explore with a mouse or a shell prompt.</span>
          <small>{terminalProject.stack.join(' · ')}</small>
        </a>
      </div>
      <h3>More on GitHub</h3>
      {failed ? (
        <p role="status">
          Couldn’t load more repositories from GitHub.{' '}
          <button className="link" onClick={retry}>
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
      <a href={github.href + '?tab=repositories'} target="_blank" rel="noreferrer">
        All GitHub repositories <ArrowUpRight size={16} />
      </a>
    </section>
  );
}
