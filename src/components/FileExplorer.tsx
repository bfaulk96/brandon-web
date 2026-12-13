import { FileText, Folder, Mail, ArrowUpRight } from 'lucide-react';
import { profile } from '../data/profile';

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
