# 5. Marco teórico

Este capítulo reúne los conceptos que sustentan el proyecto. Cada sección termina señalando en qué parte del juego se aplica, de modo que el capítulo 9 pueda concentrarse en la implementación.

## 5.1 Pipeline gráfico y WebGL 2

El *pipeline* gráfico es la secuencia de etapas que convierte una descripción geométrica en píxeles. En una GPU moderna las etapas programables son dos: el *vertex shader*, que se ejecuta una vez por vértice y produce su posición en el espacio de recorte, y el *fragment shader*, que se ejecuta una vez por fragmento y produce su color. Entre ambas, el hardware ensambla primitivas, las recorta, las rasteriza e interpola los atributos de los vértices a lo largo de cada triángulo. Después de la etapa de fragmentos se aplican la prueba de profundidad, la mezcla con el color existente y la escritura en el *framebuffer* [1].

WebGL 2.0 expone ese pipeline en el navegador a través de un contexto asociado a un elemento `canvas`. Su semántica sigue a OpenGL ES 3.0 e incluye texturas de profundidad, objetivos de render con formatos de punto flotante, arreglos constantes en GLSL e *instancing* [2]. Three.js oculta el manejo de estado de bajo nivel, pero conserva la estructura: una escena (`Scene`) contiene objetos con geometría y material; cada cuadro, el renderizador recorre la escena, ordena los objetos, compila los programas necesarios y emite las llamadas de dibujo [3]. Cada llamada de dibujo tiene un costo fijo en la CPU, por lo que reducir su número, por ejemplo con instancias, es una de las optimizaciones más rentables en la web [1].

## 5.2 Transformaciones geométricas y coordenadas homogéneas

Un punto del espacio 3D se representa con cuatro coordenadas homogéneas (x, y, z, 1) para que la traslación, que no es lineal en tres dimensiones, pueda expresarse como una multiplicación por una matriz de 4×4. Con ese recurso, la rotación, la escala y la traslación se componen multiplicando matrices [4]. La transformación completa de un vértice desde su espacio local hasta el espacio de recorte es, según la ecuación (1):

$$\vec{p}_{clip} = \mathbf{P} \cdot \mathbf{V} \cdot \mathbf{M} \cdot \vec{p}$$

donde M es la matriz de modelo (local a mundo), V la matriz de vista (mundo a cámara) y P la matriz de proyección. La división entre la cuarta componente, w, y las tres primeras da las coordenadas normalizadas del dispositivo.

Las escenas se organizan en jerarquías. Un objeto hijo guarda su transformación relativa al padre y su matriz de mundo es el producto de las matrices de toda la cadena. Un brazo cuyo pivote está en el hombro y que cuelga de un torso, el cual a su vez cuelga de un grupo que se mueve por el mundo, es el ejemplo típico: basta rotar el pivote para que el brazo gire alrededor del hombro [5]. Para interpolar orientaciones se prefieren los cuaterniones: la interpolación esférica (*slerp*) recorre el arco más corto entre dos rotaciones a velocidad angular uniforme y evita el bloqueo de cardán de los ángulos de Euler [4].

En el proyecto, estas ideas se aplican en la jerarquía de los personajes (`CharacterParts.js`), en el vuelo de las partes de la televisión hacia su lugar (`Assembly.js`) y en la copia escalada que forma el contorno de cada objeto (`Outline.js`).

## 5.3 Cámaras y proyecciones

La matriz de proyección define qué parte del espacio es visible y cómo se aplana en la imagen. En la proyección en perspectiva, los objetos lejanos se ven más pequeños, porque el volumen visible es una pirámide truncada. Para un campo de visión vertical θ, relación de aspecto a y f igual a la cotangente de θ/2, los dos elementos que escalan x e y son, según la ecuación (2):

$$P_{11} = \frac{f}{a}, P_{22} = f$$

El resto de la matriz mapea la profundidad entre los planos cercano y lejano y copia -z a la componente w, lo que produce la división en perspectiva [4]. En la proyección ortográfica el volumen visible es una caja y no hay división por profundidad: las dimensiones de un objeto en pantalla no dependen de su distancia. Para una caja delimitada por l y r en el eje horizontal, la coordenada normalizada es una función lineal, según la ecuación (3):

$$x_{ndc} = \frac{2x - (r + l)}{r - l}$$

La perspectiva da sensación de profundidad y es la elección natural cuando el jugador recorre un espacio. La proyección ortográfica conserva proporciones y paralelismo, y por eso es habitual en juegos de desplazamiento lateral, mapas y vistas técnicas [1]. Inclinar una cámara ortográfica 30 grados hacia abajo, como en el Acto 1, produce el aspecto 2.5D de los *beat 'em up*: la geometría es 3D, pero el tamaño de los personajes no cambia al desplazarse en profundidad.

## 5.4 Modelos de iluminación y sombreado toon

Un modelo de iluminación local estima el color de una superficie a partir de la luz que recibe de las fuentes, su normal y la posición del observador. El componente difuso de Lambert supone que la superficie dispersa la luz por igual en todas direcciones, de modo que la intensidad depende solo del ángulo entre la normal n y la dirección hacia la luz l, según la ecuación (4):

$$L_d = k_d \cdot \max(0, \vec{n} \cdot \vec{l})$$

El componente especular modela el brillo. Phong propuso medir el ángulo entre la dirección de reflexión y la del observador [6]; Blinn lo simplificó con el vector medio h, normalizado, entre la dirección hacia la luz y la dirección hacia el observador v, que evita calcular el vector reflejado [7], según la ecuación (5):

$$L_s = k_s \cdot \max(0, \vec{n} \cdot \vec{h})^{s}$$

El exponente s controla la dureza del brillo. Three.js implementa estos modelos en sus materiales *Lambert* y *Phong* y en los físicos; estos últimos usan una microfaceta con base física que excede el alcance de este documento [3].

El sombreado *toon* o *cel shading* es una técnica de renderizado no fotorrealista: en lugar de usar el valor continuo de n · l, lo cuantiza en pocos tonos para imitar el color plano de la caricatura. Una implementación habitual consiste en usar ese valor como coordenada de una textura de una sola fila, el mapa de gradiente, con filtro de vecino más cercano para que las bandas no se mezclen [8], según la ecuación (6):

$$c = c_{base} \cdot T(\max(0, \vec{n} \cdot \vec{l}))$$

donde T es la función escalonada que define el mapa de gradiente. El aspecto de caricatura se completa con contornos. El método del casco invertido dibuja cada objeto una segunda vez, un poco más grande, mostrando solo las caras traseras en un color uniforme; lo que asoma por detrás de la silueta es el contorno [1]. La luz de contorno (*rim light*) añade color emisivo en los bordes donde la normal es casi perpendicular a la dirección de vista, lo que separa a un personaje del fondo oscuro.

## 5.5 Sombras por *shadow mapping*

Williams propuso calcular las sombras en dos pasadas [9]. En la primera, la escena se dibuja desde la posición de la luz y solo se guarda la profundidad más cercana de cada texel, el mapa de sombras. En la segunda, cada fragmento se transforma al espacio de la luz y se compara su profundidad zₗ con la almacenada en el mapa, Z, en las coordenadas (xₗ, yₗ). Si el fragmento está más lejos que lo guardado, algo se interpone y el fragmento está en sombra, según la ecuación (7):

$$z_L(\vec{p}) > Z(x_L, y_L) + b$$

El sesgo b evita el *acné de sombra*, producido por la resolución finita del mapa y de la profundidad. Un sesgo excesivo separa la sombra de su objeto, por lo que debe ajustarse por luz.

El borde de la sombra se suaviza con *percentage-closer filtering* (PCF): en vez de una sola comparación se hacen N comparaciones en una vecindad y se promedia el resultado, con lo que la transición entre luz y sombra tiene un ancho de varios texels [1], según la ecuación (8):

$$V = \frac{1}{N}\sum_{i=1}^{N} [  z_L > Z_i + b  ]$$

donde el corchete vale 1 si la condición se cumple y 0 en caso contrario. El costo de la técnica es una pasada de profundidad por cada luz con sombra, de manera que la cantidad de luces con sombra y el tamaño de su mapa son los parámetros que más afectan el rendimiento.

## 5.6 Texturizado y objetivos de render

Una textura es una imagen que se muestrea en el fragment shader con coordenadas (u, v). El filtro define cómo se obtiene el color entre texels: el filtro lineal interpola y suaviza; el de vecino más cercano devuelve el texel más próximo y conserva los bordes duros, que es lo que se desea en el pixel art [1]. Las texturas pueden provenir de archivos, de datos generados por código o de un lienzo 2D dibujado en tiempo de ejecución.

Un *render target* es una textura en la que se dibuja en lugar de hacerlo en la pantalla. Esto permite encadenar pasos: dibujar la escena en una textura de baja resolución y después ampliarla, calcular un efecto con la imagen resultante o mostrar una vista secundaria en una esquina de la pantalla. El proyecto usa objetivos de render para la imagen de 320×180 del Acto 1, para el minimapa y para el cálculo de la oclusión ambiental.

## 5.7 Shaders programables

Un shader es un programa escrito en GLSL que se ejecuta en la GPU. Las variables *uniform* son valores constantes durante una llamada de dibujo, como el tiempo o el color de una luz; los *attributes* varían por vértice; y los *varying* llevan valores interpolados del vertex al fragment shader. Los shaders se escriben como cadenas de texto que el controlador compila en tiempo de ejecución [2]. Three.js ofrece dos vías para extenderlos: crear un material de tipo `ShaderMaterial` con código propio, o modificar el código de un material existente inyectando fragmentos mediante la función `onBeforeCompile` [3].

Una función frecuente en los efectos del proyecto es el término de Fresnel. Describe que la reflectividad de una superficie crece cuando se observa de forma rasante. La aproximación de Schlick lo expresa con una reflectividad base F₀ y un exponente k, según la ecuación (9):

$$F = F_0 + (1 - F_0) (1 - \vec{n} \cdot \vec{v})^{k}$$

El mismo término sirve para el agua, que refleja el cielo en ángulos rasantes, y para el holograma, cuyo borde brilla más que su centro [1].

## 5.8 Post-procesamiento

El post-procesamiento aplica efectos sobre la imagen ya renderizada. Cada efecto es un pase que lee la textura del paso anterior, ejecuta un fragment shader sobre un rectángulo de pantalla completa y escribe en la siguiente textura. Los pases se encadenan en un compositor. Los efectos usados en el proyecto son los siguientes.

**Bloom.** Extrae las zonas más brillantes que un umbral, las desenfoca a varias escalas y las suma a la imagen. Hace que los valores superiores a 1 de los materiales emisivos produzcan un halo.

**Oclusión ambiental en espacio de pantalla (SSAO).** Estima cuánta luz ambiental llega a un punto según la geometría cercana, usando solo el buffer de profundidad [10]. Para cada fragmento se reconstruye su posición en el espacio de la cámara, se generan N muestras en el hemisferio orientado por la normal y se cuenta cuántas quedan detrás de la superficie visible. Si oᵢ vale 1 cuando la muestra i está ocluida y 0 en caso contrario, la visibilidad ambiental es, según la ecuación (10):

$$A = 1 - \frac{1}{N}\sum_{i=1}^{N} o_i$$

Con pocas muestras el resultado es ruidoso, por lo que se acostumbra girar el patrón de muestras por píxel y filtrar el resultado con un desenfoque que respete los bordes.

**Antialiasing aproximado (FXAA).** Detecta bordes por contraste de luminancia en la imagen final y los suaviza en una sola pasada. Es mucho más barato que el multimuestreo (MSAA) y funciona bien con contornos negros de alto contraste, aunque suaviza también cualquier borde duro que se desee conservar [11].

**Corrección de color.** Ajusta la imagen con tres controles por canal: *lift* para las sombras, *gamma* para los medios tonos y *gain* para las luces. Con l, g y G el *lift*, el *gain* y el *gamma*, según la ecuación (11):

$$c' = ( c \cdot g + l \cdot (1 - c) )^{\frac{1}{G}}$$

A esto se suman la saturación y la viñeta. La corrección de color es la herramienta con que se da una identidad cromática distinta a cada escena.

**Cuantización con *dithering* ordenado.** Reducir una imagen a una paleta fija produce bandas visibles. El *dithering* ordenado las rompe sumando a cada píxel un umbral que depende de su posición. Bayer propuso matrices de umbrales con la propiedad de dispersar los píxeles de forma uniforme [12]. Para la matriz B de 4×4 con valores de 0 a 15, el umbral en el píxel (x, y) es, tomando los índices módulo 4, según la ecuación (12):

$$T(x, y) = \frac{B_{xy} + 0.5}{16} - 0.5$$

El color de salida es el de la paleta Pᵢ que minimiza la distancia al color original desplazado por el umbral, con una amplitud de dispersión s, según la ecuación (13):

$$d_i = \sum_{j} ( c_j + s \cdot T(x, y) - P_{i,j} )^2$$

**Tubo CRT.** Un televisor de tubo se simula con curvatura del vidrio, líneas de barrido, separación de canales de color hacia los bordes, un halo de fósforo y viñeta. No hay una fórmula única: cada componente es una deformación o una modulación de la imagen.

## 5.9 Sistemas de partículas

Reeves propuso modelar los objetos difusos, como el fuego, el humo o las explosiones, como nubes de partículas que nacen, se mueven y mueren, cada una con atributos propios [13]. En una implementación en GPU, los atributos de nacimiento (posición inicial, velocidad, instante de nacimiento, vida, tamaño, color) se almacenan una vez en el buffer del vértice. La posición en el instante t después del nacimiento se calcula en el vertex shader con la cinemática de aceleración constante, según la ecuación (14):

$$\vec{x}(t) = \vec{x}_0 + \vec{v} \cdot t + \frac{1}{2} \vec{g} \cdot t^2$$

El procesador solo escribe atributos cuando nace una partícula; no recorre las partículas vivas cada cuadro. Todas se dibujan en una llamada como una nube de puntos con mezcla aditiva, que es adecuada para luz y chispas porque los valores se suman y el resultado se aproxima al brillo [1].

## 5.10 Detección de colisiones

La detección de colisiones decide si dos formas se intersectan y, en tal caso, cuánto se penetran y en qué dirección. Se utilizan volúmenes envolventes simples porque su prueba de intersección es barata [14]. Una caja alineada a los ejes (AABB) se define por sus esquinas mínima y máxima; dos cajas se traslapan si y solo si sus intervalos se traslapan en los tres ejes. Dos esferas se tocan si la distancia entre sus centros es menor o igual que la suma de sus radios; para evitar la raíz cuadrada se compara el cuadrado de la distancia, según la ecuación (15):

$$|\vec{c}_1 - \vec{c}_2|^2 ≤ (r_1 + r_2)^2$$

Una cápsula es el conjunto de puntos a una distancia r de un segmento. La prueba entre una cápsula y una caja se reduce a la de una esfera y una caja: se busca el par de puntos más cercanos entre el segmento y la caja, y si su distancia es menor que r, hay contacto con una profundidad igual a la diferencia. La cápsula es la forma habitual de un personaje, porque rueda sobre bordes y escalones sin atorarse [14].

Un rayo se prueba contra una caja con el método de las losas (*slabs*): se calcula el intervalo del parámetro t en que el rayo está dentro de cada par de planos paralelos, y el rayo golpea la caja si los tres intervalos tienen intersección no vacía. Para el eje x, los parámetros de entrada y de salida de cada par de planos se calculan con la ecuación (16):

$$t_1 = \frac{b_{min} - o}{d}, t_2 = \frac{b_{max} - o}{d}$$

con o el origen del rayo y d su dirección en ese eje. Los rayos sirven para la visibilidad, por ejemplo para que la cámara detecte una pared que se interpone entre ella y el jugador.

Un proyectil lanzado con velocidad inicial v describe una parábola; su posición sigue la misma cinemática que la de las partículas, ecuación (14), con g igual a la gravedad. Para lanzarlo hacia un punto objetivo en un tiempo t conocido, la componente vertical de la velocidad que compensa la caída es, según la ecuación (17):

$$v_y = \frac{d_y - \frac{1}{2} g t^2}{t}$$

con d_y la diferencia de altura entre el origen y el objetivo; las componentes horizontales son simplemente la distancia dividida entre t.

## 5.11 Animación procedural e interpolación

La animación procedural calcula la pose de un objeto con funciones del tiempo y del estado del juego, en lugar de reproducir fotogramas guardados. Es adecuada para personajes hechos con primitivas, cuyas partes se rotan alrededor de pivotes. Las interpolaciones se suavizan con funciones de *easing*. La más usada aquí es la de Hermite, que parte con pendiente nula y llega con pendiente nula, según la ecuación (18):

$$s(u) = u^2 (3 - 2u), u ∈ [0, 1]$$

Para que las poses de un personaje no cambien bruscamente al pasar de caminar a saltar, cada peso de pose se acerca a su valor objetivo con un suavizado exponencial, que es independiente de la tasa de cuadros, según la ecuación (19):

$$x_{k+1} = x_k + (x^{*} - x_k)(1 - e^{-λ \cdot dt})$$

con x^* el valor objetivo y λ la tasa de convergencia por segundo. El temblor de cámara usa el modelo de *trauma*: cada golpe suma un valor de 0 a 1 que decae con el tiempo, y la intensidad real es su cuadrado, de modo que los golpes pequeños casi no se notan y los grandes sacuden con fuerza.

## 5.12 Arquitectura de videojuegos

El corazón de un videojuego es el bucle de juego: en cada iteración se lee la entrada, se actualiza la simulación y se dibuja. Cuando el tiempo entre cuadros varía, la simulación se actualiza con el intervalo medido, `dt`, y se limita a un máximo para evitar saltos enormes, por ejemplo al volver a una pestaña inactiva [15]. En el navegador, la función `requestAnimationFrame` sincroniza el bucle con el refresco de la pantalla.

Una máquina de estados finita (FSM) modela un comportamiento como un conjunto de estados y transiciones. Es la herramienta clásica para la inteligencia de enemigos y jefes porque es fácil de depurar y de probar: dados un estado y un evento, la transición es determinista [15]. Si la FSM es una clase pura, sin dependencia del motor gráfico, se puede verificar sin una GPU. Esta separación entre lógica y presentación es una decisión de arquitectura que atraviesa el proyecto y que se refleja en la cantidad de pruebas automatizadas.

Finalmente, el patrón de escenas organiza el juego en pantallas independientes (menú, actos, final), cada una con operaciones de entrada, actualización y salida, de modo que los recursos de una escena se liberan al abandonarla [15].
