import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
await page.evaluate(() => { window.__game.enterScene('act1'); window.__game.scene.startCut(); });
await W(1000);
await page.evaluate(() => window.__game.scene.startTwist());
for (let i=0;i<150;i++){ const m=await page.evaluate(()=>window.__game.scene.mode); if(m==='pullback') break; await W(40);}
for (const k of [0.8,1.1,1.4]) { await W(300); await shot(page, `cap_tele_rota_${k}.png`); }
await browser.close();
