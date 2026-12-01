/**
 * Diálogos del Acto 2 (español de México, texto original). Cada amigo se
 * niega por su propia razón; la línea que sirve de pista va marcada en el
 * diseño (Musculoso → Jimmy, Skips → cobertizo, Fantasmín → adaptador).
 */

export const NPC_NAMES = {
  skips: 'Skips',
  papaleta: 'Papaleta',
  musculoso: 'Musculoso',
  fantasmin: 'Fantasmín',
  benson: 'Benson',
  jimmy: 'Jimmy',
};

const DIALOGUES = {
  skips: {
    first: [
      '¿Una tele nueva? Llevo años sin ver una y no pienso volver a empezar.',
      'Además tengo una agenda apretadísima: hoy toca lustrar la podadora. Por cuarta vez.',
      'Pídeselo a otro. Y si buscas piezas viejas... mi cobertizo guarda de todo, pero yo no te dije nada.',
    ],
    again: ['Sigo diciendo que no. El cobertizo sigue guardando de todo, por si alguien pregunta.'],
  },
  papaleta: {
    first: [
      '¡Hola, jóvenes! Me encantaría ayudarles, pero prometí vigilar la fuente.',
      'Los patos no han llegado todavía, pero una promesa es una promesa.',
      '¿Han probado con alguien más fuerte? Digo, para cargar la tele. Yo me canso solo de pensarlo.',
    ],
    again: ['Sigo esperando a los patos. Llevan tres semanas de retraso.'],
  },
  musculoso: {
    first: [
      '¡Órale, carnal! ¿Se les echó a perder la tele? Qué mala onda.',
      'Yo les ayudaría, pero estoy en pleno maratón de siestas y voy en el segundo día.',
      'Pero mi cuate Jimmy, el de la tienda de electrónica al otro lado de la calle, siempre tiene tiliches viejos. ¡Dile que vas de mi parte!',
    ],
    again: ['¡Jimmy! La tienda de electrónica, cruzando la calle. ¡No se me vayan a perder, neta!'],
  },
  fantasmin: {
    first: [
      '¡Choca esas... bueno, esas cosas que tengo!',
      'Mira, te ayudaría, pero estoy en el nivel más difícil de mi juego de baile y no se puede pausar.',
      'Ahorita no, compa. ¡Pero qué buena pose la tuya!',
    ],
    drop: [
      '¡Ah, espérate! Se me acaba de ocurrir algo.',
      'Hace rato encontré esto en mi bolsillo fantasma. Creo que es un adaptador de cable. O un churro muy largo.',
      'Tómalo, ¡se me cae de las manos... que no tengo!',
    ],
    again: ['Si ves a mi sombra, dile que me debe dinero.'],
  },
  benson: {
    first: [
      '¡¿Una tele?! ¡Ya tenían una y no fueron capaces de cuidarla!',
      'No les voy a dar dinero para otra. Y esto no es una plática, es un regaño.',
      '¡Vayan a trabajar! ¡Ahora! ¡Mi presión no está para esto!',
    ],
    again: ['¿Siguen aquí? ¡Cada vez que los veo se me sube la presión!'],
  },
  jimmy: {
    early: [
      'Ay, hola. La tienda abrió hoy, pero todavía no sé ni dónde puse la caja.',
      '¿Te mandó alguien? Mejor pregunta por ahí y regresa, a lo mejor así me acuerdo de algo.',
    ],
    gift: [
      '¿Amigos de Musculoso? ¡Bienvenidos a Electrónica Jimmy! Tenemos de todo, menos lo que buscan.',
      'Tele a color... ni en sueños. Pero tengo esta reliquia en blanco y negro. Funcionaba cuando existían los dinosaurios.',
      'Eso sí: no conecta. Le faltan la antena, un bulbo, un adaptador de cable y la perilla de canales.',
      'Creo que la antena se la llevó el aire al techo de su casa, y la perilla se me cayó cerca del lago. ¡Suerte!',
    ],
    after: ['Si la tele funciona, no me pregunten cómo. Y si no, no hay devoluciones.'],
  },
};

/**
 * Elige las líneas que corresponden al estado de la misión (lógica pura).
 * @param {string} id Personaje.
 * @param {import('../core/Progress.js').Progress} progress
 * @returns {{name: string, lines: string[]}}
 */
export function dialogueFor(id, progress) {
  const d = DIALOGUES[id];
  let lines;
  if (id === 'jimmy') {
    lines = progress.step < 2 ? d.early : progress.step === 2 ? d.gift : d.after;
  } else if (id === 'fantasmin' && progress.step >= 3 && !progress.adapterDropped) {
    lines = d.drop;
  } else {
    lines = progress.talked.has(id) ? d.again : d.first;
  }
  return { name: NPC_NAMES[id], lines };
}
