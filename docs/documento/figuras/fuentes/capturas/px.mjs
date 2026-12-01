import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
await page.evaluate(() => { window.__game.enterScene('act1'); window.__game.scene.startCut(); });
await W(1200);
await page.evaluate(() => {
  const s = window.__game.scene, a = s.arcade;
  a.enterSection(0); a.player.pos.x = a.section.arenaX - 3; a.partner.pos.x = a.player.pos.x - 1.5; a.camX = a.player.pos.x;
  a.player.health.invulnerableTimer = 0; a.titleTimer = 100;
});
await W(3300);
await page.evaluate(() => { const s = window.__game.scene; s.paused = true; window.__s = s; s.glitch.enabled = true; s.glitch.uniforms.uIntensity.value = 0; });
await W(300);
await shot(page, 'cap_pixel_final.png');
await page.evaluate(() => {
  const s = window.__s;
  s.screenView.quad.material.map = s.pipeline.sceneTarget.texture; s.screenView.quad.material.needsUpdate = true;
  Object.defineProperty(s.crt, 'enabled', { get: () => false, set: () => {}, configurable: true });

});
await W(400);
await shot(page, 'cap_pixel_crudo.png');
await browser.close();
