import { ArrowRight, ArrowUpRight, GitFork, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { coffeeCorner, profile } from '../data/profile';
import { Mug } from './PixelArt';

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
      <Mug />
      <span>
        <strong>{coffeeCorner.name}</strong>
        <span>{coffeeCorner.description}</span>
      </span>
      <ArrowRight size={20} />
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
        <Mug />
        <h2>{coffeeCorner.name}</h2>
      </div>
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
      <h3>How it works</h3>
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

export function ProjectGrid() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.github.com/users/bfaulk96/repos?sort=pushed&per_page=12', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((data: GitHubRepo[]) => {
        const other = data.filter(
          (repo) => !repo.fork && !['brandon-web', 'brandons-coffee-corner', 'ghostrunners'].includes(repo.name),
        );
        setRepos(other.sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 6));
      })
      .catch(() => {
        /* Leave the curated list in place when GitHub is unavailable. */
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="detail">
      <h2>Projects</h2>
      <FeaturedProject />
      <a className="repo" href={github + '/brandon-web'} target="_blank" rel="noreferrer">
        <strong>
          brandon-web <ArrowUpRight size={16} />
        </strong>
        <span>
          This terminal, built with React, TypeScript and Vite. Try <code>ls -a</code> to see what’s hidden.
        </span>
      </a>
      {repos.map((repo) => (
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
