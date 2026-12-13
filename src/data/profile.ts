import profileImage from '../profile-pic.jpg';
import resumePdf from '../assets/files/resume.pdf';

const name = 'Brandon Faulkner';
const firstName = name.split(' ')[0];
const githubUsername = 'bfaulk96';
const coreStack = ['TypeScript', 'React', 'Node.js', 'Go', 'AWS'];

export const profile = {
  experience: '8+ years',
  education: {
    degree: 'B.S. in Computer Science',
    minor: 'Mathematics',
    school: 'Southern Illinois University Edwardsville',
    year: 2018,
  },
  name,
  firstName,
  username: firstName.toLowerCase(),
  repository: 'brandon-web',
  title: 'Senior UI Software Engineer',
  company: 'SpecterOps',
  roleSummary: 'Building user interfaces at SpecterOps. Remind me to update this with what I’ve shipped.',
  companyUrl: 'https://specterops.io/',
  location: 'Louisville, KY',
  timeZone: 'America/Kentucky/Louisville',
  email: 'brandon.faulkner.dev@gmail.com',
  profileImage,
  resumePdf,
  socials: {
    github: { label: 'GitHub', value: githubUsername, href: 'https://github.com/' + githubUsername },
    linkedin: {
      label: 'LinkedIn',
      value: name,
      href: 'https://www.linkedin.com/in/brandon-faulkner-10836276/',
    },
    twitter: { label: 'Twitter', value: 'BFaulk96', href: 'https://twitter.com/BFaulk96' },
    facebook: { label: 'Facebook', value: name, href: 'https://www.facebook.com/monstro222' },
  },
  coreStack,
  skills: [...coreStack, 'Python', 'Angular', 'OpenSearch', 'Docker', 'Kubernetes'],
};

export const experiences = [
  {
    company: 'Largely',
    role: 'Product Engineer',
    period: 'Previous',
    summary:
      'Built recruiting and communication tools and led the migration of over 1,000 files from JavaScript to TypeScript.',
  },
  {
    company: 'Bayer AG',
    role: 'Full-Stack Developer → Senior Software Engineer',
    period: '2020 – 2022',
    summary: 'Worked on a crop science platform that helped growers purchase, plant, harvest and reconcile crops.',
  },
  {
    company: 'Thumbraise',
    role: 'Product Engineer',
    period: '2020',
    summary: 'Built a React Native app that connected founders and investors.',
  },
  {
    company: 'Centene Corporation',
    role: 'Intern → Application Software Developer → Application Software Engineer',
    period: '2016 – 2019',
    summary: 'Replaced legacy systems with applications built in Go, MongoDB and Angular.',
  },
];

export const coffeeCorner = {
  repositories: ['brandons-coffee-corner', 'ghostrunners'],
  shortName: 'Coffee Corner',
  name: "Brandon's Coffee Corner",
  description: 'A searchable transcript library for the Ghostrunners podcast.',
  overview:
    'Remember the joke but forget the episode? I built a search engine for the Ghostrunners podcast. Pick a result to jump to the highlighted passage in the transcript.',
  search:
    'Episode titles rarely contain the line you remember. I show matching transcript excerpts in the results and keep the search terms highlighted when you open an episode, so you can pick up where you left off.',
  pipeline:
    'My Python pipeline splits audio into six-minute chunks with FFmpeg, transcribes them in parallel and checks for gaps before stitching the text back together in order.',
  href: 'https://brandons-coffee-corner.com/',
  stack: ['React', 'TypeScript', 'Python', 'FFmpeg', 'MongoDB'],
};

export const terminalProject = {
  name: 'Terminal portfolio',
  stack: ['React', 'TypeScript', 'SVG', 'Vite'],
};
