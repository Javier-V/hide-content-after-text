# Hide Content After Text

A Tampermonkey userscript that removes everything after configurable text on
one or more domains.

## Features

- Configure multiple domains separated by `;`.
- Configure multiple cutoff texts separated by `;`.
- When several cutoff texts are present, use the earliest one on the page.
- Match text without case sensitivity.
- Detect text split across consecutive HTML elements.
- Reapply the cutoff when a website loads content dynamically.
- Read settings saved by previous versions of the script.

## Installation

1. Install Tampermonkey in your browser.
2. Open [`hide-after-text.user.js`](hide-after-text.user.js).
3. Copy its contents into a new Tampermonkey userscript and save it.
4. Open the Tampermonkey menu and select **Configure domains and cutoff
   texts**.

Domains example:

```text
example.com; news.example.org
```

Cutoff texts example:

```text
Related articles; Recommended for you; Comments
```

## Practical example: distraction-free reading

A news or blog page may place related stories, recommendations, comments, and a
large footer after the article. Configure its domain and use section headings
such as `Related articles`, `Recommended for you`, and `Comments` as cutoff
texts.

When you open an article, the userscript keeps the article and the first matching
heading, then removes everything after that heading. If a page contains
`Comments` before `Related articles`, `Comments` becomes the cutoff because it
appears first in the document.

This is useful for creating a cleaner reading view without maintaining fragile
CSS selectors for every website layout.

## Privacy and permissions

The script declares `@match` for HTTP and HTTPS pages because Tampermonkey cannot
generate these permissions dynamically from saved settings. Before inspecting
or modifying page content, the script checks that the current domain matches one
of the configured domains.

Domains and cutoff texts are stored locally using Tampermonkey storage. The
script has no telemetry, network requests, or third-party data transmission.

## Limitations

- It acts on the earliest configured text found in document order.
- It removes DOM nodes; reloading the page restores the original content.
- It does not inspect content inside iframes or Shadow DOM.
- It does not search inside `script`, `style`, `noscript`, `template`, or
  `textarea` elements.
