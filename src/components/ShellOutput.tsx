import { FileText, Folder, Mail, ArrowUpRight } from 'lucide-react';
import { experiences, profile } from '../data/profile';

export function FileExplorer() {
  return (
    <section className="detail">
      <h2>Files</h2>
      <p>/home/{profile.username}</p>
      <nav className="files" aria-label="Portfolio files">
        <a href="#projects">
          <Folder />
          projects<span>Folder</span>
        </a>
        <a href="#experience">
          <Folder />
          experience<span>Folder</span>
        </a>
        <a href="#coffee-corner">
          <FileText />
          featured.md<span>Project notes</span>
        </a>
        <a href="#terminal">
          <FileText />
          terminal.md<span>Project notes</span>
        </a>
        <a href="#contact">
          <Mail />
          contact<span>Contacts</span>
        </a>
        <a href={profile.resumePdf} target="_blank" rel="noreferrer">
          <FileText />
          resume.pdf
          <span>
            PDF <ArrowUpRight size={15} />
          </span>
        </a>
      </nav>
    </section>
  );
}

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
