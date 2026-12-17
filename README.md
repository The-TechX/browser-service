# TCHX Browser Service
One graphical Chromium engine, two control interfaces: Playwright and native Chrome DevTools Protocol (CDP). Xvfb provides a virtual display.

## Quick start
Requires Linux, Docker Compose, Node.js 22+, npm and free TCP port 9222.

```sh
docker compose up -d --build
curl -fsS http://127.0.0.1:9222/json/version
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci
npm test
```

## Playwright (default)
```js
import { chromium } from 'playwright';
const browser = await chromium.connectOverCDP('http://127.0.0.1:9222');
const context = await browser.newContext();
try {
  const page = await context.newPage();
  await page.goto('https://example.com');
  console.log(await page.title());
} finally {
  await context.close();
  await browser.close();
}
```

## Native CDP
GET /json/list to discover page WebSocket URLs. Connect using Node.js WebSocket and send JSON messages such as {"id":1,"method":"Runtime.evaluate","params":{"expression":"document.title","returnByValue":true}}. Use Target.createBrowserContext and Target.disposeBrowserContext for task isolation. Never close another client's context.

## Operations and security
Use docker compose logs, docker compose ps and docker compose restart browser. CDP is unauthenticated and bound to loopback using host networking; never publish or tunnel it. Chromium runs non-root but uses --no-sandbox; restrict to trusted workloads and avoid sensitive credentials. Contexts are not security boundaries. Debian packages follow the configured repository at build time; rebuild for updates. No persistent profile volume is configured. See AGENTS.md for agent workflow.

## Tests
npm test verifies graphical user agent, Playwright navigation and click, native CDP inspection of the same page, and screenshot generation using a deterministic local fixture.
