import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
const ev = (f, a) => page.evaluate(f, a);
await ev(() => window.__game.enterScene('ending'));
await W(5800);
await shot(page, 'cap_final_benson.png');
// AO
await ev(() => window.__game.enterScene('act2'));
await W(1200);
await ev(([px, pz, tx, tz]) => {
  const s = window.__game.scene;
  s.dayCycle.time = 0.12; s.progress.step = 0;
  s.player.body.position.x = px; s.player.body.position.z = pz;
  s.player.facing = Math.atan2(tx - px, tz - pz);
  s.followCam.yaw = Math.atan2(px - tx, pz - tz);
  s.followCam.snapTo(s.player.position, s.colliders);
}, [14, 14, 18, 3]);
await W(2000);
await ev(() => { window.__game.scene.paused = true; });
await W(400);
console.log(await ev(() => window.__game.renderer.quality + ' ' + window.__game.renderer.ao.enabled));
await shot(page, 'cap_ao_on.png');
await ev(() => { window.__game.scene.threeScene.userData.look.ao = false; });
await W(400);
console.log(await ev(() => window.__game.renderer.ao.enabled));
await shot(page, 'cap_ao_off.png');
await browser.close();
