/**
 * Datos de los muebles lanzables: masa (más masa = más daño) y tamaño de
 * su cuerpo físico. `radius` también es el radio de impacto contra el jefe.
 */
export const PROP_TYPES = {
  chair: { mass: 1, radius: 0.4, height: 1.1 },
  stool: { mass: 0.7, radius: 0.35, height: 0.7 },
  lamp: { mass: 0.8, radius: 0.25, height: 1.9 },
  table: { mass: 2, radius: 0.7, height: 0.6 },
  armchair: { mass: 3, radius: 0.7, height: 1.1 },
};
