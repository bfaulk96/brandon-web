import { ArrowUpRight, Mail } from 'lucide-react';
import { experiences, profile } from '../data/profile';

export function Bio({ heading = false }: { heading?: boolean }) {
  return (
    <dl className="bio">
      <div>
        <dt>Name</dt>
        <dd>{heading ? <h1>{profile.name}</h1> : <strong>{profile.name}</strong>}</dd>
      </div>
      <div>
        <dt>Role</dt>
        <dd>{profile.title}</dd>
      </div>
      <div>
        <dt>Company</dt>
        <dd>
          <a href={profile.companyUrl} target="_blank" rel="noreferrer">
            {profile.company} <ArrowUpRight size={15} />
          </a>
        </dd>
      </div>
      <div>
        <dt>Experience</dt>
        <dd>{profile.experience}</dd>
      </div>
      <div>
        <dt>Education</dt>
        <dd>{profile.education.degree}</dd>
      </div>
      <div>
        <dt>Core stack</dt>
        <dd>{profile.coreStack.join(', ')}</dd>
      </div>
    </dl>
  );
}

export function Role() {
  return (
    <div className="role">
      {profile.title} at{' '}
      <a href={profile.companyUrl} target="_blank" rel="noreferrer">
        {profile.company}
        <ArrowUpRight size={16} />
      </a>
    </div>
  );
}

export function Shortcuts() {
  return (
    <nav aria-label="Portfolio" className="shortcuts">
      <a href="#projects">projects</a>
      <a href="#experience">experience</a>
      <a href={profile.resumePdf} target="_blank" rel="noreferrer">
        resume.pdf <ArrowUpRight size={15} />
      </a>
      <a href="#contact">contact</a>
    </nav>
  );
}

export function Experience() {
  return (
    <section className="detail">
      <div className="page-heading">
        <h2>Experience</h2>
        <a href={profile.resumePdf} target="_blank" rel="noreferrer">
          Résumé PDF <ArrowUpRight size={16} />
        </a>
      </div>
      <article className="job">
        <Role />
        <small>Current</small>
        <p>{profile.roleSummary}</p>
      </article>
      {experiences.map((job) => (
        <article className="job" key={job.company}>
          <strong>{job.company}</strong>
          <small>{job.period}</small>
          <span>{job.role}</span>
          <p>{job.summary}</p>
        </article>
      ))}
      <h3>Skills</h3>
      <p>{profile.skills.join(' · ')}</p>
      <h3>Education</h3>
      <p>
        {profile.education.degree}, minor in {profile.education.minor}
        <br />
        {profile.education.school} · {profile.education.year}
      </p>
    </section>
  );
}

export function Contact() {
  return (
    <section className="detail">
      <h2>Contact</h2>
      <a className="repo" href={'mailto:' + profile.email}>
        <strong>
          Email <Mail size={16} />
        </strong>
        {profile.email}
      </a>
      {Object.values(profile.socials).map((item) => (
        <a className="repo" key={item.label} href={item.href} target="_blank" rel="noreferrer">
          <strong>
            {item.label} <ArrowUpRight size={16} />
          </strong>
          {item.value}
        </a>
      ))}
    </section>
  );
}
