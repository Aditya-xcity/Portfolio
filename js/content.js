// Shared content for the 3D laptop screen and the workspace.
// Every fact comes from js/data/profile.js and js/data/projects.js (your résumé and earlier site) - nothing is invented here.
// Template: the laptop / Xcode-workspace layout is adapted from Piyush Kharola's MIT-licensed portfolio (see LICENSES/).
import { profile, links, skills, education } from './data/profile.js';
import { flagship } from './data/flagship.js';
import { esc } from './util.js';

const link = id => links.find(l => l.id === id);

export const PROFILE = {
  name: profile.name,
  role: 'CS Student & iOS Development Trainee',
  email: link('email').handle,
  avatar: profile.photo.src,
};

const camel = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w.toLowerCase())).join('');
const first = (arr, n) => arr.slice(0, n).join(' · ');
const q = s => `"${s}"`;

// The seven "files" of the portfolio. `id` matches a section id in index.html.
export const FILES = [
  {
    id: 'about', file: 'AdityaBhardwaj.swift', label: 'About', icon: 'swift',
    code: [
      'import SwiftUI',
      '',
      '// Computer science student · iOS development trainee · Dehradun',
      'struct AdityaBhardwaj: View {',
      '  let role = "CS student & iOS development trainee"',
      '  let degree = "B.Tech CSE, Graphic Era Hill University"',
      '  let graduating = 2028',
      `  let languages = [${skills[0].items.slice(0, 5).map(q).join(', ')}]`,
      '',
      '  var body: some View {',
      '    VStack(alignment: .leading, spacing: 12) {',
      '      Text("Aditya Bhardwaj")',
      '        .font(.largeTitle.bold())',
      '      Label(role, systemImage: "swift")',
      '    }',
      '  }',
      '}',
    ],
  },
  {
    id: 'projects', file: 'Projects.xcodeproj', label: 'Projects', icon: 'proj',
    code: [
      `// ${flagship.length} flagship projects`,
      'enum Project: CaseIterable {',
      ...flagship.map(p => `  case ${camel(p.name)}`.padEnd(30) + `// ${first(p.tags, 2)}`),
      '}',
    ],
  },
  {
    id: 'experience', file: 'History.git', label: 'Experience', icon: 'git',
    code: [
      '// git log --author="Aditya"',
      'let experience = [',
      '  Role(',
      `    title: ${q('iOS Student Developer Program Bootcamp')},`,
      '    with: "Infosys",',
      '    year: 2026,',
      '    cohort: "100 students · 4 universities"',
      '  ),',
      '  Role(title: "Class Representative", period: "3 years")',
      ']',
    ],
  },
  {
    id: 'skills', file: 'Package.swift', label: 'Skills', icon: 'package',
    code: [
      '// swift-tools-version: 6.0',
      'import PackageDescription',
      '',
      'let package = Package(',
      '  name: "AdityaBhardwaj",',
      '  dependencies: [',
      `    .languages(${skills[0].items.map(q).join(', ')}),`,
      `    .core(${skills[1].items.map(q).join(', ')}),`,
      `    .tools(${skills[2].items.slice(0, 4).map(q).join(', ')})`,
      '  ]',
      ')',
    ],
  },
  {
    id: 'achievements', file: 'Achievements.json', label: 'Certifications', icon: 'json',
    code: [
      'let achievements: [Achievement] = [',
      '  .bootcamp("Infosys iOS Student Developer Program", 2026),',
      '  .bootcamp("Python Bootcamp"),',
      '  .participant("AWS Jam Sessions"),',
      '  .leadership("Class Representative", years: 3)',
      ']',
    ],
  },
  {
    id: 'contact', file: 'Contact.swift', label: 'Contact', icon: 'swift',
    code: [
      'struct Contact {',
      `  let email = ${q(link('email').handle)}`,
      `  let github = ${q('github.com/Aditya-xcity')}`,
      `  let linkedin = ${q('linkedin.com/in/aditya-bhardwaj-ios')}`,
      '  let location = "Dehradun, India"',
      '}',
    ],
  },
];

// ---------------------------------------------------------------------------
// Tiny Swift-ish syntax highlighter shared by the canvas screen and the DOM.
const KEYWORDS = new Set(('import struct let var some enum case func return for in true false class ' +
  'extension self static private public init if else guard while').split(' '));

export function tokenize(line) {
  const out = [];
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(@\w+)|(\b\d+(?:\.\d+)?\b)|(\.\w+)|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_\d"]+)/g;
  let m;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ t: m[1], k: 'comment' });
    else if (m[2]) out.push({ t: m[2], k: 'string' });
    else if (m[3]) out.push({ t: m[3], k: 'keyword' });
    else if (m[4]) out.push({ t: m[4], k: 'number' });
    else if (m[5]) out.push({ t: m[5], k: 'member' });
    else if (m[6]) out.push({ t: m[6], k: KEYWORDS.has(m[6]) ? 'keyword' : /^[A-Z]/.test(m[6]) ? 'type' : 'plain' });
    else out.push({ t: m[0], k: 'plain' });
  }
  return out;
}

export function highlightHTML(line) {
  return tokenize(line).map(({ t, k }) => (k === 'plain' ? esc(t) : `<span class="tk-${k}">${esc(t)}</span>`)).join('');
}

export const SYNTAX = {
  light: { plain: '#1f2328', keyword: '#ad3da4', string: '#c41a16', comment: '#5d6c79', number: '#1c00cf', type: '#3900a0', member: '#326d74' },
  dark:  { plain: '#e6e7ea', keyword: '#fc5fa3', string: '#fc6a5d', comment: '#7f8c98', number: '#d0bf69', type: '#5dd8ff', member: '#67b7a4' },
};
