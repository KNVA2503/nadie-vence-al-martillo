import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
await page.evaluate(() => window.__game.enterScene('act2'));
await W(1500);
const place = (px, pz, tx, tz, time, step = 0, parts = []) => page.evaluate(([px, pz, tx, tz, time, step, parts]) => {
  const s = window.__game.scene;
  s.progress.step = step; s.progress.parts.clear(); for (const p of parts) s.progress.parts.add(p);
  s.dayCycle.time = time;
  s.player.body.position.x = px; s.player.body.position.z = pz;
  s.player.facing = Math.atan2(tx - px, tz - pz);
  s.followCam.yaw = Math.atan2(px - tx, pz - tz);
  s.followCam.snapTo(s.player.position, s.colliders);
  s.dialogue.close();
}, [px, pz, tx, tz, time, step, parts]);
const set = async (name, args, wait=1800) => { await place(...args); await W(wait); await shot(page, name); };
await set('cap_parque_atardecer.png', [-12, 8, -24, 20, 0.42, 3, ['antenna','bulb']], 2500);
await set('cap_lago.png', [-8, -24, -8, -42, 0.2, 3, []]);
await set('cap_minimapa.png', [0, 38, 0, 54, 0, 2, []]);
// dialogo
await place(-31, -13, -35, -18, 0, 1, []);
await page.evaluate(() => { const s = window.__game.scene; const npc = s.cast.npcs.find(n => n.id === 'skips'); s.startTalk(npc); });
await W(2500);
await shot(page, 'cap_dialogo.png');
await page.evaluate(() => { const s = window.__game.scene; s.talkingTo.talking=false; s.talkingTo=null; s.dialogue.close(); });
// tele armada
await place(0, 2, 0, -6, 1, 4, ['antenna','bulb','adapter','knob']);
await page.evaluate(() => { const s = window.__game.scene; s.receiveOldTv(); s.startAssembly(); });
await W(3200);
await shot(page, 'cap_armado_vuelo.png');
for (let i=0;i<40;i++){ if (await page.evaluate(()=>window.__game.scene.mode)==='ready') break; await W(250);}
await W(1200);
await shot(page, 'cap_tele_bn.png');
await browser.close();
