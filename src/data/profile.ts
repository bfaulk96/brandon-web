import profileImage from '../profile-pic.jpg';
import resumePdf from '../assets/files/resume.pdf';

export const profile = {
  name: 'Brandon Faulkner',
  title: 'Senior UI Software Engineer',
  company: 'SpecterOps',
  companyUrl: 'https://specterops.io/',
  location: 'Louisville, KY',
  email: 'brandon.faulkner.dev@gmail.com',
  profileImage,
  resumePdf,
  socials: [
    { label: 'GitHub', value: 'bfaulk96', href: 'https://github.com/bfaulk96' },
    { label: 'LinkedIn', value: 'Brandon Faulkner', href: 'https://www.linkedin.com/in/brandon-faulkner-10836276/' },
    { label: 'Twitter', value: 'BFaulk96', href: 'https://twitter.com/BFaulk96' },
    { label: 'Facebook', value: 'Brandon Faulkner', href: 'https://www.facebook.com/monstro222' },
  ],
  skills: ['TypeScript', 'React', 'Node.js', 'Go', 'Python', 'Angular', 'AWS', 'OpenSearch', 'Docker', 'Kubernetes'],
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
  name: "Brandon's Coffee Corner",
  description: 'A searchable transcript library for the Ghostrunners podcast.',
  href: 'https://brandons-coffee-corner.com/',
  stack: ['React', 'TypeScript', 'Python', 'FFmpeg', 'MongoDB'],
};
