# Revisión de cumplimiento — rama de pruebas (27 de diciembre de 2026)

**No desplegar a main.** Los documentos contienen campos de información de contacto pendientes. La vista previa no envía ni registra información real.

## Activación
1. Responsable confirmado: Malcom David Montenegro Socarras, malcom@data-bi.app, Barranquilla, atención remota. Confirmar NIT cuando corresponda, dirección válida para notificaciones y teléfono; no se dispone de establecimiento físico. Confirmar impuestos y condiciones de contratación.
2. Plazo aprobado: 12 meses desde la recepción para solicitudes de prospectos no convertidos y evidencia de aceptación, salvo obligación documentada de conservación. Aprobar textos, fecha de vigencia, y procedimiento efectivo de supresión de D1 y buzón, y revisar contratos de transmisión internacional de Cloudflare y proveedor del correo.
3. En Cloudflare D1 crear una base privada de auditoría independiente. Ejecutar `migrations/0001_consent_audit.sql`. Vincularla al proyecto Pages con nombre `CONSENT_AUDIT`; no compartir con entornos de desarrollo. Gestionar acceso por mínimo privilegio, backups y revisión de retención. Implementar revisión mensual de vencimientos y supresión de datos elegibles (incluido el correo); antes de borrar, distinguir prospectos de clientes y verificar excepciones legales. La revisión y eliminación no están automatizadas en esta rama. No exponer consultas de auditoría al público.
4. Publicar versiones definitivas, reemplazar el identificador de borrador de los documentos, formulario y servidor; conservar copia de cada versión exacta mediante commits inmutables y acceso restringido al registro. Configurar `LEGAL_READY` con la versión aprobada solo cuando todo esté verificado. Mantener las cuatro variables de contacto ya existentes.
5. Hacer prueba controlada con datos ficticios: 2 casillas distintas, sin preselección; rechazo sin una; validación Turnstile; escritura D1 antes de correo; recepción con identificador; verificar recuperación y supresión conforme al procedimiento. Verificar configuración real de Cloudflare (cookies, bot management, analytics, Zaraz, pre-clearance, logs, Cloudflare DPA) y proveedor del buzón. No activar rastreo opcional antes de consentimiento.
6. Aprobar conservación de evidencias y correos; documentar responsable de consultas, reclamos y seguridad. Verificar RNBD según naturaleza jurídica y activos (exención de registro no exime del resto de obligaciones).

## Auditoría de recursos visuales

| Activos (todos los grupos de imágenes del repositorio) | Evidencia / pendiente |
|---|---|
| experiencia-sectores.webp, data-bi-logo.webp, favicon-dbi.svg, favicon.svg | Usuario declara imágenes generadas por IA. Confirmar herramienta, términos aplicables al momento de generación y origen de logos/marcas de terceros; conservar comprobante o historial de generación. El SVG de favicon debe verificarse por separado. |
| social-card.png | Verificar origen y componentes de la tarjeta social; incluye elementos de identidad visual. |
| blocks.svg, chart-column.svg, chart-no-axes-combined.svg, chevron-down.svg, chevron-left.svg, chevron-right.svg, circle-check.svg, copy.svg, database.svg, globe.svg, handshake.svg, layers.svg, lock-keyhole.svg, mail.svg, map-pin.svg, menu.svg, pencil.svg, plus.svg, rotate-ccw.svg, search.svg, sparkles.svg, table-2.svg, trending-up.svg, users-round.svg, x.svg | Licencia local Lucide (lucide-license.txt), conservar atribuciones y comprobar origen de cada icono. |
| claude-color.svg, gemini-color.svg, openai.svg | Licencia local LobeHub (lobehub-license.txt) para recursos del paquete; marcas de terceros requieren revisar lineamientos de marca y uso informativo no confusorio. |
| DM Sans, Manrope, Roboto | Archivos de licencia incluidos; conservar avisos. |
| Elementos decorativos CSS y gráficos de demo | Construidos en código; no se detectaron imágenes externas en código revisado. |

## Normativa de referencia
- Ley 1581 de 2012 y Decreto 1074 de 2015 (protección de datos, autorización, prueba, derechos y políticas).
- Ley 527 de 1999 (mensajes de datos y valoración de su integridad).
- Ley 1480 de 2011 y Ley 2439 de 2024 (protección al consumidor; revisar aplicación cuando se ofrezca y contrate electrónicamente).
- Ley 23 de 1982 y Decisión Andina 351 de 1993 (derechos de autor).
- No se declara cumplimiento absoluto: falta información y verificación operativa de proveedores, derechos, políticas y almacenamiento real.

## Aviso de cookies y registro de origen
- Se incorpora aviso informativo no bloqueante en las cuatro páginas. No se añade publicidad ni analítica; guardar la preferencia crea una cookie propia no vinculada al formulario, con versión, opción y fecha. Continuar sin guardar elimina esa preferencia. Debe revisarse la configuración de Cloudflare efectiva (Bot Fight, Turnstile pre-clearance, Zaraz y Web Analytics), incluidas cookies HttpOnly que el JS no puede inspeccionar.
- El propietario indica que la página fue creada con ayuda de ChatGPT y las imágenes fueron generadas por IA. Los términos de OpenAI asignan al usuario los derechos que correspondan sobre la salida, sin garantizar exclusividad ni licencias de elementos de terceros: https://openai.com/policies/terms-of-use/. Conservar los archivos originales y conversaciones de generación; para archivos aportados o editados en Adobe Express, confirmar procedencia de los elementos originales. Se mantienen avisos de Lucide y LobeHub; no confundir licencias de código con permisos de marca.
- Social card y favicon: verificar que los elementos derivan de los recursos autorizados. No hay autorización demostrada para afirmar derechos exclusivos sobre material puramente generado por IA. Las marcas de terceros deben revisarse antes de publicar.
- Decreto 90 de 2018: si el prestador es persona natural, no está obligado a registrar sus bases en RNBD; si es sociedad o entidad sin ánimo de lucro, verificar activos totales superiores a 100.000 UVT. No exime de obligaciones de protección de datos.
