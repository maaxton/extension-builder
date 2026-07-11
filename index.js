/**
 * Extension Builder -- SDK v2
 *
 * Interactive tool for creating new extensions with scaffolding,
 * templates, and live preview. Provides 7 starter templates ranging
 * from minimal to advanced (data manager, settings panel, device
 * controller, automation provider, monitor display).
 *
 * ISOLATED (§5a): this is the FIRST extension to opt into the out-of-process
 * fork host — `isolation: {}` on the default export runs its init + route
 * handlers behind the RPC ctx broker (crash-isolated from core). It is the
 * lowest-risk first adopter: no native deps, no `init`, no `data:` block, and
 * its 3 HTTP routes return plain JSON (IPC-serializable). Under isolation the
 * host registers ONLY `routes` + `init` — a `services:` block would silently
 * never be wired, so it was removed (the same 3 ops exist as routes; no
 * consumer of provides ['dev-tools','extension-scaffolding'] exists).
 *
 * HTTP routes:
 * - POST /generate  produce an extension file tree from a config object
 * - GET  /icons     list the built-in icon library
 * - GET  /templates list available starter templates
 */

// ============================================
// Identity
// ============================================

export default {
  name: 'extension-builder',
  version: '1.1.6',
  description: 'Interactive tool for creating new extensions with scaffolding, templates, and live preview',
  provides: ['dev-tools', 'extension-scaffolding'],

  // === npm dependencies ===
  dependencies: {
    jszip: '^3.10.1',
  },

  // === Navigation ===
  nav: [
    {
      label: 'Extension Builder',
      icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4',
      path: '/ext/extension-builder',
      order: 998,
    },
  ],

  // === Isolation (§5a) ===
  // Opt into the out-of-process fork host. An empty object takes all defaults
  // (maxOldMB 96, unresponsiveMs 1600, readyTimeout 20000). No `grants` are
  // declared — this reads/writes no tables and makes no outbound fetch, so it is
  // the zero-grant case: its consent view shows empty declared + empty granted and
  // the broker enforces an empty allowlist. NOTE: `isolation` and `grants` are now
  // schema-validated (DefinitionSchema) — a malformed/unknown grant key is a hard
  // load error, not a silent no-op.
  isolation: {},

  // === HTTP routes ===
  routes: {
    'POST /generate': async (ctx) => {
      const config = ctx.body;
      try {
        const files = generateExtensionFiles(config);
        return {
          success: true,
          files,
          manifest: {
            name: config.name,
            version: '1.0.1',
          },
        };
      } catch (error) {
        return { error: error.message };
      }
    },

    'GET /icons': async () => {
      return { icons: getIconLibrary() };
    },

    'GET /templates': async () => {
      return { templates: getTemplateList() };
    },
  },
};

// ============================================
// Template list
// ============================================

function getTemplateList() {
  return [
    {
      id: 'minimal-starter',
      name: 'Minimal Starter',
      description: 'Bare minimum - perfect for learning or simple pages',
      difficulty: 'beginner',
      estimatedLines: 50,
      features: {
        database: false, api: false, automation: false, stats: false, actions: false,
      },
    },
    {
      id: 'basic-dashboard',
      name: 'Basic Dashboard',
      description: 'Stats cards and quick action tiles',
      difficulty: 'beginner',
      estimatedLines: 120,
      features: {
        database: false, api: false, automation: false, stats: true, actions: true,
      },
    },
    {
      id: 'data-manager',
      name: 'Data Manager',
      description: 'Full CRUD with DataTable, search, and pagination',
      difficulty: 'intermediate',
      estimatedLines: 200,
      features: {
        database: true, api: true, automation: false, stats: false, actions: false,
      },
    },
    {
      id: 'settings-panel',
      name: 'Settings Panel',
      description: 'Configuration forms with validation',
      difficulty: 'intermediate',
      estimatedLines: 150,
      features: {
        database: true, api: true, automation: false, stats: false, actions: false,
      },
    },
    {
      id: 'device-controller',
      name: 'Device Controller',
      description: 'Device discovery and control pattern',
      difficulty: 'advanced',
      estimatedLines: 250,
      features: {
        database: true, api: true, automation: false, stats: true, actions: true,
      },
    },
    {
      id: 'automation-provider',
      name: 'Automation Provider',
      description: 'Custom triggers and actions for workflows',
      difficulty: 'advanced',
      estimatedLines: 300,
      features: {
        database: false, api: true, automation: true, stats: false, actions: false,
      },
    },
    {
      id: 'monitor-display',
      name: 'Monitor Display',
      description: 'Real-time data with WebSocket updates',
      difficulty: 'advanced',
      estimatedLines: 180,
      features: {
        database: false, api: true, automation: false, stats: true, actions: false,
      },
    },
  ];
}

// ============================================
// Icon library
// ============================================

function getIconLibrary() {
  return [
    { id: 'dashboard', path: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', name: 'Dashboard' },
    { id: 'chart', path: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', name: 'Chart' },
    { id: 'settings', path: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z', name: 'Settings' },
    { id: 'database', path: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4', name: 'Database' },
    { id: 'lightning', path: 'M13 10V3L4 14h7v7l9-11h-7z', name: 'Lightning' },
    { id: 'cube', path: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4', name: 'Cube' },
    { id: 'bell', path: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9', name: 'Bell' },
    { id: 'monitor', path: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z', name: 'Monitor' },
    { id: 'network', path: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9', name: 'Network' },
    { id: 'users', path: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', name: 'Users' },
    { id: 'cloud', path: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z', name: 'Cloud' },
    { id: 'shield', path: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', name: 'Shield' },
    { id: 'calendar', path: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z', name: 'Calendar' },
    { id: 'clock', path: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', name: 'Clock' },
    { id: 'folder', path: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z', name: 'Folder' },
    { id: 'camera', path: 'M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z', name: 'Camera' },
    { id: 'music', path: 'M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3', name: 'Music' },
    { id: 'fire', path: 'M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z', name: 'Fire' },
    { id: 'star', path: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z', name: 'Star' },
  ];
}

// ============================================
// File generation dispatcher
// ============================================

function generateExtensionFiles(config) {
  const template = config.template || 'minimal-starter';

  switch (template) {
    case 'minimal-starter':
      return generateMinimalStarter(config);
    case 'basic-dashboard':
      return generateBasicDashboard(config);
    case 'data-manager':
      return generateDataManager(config);
    case 'settings-panel':
      return generateSettingsPanel(config);
    case 'device-controller':
      return generateDeviceController(config);
    case 'automation-provider':
      return generateAutomationProvider(config);
    case 'monitor-display':
      return generateMonitorDisplay(config);
    default:
      return generateMinimalStarter(config);
  }
}

// ============================================
// ============================================
// TEMPLATE 1: MINIMAL STARTER
// ============================================

function generateMinimalStarter(config) {
  const files = {};

  files['package.json'] = JSON.stringify({
    name: config.name,
    version: '1.0.1',
    description: config.description,
    type: 'module',
    dependencies: {},
  }, null, 2);

  files['index.js'] = `/**
 * ${config.displayName}
 * ${config.description}
 *
 * Template: Minimal Starter
 * Generated by: Waiveo Extension Builder
 *
 * Lifecycle contract: the extension loader (backend/src/sdk/ExtensionLoader.js)
 * only ever calls \\\`init(ctx)\\\` (every load/reload) and any cleanup callback
 * registered via \\\`ctx.onDestroy(fn)\\\` from inside init. There is no
 * onInstall/onEnable/onDisable/onUninstall hook in the wired contract — do not
 * add one; it will silently never run. Declare tables via a top-level
 * \\\`data:\\\` key on this object instead of creating them imperatively (see the
 * Data Manager template for an example).
 */

export default {
  name: '${config.name}',
  version: '1.0.1',
  description: '${config.description}',
  provides: [],

  nav: [
    {
      label: '${config.displayName}',
      path: '/ext/${config.name}',
      icon: '${config.icon || 'M12 6v6m0 0v6m0-6h6m-6 0H6'}',
      order: 50,
    },
  ],

  init: async (ctx) => {
    ctx.log('${config.displayName} initialized');
    // Add your initialization code here. Register cleanup with
    // ctx.onDestroy(async () => { ... }) if you start any timers/listeners.
  },
};
`;

  files[`frontend-routes/${config.name}/+page.svelte`] = `<script>
  import { JewelPage, Card } from '@waiveo/ui';
</script>

<JewelPage
  title="${config.displayName}"
  subtitle="${config.description}"
  icon="${config.icon || 'M12 6v6m0 0v6m0-6h6m-6 0H6'}"
  iconGradient="${config.iconGradient || 'purple'}"
>
  <Card padding="lg">
    <h2 class="jewel-heading-3">Welcome!</h2>
    <p class="jewel-text-secondary jewel-mt-md">
      Your extension is ready. Start building your features here.
    </p>
    <p class="jewel-text-secondary jewel-mt-sm">
      This is the minimal starter template - perfect for learning or simple pages.
    </p>
  </Card>
</JewelPage>
`;

  files['README.md'] = `# ${config.displayName}

${config.description}

## Template
**Minimal Starter** - Bare minimum to get started

## Features
- JewelPage layout
- Single welcome card
- No database (add if needed)
- No API routes (add if needed)
- Perfect for learning

## Installation
1. Validate: \`./scripts/cli/ext-cli.sh validate extensions/${config.name}\`
2. Deploy: \`./scripts/cli/deploy-cli.sh extension ${config.name}\`
3. Navigate to \`/ext/${config.name}\`

## Development
Edit \`extensions/${config.name}/index.js\`.

### Add Database
Tables are declared, not created imperatively — there is no onInstall hook.
Add a \`data\` key to the default export and the loader creates the table
before \`init\` runs:
\`\`\`javascript
export default {
  // ...
  data: {
    items: {
      table: '${config.name}_data',
      fields: {
        name: 'string:required',
        created_at: 'datetime:default(CURRENT_TIMESTAMP)',
      },
    },
  },
};
\`\`\`

### Add API Route
\`\`\`javascript
export default {
  // ...
  routes: {
    'GET /hello': async (ctx) => {
      return { message: 'Hello from ${config.displayName}!' };
    },
  },
};
\`\`\`

## License
MIT
`;

  return files;
}

// ============================================
// TEMPLATE 2: BASIC DASHBOARD
// ============================================

function generateBasicDashboard(config) {
  const files = {};

  files['package.json'] = JSON.stringify({
    name: config.name,
    version: '1.0.1',
    description: config.description,
    type: 'module',
    dependencies: {},
  }, null, 2);

  files['index.js'] = `/**
 * ${config.displayName}
 * ${config.description}
 *
 * Template: Basic Dashboard
 * Generated by: Waiveo Extension Builder
 *
 * Lifecycle contract: only \\\`init(ctx)\\\` and \\\`ctx.onDestroy(fn)\\\` are ever
 * called by the loader — there is no onInstall/onEnable/onDisable hook.
 */

export default {
  name: '${config.name}',
  version: '1.0.1',
  description: '${config.description}',
  provides: [],

  nav: [
    {
      label: '${config.displayName}',
      path: '/ext/${config.name}',
      icon: '${config.icon || 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'}',
      order: 50,
    },
  ],

  init: async (ctx) => {
    ctx.log('${config.displayName} initialized');
  },
};
`;

  files[`frontend-routes/${config.name}/+page.svelte`] = `<script>
  import { JewelPage, Card } from '@waiveo/ui';

  // Stats data
  const stats = [
    {
      label: 'Total Items',
      value: '0',
      icon: 'M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z',
      color: '#43e97b'
    },
    {
      label: 'Active',
      value: '0',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#38a169'
    },
    {
      label: 'Pending',
      value: '0',
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      color: '#ffa500'
    },
    {
      label: 'Completed',
      value: '0',
      icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
      color: '#4299e1'
    }
  ];

  // Quick actions
  const quickActions = [
    {
      title: 'Create New',
      description: 'Add a new item',
      icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6',
      gradient: 'purple',
      onClick: () => alert('Create action - implement your logic here')
    },
    {
      title: 'View All',
      description: 'See all items',
      icon: 'M4 6h16M4 10h16M4 14h16M4 18h16',
      gradient: 'blue',
      onClick: () => alert('View all action - implement your logic here')
    },
    {
      title: 'Settings',
      description: 'Configure options',
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z',
      gradient: 'orange',
      onClick: () => alert('Settings action - implement your logic here')
    },
    {
      title: 'Export Data',
      description: 'Download information',
      icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
      gradient: 'green',
      onClick: () => alert('Export action - implement your logic here')
    }
  ];
</script>

<JewelPage
  title="${config.displayName}"
  subtitle="${config.description}"
  icon="${config.icon || 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'}"
  iconGradient="${config.iconGradient || 'blue'}"
  {stats}
  {quickActions}
>
  <Card padding="lg">
    <h2 class="jewel-heading-3">Dashboard Content</h2>
    <p class="jewel-text-secondary jewel-mt-md">
      Add your dashboard content here. The stats and quick actions above are fully functional.
    </p>
  </Card>
</JewelPage>
`;

  files['README.md'] = `# ${config.displayName}

${config.description}

## Template
**Basic Dashboard** - Stats cards and quick action tiles

## Features
- 4 Stats cards with icons and colors
- 4 Quick action tiles with gradients
- JewelPage layout
- Customizable metrics
- No database (add if you need to track data)

## Installation
1. Validate: \`./scripts/cli/ext-cli.sh validate extensions/${config.name}\`
2. Deploy: \`./scripts/cli/deploy-cli.sh extension ${config.name}\`
3. Navigate to \`/ext/${config.name}\`

## License
MIT
`;

  return files;
}

// ============================================
// TEMPLATE 3: DATA MANAGER
// ============================================

function generateDataManager(config) {
  const files = {};

  files['package.json'] = JSON.stringify({
    name: config.name,
    version: '1.0.1',
    description: config.description,
    type: 'module',
    dependencies: {},
  }, null, 2);

  files['index.js'] = `/**
 * ${config.displayName}
 * ${config.description}
 *
 * Template: Data Manager
 * Generated by: Waiveo Extension Builder
 *
 * Lifecycle contract: the loader only calls \\\`init(ctx)\\\` and
 * \\\`ctx.onDestroy(fn)\\\` — there is no onInstall hook, so tables must be
 * DECLARED (not created imperatively). The \\\`data\\\` key below is read by the
 * loader before init runs and the table is created/migrated from it.
 */

export default {
  name: '${config.name}',
  version: '1.0.1',
  description: '${config.description}',
  provides: [],

  nav: [
    {
      label: '${config.displayName}',
      path: '/ext/${config.name}',
      icon: '${config.icon || 'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2zm0 0a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2'}',
      order: 50,
    },
  ],

  data: {
    items: {
      table: '${config.name.replace(/-/g, '_')}_items',
      fields: {
        name: 'string:required',
        description: 'text',
        status: 'string:default(active)',
      },
    },
  },

  init: async (ctx) => {
    ctx.log('${config.displayName} initialized');
  },

  routes: {
    'GET /items': async (ctx) => {
      const {
        page = 1, limit = 20, search = '', status = '',
      } = ctx.query;

      let qb = ctx.data.query('${config.name.replace(/-/g, '_')}_items');
      if (search) qb = qb.where('name', 'LIKE', \`%\${search}%\`);
      if (status) qb = qb.where('status', '=', status);

      const total = await qb.count();
      const items = await qb
        .orderBy('created_at', 'DESC')
        .limit(Number(limit))
        .offset((Number(page) - 1) * Number(limit))
        .get();

      return {
        items,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      };
    },

    'GET /items/:id': async (ctx) => {
      const item = await ctx.data.items.findOne({ id: ctx.params.id });
      if (!item) {
        ctx.status = 404;
        return { error: 'Item not found' };
      }
      return { item };
    },

    'POST /items': async (ctx) => {
      const { name, description, status } = ctx.body;
      if (!name || name.trim() === '') {
        ctx.status = 400;
        return { error: 'Name is required' };
      }
      const item = await ctx.data.items.create({
        name: name.trim(),
        description: description || '',
        status: status || 'active',
      });
      return { success: true, item };
    },

    'PUT /items/:id': async (ctx) => {
      const existing = await ctx.data.items.findOne({ id: ctx.params.id });
      if (!existing) {
        ctx.status = 404;
        return { error: 'Item not found' };
      }
      const { name, description, status } = ctx.body;
      if (!name || name.trim() === '') {
        ctx.status = 400;
        return { error: 'Name is required' };
      }
      await ctx.data.items.update({ id: ctx.params.id }, {
        name: name.trim(),
        description: description || '',
        status: status || 'active',
      });
      const item = await ctx.data.items.findOne({ id: ctx.params.id });
      return { success: true, item };
    },

    'DELETE /items/:id': async (ctx) => {
      const existing = await ctx.data.items.findOne({ id: ctx.params.id });
      if (!existing) {
        ctx.status = 404;
        return { error: 'Item not found' };
      }
      await ctx.data.items.delete({ id: ctx.params.id });
      return { success: true };
    },
  },
};
`;

  files[`frontend-routes/${config.name}/+page.svelte`] = `<script>
  import { onMount } from 'svelte';
  import { JewelPage, Card, DataTable, Button, Modal, toasts } from '@waiveo/ui';

  let items = [];
  let loading = true;
  let searchQuery = '';
  let statusFilter = '';
  let currentPage = 1;
  let totalPages = 1;
  let showCreateModal = false;
  let showEditModal = false;
  let showDeleteModal = false;
  let selectedItem = null;
  let formData = { name: '', description: '', status: 'active' };

  onMount(async () => { await loadItems(); });

  async function loadItems() {
    try {
      loading = true;
      const params = new URLSearchParams({ page: currentPage, limit: 20, search: searchQuery, status: statusFilter });
      const response = await fetch(\`/api/extensions/${config.name}/items?\${params}\`);
      const data = await response.json();
      items = data.items || [];
      totalPages = data.pagination?.totalPages || 1;
    } catch (error) {
      toasts.error('Failed to load items');
    } finally {
      loading = false;
    }
  }

  function openCreateModal() { formData = { name: '', description: '', status: 'active' }; showCreateModal = true; }
  function openEditModal(item) { selectedItem = item; formData = { ...item }; showEditModal = true; }
  function openDeleteModal(item) { selectedItem = item; showDeleteModal = true; }

  async function handleCreate() {
    const response = await fetch(\`/api/extensions/${config.name}/items\`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
    });
    const result = await response.json();
    if (result.success) { toasts.success('Item created'); showCreateModal = false; await loadItems(); }
    else { toasts.error(result.error || 'Failed'); }
  }

  async function handleUpdate() {
    const response = await fetch(\`/api/extensions/${config.name}/items/\${selectedItem.id}\`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData)
    });
    const result = await response.json();
    if (result.success) { toasts.success('Item updated'); showEditModal = false; await loadItems(); }
    else { toasts.error(result.error || 'Failed'); }
  }

  async function handleDelete() {
    const response = await fetch(\`/api/extensions/${config.name}/items/\${selectedItem.id}\`, { method: 'DELETE' });
    const result = await response.json();
    if (result.success) { toasts.success('Item deleted'); showDeleteModal = false; await loadItems(); }
    else { toasts.error(result.error || 'Failed'); }
  }

  const columns = [
    { key: 'id', label: 'ID', sortable: true, width: '80px' },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'description', label: 'Description' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'created_at', label: 'Created', sortable: true }
  ];
</script>

<JewelPage
  title="${config.displayName}"
  subtitle="${config.description}"
  icon="${config.icon || 'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2zm0 0a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2'}"
  iconGradient="${config.iconGradient || 'green'}"
  actions={[
    { label: 'Create New', variant: 'primary', onClick: openCreateModal },
    { label: 'Refresh', variant: 'secondary', onClick: loadItems }
  ]}
>
  <Card padding="none">
    <DataTable {columns} data={items} {loading} searchable={false} emptyText="No items yet." />
  </Card>
</JewelPage>

<Modal show={showCreateModal} title="Create Item" on:close={() => showCreateModal = false}>
  <div class="jewel-flex jewel-flex-col jewel-gap-md">
    <div><label class="jewel-label">Name *</label><input type="text" class="jewel-input" bind:value={formData.name} /></div>
    <div><label class="jewel-label">Description</label><textarea class="jewel-textarea" bind:value={formData.description} rows="3"></textarea></div>
  </div>
  <svelte:fragment slot="footer">
    <Button variant="secondary" on:click={() => showCreateModal = false}>Cancel</Button>
    <Button variant="primary" on:click={handleCreate}>Create</Button>
  </svelte:fragment>
</Modal>

<Modal show={showEditModal} title="Edit Item" on:close={() => showEditModal = false}>
  <div class="jewel-flex jewel-flex-col jewel-gap-md">
    <div><label class="jewel-label">Name *</label><input type="text" class="jewel-input" bind:value={formData.name} /></div>
    <div><label class="jewel-label">Description</label><textarea class="jewel-textarea" bind:value={formData.description} rows="3"></textarea></div>
  </div>
  <svelte:fragment slot="footer">
    <Button variant="secondary" on:click={() => showEditModal = false}>Cancel</Button>
    <Button variant="primary" on:click={handleUpdate}>Save</Button>
  </svelte:fragment>
</Modal>

<Modal show={showDeleteModal} title="Delete Item" on:close={() => showDeleteModal = false}>
  <p>Are you sure you want to delete <strong>{selectedItem?.name}</strong>?</p>
  <svelte:fragment slot="footer">
    <Button variant="secondary" on:click={() => showDeleteModal = false}>Cancel</Button>
    <Button variant="danger" on:click={handleDelete}>Delete</Button>
  </svelte:fragment>
</Modal>
`;

  files['README.md'] = `# ${config.displayName}

${config.description}

## Template
**Data Manager** - Full CRUD with DataTable, search, and pagination

## Installation
1. Validate: \`./scripts/cli/ext-cli.sh validate extensions/${config.name}\`
2. Deploy: \`./scripts/cli/deploy-cli.sh extension ${config.name}\`
3. Navigate to \`/ext/${config.name}\`

## License
MIT
`;

  return files;
}

// ============================================
// TEMPLATE 4: SETTINGS PANEL
// ============================================

function generateSettingsPanel(config) {
  const files = {};

  files['package.json'] = JSON.stringify({
    name: config.name,
    version: '1.0.1',
    description: config.description,
    type: 'module',
    dependencies: {},
  }, null, 2);

  files['index.js'] = `/**
 * ${config.displayName}
 * ${config.description}
 *
 * Template: Settings Panel
 * Generated by: Waiveo Extension Builder
 *
 * Lifecycle contract: the loader only calls \\\`init(ctx)\\\` and
 * \\\`ctx.onDestroy(fn)\\\` — there is no onInstall hook, so first-run seeding
 * has to happen in init and be guarded to run only once (init runs on EVERY
 * load/reload, not just the first).
 */

const DEFAULT_SETTINGS = {
  enabled: true,
  theme: 'auto',
  notifications: true,
  autoRefresh: false,
  refreshInterval: 60,
  language: 'en',
  timezone: 'America/New_York',
};

export default {
  name: '${config.name}',
  version: '1.0.1',
  description: '${config.description}',
  provides: [],

  nav: [
    {
      label: '${config.displayName}',
      path: '/ext/${config.name}',
      icon: '${config.icon || 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'}',
      order: 50,
    },
  ],

  init: async (ctx) => {
    // Seed defaults on first load only — ctx.config.get() returns null/undefined
    // until something has been written.
    const existing = await ctx.config.get('settings');
    if (!existing) {
      await ctx.config.set('settings', DEFAULT_SETTINGS);
      ctx.log('${config.displayName}: seeded default settings');
    }
    ctx.log('${config.displayName} initialized');
  },

  routes: {
    'GET /settings': async (ctx) => {
      const settings = await ctx.config.get('settings');
      return { settings: settings || DEFAULT_SETTINGS };
    },

    'PUT /settings': async (ctx) => {
      const { settings } = ctx.body;
      if (!settings || typeof settings !== 'object') {
        ctx.status = 400;
        return { error: 'Invalid settings data' };
      }
      const current = await ctx.config.get('settings');
      const updated = { ...current, ...settings };
      await ctx.config.set('settings', updated);
      return { success: true, settings: updated };
    },

    'POST /settings/reset': async (ctx) => {
      await ctx.config.set('settings', DEFAULT_SETTINGS);
      return { success: true, settings: DEFAULT_SETTINGS };
    },
  },
};
`;

  files[`frontend-routes/${config.name}/+page.svelte`] = `<script>
  import { onMount } from 'svelte';
  import { JewelPage, Card, Button, toasts, Badge } from '@waiveo/ui';

  let settings = {
    enabled: true, theme: 'auto', notifications: true,
    autoRefresh: false, refreshInterval: 60, language: 'en', timezone: 'America/New_York'
  };
  let loading = true;
  let saving = false;
  let hasChanges = false;

  onMount(async () => { await loadSettings(); });

  async function loadSettings() {
    try {
      loading = true;
      const response = await fetch('/api/extensions/${config.name}/settings');
      const data = await response.json();
      settings = data.settings || settings;
      hasChanges = false;
    } catch (error) {
      toasts.error('Failed to load settings');
    } finally {
      loading = false;
    }
  }

  async function saveSettings() {
    try {
      saving = true;
      const response = await fetch('/api/extensions/${config.name}/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings })
      });
      const result = await response.json();
      if (result.success) { toasts.success('Settings saved'); hasChanges = false; }
      else { toasts.error(result.error || 'Failed to save'); }
    } finally { saving = false; }
  }

  async function resetSettings() {
    const response = await fetch('/api/extensions/${config.name}/settings/reset', { method: 'POST' });
    const result = await response.json();
    if (result.success) { settings = result.settings; hasChanges = false; toasts.success('Settings reset'); }
  }

  function handleChange() { hasChanges = true; }
</script>

<JewelPage
  title="${config.displayName}"
  subtitle="${config.description}"
  iconGradient="${config.iconGradient || 'orange'}"
  actions={[
    { label: 'Save Changes', variant: 'primary', onClick: saveSettings, disabled: !hasChanges || saving },
    { label: 'Reset to Defaults', variant: 'secondary', onClick: resetSettings }
  ]}
>
  {#if hasChanges}
    <div class="jewel-alert jewel-alert-info jewel-mb-lg">
      <Badge variant="warning">Unsaved Changes</Badge>
      <span class="jewel-ml-sm">Click "Save Changes" to apply.</span>
    </div>
  {/if}
  <Card padding="lg">
    <h2 class="jewel-heading-3 jewel-mb-md">Settings</h2>
    <div class="jewel-flex jewel-flex-col jewel-gap-md">
      <div>
        <label class="jewel-label"><input type="checkbox" class="jewel-checkbox" bind:checked={settings.enabled} on:change={handleChange} />
        <span class="jewel-ml-sm">Enabled</span></label>
      </div>
      <div>
        <label class="jewel-label">Theme</label>
        <select class="jewel-select" bind:value={settings.theme} on:change={handleChange}>
          <option value="auto">Auto</option><option value="light">Light</option><option value="dark">Dark</option>
        </select>
      </div>
    </div>
  </Card>
</JewelPage>
`;

  files['README.md'] = `# ${config.displayName}

${config.description}

## Template
**Settings Panel** - Configuration forms with validation

## Installation
1. Validate: \`./scripts/cli/ext-cli.sh validate extensions/${config.name}\`
2. Deploy: \`./scripts/cli/deploy-cli.sh extension ${config.name}\`
3. Navigate to \`/ext/${config.name}\`

## License
MIT
`;

  return files;
}

// ============================================
// TEMPLATE 5-7: Stubs (fall back to minimal)
// ============================================

function generateDeviceController(config) {
  return generateMinimalStarter(config);
}

function generateAutomationProvider(config) {
  return generateMinimalStarter(config);
}

function generateMonitorDisplay(config) {
  return generateMinimalStarter(config);
}
