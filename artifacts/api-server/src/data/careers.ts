/**
 * Career catalog (seed data).
 *
 * In a traditional MERN setup this lives in MongoDB and is loaded by a seed
 * script. Here we keep it as an in-memory dataset so the recommendation
 * service can be exercised end-to-end without a DB round-trip. The shape
 * matches the OpenAPI `Career` schema and the same logic would work over a
 * persistent store.
 *
 * All skills/interests are stored lowercase to make matching case-insensitive.
 *
 * Each career also includes a `roadmap` — an ordered list of practical steps
 * a learner can follow to break into the field. This powers the "Career
 * Roadmap" view in the UI so each recommendation is actionable, not just
 * a label.
 */

export type Career = {
  id: string;
  name: string;
  description: string;
  requiredSkills: string[];
  relatedInterests: string[];
  roadmap: string[];
};

export const CAREERS: Career[] = [
  {
    id: "frontend-engineer",
    name: "Frontend Engineer",
    description:
      "Builds the user-facing parts of websites and web apps using modern JavaScript frameworks.",
    requiredSkills: [
      "html",
      "css",
      "javascript",
      "react",
      "typescript",
      "git",
    ],
    relatedInterests: ["design", "web", "ui", "user experience"],
    roadmap: [
      "Master the basics: HTML, CSS, and modern JavaScript (ES2020+).",
      "Learn a component framework — start with React.",
      "Add TypeScript for type safety on real projects.",
      "Practice responsive design and accessibility (WCAG).",
      "Ship 2–3 portfolio apps and deploy them publicly.",
      "Learn Git, code review, and basic CI/CD.",
    ],
  },
  {
    id: "backend-engineer",
    name: "Backend Engineer",
    description:
      "Designs and builds APIs, services, and the data layer that power applications.",
    requiredSkills: [
      "javascript",
      "node.js",
      "express",
      "sql",
      "mongodb",
      "git",
      "rest apis",
    ],
    relatedInterests: ["systems", "apis", "databases", "scalability"],
    roadmap: [
      "Get comfortable with Node.js and a backend framework like Express.",
      "Learn relational databases (PostgreSQL/MySQL) and SQL deeply.",
      "Add a NoSQL store like MongoDB and understand when to use which.",
      "Design and document REST APIs (and try GraphQL).",
      "Learn auth, sessions, JWTs, and security basics (OWASP Top 10).",
      "Practice writing tests and deploying services to the cloud.",
    ],
  },
  {
    id: "full-stack-developer",
    name: "Full Stack Developer",
    description:
      "Works across both frontend and backend to ship complete web applications.",
    requiredSkills: [
      "html",
      "css",
      "javascript",
      "react",
      "node.js",
      "express",
      "mongodb",
      "git",
    ],
    relatedInterests: ["web", "product", "startups", "building"],
    roadmap: [
      "Build a strong frontend foundation (HTML, CSS, JS, React).",
      "Learn Node.js + Express and connect to a database (MongoDB or SQL).",
      "Build a full MERN/PERN project end-to-end and deploy it.",
      "Add auth, file uploads, and third-party API integrations.",
      "Learn Git workflows and basic DevOps (CI/CD, environment configs).",
      "Iterate on a real product based on user feedback.",
    ],
  },
  {
    id: "data-scientist",
    name: "Data Scientist",
    description:
      "Uses statistics and machine learning to extract insights and build predictive models.",
    requiredSkills: [
      "python",
      "statistics",
      "pandas",
      "numpy",
      "machine learning",
      "sql",
    ],
    relatedInterests: ["math", "research", "ai", "data"],
    roadmap: [
      "Strengthen your math: statistics, probability, and linear algebra.",
      "Learn Python with pandas, NumPy, and matplotlib.",
      "Write SQL queries against real datasets.",
      "Study core ML algorithms (regression, trees, clustering).",
      "Complete 2–3 end-to-end Kaggle or portfolio projects.",
      "Communicate findings with notebooks, dashboards, and clear writing.",
    ],
  },
  {
    id: "machine-learning-engineer",
    name: "Machine Learning Engineer",
    description:
      "Designs, trains, and deploys machine learning models in production systems.",
    requiredSkills: [
      "python",
      "machine learning",
      "deep learning",
      "tensorflow",
      "pytorch",
      "linear algebra",
    ],
    relatedInterests: ["ai", "research", "math", "automation"],
    roadmap: [
      "Master Python and the scientific stack (NumPy, pandas, scikit-learn).",
      "Learn deep learning with PyTorch or TensorFlow.",
      "Study key architectures: CNNs, RNNs, Transformers.",
      "Practice the full ML lifecycle: data → train → evaluate → deploy.",
      "Learn MLOps basics: Docker, model serving, monitoring.",
      "Contribute to open-source or publish a research-style project.",
    ],
  },
  {
    id: "data-analyst",
    name: "Data Analyst",
    description:
      "Turns raw data into clear, business-friendly insights using SQL, spreadsheets, and dashboards.",
    requiredSkills: [
      "sql",
      "excel",
      "statistics",
      "data visualization",
      "python",
    ],
    relatedInterests: ["business", "data", "analytics"],
    roadmap: [
      "Become fluent in SQL — joins, aggregations, window functions.",
      "Get strong with Excel/Google Sheets (pivot tables, formulas).",
      "Learn a BI tool: Tableau, Power BI, or Looker Studio.",
      "Pick up Python or R for deeper analysis.",
      "Practice telling stories with data — clear charts, clear narrative.",
      "Build a portfolio of 3 case studies on real public datasets.",
    ],
  },
  {
    id: "mobile-developer",
    name: "Mobile App Developer",
    description:
      "Builds native or cross-platform mobile apps for Android and iOS.",
    requiredSkills: [
      "java",
      "kotlin",
      "swift",
      "react native",
      "flutter",
      "git",
    ],
    relatedInterests: ["mobile", "apps", "ux", "product"],
    roadmap: [
      "Pick a stack: native (Kotlin/Swift) or cross-platform (React Native/Flutter).",
      "Build and ship a small app to a real device.",
      "Learn navigation, state management, and persistent storage.",
      "Integrate REST APIs, push notifications, and auth.",
      "Publish at least one app to the Play Store or App Store.",
      "Study mobile UX patterns and platform guidelines.",
    ],
  },
  {
    id: "devops-engineer",
    name: "DevOps Engineer",
    description:
      "Automates infrastructure, deployments, and monitoring to keep systems reliable.",
    requiredSkills: [
      "linux",
      "docker",
      "kubernetes",
      "ci/cd",
      "aws",
      "bash",
      "git",
    ],
    relatedInterests: ["infrastructure", "automation", "cloud", "reliability"],
    roadmap: [
      "Get comfortable with Linux and the shell (bash scripting).",
      "Learn Docker — package and run any app in a container.",
      "Pick a cloud (AWS, GCP, or Azure) and learn its core services.",
      "Master a CI/CD tool (GitHub Actions, GitLab CI).",
      "Learn infrastructure-as-code with Terraform.",
      "Add Kubernetes and observability (logs, metrics, tracing).",
    ],
  },
  {
    id: "cybersecurity-analyst",
    name: "Cybersecurity Analyst",
    description:
      "Protects systems and data by detecting threats and enforcing security best practices.",
    requiredSkills: [
      "networking",
      "linux",
      "security",
      "cryptography",
      "python",
    ],
    relatedInterests: ["security", "ethical hacking", "privacy"],
    roadmap: [
      "Learn networking fundamentals: TCP/IP, DNS, HTTP, TLS.",
      "Get fluent in Linux and command-line tools.",
      "Study OWASP Top 10 and common attack patterns.",
      "Practice on platforms like TryHackMe or HackTheBox.",
      "Learn a scripting language (Python) for automation.",
      "Earn a foundational cert: CompTIA Security+ or equivalent.",
    ],
  },
  {
    id: "cloud-engineer",
    name: "Cloud Engineer",
    description:
      "Designs and operates scalable systems on cloud platforms like AWS, Azure, or GCP.",
    requiredSkills: [
      "aws",
      "linux",
      "docker",
      "kubernetes",
      "terraform",
      "networking",
    ],
    relatedInterests: ["cloud", "infrastructure", "scalability"],
    roadmap: [
      "Pick a cloud provider and learn its core compute/storage/network services.",
      "Get hands-on with Linux and basic networking.",
      "Learn Docker, then Kubernetes for orchestration.",
      "Use Terraform to provision infrastructure as code.",
      "Earn an associate-level cloud certification.",
      "Design and document a real reference architecture.",
    ],
  },
  {
    id: "ui-ux-designer",
    name: "UI/UX Designer",
    description:
      "Designs intuitive, beautiful interfaces and shapes how users experience a product.",
    requiredSkills: [
      "figma",
      "user research",
      "wireframing",
      "prototyping",
      "design systems",
    ],
    relatedInterests: ["design", "art", "psychology", "user experience"],
    roadmap: [
      "Master Figma — components, auto layout, variants.",
      "Study UX foundations: heuristics, accessibility, information architecture.",
      "Practice user research: interviews, surveys, usability tests.",
      "Build a small design system (typography, color, components).",
      "Redesign 2–3 real apps as portfolio case studies.",
      "Learn to collaborate with engineers and ship designs.",
    ],
  },
  {
    id: "ai-research-engineer",
    name: "AI Research Engineer",
    description:
      "Pushes the frontier of AI by exploring novel architectures and training techniques.",
    requiredSkills: [
      "python",
      "deep learning",
      "pytorch",
      "linear algebra",
      "research",
      "machine learning",
    ],
    relatedInterests: ["ai", "research", "math"],
    roadmap: [
      "Build deep math foundations: linear algebra, calculus, probability.",
      "Master PyTorch and modern deep learning techniques.",
      "Read and reproduce papers (start with seminal Transformer papers).",
      "Contribute to open-source ML libraries.",
      "Publish or pre-print your own small research project.",
      "Pursue a graduate degree or strong industry research role.",
    ],
  },
];
