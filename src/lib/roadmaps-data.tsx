import { Code2, Server, Layers, Smartphone, Coffee, Settings, Link2, Database, Brain } from 'lucide-react';
import React from 'react';

// Helper to define the roadmap structure
export interface RoadmapNode {
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  links: Array<{ title: string; url: string }>;
  prerequisites: string[];
  position: { x: number; y: number };
}

export interface Roadmap {
  title: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  nodes: RoadmapNode[];
}

export const roadmapsData: Record<string, Roadmap> = {
    frontend: {
      title: 'Frontend Development',
      icon: <Code2 className="w-6 h-6 text-white" />,
      color: 'from-blue-500 to-cyan-500',
      description: 'Master modern frontend technologies and frameworks',
      nodes: [
        // Fundamentals
        { id: 'internet', title: 'How the Internet Works', level: 'beginner', description: 'DNS, HTTP/HTTPS, Browsers', links: [{ title: 'How the Internet Works', url: 'https://roadmap.sh/guides/how-internet-works' }], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'html-css', title: 'HTML & CSS', level: 'beginner', description: 'Semantic HTML, Flexbox, Grid', links: [{ title: 'MDN HTML', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' }, { title: 'CSS Tricks', url: 'https://css-tricks.com' }], prerequisites: ['internet'], position: { x: 350, y: 100 } },
        { id: 'javascript', title: 'JavaScript ES6+', level: 'beginner', description: 'DOM, Fetch API, Async/Await', links: [{ title: 'JavaScript.info', url: 'https://javascript.info' }], prerequisites: ['html-css'], position: { x: 350, y: 200 } },
        
        // Advanced JS & Tooling
        { id: 'typescript', title: 'TypeScript', level: 'intermediate', description: 'Static typing for JS', links: [{ title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/' }], prerequisites: ['javascript'], position: { x: 200, y: 300 } },
        { id: 'version-control', title: 'Git & GitHub', level: 'beginner', description: 'Version control basics', links: [{ title: 'Git Guide', url: 'https://git-scm.com/book/en/v2' }], prerequisites: ['javascript'], position: { x: 500, y: 300 } },

        // Frameworks
        { id: 'react', title: 'React.js', level: 'intermediate', description: 'Components, Hooks, State', links: [{ title: 'React Docs', url: 'https://react.dev' }], prerequisites: ['typescript'], position: { x: 200, y: 400 } },
        { id: 'nextjs', title: 'Next.js', level: 'intermediate', description: 'SSR, ISR, App Router', links: [{ title: 'Next.js Docs', url: 'https://nextjs.org' }], prerequisites: ['react'], position: { x: 200, y: 500 } },
        
        // CSS Frameworks
        { id: 'tailwind', title: 'Tailwind CSS', level: 'intermediate', description: 'Utility-first CSS', links: [{ title: 'Tailwind Docs', url: 'https://tailwindcss.com' }], prerequisites: ['html-css'], position: { x: 500, y: 400 } },
        
        // Advanced
        { id: 'testing', title: 'Testing (Jest/RTL)', level: 'advanced', description: 'Unit & Integration Testing', links: [{ title: 'Jest Docs', url: 'https://jestjs.io' }], prerequisites: ['react'], position: { x: 350, y: 600 } },
        { id: 'performance', title: 'Web Performance', level: 'advanced', description: 'Optimization, Vitals, SEO', links: [{ title: 'Web Vitals', url: 'https://web.dev/vitals/' }], prerequisites: ['nextjs'], position: { x: 350, y: 700 } }
      ]
    },
    backend: {
      title: 'Backend Development',
      icon: <Server className="w-6 h-6 text-white" />,
      color: 'from-green-500 to-emerald-500',
      description: 'Build scalable server-side applications',
      nodes: [
        // Basics
        { id: 'os-basics', title: 'OS & Terminal', level: 'beginner', description: 'Linux basics, Process management', links: [{ title: 'Linux Journey', url: 'https://linuxjourney.com/' }], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'language', title: 'Pick a Language', level: 'beginner', description: 'Node.js, Python, Go, or Java', links: [{ title: 'Node.js Docs', url: 'https://nodejs.org' }], prerequisites: ['os-basics'], position: { x: 350, y: 100 } },
        
        // Databases
        { id: 'relational-db', title: 'Relational DBs', level: 'intermediate', description: 'PostgreSQL, MySQL, SQL', links: [{ title: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/' }], prerequisites: ['language'], position: { x: 200, y: 200 } },
        { id: 'nosql-db', title: 'NoSQL DBs', level: 'intermediate', description: 'MongoDB, Redis, Cassandra', links: [{ title: 'MongoDB University', url: 'https://learn.mongodb.com/' }], prerequisites: ['language'], position: { x: 500, y: 200 } },
        
        // API Design
        { id: 'apis', title: 'API Design', level: 'intermediate', description: 'REST, GraphQL, gRPC', links: [{ title: 'REST API Guide', url: 'https://restfulapi.net/' }], prerequisites: ['language'], position: { x: 350, y: 300 } },
        { id: 'auth', title: 'Authentication', level: 'advanced', description: 'OAuth, JWT, Session Auth', links: [{ title: 'Auth0 Blog', url: 'https://auth0.com/blog/' }], prerequisites: ['apis'], position: { x: 350, y: 400 } },
        
        // Deployment
        { id: 'caching', title: 'Caching', level: 'advanced', description: 'Redis, Memcached, CDN', links: [{ title: 'Caching Overview', url: 'https://aws.amazon.com/caching/' }], prerequisites: ['apis'], position: { x: 200, y: 500 } },
        { id: 'security', title: 'Web Security', level: 'advanced', description: 'OWASP Top 10, Hashing', links: [{ title: 'OWASP', url: 'https://owasp.org/www-project-top-ten/' }], prerequisites: ['apis'], position: { x: 500, y: 500 } }
      ]
    },
    fullstack: {
      title: 'Full Stack Development',
      icon: <Layers className="w-6 h-6 text-white" />,
      color: 'from-purple-500 to-pink-500',
      description: 'End-to-end web development mastery',
      nodes: [
        { id: 'html-css-js', title: 'HTML/CSS/JS', level: 'beginner', description: 'The trinity of the web', links: [{ title: 'W3Schools', url: 'https://www.w3schools.com/' }], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'frontend-framework', title: 'Frontend Framework', level: 'intermediate', description: 'React, Vue, or Angular', links: [{ title: 'React Docs', url: 'https://react.dev' }], prerequisites: ['html-css-js'], position: { x: 200, y: 150 } },
        { id: 'backend-lang', title: 'Backend Language', level: 'intermediate', description: 'Node.js, Python, etc.', links: [{ title: 'Node.js', url: 'https://nodejs.org' }], prerequisites: ['html-css-js'], position: { x: 500, y: 150 } },
        
        { id: 'database', title: 'Databases', level: 'intermediate', description: 'SQL vs NoSQL, ORMs', links: [{ title: 'Prisma Docs', url: 'https://www.prisma.io/docs' }], prerequisites: ['backend-lang'], position: { x: 500, y: 250 } },
        { id: 'api-comm', title: 'API Communication', level: 'advanced', description: 'REST, GraphQL, TRPC', links: [{ title: 'TRPC Docs', url: 'https://trpc.io/' }], prerequisites: ['frontend-framework', 'backend-lang'], position: { x: 350, y: 350 } },
        
        { id: 'deployment', title: 'Deployment & DevOps', level: 'advanced', description: 'Docker, CI/CD, Vercel/AWS', links: [{ title: 'Vercel Docs', url: 'https://vercel.com/docs' }], prerequisites: ['api-comm'], position: { x: 350, y: 450 } }
      ]
    },
    mobile: {
      title: 'App Development',
      icon: <Smartphone className="w-6 h-6 text-white" />,
      color: 'from-orange-500 to-red-500',
      description: 'Native and cross-platform mobile',
      nodes: [
        { id: 'fundamentals', title: 'Programming Basics', level: 'beginner', description: 'Variables, loops, logic', links: [], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'react-native', title: 'React Native', level: 'intermediate', description: 'JS based mobile apps', links: [{ title: 'React Native', url: 'https://reactnative.dev' }], prerequisites: ['fundamentals'], position: { x: 200, y: 150 } },
        { id: 'flutter', title: 'Flutter', level: 'intermediate', description: 'Dart based mobile apps', links: [{ title: 'Flutter', url: 'https://flutter.dev' }], prerequisites: ['fundamentals'], position: { x: 500, y: 150 } },
        { id: 'native-ios', title: 'Native iOS (Swift)', level: 'advanced', description: 'Apple ecosystem', links: [{ title: 'Swift', url: 'https://swift.org' }], prerequisites: ['fundamentals'], position: { x: 200, y: 300 } },
        { id: 'native-android', title: 'Native Android', level: 'advanced', description: 'Kotlin/Java', links: [{ title: 'Android Developers', url: 'https://developer.android.com' }], prerequisites: ['fundamentals'], position: { x: 500, y: 300 } },
        { id: 'publishing', title: 'App Store Publishing', level: 'advanced', description: 'Play Store & App Store', links: [], prerequisites: ['react-native', 'flutter', 'native-ios', 'native-android'], position: { x: 350, y: 450 } }
      ]
    },
    java: {
      title: 'Java Full Stack',
      icon: <Coffee className="w-6 h-6 text-white" />,
      color: 'from-amber-500 to-yellow-500',
      description: 'Enterprise Java development stack',
      nodes: [
        { id: 'java-core', title: 'Core Java', level: 'beginner', description: 'Syntax, OOP, Collections', links: [{ title: 'Java Tutorial', url: 'https://docs.oracle.com/javase/tutorial/' }], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'advanced-java', title: 'Advanced Java', level: 'intermediate', description: 'Streams, Lambdas, Concurrency', links: [], prerequisites: ['java-core'], position: { x: 350, y: 100 } },
        { id: 'build-tools', title: 'Build Tools', level: 'intermediate', description: 'Maven, Gradle', links: [{ title: 'Maven', url: 'https://maven.apache.org' }], prerequisites: ['advanced-java'], position: { x: 200, y: 200 } },
        { id: 'spring-boot', title: 'Spring Boot', level: 'advanced', description: 'Dependency Injection, MVC', links: [{ title: 'Spring Boot', url: 'https://spring.io/projects/spring-boot' }], prerequisites: ['build-tools'], position: { x: 350, y: 300 } },
        { id: 'hibernate', title: 'Hibernate / JPA', level: 'advanced', description: 'ORM for Java', links: [{ title: 'Hibernate', url: 'https://hibernate.org' }], prerequisites: ['spring-boot'], position: { x: 500, y: 200 } },
        { id: 'testing-junit', title: 'Testing (JUnit)', level: 'intermediate', description: 'Unit testing in Java', links: [{ title: 'JUnit', url: 'https://junit.org' }], prerequisites: ['java-core'], position: { x: 500, y: 100 } }
      ]
    },
    devops: {
      title: 'DevOps Engineering',
      icon: <Settings className="w-6 h-6 text-white" />,
      color: 'from-indigo-500 to-blue-500',
      description: 'Infrastructure, automation, deployment',
      nodes: [
        { id: 'linux', title: 'Linux Fundamentals', level: 'beginner', description: 'Shell, Permissions, Bash', links: [{ title: 'Linux Command Line', url: 'https://linuxcommand.org/' }], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'networking', title: 'Networking', level: 'intermediate', description: 'DNS, OSI Model, TCP/IP', links: [], prerequisites: ['linux'], position: { x: 350, y: 100 } },
        { id: 'cloud', title: 'Cloud Providers', level: 'intermediate', description: 'AWS, Azure, GCP', links: [{ title: 'AWS', url: 'https://aws.amazon.com' }], prerequisites: ['networking'], position: { x: 200, y: 200 } },
        { id: 'docker', title: 'Docker', level: 'intermediate', description: 'Containerization', links: [{ title: 'Docker', url: 'https://www.docker.com' }], prerequisites: ['linux'], position: { x: 500, y: 200 } },
        { id: 'kubernetes', title: 'Kubernetes', level: 'advanced', description: 'Orchestration', links: [{ title: 'Kubernetes', url: 'https://kubernetes.io' }], prerequisites: ['docker'], position: { x: 500, y: 300 } },
        { id: 'ci-cd', title: 'CI/CD', level: 'advanced', description: 'Jenkins, GitHub Actions', links: [{ title: 'GitHub Actions', url: 'https://docs.github.com/en/actions' }], prerequisites: ['docker'], position: { x: 200, y: 300 } },
        { id: 'iac', title: 'IaC', level: 'advanced', description: 'Terraform, Ansible', links: [{ title: 'Terraform', url: 'https://www.terraform.io' }], prerequisites: ['cloud'], position: { x: 350, y: 400 } }
      ]
    },
    blockchain: {
      title: 'Blockchain Development',
      icon: <Link2 className="w-6 h-6 text-white" />,
      color: 'from-cyan-500 to-teal-500',
      description: 'Decentralized apps & smart contracts',
      nodes: [
        { id: 'cryptography', title: 'Cryptography', level: 'beginner', description: 'Hash functions, Public Key', links: [], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'blockchain-basics', title: 'Blockchain Basics', level: 'beginner', description: 'Blocks, Mining, Consensus', links: [{ title: 'Blockchain Demo', url: 'https://andersbrownworth.com/blockchain/' }], prerequisites: ['cryptography'], position: { x: 350, y: 100 } },
        { id: 'ethereum', title: 'Ethereum', level: 'intermediate', description: 'EVM, Gas, Wallets', links: [{ title: 'Ethereum', url: 'https://ethereum.org' }], prerequisites: ['blockchain-basics'], position: { x: 200, y: 200 } },
        { id: 'solidity', title: 'Solidity', level: 'intermediate', description: 'Smart Contract Language', links: [{ title: 'Solidity Docs', url: 'https://docs.soliditylang.org/' }], prerequisites: ['ethereum'], position: { x: 200, y: 300 } },
        { id: 'web3js', title: 'Web3.js / Ethers.js', level: 'intermediate', description: 'Frontend interaction', links: [], prerequisites: ['ethereum'], position: { x: 500, y: 200 } },
        { id: 'dapps', title: 'DApps', level: 'advanced', description: 'Decentralized Applications', links: [], prerequisites: ['solidity', 'web3js'], position: { x: 350, y: 400 } }
      ]
    },
    'system-design': {
      title: 'System Design',
      icon: <Database className="w-6 h-6 text-white" />,
      color: 'from-slate-500 to-gray-500',
      description: 'Scalable system architecture',
      nodes: [
        { id: 'networking-basics', title: 'Networking Basics', level: 'beginner', description: 'HTTP, TCP/IP, DNS', links: [], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'databases', title: 'Databases', level: 'intermediate', description: 'ACID, Indexing, Sharding', links: [], prerequisites: ['networking-basics'], position: { x: 350, y: 100 } },
        { id: 'caching', title: 'Caching', level: 'intermediate', description: 'Strategies, Eviction policies', links: [], prerequisites: ['databases'], position: { x: 200, y: 200 } },
        { id: 'load-balancing', title: 'Load Balancing', level: 'intermediate', description: 'L4 vs L7, Algorithms', links: [], prerequisites: ['networking-basics'], position: { x: 500, y: 200 } },
        { id: 'system-design-patterns', title: 'Design Patterns', level: 'advanced', description: 'Microservices, Event-driven', links: [{ title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' }], prerequisites: ['caching', 'load-balancing'], position: { x: 350, y: 350 } }
      ]
    },
    dsa: {
      title: 'Data Structures & Algorithms',
      icon: <Brain className="w-6 h-6 text-white" />,
      color: 'from-rose-500 to-pink-500',
      description: 'Problem solving & algorithmic thinking',
      nodes: [
        { id: 'complexity', title: 'Time & Space Complexity', level: 'beginner', description: 'Big O Notation', links: [], prerequisites: [], position: { x: 350, y: 0 } },
        { id: 'arrays-linked-lists', title: 'Arrays & Linked Lists', level: 'beginner', description: 'Linear data structures', links: [], prerequisites: ['complexity'], position: { x: 200, y: 100 } },
        { id: 'stacks-queues', title: 'Stacks & Queues', level: 'beginner', description: 'LIFO & FIFO', links: [], prerequisites: ['arrays-linked-lists'], position: { x: 500, y: 100 } },
        { id: 'trees-graphs', title: 'Trees & Graphs', level: 'intermediate', description: 'Hierarchical structures', links: [], prerequisites: ['stacks-queues'], position: { x: 350, y: 200 } },
        { id: 'sorting-searching', title: 'Sorting & Searching', level: 'intermediate', description: 'Merge Sort, Binary Search', links: [], prerequisites: ['arrays-linked-lists'], position: { x: 200, y: 300 } },
        { id: 'dp', title: 'Dynamic Programming', level: 'advanced', description: 'Optimization problems', links: [], prerequisites: ['trees-graphs'], position: { x: 500, y: 300 } }
      ]
    }
};