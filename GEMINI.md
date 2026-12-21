# Trabajo en la web de Data BI

Lee README.md antes de empezar. El proyecto es un sitio comercial estático en español de Colombia. El visitante puede comenzar con un proceso concreto y avanzar hacia reportes, Power BI e integraciones según su necesidad.

- Edita los archivos fuente de public/. Mantén el sitio funcional sin compilación. Respeta la tipografía, los estados de foco, la navegación por teclado y la experiencia móvil.
- La demo usa datos ficticios. Conserva la coherencia entre el registro de ventas y el presupuesto. El contacto prepara un borrador de correo. Evita prometer funciones o flujos de aprobación que el producto no haya confirmado.
- Evita incluir datos de clientes, credenciales, identificadores de infraestructura, tokens o archivos de configuración privados. Todo lo que va en public/ puede quedar visible en Internet.
- Trabaja en una rama de cambio. Antes de terminar, ejecuta node scripts/check.mjs y revisa git diff. Explica qué cambió y qué necesita verificación manual. Deja la revisión y la publicación a cargo de quien mantiene el proyecto.
