// All projects (earlier work; the seven flagship cards live in ./flagship.js). Text is carried over from the original site unless `source` says otherwise.
// Optional fields you can add later: image (path), gallery [paths], demo (url), features [..], journey (string).
// `status` uses the original site's own labels; it is omitted where the original gave none.
// `legacyAnchor` is kept as data from the previous site (old #case-* anchors); nothing reads it today.
export const projects = [
  {
    id: 'khelo', legacyAnchor: 'case-Khelo', featured: true, year: 2026, status: 'Android Development',
    name: 'Khelo', hue: 152,
    tagline: 'Help recreational players find a game with room to join or organize one of their own.',
    overview: 'Browse and search sample listings, inspect capacity, and join, leave, or create a game. The Create flow preserves a draft during activity recreation.',
    features: ['Sport and date filters', 'Match drafts saved across tabs', 'Open spots update as players join or leave'], // résumé
    stack: ['Kotlin', 'Android Views', 'Material 3'], categories: ['Android'],
    links: { github: 'https://github.com/Aditya-xcity/Khelo' },
  },
  {
    id: 'geodetect', legacyAnchor: 'case-GeoDetect-YOLOv8', featured: true, year: 2026, status: 'Prototype',
    name: 'GeoDetect', hue: 200,
    tagline: 'Give someone evaluating an object detector a way to inspect predictions on images.',
    overview: 'The Flask app accepts uploads or samples, loads YOLO weights, draws bounding boxes, and summarizes detections.',
    features: ['Trained YOLOv8s to spot aircraft and ships in satellite images using 4,450+ labeled images from public datasets', 'Reached about 94% mAP@50', 'Flask upload page displays bounding boxes and confidence scores'], // résumé
    stack: ['Python', 'Flask', 'OpenCV', 'Ultralytics'], categories: ['Machine Learning & AI', 'Computer Vision'],
    links: { github: 'https://github.com/Aditya-xcity/GeoDetect-YOLOv8' },
  },
  {
    id: 'pyq-portal', legacyAnchor: 'case-pyq-portal', featured: true, year: 2025, status: 'Completed',
    name: 'PYQ Portal', hue: 34,
    tagline: 'Make previous-year exam papers easier for B.Tech students to locate.',
    overview: 'A Python script builds a directory manifest from the papers on disk. The browser reads that manifest to show the archive on a static host.',
    stack: ['Python', 'JavaScript', 'GitHub Pages'], categories: ['Web & Backend', 'Systems & Utilities'],
    links: { github: 'https://github.com/Aditya-xcity/pyq-portal' },
  },
  {
    id: 'nfc-attendance-pro', legacyAnchor: 'case-nfc-attendance-pro', year: 2025, status: 'Prototype',
    name: 'Tap & Track', subtitle: 'NFC Attendance Pro', hue: 18,
    tagline: 'Explore a tap-based attendance workflow for classrooms and labs.',
    overview: 'Separate reader handling, session tracking, and storage. The scanner checks repeated UIDs and the application records attendance with timestamps.',
    stack: ['Python', 'Tkinter', 'NFC'], categories: ['Systems & Utilities'],
    // NOTE: the résumé lists this project as Java/JavaFX/MySQL; the old site said Python/Tkinter. Worth confirming which is accurate.
    links: { github: 'https://github.com/Aditya-xcity/nfc-attendance-pro' },
  },
  {
    id: 'rate-limiter-lab', legacyAnchor: 'case-RAteLimiiterMock', year: 2026, status: 'Experiment',
    name: 'Rate Limiter Lab', hue: 262,
    tagline: 'Show backend learners how request limits behave under bursts.',
    overview: 'A Flask UI and JSON endpoint exercise fixed windows, a sliding-window log, and a token bucket. A lock protects shared limiter state within the process.',
    stack: ['Python', 'Flask'], categories: ['Web & Backend', 'Systems & Utilities'],
    links: { github: 'https://github.com/Aditya-xcity/RAteLimiiterMock' },
  },
  {
    id: 'late-submission-predictor', legacyAnchor: 'case-late-submission-predictor', year: 2026, status: 'Experiment',
    name: 'Late Submission Predictor', hue: 320,
    tagline: 'Explore how recorded submission patterns relate to assignment deadlines.',
    overview: 'The script labels historical timestamps against a deadline, trains a classifier, and compares it with a baseline using stratified evaluation.',
    stack: ['Python', 'pandas', 'scikit-learn'], categories: ['Machine Learning & AI'],
    links: { github: 'https://github.com/Aditya-xcity/late-submission-predictor' },
  },
  {
    id: 'contour-extractor', legacyAnchor: 'case-Contour-Extractor', year: 2026, status: 'Prototype',
    name: 'Contour Extractor', hue: 180,
    tagline: 'Help artists turn a photo into a line-art reference they can trace in a browser.',
    overview: 'The fork documents a browser tracing workspace with configurable detail and PNG export. Its extraction pipeline builds on LyreZ61’s original contour-extractor.',
    stack: ['Python', 'Flask', 'OpenCV', 'JavaScript'], categories: ['Computer Vision', 'Web & Backend'],
    credit: 'Fork of LyreZ61’s contour-extractor',
    links: { github: 'https://github.com/Aditya-xcity/Contour-Extractor' },
  },
  {
    id: 'pokemon-battle-simulator', legacyAnchor: 'case-pokemon-battle-simulator', year: 2025, status: 'Prototype',
    name: 'Pokémon Battle Simulator', hue: 8,
    tagline: 'Recreate the feel of a classic turn-based battle for players of retro Pokémon games.',
    overview: 'Menu-driven combat updates HP and plays animations and sound. Pokémon data, interface constants, and configuration live in separate modules.',
    stack: ['Python', 'Pygame'], categories: ['Pokémon & Games'],
    links: { github: 'https://github.com/Aditya-xcity/pokemon-battle-simulator' },
  },
  {
    id: 'first-apple-app', legacyAnchor: 'case-first-apple-app', year: 2026, status: 'Experiment',
    name: 'Attendance Marker', subtitle: 'First Apple app', hue: 220,
    tagline: 'Explore how a small iOS interface can represent classroom attendance.',
    overview: 'A SwiftUI attendance view provides a focused exercise in representing attendance state on screen.',
    stack: ['Swift', 'SwiftUI'], categories: ['iOS / Swift'],
    links: { github: 'https://github.com/Aditya-xcity/first-apple-app' },
  },
  {
    id: 'vlabs', year: 2024, status: 'Early project',
    name: 'VLabs', hue: 48,
    tagline: 'A virtual chemistry lab for exploring reactions and seeing their results.',
    overview: 'A virtual chemistry lab for exploring reactions and seeing their results. It is where the journey began.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Python'], categories: ['Web & Backend'],
    links: { github: 'https://github.com/Aditya-xcity/Vlabs' },
  },
  {
    id: 'attendance-tracker', year: 2026, source: 'résumé only',
    name: 'Attendance Tracker', hue: 100,
    tagline: 'Mark attendance by roll number or nickname, with search and keyboard shortcuts.',
    overview: 'A web app for marking attendance by roll number or nickname, with search and keyboard shortcuts. Added session recovery and two export formats for sharing attendance records: PDF and CSV.',
    stack: ['HTML', 'CSS', 'JavaScript', 'jsPDF'], categories: ['Web & Backend', 'Systems & Utilities'],
    links: {}, // no public repository URL is recorded anywhere in the project; add `github` / `demo` when you have one
  },
];

