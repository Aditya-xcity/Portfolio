// Flagship projects: the seven featured cards, in display order. Text is as supplied by Aditya.
// Older projects stay in ./projects.js (unchanged); they are listed under "Earlier projects" and still power case.html.
//
// Banner images: drop a file named exactly `banner` below into BANNER_DIR. Until it exists, the card shows a neutral
// placeholder of the same size, so nothing shifts when the real image arrives. Specs are in the README ("Project banners").
export const BANNER_DIR = 'assets/img/projects/';
export const BANNER_EXT = 'webp';
export const BANNER_SIZE = { width: 1600, height: 900 }; // 16:9 source size; displayed at ~330-720px wide

export const GITHUB_ALL = 'https://github.com/Aditya-xcity?tab=repositories';

export const flagship = [
  {
    id: 'adios', banner: 'adios',
    name: 'AdiOS', subtitle: 'Embedded Operating System Runtime',
    description: 'AdiOS is a lightweight, operating system-inspired runtime designed for the Arduino Uno. It explores low-level system architecture, task scheduling, memory management and embedded computing within resource-constrained hardware, supported by firmware, development tools and testing infrastructure.',
    tags: ['C++', 'Arduino', 'Embedded Systems', 'Systems Programming'],
    github: 'https://github.com/Aditya-xcity/AdiOS',
  },
  {
    id: 'depthforge', banner: 'depthforge',
    name: 'DepthForge', subtitle: 'Single-Image 3D Reconstruction',
    description: 'DepthForge is a computer vision project that reconstructs 3D representations from single 2D images using depth estimation techniques. It combines image processing, depth prediction and interactive browser-based visualization, supported by research benchmarks and experimental evaluation.',
    tags: ['Python', 'Computer Vision', 'Deep Learning', '3D Reconstruction'],
    github: 'https://github.com/Aditya-xcity/DepthForge',
  },
  {
    id: 'touchgraph', banner: 'touchgraph',
    name: 'TouchGraph', subtitle: 'Accessible Mathematical Visualization',
    description: 'TouchGraph is an accessibility-focused web application that transforms mathematical graphs into interactive auditory experiences. Through graph sonification and keyboard-based navigation, it aims to help visually impaired users explore mathematical functions and understand graphical relationships without relying solely on visual representations.',
    tags: ['JavaScript', 'Accessibility', 'Mathematics', 'Audio Processing'],
    github: 'https://github.com/Aditya-xcity/TouchGraph',
  },
  {
    id: 'nfc-attendance-pro', banner: 'nfc-attendance-pro',
    name: 'NFC Attendance Pro', subtitle: 'Tap & Track',
    description: 'Tap & Track is an NFC-powered attendance management system designed to simplify traditional attendance recording. It integrates contactless identification, a Flask-based web application, Excel-based record management and virtual NFC reader testing to explore automated attendance workflows.',
    tags: ['Python', 'Flask', 'NFC', 'IoT', 'Automation'],
    github: 'https://github.com/Aditya-xcity/nfc-attendance-pro',
  },
  {
    id: 'contour-extractor', banner: 'contour-extractor',
    name: 'Contour Extractor', subtitle: 'Intelligent Line-Art Extraction',
    description: 'Contour Extractor is a computer vision application that converts digital images into structured line-art representations using image segmentation and neural extraction techniques. Its interactive browser-based tracing workspace supports creative workflows, digital illustration and image-to-outline transformation.',
    tags: ['Python', 'Computer Vision', 'Image Segmentation', 'Digital Art'],
    github: 'https://github.com/Aditya-xcity/Contour-Extractor',
    // This repository is a fork (GitHub reports the parent as LyreZ61/contour-extractor). Shown on the card; do not remove.
    attribution: { text: 'Fork of', label: 'LyreZ61/contour-extractor', href: 'https://github.com/LyreZ61/contour-extractor' },
  },
  {
    id: 'pyq-portal', banner: 'pyq-portal',
    name: 'PYQ Portal', subtitle: 'Academic Resource Platform',
    description: 'PYQ Portal is a centralized academic resource platform designed for Graphic Era students. It organizes previous-year question papers, study notes, laboratory manuals and syllabus documents into a unified digital library, simplifying resource discovery and reducing the time students spend searching for study materials.',
    tags: ['EdTech', 'Web Development', 'JavaScript', 'Resource Management'],
    github: 'https://github.com/Aditya-xcity/pyq-portal',
  },
  {
    id: 'portfolio', banner: 'portfolio',
    name: 'Portfolio', subtitle: 'Interactive Developer Showcase',
    description: 'An interactive personal portfolio showcasing my journey as a software developer through technical projects, programming achievements and creative experiments. The platform brings together project case studies, interactive web experiences and personalized visual elements to communicate my technical capabilities and professional growth.',
    tags: ['Frontend Development', 'UI/UX', 'JavaScript', 'Web Development'],
    github: 'https://github.com/Aditya-xcity/Portfolio',
  },
];
