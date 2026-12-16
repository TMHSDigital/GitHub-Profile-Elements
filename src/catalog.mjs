// Single source of truth for every element in the library.
// scripts/build.mjs turns this into markdown pages, SVG assets and site/data.json.
// Colors are brand hex values without '#'. `logo` is a Simple Icons slug (https://simpleicons.org);
// leave it out when Simple Icons has no mark for the brand.

export const REPO = 'TMHSDigital/GitHub-Profile-Elements';
export const RAW = `https://raw.githubusercontent.com/${REPO}/main`;
export const PAGES = 'https://tmhsdigital.github.io/GitHub-Profile-Elements';

// Username / repo used in previews of live badges and cards. Swap in your own when you copy.
export const DEMO_USER = 'TMHSDigital';
export const DEMO_REPO = 'TMHSDigital/Am-I-Hacked';

export const languages = [
  ['JavaScript', 'F7DF1E', 'javascript'],
  ['TypeScript', '3178C6', 'typescript'],
  ['Python', '3776AB', 'python'],
  ['Go', '00ADD8', 'go'],
  ['Rust', '000000', 'rust'],
  ['C', 'A8B9CC', 'c'],
  ['C++', '00599C', 'cplusplus'],
  ['C#', '512BD4', 'dotnet'],
  ['Java', 'ED8B00', 'openjdk'],
  ['Kotlin', '7F52FF', 'kotlin'],
  ['Swift', 'F05138', 'swift'],
  ['Dart', '0175C2', 'dart'],
  ['Ruby', 'CC342D', 'ruby'],
  ['PHP', '777BB4', 'php'],
  ['Lua', '2C2D72', 'lua'],
  ['R', '276DC3', 'r'],
  ['Julia', '9558B2', 'julia'],
  ['Scala', 'DC322F', 'scala'],
  ['Elixir', '4B275F', 'elixir'],
  ['Haskell', '5D4F85', 'haskell'],
  ['Zig', 'F7A41D', 'zig'],
  ['OCaml', 'EC6813', 'ocaml'],
  ['Clojure', '5881D8', 'clojure'],
  ['Perl', '39457E', 'perl'],
  ['Bash', '4EAA25', 'gnubash'],
  ['PowerShell', '5391FE', ''],
  ['HTML5', 'E34F26', 'html5'],
  ['CSS', '663399', 'css'],
  ['Sass', 'CC6699', 'sass'],
  ['SQL', '336791', 'postgresql'],
  ['GDScript', '478CBF', 'godotengine'],
  ['Solidity', '363636', 'solidity'],
  ['Markdown', '000000', 'markdown'],
  ['LaTeX', '008080', 'latex'],
];

export const frameworks = [
  ['React', '20232A', 'react', '61DAFB'],
  ['Next.js', '000000', 'nextdotjs'],
  ['Vue.js', '4FC08D', 'vuedotjs'],
  ['Nuxt', '00DC82', 'nuxt'],
  ['Svelte', 'FF3E00', 'svelte'],
  ['Angular', 'DD0031', 'angular'],
  ['Astro', 'BC52EE', 'astro'],
  ['SolidJS', '2C4F7C', 'solid'],
  ['htmx', '3366CC', 'htmx'],
  ['Node.js', '5FA04E', 'nodedotjs'],
  ['Deno', '000000', 'deno'],
  ['Bun', '000000', 'bun'],
  ['Express', '000000', 'express'],
  ['NestJS', 'E0234E', 'nestjs'],
  ['Fastify', '000000', 'fastify'],
  ['Django', '092E20', 'django'],
  ['Flask', '000000', 'flask'],
  ['FastAPI', '009688', 'fastapi'],
  ['Rails', 'D30001', 'rubyonrails'],
  ['Laravel', 'FF2D20', 'laravel'],
  ['Spring', '6DB33F', 'spring'],
  ['.NET', '512BD4', 'dotnet'],
  ['Tailwind CSS', '06B6D4', 'tailwindcss'],
  ['Bootstrap', '7952B3', 'bootstrap'],
  ['Electron', '47848F', 'electron'],
  ['Tauri', '24C8D8', 'tauri'],
  ['Flutter', '02569B', 'flutter'],
  ['React Native', '20232A', 'react', '61DAFB'],
  ['Expo', '000020', 'expo'],
  ['Three.js', '000000', 'threedotjs'],
  ['PyTorch', 'EE4C2C', 'pytorch'],
  ['TensorFlow', 'FF6F00', 'tensorflow'],
  ['Godot', '478CBF', 'godotengine'],
  ['Unity', '000000', 'unity'],
  ['Unreal Engine', '0E1128', 'unrealengine'],
  ['Qt', '41CD52', 'qt'],
];

export const tools = [
  ['Git', 'F05032', 'git'],
  ['GitHub', '181717', 'github'],
  ['GitLab', 'FC6D26', 'gitlab'],
  ['GitHub Actions', '2088FF', 'githubactions'],
  ['Docker', '2496ED', 'docker'],
  ['Kubernetes', '326CE5', 'kubernetes'],
  ['Terraform', '844FBA', 'terraform'],
  ['Ansible', 'EE0000', 'ansible'],
  ['Linux', 'FCC624', 'linux'],
  ['Ubuntu', 'E95420', 'ubuntu'],
  ['Arch Linux', '1793D1', 'archlinux'],
  ['Debian', 'A81D33', 'debian'],
  ['Neovim', '57A143', 'neovim'],
  ['JetBrains', '000000', 'jetbrains'],
  ['Postman', 'FF6C37', 'postman'],
  ['Figma', 'F24E1E', 'figma'],
  ['Blender', 'E87D0D', 'blender'],
  ['PostgreSQL', '4169E1', 'postgresql'],
  ['MySQL', '4479A1', 'mysql'],
  ['SQLite', '003B57', 'sqlite'],
  ['MongoDB', '47A248', 'mongodb'],
  ['Redis', 'FF4438', 'redis'],
  ['Supabase', '3FCF8E', 'supabase'],
  ['Firebase', 'DD2C00', 'firebase'],
  ['Vercel', '000000', 'vercel'],
  ['Netlify', '00C7B7', 'netlify'],
  ['Cloudflare', 'F38020', 'cloudflare'],
  ['Google Cloud', '4285F4', 'googlecloud'],
  ['Vite', '646CFF', 'vite'],
  ['Webpack', '8DD6F9', 'webpack'],
  ['npm', 'CB3837', 'npm'],
  ['pnpm', 'F69220', 'pnpm'],
  ['ESLint', '4B32C3', 'eslint'],
  ['Prettier', 'F7B93E', 'prettier'],
  ['Vitest', '6E9F18', 'vitest'],
  ['Jest', 'C21325', 'jest'],
  ['Nginx', '009639', 'nginx'],
  ['Grafana', 'F46800', 'grafana'],
  ['Prometheus', 'E6522C', 'prometheus'],
  ['Raspberry Pi', 'A22846', 'raspberrypi'],
  ['Arduino', '00878F', 'arduino'],
  ['Tailscale', '242424', 'tailscale'],
  ['Homebrew', 'FBB040', 'homebrew'],
  ['Obsidian', '7C3AED', 'obsidian'],
  ['Notion', '000000', 'notion'],
  ['Hugging Face', 'FFD21E', 'huggingface'],
  ['Ollama', '000000', 'ollama'],
  ['Claude', 'D97757', 'claude'],
];

// [label, color, logo, profile URL pattern]. YOUR_HANDLE is the placeholder to replace.
export const socials = [
  ['GitHub', '181717', 'github', 'https://github.com/YOUR_HANDLE'],
  ['GitLab', 'FC6D26', 'gitlab', 'https://gitlab.com/YOUR_HANDLE'],
  ['X', '000000', 'x', 'https://x.com/YOUR_HANDLE'],
  ['Bluesky', '0285FF', 'bluesky', 'https://bsky.app/profile/YOUR_HANDLE'],
  ['Mastodon', '6364FF', 'mastodon', 'https://mastodon.social/@YOUR_HANDLE'],
  ['Threads', '000000', 'threads', 'https://www.threads.net/@YOUR_HANDLE'],
  ['YouTube', 'FF0000', 'youtube', 'https://youtube.com/@YOUR_HANDLE'],
  ['Twitch', '9146FF', 'twitch', 'https://twitch.tv/YOUR_HANDLE'],
  ['Discord', '5865F2', 'discord', 'https://discord.gg/YOUR_INVITE'],
  ['Reddit', 'FF4500', 'reddit', 'https://reddit.com/user/YOUR_HANDLE'],
  ['DEV', '0A0A0A', 'devdotto', 'https://dev.to/YOUR_HANDLE'],
  ['Hashnode', '2962FF', 'hashnode', 'https://hashnode.com/@YOUR_HANDLE'],
  ['Medium', '000000', 'medium', 'https://medium.com/@YOUR_HANDLE'],
  ['Substack', 'FF6719', 'substack', 'https://YOUR_HANDLE.substack.com'],
  ['Stack Overflow', 'F58025', 'stackoverflow', 'https://stackoverflow.com/users/YOUR_ID'],
  ['Kaggle', '20BEFF', 'kaggle', 'https://kaggle.com/YOUR_HANDLE'],
  ['LeetCode', 'FFA116', 'leetcode', 'https://leetcode.com/u/YOUR_HANDLE'],
  ['CodePen', '000000', '', 'https://codepen.io/YOUR_HANDLE'],
  ['Dribbble', 'EA4C89', 'dribbble', 'https://dribbble.com/YOUR_HANDLE'],
  ['Behance', '1769FF', 'behance', 'https://behance.net/YOUR_HANDLE'],
  ['Telegram', '26A5E4', 'telegram', 'https://t.me/YOUR_HANDLE'],
  ['Hack The Box', '111927', 'hackthebox', 'https://app.hackthebox.com/profile/YOUR_ID', '9FEF00'],
  ['TryHackMe', '212C42', 'tryhackme', 'https://tryhackme.com/p/YOUR_HANDLE'],
  ['Ko-fi', 'FF5E5B', 'kofi', 'https://ko-fi.com/YOUR_HANDLE'],
  ['Buy Me a Coffee', 'FFDD00', 'buymeacoffee', 'https://buymeacoffee.com/YOUR_HANDLE'],
  ['GitHub Sponsors', 'EA4AAA', 'githubsponsors', 'https://github.com/sponsors/YOUR_HANDLE'],
  ['Email', '0B57D0', 'maildotru', 'mailto:you@example.com'],
  ['Website', '3D4A5C', 'firefoxbrowser', 'https://example.com'],
];

// Status badges. `live` ones read GitHub data through shields.io and use DEMO_USER / DEMO_REPO in previews.
// Each entry: { name, path (shields path, after img.shields.io/), query, link, note }
export const status = [
  { name: 'Followers', path: 'github/followers/{user}', query: { label: 'followers', logo: 'github' }, link: 'https://github.com/{user}?tab=followers', live: true },
  { name: 'Stars across repos', path: 'github/stars/{user}', query: { label: 'stars', logo: 'github' }, link: 'https://github.com/{user}?tab=repositories', live: true },
  { name: 'Repo stars', path: 'github/stars/{repo}', query: { logo: 'github' }, link: 'https://github.com/{repo}/stargazers', live: true },
  { name: 'Forks', path: 'github/forks/{repo}', query: { logo: 'github' }, link: 'https://github.com/{repo}/forks', live: true },
  { name: 'Open issues', path: 'github/issues/{repo}', query: {}, link: 'https://github.com/{repo}/issues', live: true },
  { name: 'Open pull requests', path: 'github/issues-pr/{repo}', query: {}, link: 'https://github.com/{repo}/pulls', live: true },
  { name: 'Last commit', path: 'github/last-commit/{repo}', query: {}, link: 'https://github.com/{repo}/commits', live: true },
  { name: 'Commit activity', path: 'github/commit-activity/m/{repo}', query: {}, link: 'https://github.com/{repo}/pulse', live: true },
  { name: 'Latest release', path: 'github/v/release/{repo}', query: {}, link: 'https://github.com/{repo}/releases', live: true },
  { name: 'Workflow status', path: 'github/actions/workflow/status/{repo}/ci.yml', query: { branch: 'main', label: 'ci', logo: 'githubactions' }, link: 'https://github.com/{repo}/actions', live: true, note: 'Change ci.yml to the file name of your workflow.' },
  { name: 'License', path: 'github/license/{repo}', query: {}, link: 'https://github.com/{repo}/blob/main/LICENSE', live: true },
  { name: 'Top language', path: 'github/languages/top/{repo}', query: {}, link: 'https://github.com/{repo}', live: true },
  { name: 'Repo size', path: 'github/repo-size/{repo}', query: {}, link: 'https://github.com/{repo}', live: true },
  { name: 'Contributors', path: 'github/contributors/{repo}', query: {}, link: 'https://github.com/{repo}/graphs/contributors', live: true },
  { name: 'Watchers', path: 'github/watchers/{repo}', query: { logo: 'github' }, link: 'https://github.com/{repo}/watchers', live: true },
  // Static status badges: [label, message, color]
  { name: 'Open to work', static: ['status', 'open to work', '2DA44E'] },
  { name: 'Currently busy', static: ['status', 'heads down', 'BF8700'] },
  { name: 'Not taking requests', static: ['status', 'not taking requests', '8C959F'] },
  { name: 'Maintained', static: ['maintained', 'yes', '2DA44E'] },
  { name: 'Archived', static: ['maintained', 'no, archived', 'CF222E'] },
  { name: 'PRs welcome', static: ['PRs', 'welcome', '8250DF'] },
  { name: 'Currently learning', static: ['learning', 'Rust', 'DEA584'], note: 'Change the message to whatever you are learning.' },
  { name: 'Currently building', static: ['building', 'a home lab', '0969DA'] },
  { name: 'Time zone', static: ['time zone', 'UTC−5', '57606A'] },
  { name: 'Response time', static: ['replies within', '48 hours', '1F883D'] },
];

// Stats cards from public services. These are third-party: they can rate-limit or go down,
// and each project documents how to self-host your own instance.
export const cards = [
  {
    id: 'readme-stats', name: 'Stats card', service: 'github-readme-stats', serviceUrl: 'https://github.com/anuraghazra/github-readme-stats',
    url: 'https://github-readme-stats.vercel.app/api?username={user}&show_icons=true&hide_border=true&theme=github_dark', width: 420,
  },
  {
    id: 'readme-stats-light', name: 'Stats card, light, no rank', service: 'github-readme-stats', serviceUrl: 'https://github.com/anuraghazra/github-readme-stats',
    url: 'https://github-readme-stats.vercel.app/api?username={user}&show_icons=true&hide_rank=true&hide_border=true&theme=default', width: 420,
  },
  {
    id: 'top-langs', name: 'Top languages, compact', service: 'github-readme-stats', serviceUrl: 'https://github.com/anuraghazra/github-readme-stats',
    url: 'https://github-readme-stats.vercel.app/api/top-langs/?username={user}&layout=compact&hide_border=true&theme=github_dark', width: 340,
  },
  {
    id: 'pin', name: 'Pinned repo card', service: 'github-readme-stats', serviceUrl: 'https://github.com/anuraghazra/github-readme-stats',
    url: 'https://github-readme-stats.vercel.app/api/pin/?username={owner}&repo={name}&hide_border=true&theme=github_dark', width: 400, link: 'https://github.com/{repo}',
  },
  {
    id: 'streak', name: 'Contribution streak', service: 'GitHub Readme Streak Stats', serviceUrl: 'https://github.com/DenverCoder1/github-readme-streak-stats',
    url: 'https://streak-stats.demolab.com?user={user}&theme=github-dark-blue&hide_border=true', width: 480,
  },
  {
    id: 'summary-details', name: 'Profile summary', service: 'github-profile-summary-cards', serviceUrl: 'https://github.com/vn7n24fzkq/github-profile-summary-cards',
    url: 'https://github-profile-summary-cards.vercel.app/api/cards/profile-details?username={user}&theme=github_dark', width: 700,
  },
  {
    id: 'summary-langs', name: 'Repos per language', service: 'github-profile-summary-cards', serviceUrl: 'https://github.com/vn7n24fzkq/github-profile-summary-cards',
    url: 'https://github-profile-summary-cards.vercel.app/api/cards/repos-per-language?username={user}&theme=github_dark', width: 340,
  },
  {
    id: 'summary-commits', name: 'Commits by hour', service: 'github-profile-summary-cards', serviceUrl: 'https://github.com/vn7n24fzkq/github-profile-summary-cards',
    url: 'https://github-profile-summary-cards.vercel.app/api/cards/productive-time?username={user}&theme=github_dark&utcOffset=-5', width: 340,
  },
  {
    id: 'ghchart', name: 'Contribution chart', service: 'ghchart', serviceUrl: 'https://github.com/2016rshah/githubchart-api',
    url: 'https://ghchart.rshah.org/2F5BEA/{user}', width: 720,
  },
  {
    id: 'skillicons', name: 'Skill icon row', service: 'skillicons.dev', serviceUrl: 'https://github.com/tandpfun/skill-icons',
    url: 'https://skillicons.dev/icons?i=ts,py,go,rust,docker,linux,postgres,neovim&perline=8', width: 420,
  },
  {
    id: 'typing', name: 'Typing text (hosted)', service: 'readme-typing-svg', serviceUrl: 'https://github.com/DenverCoder1/readme-typing-svg',
    url: 'https://readme-typing-svg.demolab.com?font=Fira+Code&size=22&pause=1200&color=2F5BEA&width=520&lines=Writing+small+tools+that+last;Reading+other+people%27s+code', width: 520, noLink: true,
  },
  {
    id: 'capsule', name: 'Wave banner (hosted)', service: 'capsule-render', serviceUrl: 'https://github.com/kyechan99/capsule-render',
    url: 'https://capsule-render.vercel.app/api?type=waving&color=0:2F5BEA,100:12B5A5&height=160&section=header&text=Your%20Name&fontColor=ffffff&fontSize=48', width: 900, noLink: true,
  },
];

// Original SVGs generated by src/svg.mjs. `custom: true` means the SVG holds your text:
// copy it into your own profile repo (or use the builder on the site) instead of hotlinking.
export const svgs = {
  headers: [
    { id: 'header-blueprint', name: 'Blueprint', blurb: 'Your name drawn as a dimensioned part on grid paper.', custom: true },
    { id: 'header-contour', name: 'Contour', blurb: 'Generated topographic lines behind a left-aligned name.', custom: true },
    { id: 'header-shell', name: 'Shell session', blurb: 'A prompt that answers whoami, with a blinking cursor.', custom: true },
    { id: 'header-signal', name: 'Signal', blurb: 'A scope trace that spikes under your name.', custom: true },
    { id: 'header-ledger', name: 'Ledger', blurb: 'Name, role and three facts set in a quiet two-column grid.', custom: true },
    { id: 'header-spectrum', name: 'Spectrum', blurb: 'Stacked bars in your language colors, like a repo language bar.', custom: true },
  ],
  dividers: [
    { id: 'divider-trace', name: 'Circuit trace', blurb: 'A routed PCB trace with vias.' },
    { id: 'divider-wave', name: 'Low wave', blurb: 'Two offset sine lines.' },
    { id: 'divider-dots', name: 'Dot run', blurb: 'Dots that taper toward the edges.' },
    { id: 'divider-scan', name: 'Scan line', blurb: 'A highlight that travels along a hairline. Animated.' },
    { id: 'divider-morse', name: 'Morse', blurb: 'Spells “keep going” in Morse code.' },
    { id: 'divider-notch', name: 'Notch', blurb: 'A rule with a centered notch, for ending a section.' },
  ],
  animated: [
    { id: 'anim-typing', name: 'Typed lines', blurb: 'Types and erases up to four lines in a terminal strip.', custom: true },
    { id: 'anim-available', name: 'Availability pill', blurb: 'A pulsing dot next to your current status.', custom: true },
    { id: 'anim-marquee', name: 'Stack marquee', blurb: 'Your tools scroll past in a slow loop.', custom: true },
    { id: 'anim-equalizer', name: 'Now playing', blurb: 'Equalizer bars beside what you are listening to or working on.', custom: true },
    { id: 'anim-progress', name: 'Learning meter', blurb: 'Bars that fill to show how far along you are.', custom: true },
    { id: 'anim-commit', name: 'Commit graph', blurb: 'A branch graph that draws itself, then merges.' },
  ],
};

// Hand-written markdown section templates live in sections/*.md, layouts in layouts/*/README.md.
export const sections = [
  { id: 'intro', name: 'Intro', blurb: 'A short opening: who you are and what you work on.' },
  { id: 'tech-stack', name: 'Tech stack', blurb: 'Badges grouped by what you use them for.' },
  { id: 'now', name: 'Now', blurb: 'What you are building, learning and reading right now.' },
  { id: 'featured-projects', name: 'Featured projects', blurb: 'Two pinned-repo cards side by side, with a line on each.' },
  { id: 'stats', name: 'Stats row', blurb: 'Stats and top-language cards that switch with the viewer’s light or dark theme.' },
  { id: 'contact', name: 'Contact', blurb: 'A row of social badges with a plain-text fallback.' },
  { id: 'collapsible', name: 'Collapsible details', blurb: 'Long lists tucked behind a details toggle.' },
  { id: 'theme-aware-image', name: 'Theme-aware image', blurb: 'Serve a different SVG to light and dark mode viewers.' },
  { id: 'auto-updating', name: 'Auto-updating list', blurb: 'Comment markers a scheduled workflow can fill with your latest posts or releases.' },
  { id: 'footer', name: 'Footer', blurb: 'A divider and a one-line sign-off.' },
];

export const layouts = [
  { id: 'minimal', name: 'Minimal', blurb: 'One header, one paragraph, one row of links. Nothing else.' },
  { id: 'terminal', name: 'Terminal', blurb: 'Shell-session header, typed lines and a stack marquee.' },
  { id: 'backend', name: 'Systems and backend', blurb: 'Blueprint header, grouped stack, stats and pinned work.' },
  { id: 'creative', name: 'Designer and creative', blurb: 'Contour header, a now-playing strip and project tables.' },
  { id: 'maintainer', name: 'Open-source maintainer', blurb: 'Project cards with live status badges and a sponsor link.' },
  { id: 'learner', name: 'Student and learner', blurb: 'Learning meters, a now section and a streak card.' },
];
