const keywordExtractor = require('keyword-extractor');

const defaultConfig = {
  enable: true
};

if (typeof hexo !== 'undefined') {
  // path-helper.js
  function cleanUrl(url) {
    let cleaned = url;
    const languages = hexo.config.language || [];
    const localizedLangs = Array.isArray(languages) 
      ? languages.filter(lang => lang !== 'en')
      : [];
    
    localizedLangs.forEach(lang => {
      const pattern = new RegExp(`\\/${lang}\\/`, 'g');
      cleaned = cleaned.replace(pattern, '/');
    });
    
    return cleaned.replace(/\/+/g, '/');
  }
  hexo.extend.helper.register('cleanUrl', cleanUrl);

  // redirect-post-helper.js
  hexo.extend.helper.register('is_redirect_post', function(post) {
    return !!(post && post.original_lang_url);
  });

  hexo.extend.helper.register('get_redirect_message', function(post) {
    const lang = post.lang || 'en';
    const messages = {
      'en': 'This content is only available in the original language.',
      'zh-TW': '此內容僅提供原始語言版本。',
      'zh-CN': '此内容仅提供原始语言版本。',
      'ja': 'このコンテンツは元の言語でのみ利用可能です。'
    };
    return messages[lang] || messages['en'];
  });

  // sort-tags-opengraph.js
  hexo.extend.filter.register('after_init', function() {
    const cfg = Object.assign({}, defaultConfig, hexo.config.plugin_helpers || {});
    if (!cfg.enable) return;
    const originalOpenGraph = hexo.extend.helper.get('open_graph');
    
    hexo.extend.helper.register('open_graph', function(options = {}) {
      const page = this.page;
      
      if (page.tags && page.tags.data) {
        page.tags.data = [...page.tags.data].sort((a, b) => a.name.localeCompare(b.name));
      }
      
      return originalOpenGraph.call(this, options);
    });
  });

  // ordered-keywords.js
  hexo.extend.filter.register('before_generate', function() {
    const cfg = Object.assign({}, defaultConfig, hexo.config.plugin_helpers || {});
    if (!cfg.enable) return;
    const originalExtract = keywordExtractor.extract;
    
    keywordExtractor.extract = function(str, options) {
      const keywords = originalExtract.call(this, str, options);
      return keywords.sort((a, b) => a.localeCompare(b));
    };
  });

  // fix-injector-order.js
  hexo.extend.filter.register('after_init', function() {
    const cfg = Object.assign({}, defaultConfig, hexo.config.plugin_helpers || {});
    if (!cfg.enable) return;
    
    hexo.extend.filter.register('after_render:html', function(html) {
      const headEndMatch = html.match(/(<!-- hexo injector head_end start -->)([\s\S]*?)(<!-- hexo injector head_end end -->)/);
      
      if (!headEndMatch) return html;
      
      const injectedContent = headEndMatch[2];
      const links = [];
      const scripts = [];
      
      const linkRegex = /<link[^>]*>/g;
      const scriptRegex = /<script[^>]*>[\s\S]*?<\/script>/g;
      
      let match;
      while ((match = linkRegex.exec(injectedContent)) !== null) {
        links.push(match[0]);
      }
      while ((match = scriptRegex.exec(injectedContent)) !== null) {
        scripts.push(match[0]);
      }
      
      const sortedContent = [...links, ...scripts].join('');
      
      return html.replace(headEndMatch[0], headEndMatch[1] + sortedContent + headEndMatch[3]);
    }, 100);
  });
}
