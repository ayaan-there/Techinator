import { e, group } from './helpers.mjs';

const dev = [
  e('Git', 'Git', ['version-control', 'distributed', 'command-line', 'linus-torvalds', 'collaboration'], { open_source: true }),
  e('Docker', 'Docker_(software)', ['containers', 'devops', 'virtualization', 'deployment', 'cloud-computing'], { open_source: null }),
  e('Kubernetes', 'Kubernetes', ['containers', 'devops', 'orchestration', 'google', 'cloud-computing'], { open_source: true, aliases: ['K8s'] }),
  e('Terraform', 'Terraform_(software)', ['infrastructure-as-code', 'devops', 'hashicorp', 'cloud-computing', 'declarative'], { open_source: null }),
  e('Ansible', 'Ansible_(software)', ['automation', 'devops', 'red-hat', 'configuration-management', 'agentless'], { open_source: true }),
  e('Puppet', 'Puppet_(software)', ['automation', 'devops', 'configuration-management', 'declarative', 'enterprise'], { open_source: null }),
  e('Chef', 'Chef_(software)', ['automation', 'devops', 'configuration-management', 'ruby', 'infrastructure-as-code'], { open_source: true }),
  e('Jenkins', 'Jenkins_(software)', ['ci-cd', 'automation', 'java', 'build-server', 'plugins'], { open_source: true }),
  e('CircleCI', 'CircleCI', ['ci-cd', 'automation', 'cloud-computing', 'saas', 'deployment'], { open_source: false }),
  e('Travis CI', 'Travis_CI', ['ci-cd', 'automation', 'github', 'hosted-service', 'open-source-projects'], { open_source: null }),
  e('Grafana', 'Grafana', ['observability', 'dashboards', 'metrics', 'visualization', 'monitoring'], { open_source: true }),
  e('Prometheus', 'Prometheus_(software)', ['observability', 'metrics', 'monitoring', 'time-series', 'cncf'], { open_source: true }),
  e('Logstash', 'Logstash', ['observability', 'logs', 'data-pipeline', 'elastic', 'etl'], { open_source: null }),
  e('Kibana', 'Kibana', ['observability', 'logs', 'visualization', 'elastic', 'dashboards'], { open_source: null }),
  e('NGINX', 'Nginx', ['web-server', 'reverse-proxy', 'load-balancing', 'performance', 'backend'], { open_source: true }),
  e('Apache HTTP Server', 'Apache_HTTP_Server', ['web-server', 'apache', 'http', 'modules', 'historic'], { open_source: true, aliases: ['Apache', 'httpd'] }),
  e('RabbitMQ', 'RabbitMQ', ['message-queue', 'amqp', 'distributed-systems', 'erlang', 'backend'], { open_source: true }),
  e('Apache Kafka', 'Apache_Kafka', ['event-streaming', 'distributed-systems', 'apache', 'linkedin', 'data-pipeline'], { open_source: true, aliases: ['Kafka'] }),
  e('Apache Spark', 'Apache_Spark', ['big-data', 'distributed-computing', 'apache', 'scala', 'data-science'], { open_source: true, aliases: ['Spark'] }),
  e('Apache Hadoop', 'Apache_Hadoop', ['big-data', 'distributed-computing', 'apache', 'mapreduce', 'hdfs'], { open_source: true, aliases: ['Hadoop'] }),
];

const editors = [
  e('Visual Studio Code', 'Visual_Studio_Code', ['code-editor', 'microsoft', 'electron', 'extensions', 'cross-platform'], { open_source: true, aliases: ['VS Code'] }),
  e('Visual Studio', 'Microsoft_Visual_Studio', ['ide', 'microsoft', 'windows', 'dotnet', 'debugger'], { open_source: false }),
  e('IntelliJ IDEA', 'IntelliJ_IDEA', ['ide', 'jetbrains', 'java', 'kotlin', 'plugins'], { open_source: null }),
  e('PyCharm', 'PyCharm', ['ide', 'jetbrains', 'python', 'debugger', 'data-science'], { open_source: null }),
  e('WebStorm', 'WebStorm', ['ide', 'jetbrains', 'javascript', 'web-development', 'debugger'], { open_source: false }),
  e('Eclipse', 'Eclipse_(software)', ['ide', 'java', 'plugins', 'ibm', 'desktop-apps'], { open_source: true }),
  e('Vim', 'Vim_(text_editor)', ['text-editor', 'modal-editing', 'command-line', 'unix', 'keyboard-driven'], { open_source: true }),
  e('Neovim', 'Neovim', ['text-editor', 'modal-editing', 'lua', 'vim-compatible', 'extensible'], { open_source: true }),
  e('Emacs', 'GNU_Emacs', ['text-editor', 'lisp', 'gnu', 'extensible', 'keyboard-driven'], { open_source: true }),
  e('Sublime Text', 'Sublime_Text', ['text-editor', 'cross-platform', 'fast', 'plugins', 'proprietary'], { open_source: false }),
  e('Atom', 'Atom_(text_editor)', ['text-editor', 'github', 'electron', 'hackable', 'discontinued'], { open_source: true }),
  e('Postman', 'Postman_(software)', ['api-testing', 'http', 'collaboration', 'indian-founded', 'developer-tools'], { open_source: false, country: 'India' }),
  e('Insomnia', 'Insomnia_(software)', ['api-testing', 'http', 'graphql', 'kong', 'desktop-apps'], { open_source: true }),
];

const javascript = [
  e('npm', 'Npm', ['javascript', 'package-manager', 'nodejs', 'registry', 'github'], { open_source: true }),
  e('Yarn', 'Yarn_(package_manager)', ['javascript', 'package-manager', 'nodejs', 'workspaces', 'facebook'], { open_source: true }),
  e('pnpm', 'Pnpm', ['javascript', 'package-manager', 'nodejs', 'content-addressable', 'monorepo'], { open_source: true }),
  e('Webpack', 'Webpack', ['javascript', 'bundler', 'frontend', 'modules', 'plugins'], { open_source: true }),
  e('Vite', 'Vite_(software)', ['javascript', 'bundler', 'frontend', 'dev-server', 'esbuild'], { open_source: true }),
  e('Rollup', 'Rollup_(software)', ['javascript', 'bundler', 'frontend', 'tree-shaking', 'libraries'], { open_source: true }),
  e('esbuild', 'Esbuild', ['javascript', 'bundler', 'go', 'performance', 'transpiler'], { open_source: true }),
  e('Babel', 'Babel_(transcompiler)', ['javascript', 'transpiler', 'compiler', 'plugins', 'web-development'], { open_source: true }),
  e('ESLint', 'ESLint', ['javascript', 'linting', 'static-analysis', 'plugins', 'code-quality'], { open_source: true }),
  e('Prettier', 'Prettier_(software)', ['javascript', 'code-formatting', 'opinionated', 'code-quality', 'multi-language'], { open_source: true }),
  e('Jest', 'Jest_(framework)', ['javascript', 'testing', 'facebook', 'unit-tests', 'snapshots'], { open_source: true }),
  e('Vitest', 'Vitest', ['javascript', 'testing', 'vite', 'unit-tests', 'fast'], { open_source: true }),
  e('Playwright', 'Playwright_(software)', ['testing', 'browser-automation', 'microsoft', 'e2e-tests', 'cross-browser'], { open_source: true }),
  e('Cypress', 'Cypress_(software)', ['javascript', 'testing', 'browser-automation', 'e2e-tests', 'frontend'], { open_source: null }),
  e('Selenium', 'Selenium_(software)', ['testing', 'browser-automation', 'webdriver', 'cross-browser', 'multi-language'], { open_source: true }),
  e('Puppeteer', 'Puppeteer', ['testing', 'browser-automation', 'google', 'chromium', 'nodejs'], { open_source: true }),
  e('Node.js', 'Node.js', ['javascript', 'runtime', 'backend', 'v8', 'event-driven'], { open_source: true, aliases: ['Node'] }),
  e('Deno', 'Deno_(software)', ['javascript', 'typescript', 'runtime', 'rust', 'secure-by-default'], { open_source: true }),
];

const databases = [
  e('PostgreSQL', 'PostgreSQL', ['databases', 'sql', 'relational', 'acid', 'extensions'], { open_source: true, aliases: ['Postgres'] }),
  e('MySQL', 'MySQL', ['databases', 'sql', 'relational', 'oracle', 'web-development'], { open_source: null }),
  e('MariaDB', 'MariaDB', ['databases', 'sql', 'relational', 'mysql-fork', 'monty-widenius'], { open_source: true }),
  e('MongoDB', 'MongoDB', ['databases', 'nosql', 'documents', 'json-like', 'distributed'], { open_source: null }),
  e('Redis', 'Redis', ['databases', 'in-memory', 'key-value', 'cache', 'data-structures'], { open_source: null }),
  e('SQLite', 'SQLite', ['databases', 'sql', 'embedded', 'serverless', 'single-file'], { open_source: true }),
  e('Elasticsearch', 'Elasticsearch', ['databases', 'search-engine', 'lucene', 'distributed', 'elastic'], { open_source: null }),
  e('Apache Cassandra', 'Apache_Cassandra', ['databases', 'nosql', 'wide-column', 'distributed', 'fault-tolerance'], { open_source: true, aliases: ['Cassandra'] }),
  e('Neo4j', 'Neo4j', ['databases', 'graph', 'cypher', 'nodes-relationships', 'java'], { open_source: null }),
];

export const tools = [
  ...group('tool', ['developer-tools', 'devops', 'software-infrastructure'], dev),
  ...group('tool', ['developer-tools', 'programming', 'software'], editors),
  ...group('tool', ['developer-tools', 'web-development', 'software'], javascript),
  ...group('tool', ['developer-tools', 'data', 'software-infrastructure'], databases),
];
