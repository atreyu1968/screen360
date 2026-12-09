# Screen360 1.0 RC1 — Informe de estabilización

Estado: candidato de pruebas, no versión estable. Se ha revisado el ciclo de grabación, almacenamiento, límites de memoria y concurrencia. No se han añadido módulos.

## Cambios
- Inicio de almacenamiento exclusivo; bloqueo de diálogo de guardado simultáneo.
- Colas de escritura limitadas a 64 MiB; modo navegador limitado a 512 MiB de datos de vídeo.
- Error de MediaRecorder: no se presenta como finalización satisfactoria; se conserva el parcial en escritorio cuando existe.
- Finalización protegida contra reentradas y recuperación si stop falla.
- Ajustes de ancho para pantallas pequeñas (prueba objetivo 1280 × 720).

## Pruebas
- Las versiones 0.13 y 0.14 han compilado correctamente según GitHub Actions (48192019684 y 48192288603).
- Se añaden cuatro pruebas del almacén: exclusión de inicio, recuperación de error inicial, orden de 3600 fragmentos sintéticos, límite de cola y parcial.
- Se añade una prueba Electron: arranque, pizarra, grabación WebM real mediante MediaRecorder con fuentes sintéticas, pausa, reanudación, finalización, comprobación de cabecera y anchura de la interfaz. Usa el modo de guardado en memoria en un entorno de prueba, no prueba IPC ni dispositivos físicos.
- Los resultados de la nueva CI están pendientes. Los 3600 fragmentos sintéticos no equivalen a grabar una hora real.

## Criterios de aceptación para 1.0 estable
1. CI Windows completa, incluidas pruebas de multimedia y arranque Electron.
2. Instalación limpia y portable en Windows 10 y 11; verificar apertura, permisos y desinstalación.
3. Prueba física de 60 minutos a 1080p/30 fps con pantalla, cámara, micrófono, cambio de escenas, pausa y reanudación. Verificar duración, sincronía labial y consumo de memoria.
4. Simular pérdida de fuente, disco lleno y cierre inesperado; comprobar parciales (no se garantiza su reproducción).
5. Probar proyección, teleprompter, croma, NDI y RTSP con equipos reales.
6. Exportar montaje, cabeceras, capítulos, subtítulos, catálogo y recuperación de proyecto; transcribir con clave de prueba autorizada.
7. Validar legibilidad en portátil de 13 pulgadas y entregar manual ilustrado con capturas reales.
8. Publicar versión estable solo tras cumplir los criterios.

## Resultado RC1 y corrección RC2

La ejecución 48193394906 pasó 131/131 pruebas unitarias, incluidas las cuatro nuevas del almacenamiento, y la instalación gestionada de FFmpeg. Falló la prueba de grabación con ventana oculta: MediaRecorder no produjo datos. No se generaron instaladores RC1. La versión 0.15 superó la ejecución 48192925995.

RC2 incorpora una fuente constante silenciosa en el grafo WebAudio y petición explícita de fotogramas al dibujar, con fallback a captura automática cuando requestFrame no está disponible. Es una corrección razonada, no una causa raíz demostrada. La prueba ahora usa el main y preload reales, ventana visible, diálogo de destino sustituido exclusivamente en el proceso de prueba, guardado por IPC en disco, cambio de pizarra, pausa/reanudación, comprobación con FFprobe, decodificación con FFmpeg y registro automático en la biblioteca. Sigue sin comprobar hardware ni duración de una hora. El resultado RC2 está pendiente.

## RC2 — resultados y RC3

Ejecución 48193893761: pruebas unitarias 131/131, cuatro pruebas multimedia y descarga gestionada de FFmpeg superadas. La prueba Electron falló antes de grabar: ERR_FILE_NOT_FOUND al resolver test/AulaREC360.html. No se generaron instaladores. RC3 resuelve las cinco llamadas loadFile mediante __dirname, independientemente de app.getAppPath() y del directorio de trabajo. Se añade detección inmediata de errores de navegación, cuatro pruebas de rutas y apertura del editor, biblioteca y subtítulos después de la prueba de grabación. Pendiente verificar resultado de CI RC3; no se ha demostrado todavía que el fallo de grabación RC1 esté resuelto.

## RC3 y RC4 — grabación válida, catalogación pendiente

RC3 (48194226474): 135/135 pruebas unitarias, cuatro multimedia e instalación automática superadas. La prueba Electron produjo un archivo WebM con cabecera válida, vídeo 1280 × 720 y audio, decodificable por FFmpeg, sin .part residual y sin desbordamiento horizontal en la ventana de prueba. Falló después al esperar la catalogación. La causa exacta de ese fallo no se ha demostrado. RC4 desacopla el alta automática de FFprobe, espera la confirmación de persistencia en disco y muestra un aviso si falla el catálogo sin invalidar el vídeo guardado. Usa la duración aproximada medida por el grabador (no duración verificada por FFprobe), registra el origen y compara rutas canónicas en la prueba Windows. Se añaden dos pruebas. Resultado pendiente, no se rebaja el criterio de catalogación.

## RC4 — prueba integral superada

Ejecución 48194889748: npm test, pruebas multimedia, grabación Electron con guardado directo y la instalación automática del motor han superado la validación. El script comprueba WebM, audio, decodificación, catálogo persistente y apertura de editor, biblioteca y subtítulos. Empaquetado todavía en ejecución al consultar. No se han validado dispositivos físicos ni grabaciones largas. Se mantiene la versión candidata.

## RC4 — compilación confirmada y resistencia

Ejecución 48194889748: 137/137 pruebas unitarias, 4/4 multimedia, instalación gestionada y prueba Electron superadas; archivo WebM de 28.155 bytes, 1280 × 720 y audio, catálogo confirmado, editor/biblioteca/subtítulos abiertos. Instaladores publicados como artefacto 16233792854. Se añaden pruebas independientes en tiempo real de 2, 60 y 120 minutos, Full HD/30 fps, con cámara y micrófono virtuales de Chromium, alternancia de escenas, medición de memoria, tamaño, duración de paquetes, diferencia entre finales de pistas, decodificación completa y catálogo. Se ejecutan en Windows CI; no sustituyen prueba física ni sincronía labial. Umbrales de aceptación de ensayo: duración ±2 % o 5 s, diferencia final de pistas <3 s, working set agregado <3 GiB y crecimiento tras calentamiento <512 MiB. Son límites de prueba, no especificaciones garantizadas de producción. Resultados pendientes. Se solicita publicación de RC4 mediante flujo con validación del run original; no se declara versión estable.

## Incidencia de seguridad de descarga — 9 de diciembre de 2026

El usuario informa del mensaje de Chrome «Descarga peligrosa bloqueada». No se considera demostrado un falso positivo. Se recomienda no ejecutar los archivos bloqueados ni desactivar las protecciones. Se añade un flujo de análisis ClamAV de los dos ejecutables originales de RC4, con actualización de firmas y comparación de SHA-256 con la release; no ejecuta los binarios ni los modifica. Resultado pendiente. Un resultado negativo no equivale a garantía de seguridad ni a resolución de la clasificación de Google. Se requiere revisión del proveedor de la alerta y, cuando proceda, firma de código de confianza.
