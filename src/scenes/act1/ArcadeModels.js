import * as THREE from 'three';

/**
 * Modelos del arcade: personajes y muebles hechos de cajas chaparras de color
 * plano (sin contornos; el pase de paleta les da el look de 8 bits).
 * Todos miran hacia +Z local; la escena los gira ±90° para verlos de perfil.
 */

const geometries = new Map();

/** Caja con geometría compartida por tamaño. */
function boxGeometry(w, h, d) {
  const key = `${w}|${h}|${d}`;
  if (!geometries.has(key)) geometries.set(key, new THREE.BoxGeometry(w, h, d));
  return geometries.get(key);
}

const shadowGeometry = new THREE.CircleGeometry(0.55, 10);
const shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false });

/** Personaje: `group` se mueve en el suelo; `body` salta, se agacha y se tumba. */
export class ArcadeModel {
  constructor(scale = 1) {
    this.group = new THREE.Group();
    this.body = new THREE.Group();
    this.group.add(this.body);
    this.group.scale.setScalar(scale);
    this.parts = {};
    this.materials = [];
    this.windupStyle = 'raise';
    /** Altura extra del cuerpo (tumbado descansa sobre el piso); la fija la pose. */
    this.lift = 0;

    const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    this.group.add(shadow);
  }

  /** Agrega una caja de color plano al padre y la devuelve. */
  block(parent, [w, h, d], color, x, y, z) {
    const material = new THREE.MeshLambertMaterial({ color });
    this.materials.push(material);
    const mesh = new THREE.Mesh(boxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  /** Pivote en (x, y, z) dentro del padre (para brazos, piernas y cabeza). */
  pivot(parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  /** Destello de color (telegrafía, daño). null lo apaga. */
  setFlash(hex) {
    for (const m of this.materials) {
      m.emissive.setHex(hex ?? 0x000000);
      m.emissiveIntensity = hex === null ? 0 : 1;
    }
  }

  /** Posición en el suelo, altura del salto y hacia dónde mira (1 derecha, -1 izquierda). */
  place(x, y, z, facing) {
    this.group.position.set(x, 0, z);
    this.group.rotation.y = facing > 0 ? Math.PI / 2 : -Math.PI / 2;
    this.body.position.y = y + this.lift;
  }
}

/** Cuerpo humanoide base: piernas, torso, cabeza y brazos con pivotes. */
function humanoid(m, { skin, shirt, pants, shoes, hands = skin, torso = [0.7, 0.9, 0.6], legH = 0.8, head = 0.55, arm = 0.22 }) {
  const [tw, th, td] = torso;
  for (const side of [-1, 1]) {
    const leg = m.pivot(m.body, side * tw * 0.26, legH, 0);
    m.block(leg, [tw * 0.36, legH, td * 0.55], pants, 0, -legH / 2, 0);
    m.block(leg, [tw * 0.4, 0.14, td * 0.85], shoes, 0, -legH + 0.07, td * 0.12);
    m.parts[side < 0 ? 'legL' : 'legR'] = leg;
  }
  m.block(m.body, [tw, th, td], shirt, 0, legH + th / 2, 0);
  const skull = m.pivot(m.body, 0, legH + th, 0);
  m.block(skull, [head, head * 0.9, head], skin, 0, head * 0.45, 0);
  m.parts.head = skull;
  for (const side of [-1, 1]) {
    const shoulder = m.pivot(m.body, side * (tw / 2 + arm / 2), legH + th - 0.1, 0);
    m.block(shoulder, [arm, 0.7, arm], shirt, 0, -0.35, 0);
    m.block(shoulder, [arm * 1.1, 0.2, arm * 1.1], hands, 0, -0.78, 0);
    m.parts[side < 0 ? 'armL' : 'armR'] = shoulder;
  }
  return { legH, th, head };
}

/** Mordecai karateka: pájaro azul de gi blanco, cinta negra y cinta roja en la frente. */
export function buildMordecai() {
  const m = new ArcadeModel();
  const { head } = humanoid(m, { skin: 0x3cbcfc, shirt: 0xbcbcbc, pants: 0xbcbcbc, shoes: 0x3c3c3c, hands: 0x3cbcfc });
  m.block(m.body, [0.74, 0.1, 0.64], 0x000000, 0, 0.95, 0); // cinta negra
  const skull = m.parts.head;
  m.block(skull, [head + 0.02, 0.28, 0.3], 0xdcdcdc, 0, 0.17, head * 0.28); // cara blanca
  m.block(skull, [0.14, 0.1, 0.24], 0x000000, 0, 0.19, head / 2 + 0.1); // pico
  m.block(skull, [0.2, 0.22, 0.34], 0x0078f8, 0, head * 0.9 + 0.06, -0.04); // cresta
  m.block(skull, [head + 0.05, 0.1, head + 0.05], 0xf83800, 0, 0.37, 0); // cinta roja
  m.block(skull, [0.08, 0.1, 0.36], 0xf83800, 0, 0.34, -head / 2 - 0.2); // cola de la cinta
  for (const side of [-1, 1]) m.block(skull, [0.04, 0.09, 0.09], 0x000000, side * (head / 2 + 0.01), 0.3, 0.14);
  return m;
}

/** Rigby, el compañero: mapache chaparro de pelaje café, antifaz oscuro y cola con anillos. */
export function buildRigby() {
  const m = new ArcadeModel(0.78);
  humanoid(m, { skin: 0xa05828, shirt: 0xa05828, pants: 0x503000, shoes: 0x503000, hands: 0xf8b898, head: 0.7, torso: [0.7, 0.8, 0.6] });
  const skull = m.parts.head;
  m.block(skull, [0.74, 0.18, 0.4], 0x503000, 0, 0.36, 0.2); // antifaz
  m.block(skull, [0.76, 0.2, 0.3], 0xf8b898, 0, 0.1, 0.25); // hocico claro
  m.block(skull, [0.12, 0.1, 0.1], 0x000000, 0, 0.18, 0.4); // nariz
  for (const side of [-1, 1]) {
    m.block(skull, [0.16, 0.2, 0.16], 0x503000, side * 0.26, 0.74, 0); // orejas
    m.block(skull, [0.04, 0.09, 0.09], 0xfcfcfc, side * 0.37, 0.38, 0.28);
  }
  m.block(skull, [0.76, 0.1, 0.76], 0x0078f8, 0, 0.56, 0); // cinta azul
  for (let i = 0; i < 3; i++) m.block(m.body, [0.3, 0.2, 0.22], i % 2 ? 0x503000 : 0xa05828, 0, 0.7 + i * 0.16, -0.5 - i * 0.12); // cola
  return m;
}

/** Los tres Maliantes: mismo patrón con chamarra, mohawk y antifaz de colores distintos. */
const THUG_LOOKS = [
  { shirt: 0xf83800, hair: 0xf8b800, pants: 0x3c3c3c },
  { shirt: 0x6844fc, hair: 0xf83800, pants: 0x0c0c50 },
  { shirt: 0x00a800, hair: 0xfcfcfc, pants: 0x503000 },
];

export function buildThug(variant) {
  const look = THUG_LOOKS[variant % THUG_LOOKS.length];
  const m = new ArcadeModel();
  humanoid(m, { skin: 0xf8b898, shirt: look.shirt, pants: look.pants, shoes: 0x000000, hands: 0xf8b898 });
  const skull = m.parts.head;
  m.block(skull, [0.12, 0.18, 0.58], look.hair, 0, 0.55, 0); // mohawk
  m.block(skull, [0.6, 0.12, 0.6], 0x000000, 0, 0.22, 0); // antifaz
  m.block(m.body, [0.74, 0.12, 0.64], 0x000000, 0, 1.0, 0); // cinturón
  for (const side of [-1, 1]) m.block(skull, [0.04, 0.1, 0.1], 0xfcfcfc, side * 0.28, 0.22, 0.12);
  return m;
}

/** Monstruo Rosa Gigante (mini jefe): bulto rosa con cuernos, ojos amarillos y colmillos. Se agacha al telegrafiar. */
export function buildPinkMonster() {
  const m = new ArcadeModel(1.45);
  humanoid(m, { skin: 0xf8a4c0, shirt: 0xf8a4c0, pants: 0xd8307c, shoes: 0x6844fc, hands: 0xd8307c, torso: [1.0, 0.95, 1.0], head: 0.9, arm: 0.34 });
  m.windupStyle = 'crouch';
  const skull = m.parts.head;
  m.block(m.body, [0.7, 0.6, 0.1], 0xfcfcfc, 0, 1.25, 0.5); // panza clara
  for (const side of [-1, 1]) {
    m.block(skull, [0.16, 0.34, 0.16], 0xfcfcfc, side * 0.3, 0.84, 0); // cuernos
    m.block(skull, [0.08, 0.16, 0.16], 0xf8b800, side * 0.46, 0.55, 0.28); // ojos
  }
  m.block(skull, [0.92, 0.12, 0.2], 0x000000, 0, 0.14, 0.4); // boca
  for (const x of [-0.2, 0, 0.2]) m.block(skull, [0.08, 0.1, 0.06], 0xfcfcfc, x, 0.2, 0.52); // colmillos
  return m;
}

/** El Martillo (videojuego): piel azul, mullet negro, ojos rojos, playera café, pantalón verde y un martillo enorme. */
export function buildMartillo() {
  const m = new ArcadeModel(1.35);
  humanoid(m, { skin: 0x0078f8, shirt: 0xa05828, pants: 0x00a800, shoes: 0x503000, hands: 0x0078f8, torso: [0.85, 1.0, 0.7], head: 0.62, arm: 0.28 });
  const skull = m.parts.head;
  m.block(skull, [0.66, 0.16, 0.66], 0x000000, 0, 0.6, -0.02); // copete
  m.block(skull, [0.5, 0.7, 0.2], 0x000000, 0, 0.18, -0.4); // mullet largo
  for (const side of [-1, 1]) {
    m.block(skull, [0.06, 0.1, 0.12], 0xf83800, side * 0.33, 0.34, 0.2); // ojos rojos
    m.block(skull, [0.06, 0.06, 0.2], 0x000000, side * 0.33, 0.45, 0.2); // ceño
  }
  const hand = m.parts.armR;
  const hammer = m.pivot(hand, 0, -0.78, 0);
  m.block(hammer, [0.14, 1.0, 0.14], 0x503000, 0, -0.5, 0.05); // mango
  m.block(hammer, [0.6, 0.5, 0.95], 0x7c7c7c, 0, -1.05, 0.05); // cabeza
  m.block(hammer, [0.64, 0.12, 0.99], 0xbcbcbc, 0, -0.85, 0.05);
  return m;
}

/** Muebles lanzables de la azotea. El origen está en el piso. */
const PROP_BUILDERS = {
  chair(g, block) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, [0.1, 0.5, 0.1], 0x503000, sx * 0.3, 0.25, sz * 0.3);
    block(g, [0.8, 0.12, 0.8], 0xa80020, 0, 0.55, 0);
    block(g, [0.8, 0.7, 0.1], 0xa05828, 0, 0.95, -0.35);
  },
  table(g, block) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(g, [0.12, 0.7, 0.12], 0x503000, sx * 0.7, 0.35, sz * 0.35);
    block(g, [1.6, 0.14, 0.9], 0xa05828, 0, 0.75, 0);
  },
  can(g, block) {
    block(g, [0.7, 0.9, 0.7], 0x7c7c7c, 0, 0.45, 0);
    block(g, [0.78, 0.12, 0.78], 0x3c3c3c, 0, 0.96, 0);
    block(g, [0.2, 0.08, 0.2], 0xbcbcbc, 0, 1.06, 0);
  },
};

export function buildProp(kind) {
  const g = new THREE.Group();
  const block = (parent, size, color, x, y, z) => {
    const mesh = new THREE.Mesh(boxGeometry(...size), new THREE.MeshLambertMaterial({ color }));
    mesh.position.set(x, y, z);
    parent.add(mesh);
  };
  PROP_BUILDERS[kind](g, block);
  return g;
}
