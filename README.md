# Data BI · sitio comercial

[Página pública](https://data-bi.app/) · Versión inicial tomada de la publicación 5 de Sites. El sitio es estático, con HTML, CSS y JavaScript. No necesita paquetes, cuentas del ERP ni credenciales de producción.

## Trabajar en una mejora

Con acceso al repositorio, instala Git y Python 3 y abre una terminal. Para las comprobaciones automáticas usa Node.js 20 o superior.

```sh
git clone https://github.com/Data-BI-MS/data-bi-web.git
cd data-bi-web
git switch -c mejora/portada
python -m http.server 8080 --bind 127.0.0.1 --directory public
```

Abre [la copia local](http://127.0.0.1:8080). La terminal queda ocupada por el servidor. En otra terminal abre la misma carpeta del proyecto. Si usas [Gemini CLI](https://geminicli.com/), ejecuta `gemini` desde esa carpeta con tu propia cuenta. Si aún no tienes instalado el comando, puedes iniciarlo con `npx @google/gemini-cli`. Un ejemplo de solicitud es el siguiente.

> Lee GEMINI.md. Mejora la legibilidad del título en móviles sin cambiar el texto ni los precios. Enséñame las diferencias y ejecuta las comprobaciones. Deja los cambios en mi rama para que yo los revise.

Revisa los cambios y la demo antes de compartirlos. Si seguiste el ejemplo y solo cambió la hoja de estilos, usa estos comandos.

```sh
node scripts/check.mjs
git status --short
git diff
git add public/style.css
git commit -m "Mejora la legibilidad de la portada en móviles"
git push -u origin mejora/portada
```

En GitHub abre un pull request hacia `main`, describe lo que cambió y adjunta la vista previa o capturas. Para otra mejora, actualiza tu rama principal con `git switch main` y `git pull --ff-only`, y crea otra rama. Evita publicar cambios sin revisar directamente en `main`.

## Qué editar

- `public/index.html` contiene la estructura, los textos, los planes y el contacto.
- `public/style.css` controla la presentación y el diseño adaptable.
- `public/demo.js` controla la demo, los filtros, la guía de IA y el borrador de correo.
- `public/assets/` contiene imágenes, fuentes y sus licencias.

## Comprobación manual

1. En móvil y escritorio, revisa que el menú, los botones y los enlaces de sección funcionen.
2. En la demo crea una venta ficticia, revisa su efecto sobre las cifras y restablece los datos.
3. Prueba los filtros de presupuesto y la guía para el asistente.
4. Elige un plan y comprueba que el contacto prepare un borrador en la aplicación de correo. No hace falta enviarlo.

## Despliegue y vistas previas

- [data-bi.app](https://data-bi.app) es el sitio de producción. El proyecto `data-bi-web` de Cloudflare Pages lo publica desde `main`. Cada cambio que llega a esa rama inicia un despliegue automático. Revisa la vista previa antes de integrar cambios.
- [data-bi-web.pages.dev](https://data-bi-web.pages.dev) es la dirección de Cloudflare del mismo despliegue de producción. Para ensayar cambios usa una rama independiente.
- Para probar un cambio, sube tu rama a GitHub. Busca el enlace de Cloudflare Pages en las verificaciones del commit o del pull request. Revisa el resultado en móvil y escritorio antes de integrar el cambio en `main`. No hace falta entrar a la cuenta de Cloudflare para abrir la vista previa.

Cloudflare ejecuta `node scripts/check.mjs` desde la raíz y publica únicamente `public/`. El sitio no requiere compilación. Al publicar archivos nuevos, conserva las licencias de los recursos.

Las URL de prueba son públicas aunque el repositorio sea privado. `public/_headers` pide a los buscadores que omitan las direcciones de `pages.dev`. Esa directiva no restringe el acceso. Usa solo datos ficticios y no añadas credenciales ni información de clientes a la carpeta pública.
