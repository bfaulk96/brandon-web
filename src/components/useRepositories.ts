import { useEffect, useState } from 'react';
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

const { github } = profile.socials;
const featuredRepos = [profile.repository, ...coffeeCorner.repositories];

// Terminal tabs unmount their views. Keep successful results for this page visit.
let cachedRepos: GitHubRepo[] | undefined;

export function useRepositories() {
  const [repos, setRepos] = useState(cachedRepos);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  function retry() {
    setFailed(false);
    setAttempt((value) => value + 1);
  }
  useEffect(() => {
    if (repos) return;
    const controller = new AbortController();
    fetch('https://api.github.com/users/' + github.value + '/repos?sort=pushed&per_page=12', {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('GitHub returned ' + response.status);
        return response.json();
      })
      .then((data: GitHubRepo[]) => {
        if (controller.signal.aborted) return;
        const other = data.filter((repo) => !repo.fork && !featuredRepos.includes(repo.name));
        cachedRepos = other.sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 6);
        setRepos(cachedRepos);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [repos, attempt]);

  return { repos, failed, retry };
}
