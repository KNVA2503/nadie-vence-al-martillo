import { aabbOverlap } from '../../physics/Collision.js';
import { HINT_TEXT, miniBossHit, thugHit } from './combatRules.js';

const WHITE = '#fcfcfc';
const GOLD = '#f8b800';

/**
 * Resuelve los golpes del arcade: ataques de los héroes contra enemigos,
 * muebles lanzados contra enemigos y ataques enemigos contra el jugador.
 * Aplica las reglas puras de combatRules.js y dispara sonido, chispas y puntos.
 */
export class ArcadeCombat {
  /** @param {import('./ArcadeGame.js').ArcadeGame} game */
  constructor(game) {
    this.game = game;
  }

  /** Ataque en curso de un héroe contra los enemigos que toca. `byPlayer` = lo hizo Mordecai. */
  heroAttack(hero, byPlayer) {
    const active = hero.activeAttack();
    if (!active) return;
    for (const enemy of this.game.enemies) {
      if (hero.hits.has(enemy) || !enemy.fsm.vulnerable || !aabbOverlap(active.box, enemy.bodyBox())) continue;
      hero.hits.add(enemy);
      this.hitEnemy(enemy, active.attack.name, hero.facing, byPlayer);
    }
  }

  /** Muebles en vuelo contra enemigos: el mueble se rompe en el primero que toca. */
  propFlights() {
    const { props, enemies, fx } = this.game;
    for (const { item, box } of props.flying()) {
      const enemy = enemies.find((e) => e.fsm.vulnerable && aabbOverlap(box, e.bodyBox()));
      if (!enemy) continue;
      this.hitEnemy(enemy, 'prop', Math.sign(item.vx), true);
      fx.burst(item.pos.x, item.pos.y + 0.5, item.pos.z, 0xa05828, 10);
      props.breakItem(item);
    }
  }

  /** Ataques enemigos en su ventana de daño contra el jugador. */
  enemyAttacks() {
    const { enemies, player, audio, fx, props } = this.game;
    for (const enemy of enemies) {
      const box = enemy.attackBox();
      if (!box || !aabbOverlap(box, player.bodyBox())) continue;
      enemy.hitConsumed = true;
      const held = player.carrying;
      const dir = Math.sign(player.pos.x - enemy.pos.x) || 1;
      if (!player.receiveHit(enemy.def.damage, dir, enemy.def.damage >= 2)) continue;
      if (held) props.breakItem(held);
      audio.play('hurt');
      fx.burst(player.pos.x, player.pos.y + 1.3, player.pos.z, 0xf83800, 7);
    }
  }

  /** Aplica a `enemy` el golpe `source` ('punch' | 'kick' | 'prop') según su tipo. */
  hitEnemy(enemy, source, dir, byPlayer) {
    const { martillo, hints } = this.game;
    switch (enemy.kind) {
      case 'thug':
        this.damage(enemy, thugHit(source), source, dir, byPlayer);
        break;
      case 'miniBoss': {
        const result = miniBossHit(source, enemy.fsm.state);
        if (!result.blocked) this.damage(enemy, result, source, dir, byPlayer);
        else {
          this.clang(enemy);
          if (byPlayer && source !== 'prop' && hints.fail()) this.game.say(HINT_TEXT, GOLD);
        }
        break;
      }
      case 'martillo': {
        const result = martillo.hit(source);
        if (result.damage > 0) {
          this.damage(enemy, result, source, dir, byPlayer);
          if (result.twist) this.game.onTwist();
        } else {
          this.clang(enemy);
          if (result.text && byPlayer) this.game.say(result.text, WHITE);
        }
        break;
      }
    }
  }

  damage(enemy, result, source, dir, byPlayer) {
    const { audio, fx } = this.game;
    enemy.fsm.hit(result.damage, { dir, knockdown: result.knockdown });
    enemy.flashHit();
    audio.play(source === 'punch' ? 'punch' : 'kick');
    fx.burst(enemy.pos.x, 1.3, enemy.pos.z, 0xf8b800, 6);
    if (byPlayer) this.game.score += 10;
  }

  /** Golpe que rebota: chispas blancas y sonido metálico. */
  clang(enemy) {
    this.game.audio.play('clang');
    this.game.fx.burst(enemy.pos.x, 1.4, enemy.pos.z, 0xfcfcfc, 5);
  }
}
