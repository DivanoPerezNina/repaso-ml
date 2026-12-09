# Repaso ML, examen final

Material de repaso teórico para el examen final de Aprendizaje de Máquina (PUCP): clustering, regresión lineal, regresión logística, redes neuronales, CNN y evaluación del modelo.

Es un sitio estático, sin framework ni paso de build. Funciona offline.

## Estructura

```
index.html              repaso teórico por capítulos (fórmulas en MathML)
ejercicios.html         ejercicios aleatorios para resolver a mano
calculadora.html        calculadora de nota final
laboratorios.html       labs para descargar
assets/css/style.css    todos los estilos
assets/fonts/lmmath.woff2  fuente Latin Modern Math para las fórmulas
assets/js/tema.js       tema claro u oscuro (todas las páginas)
assets/js/app.js        capítulos de a uno, vistas, progreso, índice, capítulos repasados
assets/js/search.js     buscador (Ctrl+F, Ctrl+K o /)
assets/js/practica.js   ejercicios aleatorios para resolver a mano
assets/js/notas.js      calculadora de nota final según el sílabo
assets/js/pomodoro.js   timer pomodoro compartido entre páginas
assets/js/chat.js       chat público (ntfy.sh) que siempre envía "sion"
assets/fig/*.svg        figuras
assets/notebooks/       labs resueltos para descargar
```

## Ver en local

Hace falta un servidor, porque abrir `index.html` con doble clic puede bloquear la fuente:

```
npx serve .
```

o, con la CLI de Vercel:

```
vercel dev
```

## Despliegue

Cada push a `main` se publica en producción en Vercel. Las otras ramas generan una URL de preview.
