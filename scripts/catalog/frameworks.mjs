import { e, group } from './helpers.mjs';

const web = [
  e('React', 'React_(software)', ['javascript', 'frontend', 'meta', 'components', 'virtual-dom'], { open_source: true }),
  e('Angular', 'Angular_(web_framework)', ['typescript', 'frontend', 'google', 'components', 'spa'], { open_source: true }),
  e('Vue.js', 'Vue.js', ['javascript', 'frontend', 'components', 'progressive', 'evan-you'], { open_source: true, aliases: ['Vue'] }),
  e('Svelte', 'Svelte', ['javascript', 'frontend', 'compiler', 'components', 'no-virtual-dom'], { open_source: true }),
  e('Next.js', 'Next.js', ['react', 'frontend', 'vercel', 'server-rendering', 'full-stack'], { open_source: true, aliases: ['Next'] }),
  e('Nuxt', 'Nuxt', ['vue', 'frontend', 'server-rendering', 'full-stack', 'vue-js'], { open_source: true }),
  e('Remix', 'Remix_(software)', ['react', 'frontend', 'server-rendering', 'full-stack', 'shopify'], { open_source: true }),
  e('Astro', 'Astro_(software)', ['javascript', 'frontend', 'static-sites', 'islands', 'content-websites'], { open_source: true }),
  e('Ember.js', 'Ember.js', ['javascript', 'frontend', 'convention-over-configuration', 'spa', 'handlebars'], { open_source: true, aliases: ['Ember'] }),
  e('Backbone.js', 'Backbone.js', ['javascript', 'frontend', 'mvc', 'models', 'historic'], { open_source: true, aliases: ['Backbone'] }),
  e('jQuery', 'JQuery', ['javascript', 'frontend', 'dom-manipulation', 'web-browser', 'historic'], { open_source: true }),
  e('Express', 'Express.js', ['javascript', 'nodejs', 'backend', 'http-server', 'middleware'], { open_source: true, aliases: ['Express.js'] }),
  e('Django', 'Django_(web_framework)', ['python', 'backend', 'batteries-included', 'orm', 'admin-panel'], { open_source: true }),
  e('Flask', 'Flask_(web_framework)', ['python', 'backend', 'microframework', 'jinja', 'werkzeug'], { open_source: true }),
  e('FastAPI', 'FastAPI', ['python', 'backend', 'apis', 'async', 'type-hints'], { open_source: true }),
  e('Ruby on Rails', 'Ruby_on_Rails', ['ruby', 'backend', 'convention-over-configuration', 'mvc', 'basecamp'], { open_source: true, aliases: ['Rails'] }),
  e('Laravel', 'Laravel', ['php', 'backend', 'mvc', 'eloquent', 'artisan'], { open_source: true }),
  e('Symfony', 'Symfony', ['php', 'backend', 'components', 'enterprise', 'sensiolabs'], { open_source: true }),
  e('CodeIgniter', 'CodeIgniter', ['php', 'backend', 'mvc', 'lightweight', 'ellislab'], { open_source: true }),
  e('Spring Framework', 'Spring_Framework', ['java', 'backend', 'enterprise', 'dependency-injection', 'vmware'], { open_source: true, aliases: ['Spring'] }),
  e('ASP.NET Core', 'ASP.NET_Core', ['csharp', 'dotnet', 'microsoft', 'backend', 'cross-platform'], { open_source: true }),
  e('NestJS', 'NestJS', ['typescript', 'nodejs', 'backend', 'decorators', 'modular'], { open_source: true, aliases: ['Nest'] }),
  e('Meteor', 'Meteor_(web_framework)', ['javascript', 'full-stack', 'realtime', 'mongodb', 'nodejs'], { open_source: true }),
];

const apps = [
  e('Flutter', 'Flutter_(software)', ['dart', 'google', 'mobile-development', 'cross-platform', 'ui-toolkit'], { open_source: true }),
  e('React Native', 'React_Native', ['javascript', 'react', 'meta', 'mobile-development', 'cross-platform'], { open_source: true }),
  e('Ionic', 'Ionic_(framework)', ['javascript', 'mobile-development', 'cross-platform', 'web-components', 'capacitor'], { open_source: true }),
  e('Electron', 'Electron_(software_framework)', ['javascript', 'desktop-apps', 'chromium', 'nodejs', 'cross-platform'], { open_source: true }),
  e('Tauri', 'Tauri_(software)', ['rust', 'desktop-apps', 'webview', 'small-binaries', 'cross-platform'], { open_source: true }),
  e('Qt', 'Qt_(software)', ['cpp', 'desktop-apps', 'cross-platform', 'widgets', 'embedded'], { open_source: null }),
  e('.NET MAUI', '.NET_MAUI', ['csharp', 'microsoft', 'mobile-development', 'desktop-apps', 'cross-platform'], { open_source: true, aliases: ['MAUI'] }),
];

const css = [
  e('Tailwind CSS', 'Tailwind_CSS', ['css', 'frontend', 'utility-first', 'styling', 'design-systems'], { open_source: true, aliases: ['Tailwind'] }),
  e('Bootstrap', 'Bootstrap_(front-end_framework)', ['css', 'frontend', 'twitter', 'responsive-design', 'components'], { open_source: true }),
  e('Bulma', 'Bulma_(CSS_framework)', ['css', 'frontend', 'flexbox', 'responsive-design', 'no-javascript'], { open_source: true }),
];

const ai = [
  e('PyTorch', 'PyTorch', ['python', 'meta', 'deep-learning', 'tensors', 'research'], { open_source: true }),
  e('TensorFlow', 'TensorFlow', ['python', 'google', 'deep-learning', 'tensors', 'production-ml'], { open_source: true }),
  e('Keras', 'Keras', ['python', 'deep-learning', 'high-level-api', 'tensorflow', 'neural-networks'], { open_source: true }),
];

export const frameworks = [
  ...group('framework', ['web-development', 'software-framework', 'developer-tools'], web),
  ...group('framework', ['application-framework', 'developer-tools', 'user-interface'], apps),
  ...group('framework', ['web-development', 'frontend', 'developer-tools'], css),
  ...group('framework', ['ai', 'machine-learning', 'developer-tools'], ai),
];
