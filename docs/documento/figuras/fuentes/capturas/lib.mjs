import { chromium } from 'playwright-core';
export const OUT = 'C:/Users/KNVA/Desktop/juego/docs/documento/figuras/';
export async function open(url='http://localhost:5173/') {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true,
    args: ['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  page.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text().slice(0,200)); });
  await page.goto(url);
  await page.waitForFunction(() => window.__game && window.__game.scene, null, {timeout: 30000});
  return { browser, page };
}
export const shot = (page, name) => page.screenshot({ path: OUT + name });
