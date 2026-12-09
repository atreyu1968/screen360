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
