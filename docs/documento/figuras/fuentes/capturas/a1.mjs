import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
await page.evaluate(() => window.__game.enterScene('act1'));
await W(1200);
await shot(page, 'cap_intro_sillon.png');
await page.evaluate(() => window.__game.scene.startCut());
await W(1200);
const sec = async (i, dx, wait, name, punch) => {
  await page.evaluate(([i, dx]) => {
    const s = window.__game.scene, a = s.arcade;
    a.enterSection(i);
    const sec = a.section;
    a.player.pos.x = sec.arenaX - 4 + dx; a.partner.pos.x = a.player.pos.x - 1.5;
    a.camX = a.player.pos.x; a.titleTimer = 2.5;
    a.player.health.invulnerableTimer = 0; a.partner.health.invulnerableTimer = 0;
  }, [i, dx]);
  await W(wait);
  if (punch) { await page.keyboard.down('KeyJ'); await W(60); await page.keyboard.up('KeyJ'); await W(110); }
  await shot(page, name);
};
await sec(0, 1, 2200, 'cap_arcade_calle.png');
await sec(1, 1, 3300, 'cap_arcade_callejon.png', true);
await sec(2, 1, 3800, 'cap_arcade_azotea.png', true);
// tele rota
await page.evaluate(() => { window.__game.enterScene('act1'); window.__game.scene.startCut(); });
await W(1000);
await page.evaluate(() => window.__game.scene.startTwist());
for (let i=0;i<40;i++){ const m=await page.evaluate(()=>window.__game.scene.mode); if(m==='blackout'||m==='pullback'||m==='shout'){console.log(m);break;} await W(250);}
await W(400);
await shot(page, 'cap_tele_rota.png');
await browser.close();
