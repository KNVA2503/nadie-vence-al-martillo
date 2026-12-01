import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
const ev = (f, a) => page.evaluate(f, a);
await ev(() => window.__game.enterScene('act3'));
for (let i=0;i<100;i++){ if (await ev(()=>window.__game.scene.intro?.time > 4.5)) break; await W(100); }
await shot(page, 'cap_martillo_intro.png');
// start fight
await ev(() => { const s = window.__game.scene; s.startFight(); s.boss.brain.setState('idle'); });
await W(1500);
// combate con arco: acercar al mueble y agarrar
await ev(() => { const s = window.__game.scene; const p=s.player; p.body.position.x = 5.5; p.body.position.z = 3.2;
  const b = s.boss.position; b.x = -2; b.z = -2; s.boss.group.rotation.y = 0.8;
  s.followCam.yaw = Math.atan2(5.5 - b.x, 3.2 - b.z); });
await W(1500);
await page.keyboard.press('KeyE');
await W(1800);
await shot(page, 'cap_combate_arco.png');
console.log(await ev(()=>({mode:window.__game.scene.mode, carried: !!window.__game.scene.carry.carried, hp: window.__game.scene.player.health.current})));
await browser.close();
