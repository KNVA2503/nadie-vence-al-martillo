import { open, shot } from './lib.mjs';
const { browser, page } = await open();
const W = ms => page.waitForTimeout(ms);
const ev = (f, a) => page.evaluate(f, a);
await ev(() => window.__game.enterScene('act3'));
await ev(() => { const s = window.__game.scene; s.startFight(); s.boss.group.scale.setScalar(1); s.boss.position.y = 0; s.boss.brain.setState('idle'); s.player.health.invulnerableTimer = 99; });
await ev(() => { const s = window.__game.scene; const p=s.player; p.body.position.x = 1; p.body.position.z = 4;
  const b = s.boss.position; b.x = 0; b.z = -2; s.boss.facing = 0; 
  s.followCam.yaw = Math.atan2(1 - b.x, 4 - b.z); });
await W(1200);
await ev(() => { window.__game.scene.boss.brain.setState('slam'); });
// espera al impacto y captura
await W(1100+250);
await shot(page, 'cap_martillazo.png');
await W(900);
await shot(page, 'cap_martillazo2.png');
// fase 3
await ev(() => { const s = window.__game.scene; s.boss.brain.setState('idle'); });
await W(2500);
await ev(() => { const s = window.__game.scene; const br=s.boss.brain; br.health.current = br.health.max*0.25; br.updatePhase(); br.setState('chase'); br.attackCooldown=99; s.lights.blackoutTimer=999; s.lights.blackout=0; });
await W(1500);
await shot(page, 'cap_fase3_a.png');
await ev(() => { const s = window.__game.scene; s.boss.brain.attackCooldown=0; s.boss.brain.pickAttack=()=> 'energyBall'; });
await W(1800);
await ev(() => { const s = window.__game.scene; s.lights.blackout=3; });
await W(150);
await shot(page, 'cap_fase3_b.png');
await ev(() => { const s = window.__game.scene; s.lights.blackout=0; });
await W(400);
await shot(page, 'cap_fase3_c.png');
console.log(await ev(()=>({phase:window.__game.scene.boss.brain.phase, st:window.__game.scene.boss.brain.state, comp:window.__game.scene.companions.length})));
// victoria
await ev(() => { const s = window.__game.scene; s.boss.brain.takeDamage(99999); });
for (let i=0;i<120;i++){ if (await ev(()=>window.__game.scene.boss.exploded)) break; await W(100); }
await W(250);
await shot(page, 'cap_victoria.png');
await browser.close();
