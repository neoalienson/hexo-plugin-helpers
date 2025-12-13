# hexo-plugin-helpers

Collection of Hexo helper functions and filters.

## Features

- **cleanUrl**: Helper to clean URLs by removing language prefixes
- **is_redirect_post**: Helper to check if a post is a redirect post
- **get_redirect_message**: Helper to get localized redirect messages
- **sort-tags-opengraph**: Sorts tags alphabetically in OpenGraph metadata
- **ordered-keywords**: Sorts extracted keywords alphabetically
- **fix-injector-order**: Ensures proper order of injected head elements (links before scripts)

## Installation

Add to your `package.json`:

```json
{
  "dependencies": {
    "hexo-plugin-helpers": "file:../hexo-plugin-helpers"
  }
}
```

## Configuration

In `_config.yml`:

```yaml
# Enable/disable the plugin (default: true)
plugin_helpers:
  enable: true
```

To disable:

```yaml
plugin_helpers:
  enable: false
```

## Usage

All helpers and filters are automatically registered when the plugin is enabled.
