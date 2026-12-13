import { experiences, profile } from '../data/profile';

export function CareerLog() {
  return (
    <ol className="career-log">
      <li>
        <strong>HEAD → {profile.company}</strong> · {profile.title}
      </li>
      {experiences.map((job) => (
        <li key={job.company}>
          <strong>{job.company}</strong> · {job.role} <small>{job.period}</small>
        </li>
      ))}
    </ol>
  );
}

export function Neofetch() {
  return (
    <div className="neofetch">
      <pre aria-hidden="true">{`██████╗
██╔══██╗
██████╔╝
██╔══██╗
██████╔╝
╚═════╝`}</pre>
      <div>
        <strong>{profile.username}@portfolio</strong>
        <br />
        <code>Role</code> {profile.title}
        <br />
        <code>Host</code> {profile.company}
        <br />
        <code>Location</code> {profile.location}
        <br />
        <code>Stack</code> {profile.skills.slice(0, 4).join(' · ')}
        <br />
        <span aria-hidden="true">
          ██<code>██</code>
          <strong>██</strong>
          <span>██</span>
        </span>
      </div>
    </div>
  );
}

export function Help({ run, palette }: { run: (command: string) => void; palette: () => void }) {
  return (
    <>
      <div className="command-links">
        {['projects', 'experience', 'resume', 'contact', 'open .', 'git log', 'neofetch', 'copy email', 'secrets'].map(
          (name) => (
            <button key={name} onClick={() => run(name)}>
              {name}
            </button>
          ),
        )}
      </div>
      <span className="keys">
        Tab completes · ↑ ↓ history ·{' '}
        <button className="link" onClick={palette}>
          Search all commands
        </button>
      </span>
    </>
  );
}
