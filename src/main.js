import { Game } from './core/Game.js';
import { MenuScene } from './scenes/MenuScene.js';
import { Act1Arcade } from './scenes/Act1Arcade.js';
import { Act2Park } from './scenes/Act2Park.js';
import { Act3Living } from './scenes/Act3Living.js';
import { EndingScene } from './scenes/EndingScene.js';

const game = new Game(document.getElementById('game'));
game.register({ menu: MenuScene, act1: Act1Arcade, act2: Act2Park, act3: Act3Living, ending: EndingScene });
game.start('menu');

// Gancho de depuración solo en desarrollo (pruebas automáticas desde la consola del navegador)
if (import.meta.env.DEV) window.__game = game;
