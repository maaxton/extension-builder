<script>
  import { onMount } from 'svelte';
  import { JewelPage, Card, Button, Badge, Modal, toasts } from '@waiveo/ui';
  
  let icons = [];
  let templates = [];
  let generating = false;
  let showPreview = false;
  
  // Form state
  let config = {
    name: '',
    displayName: '',
    description: '',
    author: '',
    icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6',
    iconGradient: 'purple',
    includeStats: false,
    includeQuickActions: false,
    includeDataTable: false,
    includeDatabase: false,
    includeApiRoutes: false,
    includeAutomation: false
  };
  
  let errors = {};
  
  onMount(async () => {
    await loadIcons();
    await loadTemplates();
  });
  
  async function loadIcons() {
    try {
      const response = await fetch('/api/extensions/extension-builder/icons');
      const data = await response.json();
      icons = data.icons || [];
    } catch (error) {
      console.error('Failed to load icons:', error);
    }
  }
  
  async function loadTemplates() {
    try {
      const response = await fetch('/api/extensions/extension-builder/templates');
      const data = await response.json();
      templates = data.templates || [];
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  }
  
  async function generateExtension() {
    // Validate
    errors = {};
    if (!config.name) errors.name = 'Name is required';
    if (!config.displayName) errors.displayName = 'Display name is required';
    if (!config.description) errors.description = 'Description is required';
    
    // Name validation
    if (config.name && !/^[a-z][a-z0-9-]*$/.test(config.name)) {
      errors.name = 'Name must be lowercase, start with letter, contain only letters, numbers, and hyphens';
    }
    
    if (Object.keys(errors).length > 0) {
      toasts.error('Please fix validation errors');
      return;
    }
    
    try {
      generating = true;
      
      const response = await fetch('/api/extensions/extension-builder/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Create ZIP and download
        await downloadExtension(result.files, config.name);
        toasts.success(`Extension "${config.displayName}" generated successfully!`);
      } else {
        throw new Error(result.error || 'Generation failed');
      }
    } catch (error) {
      toasts.error('Failed to generate extension: ' + error.message);
    } finally {
      generating = false;
    }
  }
  
  async function downloadExtension(files, extensionName) {
    // Create a simple download of the main file for now
    // In production, this would use JSZip to create a proper ZIP
    const blob = new Blob([JSON.stringify(files, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${extensionName}-v1.0.0-generated.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  
  function handleNameChange(e) {
    // Auto-generate name from display name
    if (!config.name || config.name === slugify(config.displayName)) {
      config.name = slugify(e.target.value);
    }
  }
  
  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  
  $: previewConfig = {
    ...config,
    stats: config.includeStats ? [
      { label: 'Example Stat', value: '42', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2z' }
    ] : null,
    quickActions: config.includeQuickActions ? [
      { title: 'Example Action', description: 'Click to do something', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6', gradient: config.iconGradient }
    ] : null
  };
</script>

<JewelPage
  title="Extension Builder"
  subtitle="Create new extensions with an interactive builder and live preview"
  icon="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
  iconGradient="orange"
  actions={[
    { label: 'Generate Extension', variant: 'primary', onClick: generateExtension, loading: generating, icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4' },
    { label: 'Preview', variant: 'secondary', onClick: () => showPreview = true, icon: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z' }
  ]}
  stats={[
    { label: 'Components', value: '8', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { label: 'Templates', value: templates.length.toString(), icon: 'M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5z' },
    { label: 'Icons', value: icons.length.toString(), icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' }
  ]}
>
  <div class="builder-grid">
    <!-- Basic Information -->
    <Card padding="lg">
      <h2 class="section-title">Basic Information</h2>
      
      <div class="form-field">
        <label class="form-label">Display Name *</label>
        <input
          type="text"
          class="form-input"
          class:error={errors.displayName}
          bind:value={config.displayName}
          on:input={handleNameChange}
          placeholder="My Awesome Extension"
        />
        {#if errors.displayName}
          <span class="form-error">{errors.displayName}</span>
        {/if}
      </div>
      
      <div class="form-field">
        <label class="form-label">Extension Name * <span class="label-hint">(lowercase, hyphens)</span></label>
        <input
          type="text"
          class="form-input"
          class:error={errors.name}
          bind:value={config.name}
          placeholder="my-awesome-extension"
        />
        {#if errors.name}
          <span class="form-error">{errors.name}</span>
        {/if}
      </div>
      
      <div class="form-field">
        <label class="form-label">Description *</label>
        <textarea
          class="form-input"
          class:error={errors.description}
          bind:value={config.description}
          placeholder="Describe what your extension does..."
          rows="3"
        ></textarea>
        {#if errors.description}
          <span class="form-error">{errors.description}</span>
        {/if}
      </div>
      
      <div class="form-field">
        <label class="form-label">Author</label>
        <input
          type="text"
          class="form-input"
          bind:value={config.author}
          placeholder="Your name"
        />
      </div>
      
    </Card>

    <!-- Icon Selection -->
    <Card padding="lg">
      <h2 class="section-title">Icon & Theme</h2>
      
      <div class="form-field">
        <label class="form-label">Icon Gradient</label>
        <div class="gradient-selector">
          {#each ['purple', 'blue', 'green', 'orange', 'pink'] as gradient}
            <button
              type="button"
              class="gradient-option"
              class:selected={config.iconGradient === gradient}
              on:click={() => config.iconGradient = gradient}
            >
              <div class="gradient-preview gradient-{gradient}"></div>
              {gradient}
            </button>
          {/each}
        </div>
      </div>
      
      <div class="form-field">
        <label class="form-label">Icon (select from library)</label>
        <div class="icon-grid">
          {#each icons.slice(0, 12) as iconOption}
            <button
              type="button"
              class="icon-option"
              class:selected={config.icon === iconOption.path}
              on:click={() => config.icon = iconOption.path}
              title={iconOption.name}
            >
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={iconOption.path} />
              </svg>
            </button>
          {/each}
        </div>
      </div>
    </Card>

    <!-- Features Selection -->
    <Card padding="lg">
      <h2 class="section-title">Features & Sections</h2>
      
      <label class="checkbox-label">
        <input type="checkbox" bind:checked={config.includeStats} />
        <div class="checkbox-content">
          <div class="checkbox-title">Stats Bar</div>
          <div class="checkbox-description">Display key metrics at the top</div>
        </div>
      </label>
      
      <label class="checkbox-label">
        <input type="checkbox" bind:checked={config.includeQuickActions} />
        <div class="checkbox-content">
          <div class="checkbox-title">Quick Actions</div>
          <div class="checkbox-description">Large clickable action cards</div>
        </div>
      </label>
      
      <label class="checkbox-label">
        <input type="checkbox" bind:checked={config.includeDataTable} />
        <div class="checkbox-content">
          <div class="checkbox-title">Data Table</div>
          <div class="checkbox-description">Sortable, filterable data table</div>
        </div>
      </label>
    </Card>

    <!-- Backend Options -->
    <Card padding="lg">
      <h2 class="section-title">Backend & Data</h2>
      
      <label class="checkbox-label">
        <input type="checkbox" bind:checked={config.includeDatabase} />
        <div class="checkbox-content">
          <div class="checkbox-title">Database Tables</div>
          <div class="checkbox-description">SQLite database storage</div>
        </div>
      </label>
      
      <label class="checkbox-label">
        <input type="checkbox" bind:checked={config.includeApiRoutes} />
        <div class="checkbox-content">
          <div class="checkbox-title">API Routes</div>
          <div class="checkbox-description">REST API endpoints (GET, POST, DELETE)</div>
        </div>
      </label>
      
      <label class="checkbox-label">
        <input type="checkbox" bind:checked={config.includeAutomation} />
        <div class="checkbox-content">
          <div class="checkbox-title">Automation Support</div>
          <div class="checkbox-description">Triggers and actions for automation</div>
        </div>
      </label>
    </Card>

    <!-- Generated Files Preview -->
    <Card padding="lg" className="full-width">
      <h2 class="section-title">Generated Files</h2>
      <div class="file-list">
        <div class="file-item">
          <Badge variant="primary">Required</Badge>
          <span>package.json</span>
        </div>
        <div class="file-item">
          <Badge variant="primary">Required</Badge>
          <span>index.js</span>
        </div>
        <div class="file-item">
          <Badge variant="primary">Required</Badge>
          <span>frontend-routes/{config.name || '{name}'}/+page.svelte</span>
        </div>
        <div class="file-item">
          <Badge variant="success">Included</Badge>
          <span>README.md</span>
        </div>
        {#if config.includeDatabase}
          <div class="file-item">
            <Badge variant="info">Optional</Badge>
            <span>data: {'{'} ... {'}'} (in index.js)</span>
          </div>
        {/if}
        {#if config.includeAutomation}
          <div class="file-item">
            <Badge variant="info">Optional</Badge>
            <span>automations: {'{'} ... {'}'} (in index.js)</span>
          </div>
        {/if}
      </div>
    </Card>
  </div>

  <!-- Info Sidebar -->
  <svelte:fragment slot="secondary">
    <Card padding="lg">
      <h3 class="jewel-heading-4 jewel-mb-md">Builder Tips</h3>
      <ul class="tips-list">
        <li>Extension name must be unique</li>
        <li>Use lowercase with hyphens</li>
        <li>Choose features you need</li>
        <li>Preview before generating</li>
        <li>All files follow Jewel Design</li>
      </ul>
    </Card>
    
    <Card padding="lg" className="jewel-mt-lg">
      <h3 class="jewel-heading-4 jewel-mb-md">What You Get</h3>
      <div class="what-you-get">
        <div class="benefit-item">
          <svg class="benefit-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Complete working extension</span>
        </div>
        <div class="benefit-item">
          <svg class="benefit-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Jewel Design layout</span>
        </div>
        <div class="benefit-item">
          <svg class="benefit-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Backend scaffolding</span>
        </div>
        <div class="benefit-item">
          <svg class="benefit-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Documentation</span>
        </div>
        <div class="benefit-item">
          <svg class="benefit-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Ready to install</span>
        </div>
      </div>
    </Card>
  </svelte:fragment>
</JewelPage>

<!-- Preview Modal -->
<Modal bind:open={showPreview} title="Extension Preview" size="lg">
  <div class="preview-container">
    <h3 class="preview-title">{previewConfig.displayName || 'Your Extension'}</h3>
    <p class="preview-subtitle">{previewConfig.description || 'Extension description'}</p>
    
    {#if previewConfig.stats}
      <div class="preview-section">
        <h4>Stats Bar</h4>
        <div class="preview-stats">
          {#each previewConfig.stats as stat}
            <div class="preview-stat">{stat.label}: {stat.value}</div>
          {/each}
        </div>
      </div>
    {/if}
    
    {#if previewConfig.quickActions}
      <div class="preview-section">
        <h4>Quick Actions</h4>
        <div class="preview-actions">
          {#each previewConfig.quickActions as action}
            <div class="preview-action">{action.title}</div>
          {/each}
        </div>
      </div>
    {/if}
    
    <div class="preview-section">
      <h4>Content Area</h4>
      <div class="preview-content">
        Your main content will appear here
      </div>
    </div>
  </div>
  
  <svelte:fragment slot="footer">
    <Button variant="ghost" on:click={() => showPreview = false}>Close</Button>
    <Button variant="primary" on:click={() => { showPreview = false; generateExtension(); }}>
      Generate This Extension
    </Button>
  </svelte:fragment>
</Modal>

<style>
  .builder-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: var(--spacing-lg);
  }

  .builder-grid .full-width {
    grid-column: 1 / -1;
  }

  .section-title {
    font-size: var(--font-size-xl);
    font-weight: 700;
    color: rgb(var(--color-text));
    margin: 0 0 var(--spacing-lg) 0;
  }

  .form-field {
    margin-bottom: var(--spacing-lg);
  }

  .form-label {
    display: block;
    font-size: var(--font-size-sm);
    font-weight: 600;
    color: rgb(var(--color-text));
    margin-bottom: var(--spacing-sm);
  }

  .label-hint {
    font-weight: 400;
    color: rgb(var(--color-text-secondary));
  }

  .form-input {
    width: 100%;
    padding: var(--spacing-md);
    font-size: var(--font-size-base);
    color: rgb(var(--color-text));
    background: rgb(var(--color-surface));
    border: 1px solid rgb(var(--color-border));
    border-radius: var(--radius-lg);
    transition: all var(--transition-base);
  }

  .form-input:focus {
    outline: none;
    border-color: rgb(var(--color-primary));
    box-shadow: 0 0 0 3px rgba(var(--color-primary), 0.1);
  }

  .form-input.error {
    border-color: rgb(var(--color-error));
  }

  .form-error {
    display: block;
    font-size: var(--font-size-xs);
    color: rgb(var(--color-error));
    margin-top: var(--spacing-xs);
  }

  .gradient-selector {
    display: flex;
    gap: var(--spacing-sm);
    flex-wrap: wrap;
  }

  .gradient-option {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-xs);
    padding: var(--spacing-sm);
    background: rgb(var(--color-surface));
    border: 2px solid rgb(var(--color-border));
    border-radius: var(--radius-lg);
    cursor: pointer;
    transition: all var(--transition-base);
    font-size: var(--font-size-xs);
    color: rgb(var(--color-text));
  }

  .gradient-option.selected {
    border-color: rgb(var(--color-primary));
    background: rgba(var(--color-primary), 0.1);
  }

  .gradient-preview {
    width: 3rem;
    height: 3rem;
    border-radius: var(--radius-md);
  }

  .gradient-purple { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
  .gradient-blue { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
  .gradient-green { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
  .gradient-orange { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
  .gradient-pink { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }

  .icon-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
    gap: var(--spacing-sm);
  }

  .icon-option {
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgb(var(--color-surface));
    border: 2px solid rgb(var(--color-border));
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: all var(--transition-base);
  }

  .icon-option:hover {
    background: rgb(var(--color-hover));
  }

  .icon-option.selected {
    border-color: rgb(var(--color-primary));
    background: rgba(var(--color-primary), 0.1);
  }

  .icon-option svg {
    width: 1.5rem;
    height: 1.5rem;
    color: rgb(var(--color-text));
  }

  .checkbox-label {
    display: flex;
    gap: var(--spacing-md);
    padding: var(--spacing-md);
    background: rgb(var(--color-surface));
    border: 1px solid rgb(var(--color-border));
    border-radius: var(--radius-lg);
    cursor: pointer;
    transition: all var(--transition-base);
    margin-bottom: var(--spacing-md);
  }

  .checkbox-label:hover {
    background: rgb(var(--color-hover));
  }

  .checkbox-label input[type="checkbox"] {
    width: 1.25rem;
    height: 1.25rem;
    cursor: pointer;
    flex-shrink: 0;
    margin-top: 0.125rem;
  }

  .checkbox-content {
    flex: 1;
  }

  .checkbox-title {
    font-weight: 600;
    color: rgb(var(--color-text));
    margin-bottom: 0.25rem;
  }

  .checkbox-description {
    font-size: var(--font-size-sm);
    color: rgb(var(--color-text-secondary));
  }

  .file-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
  }

  .file-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    padding: var(--spacing-sm);
    background: rgb(var(--color-surface-hover));
    border-radius: var(--radius-md);
    font-size: var(--font-size-sm);
    font-family: monospace;
  }

  .tips-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .tips-list li {
    padding: var(--spacing-sm) 0;
    padding-left: var(--spacing-lg);
    position: relative;
    color: rgb(var(--color-text-secondary));
    font-size: var(--font-size-sm);
  }

  .tips-list li::before {
    content: '→';
    position: absolute;
    left: 0;
    color: rgb(var(--color-primary));
    font-weight: 700;
  }

  .what-you-get {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
  }

  .benefit-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    font-size: var(--font-size-sm);
    color: rgb(var(--color-text-secondary));
  }

  .benefit-icon {
    width: 1.25rem;
    height: 1.25rem;
    color: rgb(var(--color-success));
    flex-shrink: 0;
  }

  .preview-container {
    padding: var(--spacing-lg);
  }

  .preview-title {
    font-size: var(--font-size-2xl);
    font-weight: 700;
    margin-bottom: var(--spacing-sm);
  }

  .preview-subtitle {
    color: rgb(var(--color-text-secondary));
    margin-bottom: var(--spacing-xl);
  }

  .preview-section {
    margin-bottom: var(--spacing-lg);
    padding-bottom: var(--spacing-lg);
    border-bottom: 1px solid rgb(var(--color-border));
  }

  .preview-section:last-child {
    border-bottom: none;
  }

  .preview-section h4 {
    font-weight: 600;
    margin-bottom: var(--spacing-md);
  }

  .preview-stats, .preview-actions {
    display: flex;
    gap: var(--spacing-md);
    flex-wrap: wrap;
  }

  .preview-stat, .preview-action {
    padding: var(--spacing-sm) var(--spacing-md);
    background: rgb(var(--color-surface-hover));
    border-radius: var(--radius-md);
    font-size: var(--font-size-sm);
  }

  .preview-content {
    padding: var(--spacing-lg);
    background: rgb(var(--color-surface-hover));
    border-radius: var(--radius-lg);
    text-align: center;
    color: rgb(var(--color-text-secondary));
  }

  @media (max-width: 768px) {
    .builder-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

