# Lista de figuras

| archivo | descripción | técnica que demuestra | ¿válida? |
|---|---|---|---|
| cap_ao_off.png | Sala del Acto 3 con El Martillo holográfico al fondo, Mordecai de espaldas y el sofá en primer plano. | Oclusión ambiental apagada (comparación con cap_ao_on). | sí |
| cap_ao_on.png | Misma sala y encuadre con la oclusión ambiental encendida. | Oclusión ambiental (AO) encendida. | sí (el efecto es muy sutil a esta resolución) |
| cap_arcade_azotea.png | Escena del arcade en tono oscuro con el HUD de Mordecai y la barra de El Martillo; a la derecha un enemigo y mobiliario (sillas, mesa) sobre el piso. | Cámara ortográfica del arcade con paleta de píxeles y HUD retro. | sí (escena oscura; el piso de azotea no se distingue con certeza) |
| cap_arcade_calle.png | Sección "Round 1 La calle": Mordecai, Rigby y matones en una calle nocturna, con el título ROUND 1 LA CALLE. | Pipeline retro a 320 x 180 con paleta fija y HUD de píxeles. | sí |
| cap_arcade_callejon.png | Pared de ladrillo con el Monstruo Rosa frente a Mordecai y su barra de vida en el HUD. | Sprites de píxeles y HUD retro del arcade. | sí |
| cap_combate_arco.png | Mordecai sostiene una silla frente a sí, con la mira, la indicación "Clic: lanzar E: soltar" y la barra de vida de El Martillo. | Agarrar y lanzar un mueble en combate. | sí |
| cap_dialogo.png | Skips junto al cobertizo con el cuadro de diálogo "¿Una tele nueva?...", el panel de objetivo y el minimapa. | Diálogo con un personaje no jugable (NPC), HUD de objetivo y minimapa. | sí |
| cap_fase3.png | El Martillo con la barra de vida en su último tercio, cables azules hacia el piso con grietas y la frase "¡La casa se está volviendo loca!". | Fase 3 del jefe: cambio de estado y HUD de vida. | sí |
| cap_final_benson.png | Benson (personaje rojo) en la sala con la tele humeante al fondo y la línea "Quiero una explicación. Y que alguien limpie esta sala.". | Escena final con diálogo. | sí |
| cap_intro_sillon.png | Mordecai y Rigby en el sillón de la sala, de noche, frente a la tele que muestra el juego; reloj "Tiempo jugado: 19:59:48". | Render target: la escena del juego se muestra como textura en la pantalla de la tele. | sí |
| cap_lago.png | Lago ovalado con muelle de madera, faroles, árboles y pasto, con el objetivo "Consigue las partes (0/4)". | Agua con olas y espuma en la orilla, entorno con vegetación. | sí |
| cap_martillazo.png | Onda expansiva en forma de anillo luminoso sobre el piso, con partículas y grietas en el suelo, junto a El Martillo. | Onda de impacto con sistema de partículas. | sí |
| cap_martillo_intro.png | El Martillo holográfico con líneas de glitch y la frase "Nadie vence al Martillo.", con cinco corazones en el HUD. | Efecto glitch de pantalla y texto de diálogo. | sí |
| cap_menu.png | Menú principal: tele de tubo con estática en un cuarto oscuro, título, botones "Jugar" y "Elegir acto" y líneas de controles. | Pantalla de título y menú. | sí |
| cap_minimapa.png | Parque de día con el objetivo "Ve a la tienda de electrónica" (18 m) y el minimapa circular; la tienda está al otro lado de la calle. | Guía de objetivo con distancia y minimapa. | sí |
| cap_parque_atardecer.png | Parque al atardecer con cielo anaranjado, árboles rojizos y sombras largas; objetivo "Consigue las partes (2/4)". | Iluminación de atardecer y etalonaje cálido. | sí |
| cap_parque_noche.png | Parque de noche con cielo oscuro, farol encendido, remolque al fondo, luces flotantes y objetivo "Arma la tele en la sala". | Iluminación nocturna con farol y partículas. | sí |
| cap_parque_tarde.png | Parque de día con cielo claro, sombras proyectadas, pasto, personajes y objetivo "Pide ayuda (0/3)". | Iluminación diurna con sombras y vegetación instanciada. | sí |
| cap_personajes.png | Grupo de personajes del parque (Mordecai, Rigby, Skips, Benson y otros) frente a la casa y los árboles. | Personajes construidos con primitivas, contornos negros y color plano. | sí |
| cap_pixel_crudo.png | Calle del Acto 1 renderizada a 320 x 180 y ampliada sin filtrado: píxeles nítidos y colores planos, sin efectos CRT. | Renderizado a baja resolución con ampliación sin filtrado. | sí |
| cap_pixel_final.png | La misma calle con curvatura de vidrio, líneas de barrido, aberración cromática y viñeta. | Pase de tubo CRT sobre la paleta fija de 25 colores. | sí |
| cap_tele_bn.png | Tele armada en blanco y negro que muestra el juego en pausa, con el texto "E: quitar pausa". | Pase de blanco y negro (Acto 2) y pausa del juego. | sí |
| cap_tele_rota.png | Sala azul oscura con la tele apagada y la leyenda "¡NOOO! ¡LA TELE!". | Giro de la trama con iluminación de sala. | sí |
| cap_victoria.png | Explosión de partículas luminosas y el banner "¡Victoria!" en la sala, con Mordecai en el centro. | Sistema de partículas (efectos). | sí |
| dia_arquitectura.png | Diagrama de módulos de src/ y sus dependencias (core, ui, boss, fx, entities, render, physics, data y escenas). | Arquitectura por capas del código. | sí |
| dia_casos_uso.png | Diagrama de casos de uso del jugador: jugar un acto, combatir, agarrar y lanzar, dialogar, recolectar partes, armar la tele y configuración gráfica. | Análisis de requisitos (casos de uso). | sí |
| dia_flujo_escenas.png | Flujo de escenas: Menú, Acto 1, Acto 2, Acto 3, Final y regreso al menú, con las máquinas de estados internas de cada acto. | Máquina de escenas (Game.switchScene). | sí |
| dia_fsm_enemigos.png | Máquina de estados de los enemigos del arcade (acercarse, windup, ataque, recuperación, aturdimiento, caída, muerte) con tabla de parámetros. | Máquina de estados finitos (FSM) de enemigos. | sí |
| dia_fsm_jefe.png | Máquina de estados de El Martillo (idle, chase, slam, energyBall, sweep, recover, stunned, dead) con fases por vida. | Máquina de estados finitos (FSM) del jefe. | sí |
| dia_mapa_parque.png | Mapa cenital del parque del Acto 2 con la casa, el cobertizo, el remolque, el lago, la fuente, la roca, la calle, la tienda y las cuatro partes de la tele. | Diseño de nivel con coordenadas del layout. | sí |
| dia_pipeline_render.png | Pipeline de render: pases del Renderer (RenderPass, AO, bloom, pases propios, OutputPass, GradePass, FXAA) y la rama retro de 320 x 180 del Acto 1. | Cadena de posprocesado con EffectComposer. | sí |
| dia_secciones_arcade.png | Secciones del Acto 1 (calle, callejón y azotea) con su rango en X, la arena de bloqueo, los enemigos y los muebles. | Diseño de secciones de beat 'em up. | sí |
