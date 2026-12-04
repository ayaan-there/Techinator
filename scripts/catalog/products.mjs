import { e, group } from './helpers.mjs';

const google = [
  e('Google Search', 'Google_Search', ['search', 'advertising', 'google', 'pagerank', 'web'], { open_source: false, country: 'United States' }),
  e('Gmail', 'Gmail', ['email', 'google', 'cloud-computing', 'communication', 'invitation-only-launch'], { open_source: false, country: 'United States' }),
  e('Google Maps', 'Google_Maps', ['maps', 'navigation', 'google', 'mobile-apps', 'location'], { open_source: false, country: 'United States' }),
  e('Google Chrome', 'Google_Chrome', ['web-browser', 'google', 'chromium', 'blink', 'cross-platform'], { open_source: false, country: 'United States', aliases: ['Chrome'] }),
  e('YouTube', 'YouTube', ['video', 'streaming', 'google', 'social-media', 'user-generated-content'], { open_source: false, country: 'United States' }),
  e('Google Drive', 'Google_Drive', ['cloud-storage', 'google', 'collaboration', 'files', 'saas'], { open_source: false, country: 'United States' }),
  e('Google Docs', 'Google_Docs', ['documents', 'google', 'collaboration', 'word-processing', 'saas'], { open_source: false, country: 'United States' }),
  e('Google Sheets', 'Google_Sheets', ['spreadsheets', 'google', 'collaboration', 'saas', 'productivity'], { open_source: false, country: 'United States' }),
  e('Google Meet', 'Google_Meet', ['video-conferencing', 'google', 'communication', 'remote-work', 'saas'], { open_source: false, country: 'United States' }),
  e('Google Cloud', 'Google_Cloud_Platform', ['cloud-computing', 'google', 'infrastructure', 'kubernetes', 'enterprise'], { open_source: false, country: 'United States', aliases: ['GCP'] }),
  e('Firebase', 'Firebase', ['mobile-development', 'google', 'backend-as-a-service', 'realtime-database', 'app-development'], { open_source: null, country: 'United States' }),
  e('Gemini', 'Gemini_(chatbot)', ['ai', 'google', 'chatbot', 'generative-ai', 'multimodal'], { open_source: false, country: 'United States', aliases: ['Google Gemini'] }),
];

const microsoft = [
  e('Microsoft Office', 'Microsoft_Office', ['productivity', 'microsoft', 'word', 'excel', 'powerpoint'], { open_source: false, country: 'United States', aliases: ['Office'] }),
  e('Microsoft Teams', 'Microsoft_Teams', ['collaboration', 'microsoft', 'messaging', 'video-conferencing', 'enterprise'], { open_source: false, country: 'United States', aliases: ['Teams'] }),
  e('Microsoft Outlook', 'Microsoft_Outlook', ['email', 'microsoft', 'calendar', 'productivity', 'exchange'], { open_source: false, country: 'United States', aliases: ['Outlook'] }),
  e('Microsoft Azure', 'Microsoft_Azure', ['cloud-computing', 'microsoft', 'infrastructure', 'enterprise', 'hybrid-cloud'], { open_source: false, country: 'United States', aliases: ['Azure'] }),
  e('GitHub', 'GitHub', ['developer-tools', 'version-control', 'git', 'microsoft', 'collaboration'], { open_source: false, country: 'United States' }),
  e('GitHub Copilot', 'GitHub_Copilot', ['ai', 'developer-tools', 'github', 'code-completion', 'openai'], { open_source: false, country: 'United States', aliases: ['Copilot'] }),
  e('LinkedIn', 'LinkedIn', ['social-media', 'professional-networking', 'microsoft', 'jobs', 'recruiting'], { open_source: false, country: 'United States' }),
  e('OneDrive', 'OneDrive', ['cloud-storage', 'microsoft', 'files', 'synchronization', 'productivity'], { open_source: false, country: 'United States' }),
];

const ai = [
  e('ChatGPT', 'ChatGPT', ['ai', 'openai', 'chatbot', 'generative-ai', 'gpt'], { open_source: false, country: 'United States' }),
  e('Claude', 'Claude_(language_model)', ['ai', 'anthropic', 'chatbot', 'generative-ai', 'constitutional-ai'], { open_source: false, country: 'United States' }),
  e('Midjourney', 'Midjourney', ['ai', 'image-generation', 'discord', 'generative-ai', 'art'], { open_source: false, country: 'United States' }),
  e('DALL-E', 'DALL-E', ['ai', 'openai', 'image-generation', 'generative-ai', 'art'], { open_source: false, country: 'United States', aliases: ['DALL·E'] }),
  e('Stable Diffusion', 'Stable_Diffusion', ['ai', 'image-generation', 'latent-diffusion', 'stability-ai', 'open-weights'], { open_source: null, country: 'United Kingdom' }),
  e('Perplexity', 'Perplexity_AI', ['ai', 'search', 'chatbot', 'citations', 'answer-engine'], { open_source: false, country: 'United States' }),
];

const social = [
  e('WhatsApp', 'WhatsApp', ['messaging', 'meta', 'encryption', 'mobile-apps', 'jan-koum'], { open_source: false, country: 'United States' }),
  e('Instagram', 'Instagram', ['social-media', 'meta', 'photography', 'mobile-apps', 'kevin-systrom'], { open_source: false, country: 'United States' }),
  e('Facebook', 'Facebook', ['social-media', 'meta', 'mark-zuckerberg', 'news-feed', 'advertising'], { open_source: false, country: 'United States' }),
  e('Facebook Messenger', 'Facebook_Messenger', ['messaging', 'meta', 'facebook', 'mobile-apps', 'communication'], { open_source: false, country: 'United States', aliases: ['Messenger'] }),
  e('Telegram', 'Telegram_(software)', ['messaging', 'pavel-durov', 'cloud-chats', 'channels', 'cross-platform'], { open_source: null, country: 'United Arab Emirates' }),
  e('Signal', 'Signal_(software)', ['messaging', 'encryption', 'privacy', 'nonprofit', 'moxie-marlinspike'], { open_source: true, country: 'United States' }),
  e('Discord', 'Discord', ['messaging', 'gaming', 'communities', 'voice-chat', 'servers'], { open_source: false, country: 'United States' }),
  e('Slack', 'Slack_(software)', ['messaging', 'collaboration', 'salesforce', 'channels', 'workplace'], { open_source: false, country: 'United States' }),
  e('X', 'Twitter', ['social-media', 'microblogging', 'elon-musk', 'jack-dorsey', 'real-time'], { open_source: false, country: 'United States', aliases: ['Twitter'] }),
  e('Reddit', 'Reddit', ['social-media', 'communities', 'forums', 'subreddits', 'voting'], { open_source: null, country: 'United States' }),
  e('TikTok', 'TikTok', ['social-media', 'short-video', 'bytedance', 'recommendations', 'mobile-apps'], { open_source: false, country: 'China' }),
  e('Snapchat', 'Snapchat', ['social-media', 'ephemeral-messaging', 'augmented-reality', 'evan-spiegel', 'mobile-apps'], { open_source: false, country: 'United States' }),
  e('Pinterest', 'Pinterest', ['social-media', 'visual-discovery', 'boards', 'images', 'bookmarks'], { open_source: false, country: 'United States' }),
  e('Twitch', 'Twitch_(service)', ['streaming', 'gaming', 'amazon', 'live-video', 'communities'], { open_source: false, country: 'United States' }),
  e('WeChat', 'WeChat', ['messaging', 'tencent', 'super-app', 'payments', 'chinese'], { open_source: false, country: 'China' }),
];

const work = [
  e('Figma', 'Figma', ['design', 'collaboration', 'web-apps', 'prototyping', 'adobe-acquisition-attempt'], { open_source: false, country: 'United States' }),
  e('Canva', 'Canva', ['design', 'templates', 'australian', 'graphic-design', 'saas'], { open_source: false, country: 'Australia' }),
  e('Notion', 'Notion_(productivity_software)', ['productivity', 'notes', 'databases', 'collaboration', 'blocks'], { open_source: false, country: 'United States' }),
  e('Trello', 'Trello', ['project-management', 'kanban', 'atlassian', 'boards', 'collaboration'], { open_source: false, country: 'United States' }),
  e('Jira', 'Jira_(software)', ['project-management', 'atlassian', 'issue-tracking', 'agile', 'developer-tools'], { open_source: false, country: 'Australia' }),
  e('Confluence', 'Confluence_(software)', ['wiki', 'atlassian', 'collaboration', 'documentation', 'enterprise'], { open_source: false, country: 'Australia' }),
  e('Asana', 'Asana_(software)', ['project-management', 'tasks', 'collaboration', 'dustin-moskovitz', 'workplace'], { open_source: false, country: 'United States' }),
  e('Monday.com', 'Monday.com', ['project-management', 'israeli', 'work-os', 'dashboards', 'collaboration'], { open_source: false, country: 'Israel' }),
  e('Miro', 'Miro_(collaboration_platform)', ['whiteboard', 'collaboration', 'visual-workspace', 'remote-work', 'diagrams'], { open_source: false, country: 'United States' }),
  e('Airtable', 'Airtable', ['databases', 'spreadsheets', 'no-code', 'collaboration', 'saas'], { open_source: false, country: 'United States' }),
  e('Dropbox', 'Dropbox_(service)', ['cloud-storage', 'files', 'synchronization', 'drew-houston', 'y-combinator'], { open_source: false, country: 'United States' }),
  e('WordPress', 'WordPress', ['cms', 'php', 'blogging', 'open-source', 'automattic'], { open_source: true, country: 'United States' }),
  e('WooCommerce', 'WooCommerce', ['ecommerce', 'wordpress', 'plugin', 'online-stores', 'automattic'], { open_source: true, country: 'United States' }),
];

const cloud = [
  e('Amazon Web Services', 'Amazon_Web_Services', ['cloud-computing', 'amazon', 'infrastructure', 's3', 'ec2'], { open_source: false, country: 'United States', aliases: ['AWS'] }),
  e('Vercel', 'Vercel', ['cloud-computing', 'frontend-hosting', 'nextjs', 'serverless', 'developer-experience'], { open_source: false, country: 'United States' }),
  e('Netlify', 'Netlify', ['cloud-computing', 'frontend-hosting', 'jamstack', 'serverless', 'continuous-deployment'], { open_source: false, country: 'United States' }),
  e('Heroku', 'Heroku', ['cloud-computing', 'platform-as-a-service', 'salesforce', 'dynos', 'deployment'], { open_source: false, country: 'United States' }),
  e('DigitalOcean', 'DigitalOcean', ['cloud-computing', 'droplets', 'developers', 'infrastructure', 'virtual-machines'], { open_source: false, country: 'United States' }),
  e('Supabase', 'Supabase', ['backend-as-a-service', 'postgresql', 'open-source', 'firebase-alternative', 'developer-tools'], { open_source: true, country: 'United States' }),
  e('iCloud', 'ICloud', ['cloud-storage', 'apple', 'synchronization', 'photos', 'backup'], { open_source: false, country: 'United States' }),
];

export const products = [
  ...group('product', ['google', 'software-product', 'consumer-technology'], google),
  ...group('product', ['microsoft', 'software-product', 'productivity'], microsoft),
  ...group('product', ['ai', 'software-product', 'generative-ai'], ai),
  ...group('product', ['communication', 'software-product', 'consumer-technology'], social),
  ...group('product', ['productivity', 'software-product', 'saas'], work),
  ...group('product', ['cloud-computing', 'software-product', 'internet-service'], cloud),
];
