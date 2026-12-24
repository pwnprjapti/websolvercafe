export interface SkillGroup {
  id: 'frontend' | 'backend' | 'ai';
  label: string;
  items: { name: string; level: string }[];
}

export interface WorkflowStep {
  number: string;
  title: string;
  desc: string;
}

export const PORTFOLIO_PROFILE = {
  brandName: 'Pawan.dev',
  fullName: 'Pawan',
  handle: '@pawandev',
  roleLine: 'Full-Stack Web & App Developer • AI & Automation Engineer',
  heroHeadline: 'I Engineer Digital Products That Drive Real Growth.',
  heroBio:
    'I help founders and businesses launch reliable web apps, native mobile apps, and AI automation systems built for speed, trust, and measurable ROI.',
  domain: 'pawan.dev',
  email: 'your-email@example.com',
  telegramHandle: '@pawandev',
  telegramUrl: 'https://t.me/your-telegram',
  githubUrl: 'https://github.com/your-github',
};

export const HERO_METRICS = [
  { value: '100%', label: 'Custom Engineered' },
  { value: '24/7', label: 'AI & Automation' },
  { value: 'End-to-End', label: 'Web, Mobile & API' },
];

export const ABOUT_PILLARS = [
  {
    title: 'Business-First Architecture',
    desc: 'Every screen and API is designed to convert users, save hours, and scale reliably.',
  },
  {
    title: 'Clean, Maintainable Code',
    desc: 'Typed TypeScript, modular Node.js & Python backends, and battle-tested databases.',
  },
  {
    title: 'Practical AI & Automation',
    desc: 'Autonomous agents and workflow pipelines that remove manual bottlenecks.',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    label: 'Frontend & Mobile',
    items: [
      { name: 'React & Next.js', level: 'Web Apps' },
      { name: 'TypeScript', level: 'Core' },
      { name: 'Tailwind CSS', level: 'UI Systems' },
      { name: 'Kotlin & Compose', level: 'Android' },
      { name: 'Swift & SwiftUI', level: 'iOS' },
      { name: 'WordPress / PHP', level: 'CMS' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend & Databases',
    items: [
      { name: 'Node.js & Express', level: 'APIs' },
      { name: 'Python', level: 'Automation' },
      { name: 'REST & Webhooks', level: 'Integrations' },
      { name: 'MongoDB', level: 'NoSQL' },
      { name: 'PostgreSQL', level: 'SQL' },
      { name: 'MySQL', level: 'SQL' },
    ],
  },
  {
    id: 'ai',
    label: 'AI, Cloud & DevOps',
    items: [
      { name: 'OpenAI & Gemini APIs', level: 'LLMs' },
      { name: 'RAG Pipelines', level: 'Knowledge AI' },
      { name: 'Telegram & Bot APIs', level: 'Bots' },
      { name: 'Docker & Linux', level: 'Containers' },
      { name: 'VPS & Cloud Deploy', level: 'Hosting' },
      { name: 'Git & CI/CD', level: 'Workflow' },
    ],
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Discovery & ROI Goal',
    desc: 'Clarify your business objective, user flow, and measurable success criteria.',
  },
  {
    number: '02',
    title: 'UI & System Design',
    desc: 'Blueprint clean interfaces, database schemas, and API contracts before coding.',
  },
  {
    number: '03',
    title: 'Iterative Engineering',
    desc: 'Build modular frontend, mobile, and backend features with regular demos.',
  },
  {
    number: '04',
    title: 'AI & API Integration',
    desc: 'Connect payment gateways, webhooks, LLMs, and automated workflows.',
  },
  {
    number: '05',
    title: 'QA & Security Testing',
    desc: 'Verify edge cases, mobile responsiveness, speed, and data protection.',
  },
  {
    number: '06',
    title: 'Launch & Support',
    desc: 'Deploy to production VPS/cloud with monitoring and ongoing reliability.',
  },
];

export const WHY_WORK_WITH_ME: string[] = [
  'Direct 1-on-1 communication from idea to launch',
  'Conversion & ROI-focused product engineering',
  'Clean, well-structured, scalable codebase',
  'Full-stack ownership across Web, Mobile & AI',
  'Transparent milestones and fast turnaround',
  'Production VPS, Docker & cloud deployment',
];
