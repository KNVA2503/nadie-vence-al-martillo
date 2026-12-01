import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
await page.evaluate(() => window.__game.enterScene('act2'));
await W(1500);
await page.evaluate(([px, pz, tx, tz, time]) => {
  const s = window.__game.scene;
  s.progress.step = 3; s.progress.parts.add('antenna'); s.progress.parts.add('bulb');
  s.dayCycle.time = time;
  s.player.body.position.x = px; s.player.body.position.z = pz;
  s.player.facing = Math.atan2(tx - px, tz - pz);
  s.followCam.yaw = Math.atan2(px - tx, pz - tz);
  s.followCam.snapTo(s.player.position, s.colliders);
}, [-17, 11, -26, 24, 0.45]);
await W(2500);
await shot(page, 'cap_parque_atardecer.png');
await browser.close();
