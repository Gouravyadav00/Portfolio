// Single source of truth for resume content used across the portfolio.

export const profile = {
  name: 'GOURAV YADAV',
  alterEgo: 'Krrish-Engineer',
  tagline: 'Software Engineer · AI/ML, Full-Stack & Cloud',
  headline: 'I ship production AI systems that wear capes.',
  summary:
    'Software Engineer with 2+ years shipping production AI/ML and full-stack platforms across defence, telecom, security and enterprise IT. End-to-end ownership of four shipped products at Infraknit covering hybrid semantic + lexical search over vector embeddings, OCR-driven document intelligence, time-series predictive analytics, and unified SIEM/SOAR identity. Previously delivered AWS cost optimization and DevOps automation at Autodesk across 180+ AWS accounts.',
  contact: {
    email: 'gouravyadav200220@gmail.com',
    phone: '+91 8570803435',
    linkedin: 'https://linkedin.com/in/gourav-ydv',
    location: 'India',
  },
};

export const skillGroups = [
  {
    title: 'AI / ML',
    icon: '◬',
    items: [
      'Sentence Transformers (all-MiniLM-L6-v2)',
      'pgvector — Vector & Semantic Search',
      'Hybrid Retrieval',
      'XGBoost · Scikit-learn',
      'Time-Series Forecasting',
      'EasyOCR · PyMuPDF',
      'Multi-label Classification',
      'LangChain · HuggingFace',
    ],
  },
  {
    title: 'Backend',
    icon: '◯',
    items: [
      'Python · TypeScript',
      'FastAPI · Flask · Django',
      'SQLAlchemy 2.0 (async)',
      'REST APIs · WebSockets',
      'JWT · OAuth / OIDC',
      'SlowAPI · Pydantic 2',
    ],
  },
  {
    title: 'Frontend',
    icon: '⬡',
    items: [
      'React 19 · TypeScript',
      'Vite · React Router 7',
      'TanStack Query 5',
      'Tailwind CSS · Recharts',
      'Leaflet · pdfjs-dist',
      'Three.js · Framer Motion',
    ],
  },
  {
    title: 'Data & Cloud',
    icon: '◇',
    items: [
      'PostgreSQL (pgvector, tsvector, GIN)',
      'MySQL · MS-SQL · MongoDB',
      'Cassandra · Redis · Oracle · ClickHouse',
      'AWS (EC2, Lambda, S3, RDS)',
      'Docker · Nginx · systemd',
      'PyInstaller · CI/CD',
    ],
  },
  {
    title: 'Security & Identity',
    icon: '✦',
    items: [
      'Keycloak · OIDC SSO',
      'Wazuh SIEM · Shuffle SOAR',
      'OpenSearch Security · RBAC',
      'Fernet · bcrypt · python-jose',
      'LDAP / Active Directory',
      'MITRE ATT&CK',
    ],
  },
];

export const experience = [
  {
    company: 'Infraknit Technologies',
    location: 'Noida',
    role: 'Software Engineer — AI/ML & Full-Stack',
    period: 'Sept 2025 — Present',
    badge: 'CURRENT',
    description:
      'End-to-end ownership of four shipped production products. Designed data models, FastAPI backends, cross-platform Python agents, AI/ML pipelines, React 19 consoles, deployment installers and rollback flows.',
    highlights: [
      'Shipped 4 enterprise products in 8 months: SIEM/SOAR, NMS with predictive analytics, end-to-end asset management, AI-driven IETM viewer.',
      'Designed hybrid semantic + lexical search (pgvector + tsvector) over sentence-transformer embeddings — fully offline / air-gapped.',
      'Built in-house time-series forecasting that shifted a national NMS from reactive to proactive capacity planning.',
      'Authored cross-platform Python agents (Windows Service + Linux systemd) with Fernet-encrypted offline buffers.',
    ],
  },
  {
    company: 'Autodesk',
    location: 'Bangalore',
    role: 'Software Development Engineer (Intern → SDE)',
    period: 'Jan 2024 — Mar 2025',
    badge: 'PRIOR',
    description:
      'Built cloud cost-optimization tooling and DevOps automation across 180+ AWS accounts, reducing infrastructure spend and triage latency.',
    highlights: [
      'Rebuilt the Velocity Dashboard to monitor cost, usage and scaling across 180+ AWS accounts.',
      'Engineered a Slack-based AI DevOps bot — cut response time from ~60 min to 1–2 min.',
      'Architected an AWS cost-optimization framework that saved $2,000+ from two pilot accounts in month one.',
    ],
  },
];

export const projects = [
  {
    id: 'ietm',
    title: 'IETM Viewer',
    subtitle: 'Indian Air Force · S1000D · Air-gapped',
    tags: ['FastAPI', 'pgvector', 'Sentence Transformers', 'EasyOCR', 'React 19', 'Docker'],
    accent: '#E2231A',
    summary:
      'Defence-grade Interactive Electronic Technical Manual platform with AI content classification and hybrid semantic + full-text search — running fully offline.',
    bullets: [
      'Hybrid pgvector cosine similarity + PostgreSQL tsvector / GIN over 384-dim sentence-transformer embeddings, CPU-only, offline.',
      '8-step PDF pipeline: PyMuPDF diagram detection · parallel EasyOCR · hotspot overlays · taxonomy classification (79 categories, 1,391 keywords) · cross-reference linking.',
      'Architected for 1,000 concurrent users; 22,000+ LOC across 70+ source files; DVD/USB build with bundled ML model.',
      'JWT + LDAP/AD · RBAC · ActivityLog & AuditLog · defusedxml hardening.',
    ],
    standards: ['S1000D', 'JSG0852', 'MIL-STD-3031', 'ATA iSpec 2200'],
  },
  {
    id: 'asset',
    title: 'Asset Management & Patch Deploy',
    subtitle: 'Built solo · End-to-end',
    tags: ['FastAPI', 'React 19', 'TypeScript', 'Windows Agent', 'Linux Agent', 'PyInstaller'],
    accent: '#FF3B2F',
    summary:
      'Full enterprise asset management platform with hardware/software discovery, lifecycle tracking, and an integrated patch-deployment job engine with rollback.',
    bullets: [
      'Patch-deployment engine for EXE / MSI / PowerShell / Windows Update (MSU) with file + registry rollback on failure.',
      'Windows agent (pywin32, WMI, registry, psutil, pystray, keyring) running as Task Scheduler service · Linux systemd agent.',
      'Asset lifecycle: hardware/software inventory · purchase cost · warranty · Leaflet geolocation mapping.',
      'INFRAKNIT_MASTER_KEY-gated agent bootstrap · JWT post-auth · Fernet-encrypted blobs · reportlab/openpyxl reports.',
    ],
  },
  {
    id: 'nms',
    title: 'NMS — DB & Port Monitoring',
    subtitle: 'Deployed at Airtel via Intellismart',
    tags: ['FastAPI', 'Async SQLAlchemy', 'XGBoost', '8 DB Engines', 'Python Agents'],
    accent: '#A60E04',
    summary:
      'Three-tier Network Management System with in-house predictive analytics that alerts operators before a breach instead of after.',
    bullets: [
      'In-house time-series forecasting for CPU / memory / storage / port-traffic exhaustion — alerts fire on the *forecast*, not the reading.',
      '8-engine DB connector abstraction: aiomysql, psycopg2, pymssql, pymongo, cassandra-driver, redis, oracledb, ClickHouse.',
      'Fernet-encrypted 10,000-entry offline buffer · salted-token auth · safe across unreliable MPLS / VPN links.',
      '5 async background services: stale-device detection · device sync · retention · DB & host alert scoring.',
    ],
  },
  {
    id: 'siem',
    title: 'Infra-SIEM — Unified SIEM + SOAR + SSO',
    subtitle: 'Production · On-premise',
    tags: ['Wazuh', 'Shuffle SOAR', 'Keycloak', 'OIDC', 'OpenSearch Security'],
    accent: '#E2231A',
    summary:
      'Combines open-source SIEM, SOAR and identity into a single rebranded product — SIEM + UEBA + DLP + EDR under one console with one login.',
    bullets: [
      'Unified Wazuh + Shuffle + Keycloak via OIDC — one user, one password, seamless session into both dashboards.',
      'OEM-grade UI rebrand via runtime JS overlay (MutationObserver) preserving 100% upstream Wazuh patch compatibility.',
      '3-layer clipboard interception (DOM rewrite + copy-event capture + navigator.clipboard shim) for the deploy-agent wizard.',
      'Idempotent ~23s replay pipeline · OpenSearch Security RBAC mapped from Keycloak realm roles.',
    ],
  },
];

export const sideProjects = [
  {
    title: 'Cloud Dynamics — AWS Cost Optimization',
    where: 'Autodesk',
    line: 'Real-time monitoring + ML-driven cost reduction. Saved $2,000+ from two AWS accounts in month one.',
  },
  {
    title: 'Velocity 2.0 — AWS Performance Dashboard',
    where: 'Autodesk',
    line: 'Hierarchical dashboard visualizing cost, usage and scaling insights across 180 AWS accounts.',
  },
  {
    title: 'Slack DevOps Bot',
    where: 'Autodesk',
    line: 'AI chatbot that auto-resolved DevOps FAQs and learned from human thread inputs — 60 min → 1–2 min.',
  },
  {
    title: 'Network Anomaly Detection & Spike Prediction',
    where: 'Infraknit',
    line: 'XGBoost + statistical time-series modelling over RRD-file telemetry to forecast traffic spikes.',
  },
];

export const stats = [
  { label: 'Production products shipped', value: '4' },
  { label: 'AWS accounts monitored', value: '180+' },
  { label: 'Concurrent users (IETM)', value: '1,000' },
  { label: 'Database engines integrated', value: '8' },
  { label: 'LOC in IETM', value: '22k+' },
  { label: 'Years in the field', value: '2+' },
];
