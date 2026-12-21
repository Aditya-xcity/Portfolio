// Single source of truth for personal info. Sourced from the existing site, connect page and résumé PDF.
export const profile = {
  name: 'Aditya Bhardwaj',
  initials: 'AB',
  location: 'Dehradun, India',
  role: 'Computer science student and iOS development trainee.',
  intro:
    'I build software around practical problems, from finding a game nearby to making exam papers easier to access. I also build small experiments to understand how computer vision and backend systems work.',
  photo: { src: 'assets/img/profile.jpg', alt: 'Aditya Bhardwaj smiling and wearing sunglasses', caption: 'Code so bright, I gotta wear shades 😎' },
  resume: { href: 'assets/Aditya-Bhardwaj-Resume.pdf', download: 'Aditya-Bhardwaj-Resume.pdf' },
};

export const links = [
  { id: 'github', label: 'GitHub', handle: '@Aditya-xcity', href: 'https://github.com/Aditya-xcity', icon: 'github' },
  { id: 'linkedin', label: 'LinkedIn', handle: 'aditya-bhardwaj-ios', href: 'https://www.linkedin.com/in/aditya-bhardwaj-ios/', icon: 'linkedin' },
  { id: 'email', label: 'Email', handle: 'adityabhardwajpcm@gmail.com', href: 'mailto:adityabhardwajpcm@gmail.com', icon: 'mail' },
  { id: 'resources', label: 'Study Resources', handle: 'portfolio-resource-hub', href: 'https://aditya-xcity.github.io/portfolio-resource-hub/', icon: 'book' },
];

export const skills = [
  { group: 'Languages', items: ['C', 'C++', 'Java', 'Python', 'JavaScript', 'Swift', 'SQL'] },
  { group: 'Core CS', items: ['Data structures', 'Algorithms', 'OOP'] },
  { group: 'Frameworks & tools', items: ['Flask', 'JavaFX', 'MySQL', 'JSON', 'Git', 'GitHub', 'Linux'] },
];

export const education = [
  { school: 'Graphic Era Hill University, Dehradun', detail: 'B.Tech, Computer Science & Engineering', years: '2024–2028', score: '7.56/10' },
  { school: 'Universal Academy, Dehradun', detail: 'Class XII (CBSE)', years: '2024', score: '69%' },
  { school: 'Universal Academy, Dehradun', detail: 'Class X (CBSE)', years: '2022', score: '85%' },
];

// The résumé lists no paid/professional roles; the closest verifiable "experience" is programs & responsibilities.
export const experience = [
  { title: 'Infosys iOS Student Developer Program Bootcamp', when: '2026', detail: 'Selected in a technical screening for a cohort of 100 students from four universities. Trained in Swift and iOS app development.' },
  { title: 'Class Representative', when: '3 years', detail: '' },
];

export const achievements = [
  { title: 'Infosys iOS Student Developer Program Bootcamp', when: '2026' },
  { title: 'Python Bootcamp', when: 'completed' },
  { title: 'AWS Jam Sessions', when: 'participant' },
  { title: 'Class Representative', when: '3 years' },
];
