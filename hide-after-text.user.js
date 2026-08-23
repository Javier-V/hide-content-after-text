// ==UserScript==
// @name         Hide Content After Text
// @namespace    local.hide-after-text
// @version      2.3.0
// @description  Removes everything after any configured text on chosen domains.
// @match        http://*/*
// @match        https://*/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
  'use strict';

  const CONFIG_KEY = 'contentCutoffConfig';
  const LEGACY_CONFIG_KEY = 'textSpacingConfig';
  const IGNORED_ELEMENTS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TEXTAREA']);

  function normalizeDomain(value) {
    const raw = String(value || '').trim().toLowerCase();
    if (!raw) return '';

    try {
      const url = new URL(raw.includes('://') ? raw : `https://${raw}`);
      return url.hostname.replace(/^www\./, '');
    } catch {
      return raw.split('/')[0].replace(/^www\./, '');
    }
  }

  function parseDomains(value) {
    const entries = Array.isArray(value) ? value : String(value || '').split(';');
    return [...new Set(entries.map(normalizeDomain).filter(Boolean))];
  }

  function parseSearchTexts(value) {
    const entries = Array.isArray(value) ? value : String(value || '').split(';');
    const seen = new Set();

    return entries.reduce((texts, entry) => {
      const text = String(entry || '').trim();
      const key = text.toLocaleLowerCase();
      if (text && !seen.has(key)) {
        seen.add(key);
        texts.push(text);
      }
      return texts;
    }, []);
  }

  function loadConfig() {
    const saved = GM_getValue(CONFIG_KEY, GM_getValue(LEGACY_CONFIG_KEY, {}));
    return {
      domains: parseDomains(saved.domains || saved.domain || ''),
      texts: parseSearchTexts(saved.texts || saved.text || ''),
    };
  }

  function domainMatches(hostname, configuredDomains) {
    const host = normalizeDomain(hostname);
    return parseDomains(configuredDomains).some(
      (domain) => host === domain || host.endsWith(`.${domain}`),
    );
  }

  function configure() {
    const current = loadConfig();
    const domainsInput = prompt(
      'Dominios separados por ; (por ejemplo, marca.com; as.com):',
      current.domains.join('; ') || normalizeDomain(location.hostname),
    );
    if (domainsInput === null) return;

    const textsInput = prompt(
      'Cadenas a detectar separadas por ; (por ejemplo, Fin; Última noticia):',
      current.texts.join('; '),
    );
    if (textsInput === null) return;

    const next = {
      domains: parseDomains(domainsInput),
      texts: parseSearchTexts(textsInput),
    };

    if (!next.domains.length || !next.texts.length) {
      alert('Debe haber al menos un dominio y una cadena de texto.');
      return;
    }

    GM_setValue(CONFIG_KEY, next);
    alert('Configuración guardada. La página se recargará para aplicarla.');
    location.reload();
  }

  function isSearchableTextNode(node) {
    const parent = node.parentElement;
    if (!parent || !node.nodeValue || IGNORED_ELEMENTS.has(parent.tagName)) return false;
    if (parent.closest('[hidden], [aria-hidden="true"], script, style, noscript, template, textarea')) {
      return false;
    }

    const style = getComputedStyle(parent);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function collectTextNodes() {
    const nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;

    while ((node = walker.nextNode())) {
      if (isSearchableTextNode(node)) nodes.push(node);
    }

    return nodes;
  }

  function findEndBoundary(searchTexts) {
    const nodes = collectTextNodes();
    const fullText = nodes.map((node) => node.nodeValue).join('');
    const normalizedFullText = fullText.toLocaleLowerCase();
    let earliestMatch = null;

    for (const searchText of parseSearchTexts(searchTexts)) {
      const matchStart = normalizedFullText.indexOf(searchText.toLocaleLowerCase());
      if (
        matchStart !== -1 &&
        (!earliestMatch ||
          matchStart < earliestMatch.start ||
          (matchStart === earliestMatch.start && searchText.length > earliestMatch.text.length))
      ) {
        earliestMatch = { start: matchStart, text: searchText };
      }
    }

    if (!earliestMatch) return null;

    const matchEnd = earliestMatch.start + earliestMatch.text.length;
    let traversed = 0;

    for (const node of nodes) {
      const nodeEnd = traversed + node.nodeValue.length;
      if (matchEnd <= nodeEnd) {
        return { node, offset: matchEnd - traversed };
      }
      traversed = nodeEnd;
    }

    return null;
  }

  function removeEverythingAfter(searchTexts) {
    if (!document.body) return false;

    const boundary = findEndBoundary(searchTexts);
    if (!boundary) return false;

    const range = document.createRange();
    range.setStart(boundary.node, boundary.offset);
    range.setEnd(document.body, document.body.childNodes.length);
    range.deleteContents();
    range.detach();
    return true;
  }

  GM_registerMenuCommand('Configurar dominios y cadenas finales', configure);

  const config = loadConfig();
  if (!config.texts.length || !domainMatches(location.hostname, config.domains)) return;

  removeEverythingAfter(config.texts);

  let debounceTimer;
  const observer = new MutationObserver(() => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => removeEverythingAfter(config.texts), 100);
  });

  observer.observe(document.body, { childList: true, characterData: true, subtree: true });
})();
