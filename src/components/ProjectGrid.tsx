import { ArrowRight, ArrowUpRight, GitFork, Star } from 'lucide-react';
import { useRepositories } from './useRepositories';
import { transcriptSearch } from '../terminal/grep';
import { coffeeCorner, profile } from '../data/profile';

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
      <h3>How it works</h3>
      <p>{coffeeCorner.pipeline}</p>
      <div className="stack">{coffeeCorner.stack.join(' · ')}</div>
      <a href="#projects">
        All projects <ArrowRight size={16} />
      </a>
    </article>
  );
}

const { github } = profile.socials;

export function ProjectGrid() {
  const { repos, failed, retry } = useRepositories();
  return (
    <section className="detail">
      <h2>Projects</h2>
      <FeaturedProject />
      <a className="repo" href={github.href + '/' + profile.repository} target="_blank" rel="noreferrer">
        <strong>
          {profile.repository} <ArrowUpRight size={16} />
        </strong>
        <span>
          This terminal, built with React, TypeScript and Vite. Try <code>ls -a</code> to see what’s hidden.
        </span>
      </a>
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
