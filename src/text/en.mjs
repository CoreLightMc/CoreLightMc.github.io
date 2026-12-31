// All words of the site in English, the main language. The words about each plugin are in plugins/.
export default {
  lang: 'en', dir: 'ltr', name: 'English',
  nav: { plugins: 'Plugins', docs: 'Docs', submit: 'Submit a plugin', github: 'GitHub', get: 'Get CoreLight', menu: 'Menu', dark: 'Dark mode', skip: 'Skip to content' },
  foot: {
    legal: 'CoreLight is free software under the LGPL-3.0. It isn’t made or approved by Mojang or Microsoft. Minecraft is a trademark of Microsoft.',
    source: 'Source code', issues: 'Report a problem', roadmap: 'Roadmap', changelog: 'Changelog',
  },
  home: {
    title: 'CoreLight: server software for Minecraft Bedrock Edition', description: 'Free, open-source server software for Minecraft: Bedrock Edition, written in Go.',
    h1: 'Run your own Minecraft Bedrock server',
    lead: 'CoreLight is free, open-source server software written in Go. It spreads worlds over your CPU cores and lets old and new game versions join the same server.',
    browse: 'Browse plugins',
    versions: '{n} game versions, one server', versionsLead: 'Your players don’t have to update on the same day. CoreLight speaks the protocol of each version itself, so you need no extra program to translate.',
    code: 'Plugins in Go or Rust', codeLead: 'Both languages get the same API. A plugin becomes one file that works on Windows and Linux.',
    codeMore: 'It runs in a memory of its own, so a mistake in a plugin can’t take the server down. If it hangs or uses too much memory, only the plugin starts again.', codeLink: 'Read the plugin guide',
    start: 'Plugins to start with', all: 'See all {n} plugins',
    end: 'Start your server', endLead: 'Download it for Windows or Linux, unpack it and join your own world.',
  },
  plugins: {
    title: 'Plugins for CoreLight servers', description: 'Find plugins for CoreLight, with their source code, their versions and what they may reach on your server.',
    h1: 'CoreLight plugins', lead: 'Every plugin here has its source code in the open. The label says how much of your server it can reach.',
    search: 'Search', placeholder: 'kits, shop, rust', category: 'Category', allCategories: 'All categories', access: 'Access', allAccess: 'Any access', count: 'Plugins: {n}',
    none: 'No plugin fits', noneLead: 'Try another word, or look in all categories.', clear: 'Clear the search',
    categories: { gameplay: 'Gameplay', economy: 'Economy', content: 'Items and blocks', tools: 'Tools' }, kinds: { isolated: 'Isolated', full: 'Full access' },
    isolatedAbout: 'Runs in a memory of its own. It reaches only the CoreLight plugin API and its own folder: no other files, no network, no other programs.',
    fullAbout: 'Built into the server itself, so it can do everything the server can do on your machine. Install it only if you trust its author.',
  },
  plugin: {
    title: '{n}: a plugin for CoreLight', back: 'All plugins', get: 'Download', source: 'View source', what: 'What it does', commands: 'Commands', everyone: 'For everyone', needs: 'Needs', install: 'Install it',
    steps: {
      isolated: ['Download <a href="{url}" download>{file}</a>.', 'Put it into the folder <code>plugins</code> of your server.', 'Restart the server. Nothing else has to be installed.'],
      full: ['Download <a href="{url}" download>{file}</a> and unzip it.', 'Put the folder <code>{id}</code> into the folder <code>plugins</code> of your server.', 'Restart the server. It builds the plugin the first time, so Go must be installed.'],
    },
    note: { isolated: 'This plugin is isolated: it can’t reach your files, your network or other programs.', full: 'This plugin has full access: it can do everything the server can do. Look at its source before you install it.' },
    version: 'Version', updated: 'Updated', access: 'Access', api: 'Plugin API', newer: '{v} or newer', written: 'Written in', works: 'Works with', author: 'Author', license: 'Licence',
  },
  download: {
    title: 'Download CoreLight for Windows and Linux', description: 'Download CoreLight for Windows or Linux and start your own Minecraft Bedrock server.',
    h1: 'Get CoreLight', lead: 'Version {v} for Windows and Linux. It’s still in development, so keep a copy of the worlds you care about.',
    windows: ['Windows', 'Windows 10 or newer, 64-bit'], linux: ['Linux', 'Any 64-bit Intel or AMD system'], button: 'Download', sums: 'To check a file, compare it with its <a href="{url}">SHA-256 checksum</a>.',
    start: 'Start your server', startLead: 'Nothing has to be installed. Only plugins with full access need Go.',
    startSteps: [['Unpack the file', 'Give it a folder of its own. Your worlds, settings and plugins go there too.'], ['Start it', 'On Windows, open <code>start.bat</code>. The program isn’t signed yet, so Windows may warn you: choose “More info”, then “Run anyway”. On Linux, run <code>./start.sh</code>.'], ['Join it', 'In the game, add a server with the address <code>127.0.0.1</code> and the port <code>19132</code>. To become an operator, type this into the console:']],

    build: 'Build it from source', need: 'You need <a href="https://go.dev/dl/">Go 1.26</a> or newer, and Git.',
    steps: [['Get the source', ''], ['Build the program', 'On Linux, leave out <code>.exe</code> here and in the next step.'], ['Start the server', 'It makes the folder <code>run</code>, with your worlds, settings and plugins.']],
    works: 'What works', worksList: ['Survival and creative play, with crafting, furnaces, enchanting and brewing', 'Fighting, bows, potions, hunger and experience', 'Several worlds in one server, from the game’s own world folders', 'Custom items and blocks, menus and forms from plugins'],
    missing: 'What’s missing', missingList: ['Mobs that walk and attack on their own', 'Redstone dust, pistons and working hoppers', 'Fishing rods, shields and crossbows', 'End portals', 'Tests with the real game on every version; bots have joined with most of them'], roadmap: 'Read the full roadmap',
  },
  docs: {
    title: 'CoreLight documentation', description: 'Guides for running a CoreLight server and for writing plugins in Go and Rust.', h1: 'CoreLight documentation', lead: 'The guides open on GitHub, next to the code they describe.',
    run: 'Run a server', write: 'Write a plugin',
    runList: [['01-start.md', 'Installation and startup', 'From the source to a server you can join'], ['02-settings.md', 'Settings', 'Every key in the settings files'], ['17-network.md', 'Networking', 'Logins, proxies and game versions'], ['20-performance.md', 'Performance', 'CPU, memory and what /timings tells you']],
    writeList: [['api/guide.md', 'Plugin API guide', 'Your first plugin, in Go or Rust'], ['api/reference.md', 'API reference', 'Every function and type'], ['api/events.md', 'Events', 'What a plugin can listen to and change'], ['api/building.md', 'Building and loading', 'The manifest, the build tool and the limits'], ['18-from-php.md', 'Coming from PHP', 'How to rewrite a PHP plugin']],
  },
  submit: {
    title: 'Submit a plugin to CoreLight', description: 'How to add your plugin to this site, and what is checked before it appears.', h1: 'Submit a plugin', lead: 'Submissions open with the first public release of CoreLight. You can get your plugin ready now.',
    how: 'From your code to this site', howLead: 'Your code stays in your own repository. This site only keeps a small file that describes the plugin.',
    steps: [['Start a project', 'The program has the plugin tools inside, so nothing else is downloaded. If you prefer Rust, write <code>rust</code> in place of <code>go</code>.'], ['Build and check it', ''], ['Describe it in one file', ''], ['Send a pull request', 'GitHub builds the plugin and checks the file. Then someone from CoreLight reads it, and once it’s approved the plugin appears here.']],
    ask: 'What we ask for', askList: ['Source code that everyone can read, with a licence', 'A description that says what the plugin does', 'Only code and pictures that you may share', 'A version number that goes up with every change'],
    refuse: 'What we turn down', refuseList: ['Hidden or scrambled code', 'Plugins that give someone secret rights on a server', 'Plugins that send player data away without saying so', 'Copies of somebody else’s plugin'],
  },
}
