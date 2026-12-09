# Screen360 · AulaREC 360

Estudio de grabación docente local para Windows 10 y 11. Versión 1.0.0-rc.4 candidata de evaluación. Interfaz en castellano, sin cuentas ni servicios de almacenamiento externos.

## Inicio rápido

1. Instala Node.js LTS desde https://nodejs.org/es/ (solo para ejecutar o compilar el proyecto desde el código fuente).
2. Descarga y descomprime el código del repositorio.
3. Ejecuta `Preparar-y-ejecutar.bat`. La primera ejecución necesita conexión a Internet para instalar las dependencias.
4. Activa las fuentes de pantalla, cámara y micrófono que necesites. Selecciona la escena y comprueba los medidores.
5. Pulsa Grabar, elige un nombre de archivo que no exista, y finaliza antes de cerrar la aplicación.

## Prestaciones

- Dos fuentes de pantalla o ventana, dos cámaras y dos micrófonos seleccionables.
- Nueve escenas, proyección independiente, cámara flotante y lateral, título y pausa.
- Cuatro canales de mezcla (dos micrófonos y dos audios compartidos); ajuste de volumen y silencio.
- Perfiles de configuración con nombre y atajos de escenas Ctrl+Alt+1 a Ctrl+Alt+9, pausa Ctrl+Alt+P y finalizar Ctrl+Alt+S.
- Selector de pantallas y ventanas con miniaturas en Electron; no captura pestañas individuales como el selector del navegador.
- Guardado progresivo en disco, sin sobrescribir archivos existentes. Si se interrumpe, se conserva el archivo `.part` si contiene datos; puede requerir reparación y no se garantiza que sea reproducible.
- WebM y MP4 según los códecs disponibles. El audio compartido de Electron en Windows es el audio general del sistema, no audio por aplicación; evita activar dos capturas de audio de sistema para no duplicar la señal.

## Compilar para Windows

Ejecuta `Compilar-Windows.bat`, o en una terminal:

```powershell
npm install
npm test
npm run dist
```

Los ejecutables de instalación y portable se generan en `dist/` si la compilación termina correctamente. No están firmados digitalmente. El flujo de GitHub Actions intenta compilar y publica los ejecutables como artefactos de la ejecución, no como una versión publicada.

## Estado y limitaciones

Siete pruebas automatizadas del sistema de escritura y protección de archivos superadas en Node.js 22 en Linux. La ejecución Electron, los permisos de captura, los dispositivos físicos, los atajos globales, el guardado en NTFS y la compilación Windows están pendientes de validación. No se ha podido descargar Electron en el entorno de desarrollo. Se verificó la compilación Windows de v0.4.1 y v0.5.0; la ejecución con dispositivos físicos no está validada. Las versiones posteriores incorporan RTSP y NDI mediante Webcam Input; la recepción NDI nativa y la grabación de pistas independientes siguen pendientes. El motor de captura sigue siendo Chromium/Electron, no FFmpeg nativo.

Usa un disco local NTFS con espacio suficiente; el guardado final requiere soporte de enlaces duros. Prueba primero una grabación breve con cada dispositivo. No captures información personal o del alumnado sin autorización.

## Editor visual de escenas (v0.4)

Crea una escena con nombre en el panel inferior a la previsualización, añade capas de pantalla, cámara, texto o imagen local, y activa «Editar sobre la vista previa». Arrastra la capa y usa su esquina inferior derecha para redimensionarla; también se pueden introducir coordenadas porcentuales. Reordena, oculta, duplica o elimina escenas y capas (la duplicación es de escenas completas). Los contornos de edición no se incluyen en el vídeo. Puedes cambiar de escena durante la grabación, pero editar su composición solo cuando está detenida. Las escenas se conservan en almacenamiento local y se pueden exportar/importar mediante JSON; la importación sustituye las escenas personalizadas tras confirmación. Límite: 24 escenas, 20 capas por escena, imágenes de hasta 850 KB. El almacenamiento tiene cuota: exporta una copia si se agota. Las fuentes deben conectarse manualmente y los canales de audio siguen dependiendo del mezclador. Las escenas personalizadas no tienen atajos globales específicos todavía.

Diez comprobaciones de la lógica del modelo de escenas ejecutadas en JavaScript y diez pruebas equivalentes añadidas a npm test. Pendiente: pruebas de interfaz, grabación real y compilación Windows de v0.4.

### Corrección 0.4.1

La ejecución Windows de 0.3 confirmó las siete pruebas de almacenamiento. Falló el empaquetado debido a la macro no definida `${target}` del nombre de archivo. Se han definido nombres independientes para instalador NSIS y portable. Se añade una prueba de sintaxis del HTML y de referencias a controles. Pendiente confirmar la nueva compilación y probar los dispositivos físicos.

## Croma y teleprompter (v0.5)

Activa el croma para una de las dos cámaras, selecciona el color físico uniforme y ajusta umbral, suavidad y supresión de reflejos. El fondo puede ser transparente (capas inferiores), un color o una imagen local de hasta 10 MB. En la escena personalizada coloca la cámara encima de la pantalla o de una imagen. El procesamiento del croma está limitado a 720p y aproximadamente 15 fps por rendimiento; no usa IA ni elimina fondos arbitrarios. Los parámetros se guardan en los perfiles; la imagen de fondo debe seleccionarse de nuevo tras reiniciar. La cámara no seleccionada no recibe croma.

El teleprompter abre una ventana independiente con guion local, importación TXT, desplazamiento regulable, tamaño de letra, espejo y pantalla completa. Espacio alterna reproducción y pausa cuando el foco no está en un control. El guion se guarda localmente. **Capturar un monitor completo que muestre el teleprompter también lo grabará**; selecciona una ventana específica o mueve el guion a un segundo monitor no capturado. Las ventanas privadas no se excluyen a nivel del sistema operativo.

Diez comprobaciones de lógica del croma y desplazamiento ejecutadas; se añaden sus equivalentes a las pruebas Node.js. Pendientes: evaluación visual, rendimiento con cámara física, interacción del teleprompter y prueba de captura prolongada en Windows.

## Pizarra, anotaciones y controles flotantes (v0.6)

Activa Anotar en la vista previa y elige lápiz, resaltador, línea, flecha, rectángulo, óvalo, borrador de trazos o láser temporal. Ajusta color y grosor. Las anotaciones se integran en la composición grabada y proyectada, no en la aplicación original. Cada escena conserva sus trazos durante la sesión; no se guardan tras cerrar. Deshacer y rehacer hasta 40 estados, máximo 500 trazos por escena y 2000 puntos por trazo. Dos escenas adicionales de pizarra blanca y negra no requieren cámara ni captura de pantalla. Desactiva Anotar para modificar las capas. La ventana flotante permite iniciar, pausar, finalizar, cambiar escena y silenciar el micrófono principal u ocultar cámaras. No es siempre visible encima de otras ventanas; sitúala fuera del monitor capturado. Once comprobaciones de geometría y borrado verificadas en JavaScript; añadidas pruebas equivalentes Node.js. Pendiente probar la interfaz y la captura física.

## Editor de vídeo (v0.7)

Pulsa Editar vídeo después de finalizar la grabación. El editor funciona en Electron, requiere FFmpeg y FFprobe para Windows con codificación libx264/AAC; desde v0.9 permite instalar ambos automáticamente, detecta PATH o permite seleccionar ffmpeg.exe (ffprobe.exe debe estar en la misma carpeta). Descarga manual desde https://ffmpeg.org/download.html. Desde v0.9 puede instalarse automáticamente en la aplicación; no se incluyen los binarios en el EXE. Importa hasta 100 archivos por sesión o abre la última grabación. Selecciona un vídeo, introduce inicio y final o marca la posición del reproductor; añade fragmentos, cambia su orden, divide en el punto actual o elimina fragmentos para descartar errores. Regula volumen entre 0 y 200 %. Exporta en MP4 H.264/AAC a 720p o 1080p, 30 fps; los vídeos sin audio reciben una pista silenciosa. El montaje se conserva solo mientras el editor permanece abierto. El reproductor puede no admitir algunos códecs que FFmpeg sí procesa. La vista previa muestra el original, no la línea de montaje. El progreso se calcula por fragmentos, no por fotogramas. No se sobrescriben archivos existentes y los originales permanecen intactos. Usa disco local NTFS con espacio para fragmentos temporales y vídeo final. El montaje no realiza transiciones, títulos, subtítulos ni edición multipista todavía. No se permite exportar durante una grabación. Doce comprobaciones de lógica ejecutadas y se añaden catorce pruebas Node.js (incluidas sintaxis y referencias). Pendiente prueba audiovisual real de FFmpeg y validación de la interfaz Windows.

Prueba multimedia local Linux: se ejecutaron los comandos de recorte, normalización y concatenación con dos vídeos sintéticos, uno con audio y otro sin audio. Resultado medido: MP4 H.264/AAC, 1280 × 720, 2,021 segundos para un montaje de dos segundos. Se añadió una prueba equivalente que usa los módulos reales en GitHub Actions de Windows. La prueba Windows y la interacción gráfica del editor siguen pendientes de confirmación.

## Biblioteca docente (v0.8)

Pulsa Biblioteca en la ventana principal. Las nuevas grabaciones finalizadas se intentan registrar automáticamente; también puedes importar vídeos existentes. Clasifica por título, curso académico, ciclo, módulo, unidad, sesión y notas. Busca y filtra, reproduce en el visor o en el reproductor externo, abre la carpeta, envía al editor y relocaliza archivos movidos. El catálogo JSON reside en userData, con escrituras serializadas y sustitución del fichero mediante temporal. No copia ni elimina vídeos, evita rutas duplicadas y permite exportar una copia JSON de metadatos (sin los vídeos; restauración mediante interfaz aún pendiente). Duración disponible si FFprobe está en PATH o se ha instalado el motor gestionado de v0.9; la reproducción depende de los códecs de Chromium. Las miniaturas reales aún no están implementadas; se muestran iconos de vídeo. El editor usa su configuración propia de FFmpeg. Se añaden diez pruebas Node.js de catálogo. Pendiente comprobar la interfaz, el registro automático y los ejecutables de esta versión.

## Motor multimedia gestionado (v0.9)

El botón Instalar motor multimedia del editor descarga FFmpeg Essentials desde gyan.dev, distribuidor enlazado por https://ffmpeg.org/download.html. Se solicita consentimiento, se verifica SHA-256 del ZIP, se extraen solo ffmpeg.exe, ffprobe.exe y los avisos disponibles, se verifica libx264/AAC y se activa mediante un puntero local. No requiere administrador ni modificar PATH. Se conservan en userData y se usan desde el editor y la biblioteca; funciona sin red tras instalar. No se redistribuyen binarios en el EXE: para un paquete totalmente offline se debe resolver el suministro de código fuente correspondiente y avisos de licencia GPL según https://ffmpeg.org/legal.html. La descarga inicial depende del proveedor; el checksum verifica integridad, no una firma independiente. Se conserva la selección manual y fallback a PATH. Siete pruebas añadidas de resolución y validación. Pendiente probar descarga y extracción reales en Windows. Los archivos de vídeo nunca se suben al proveedor.

La compilación v0.8 y sus pruebas Node.js, incluida la prueba audiovisual FFmpeg, finalizaron correctamente en Windows (ejecución 48189232557). En v0.9 se incorpora un trabajo CI independiente que descarga el paquete, verifica la suma publicada, extrae los binarios, reabre el puntero persistente y codifica un MP4 sintético. El resultado de esta nueva comprobación aún está pendiente. La compilación de los EXE no depende de esta descarga externa; el primer uso sí. La selección manual de un motor alternativo se mantiene durante la sesión, mientras que el motor gestionado persiste entre reinicios.

## Proyectos, miniaturas y tarjetas (v0.10)

Guarda el montaje en JSON y recupéralo sin volver a crear los fragmentos. Se guardan rutas absolutas, tiempos, volumen, perfil y textos de cabecera/créditos. No incluye vídeos y no sobrescribe proyectos existentes: utiliza un nombre nuevo. Si un original se mueve, la apertura falla sin sustituir el montaje anterior; la relocalización de proyectos queda pendiente. Solo abre proyectos de confianza. Las tarjetas opcionales de 1–30 segundos se generan en PNG y se codifican con audio silencioso antes y después del montaje. Estilo fijo azul marino, sin logotipo ni transiciones todavía. La biblioteca solicita miniaturas reales al motor FFmpeg cuando se hacen visibles, con cola secuencial y caché de sesión limitada. Si no está disponible el motor, muestra un icono. Ocho nuevas pruebas unitarias añadidas; pendiente ejecución CI, prueba de tarjetas y validación gráfica.

## Fundidos, audio y capítulos (v0.11)

Selecciona corte directo o fundido a negro entre fragmentos, duración de cada fundido 0,1–3 s y fundido independiente de inicio/final. No se solapan clips: la duración total se mantiene. Si el clip es corto se limita el fundido a la mitad. Normalización opcional por fragmento con loudnorm de una pasada, objetivo -16 LUFS y -1,5 dBTP; no se normaliza audio silenciado ni pistas sintéticas. No garantiza una medición final idéntica al objetivo. Los capítulos opcionales de MP4 se generan a partir de las duraciones reales de fragmentos codificados y nombres editables, incluidas introducción y créditos. La compatibilidad de navegación depende del reproductor. El proyecto conserva estas opciones y abre proyectos antiguos con valores predeterminados. Ocho comprobaciones de lógica ejecutadas, nueve pruebas unitarias añadidas y prueba audiovisual de FFmpeg añadida a CI. Pendiente confirmar ejecución Windows y revisar interfaz. Las transiciones solapadas, plantillas y logotipos continúan pendientes.

## Cámara IP RTSP (v0.12)

Instala el motor multimedia desde el editor. En el grabador, introduce una URL RTSP autorizada de la red local y pulsa Conectar. Espera el estado Conectada y selecciona Cámara IP o añádela como capa de escena personalizada. La señal se decodifica por FFmpeg, transporte TCP, a 640 × 360 y 10 fps, solo vídeo. La composición puede grabarse a la resolución general seleccionada, sin aumentar la resolución real de la cámara. No se guarda la URL ni se muestran errores de FFmpeg que puedan contener credenciales. La URL sí puede aparecer en los argumentos del proceso FFmpeg visibles para otros procesos locales autorizados. No admite descubrimiento ONVIF, audio RTSP, NDI, RTSPS ni PTZ. Si se interrumpe la señal, se muestra un aviso y la grabación continúa; reconecta manualmente. El proceso termina al cerrar la aplicación. Siete pruebas unitarias y una prueba de decodificación sintética añadidas a CI; no sustituyen una prueba de una cámara RTSP real. Referencia técnica: https://ffmpeg.org/ffmpeg-protocols.html#rtsp.

## Integración NDI mediante Webcam Input (v0.13)

Modo compatible con el puente oficial NDI Webcam Input para Windows, disponible en https://ndi.video/tools/webcam-input/. Screen360 no redistribuye NDI Tools ni el SDK y no actúa como receptor NDI nativo. Instala y ejecuta la herramienta oficial, selecciona una fuente de red autorizada en la bandeja de Windows y abre el panel NDI en Screen360. Actualiza dispositivos, selecciona explícitamente NDI Video y pulsa Activar. Opcionalmente selecciona NDI Audio, activa su entrada y quita silencio en el nuevo canal del mezclador. Si la etiqueta está oculta, autoriza los permisos de cámara/micrófono y vuelve a enumerar. Se priorizan etiquetas con NDI pero también se pueden elegir dispositivos virtuales con otros nombres. Las entradas son independientes de las dos cámaras y los dos micrófonos existentes; se bloquea la reutilización del mismo identificador de dispositivo en entradas del mismo tipo. Puedes usar una escena de vídeo NDI o una capa personalizada; respeta Ocultar cámara. Audio NDI con ganancia 0–150 %, medidor y silencio inicial; se desactiva AGC, cancelación de eco y reducción de ruido en dicha entrada. Se captura el flujo virtual que entrega NDI Webcam Input, no se garantiza detección de congelación del emisor mientras el dispositivo virtual siga activo. Una entrada de vídeo NDI y una de audio, no recepción simultánea nativa de múltiples emisores. Sin SDK, descubrimiento directo, ni envío NDI. Diez comprobaciones de lógica ejecutadas y diez pruebas unitarias incorporadas; pendiente validar la interfaz, el dispositivo virtual y una fuente NDI real. La compilación Windows de v0.11 finalizó correctamente (ejecución 48190882347).

## Plantillas institucionales (v0.14)

En el editor, abre Identidad gráfica y plantilla reutilizable. Elige estilo institucional, claro o minimalista, modifica fondo, acento y texto, añade centro, docente, subtítulo y logotipo local. Previsualiza la cabecera y créditos. Puedes guardar una plantilla reutilizable en el almacenamiento local y recuperarla; el proyecto conserva también una copia de la configuración. Los proyectos anteriores siguen siendo compatibles. El logotipo se reduce a 512 px y queda incrustado como imagen local. No se usa un servidor. Las tarjetas se exportan mediante el flujo PNG/FFmpeg existente; no se aplican marcas de agua al vídeo principal. Diez comprobaciones de lógica ejecutadas, diez pruebas unitarias incorporadas y referencias de controles verificadas. Pendiente probar la interfaz y la exportación de tarjetas en Windows.

## Subtítulos y transcripción (v0.15)

Abre Subtítulos desde el grabador. Selecciona un vídeo o la última grabación, importa SRT/WebVTT o crea subtítulos manualmente, ajusta tiempos y texto, previsualiza y exporta SRT, WebVTT o TXT con marcas temporales. En MP4 se puede añadir una pista seleccionable mov_text sin recodificar vídeo/audio; no se incrustan visualmente ni se sobrescribe el original. La transcripción opcional mediante API requiere FFmpeg y una clave propia introducida para cada operación. Tras confirmación explícita, se extrae audio mono MP3 y se envía a api.openai.com, no las imágenes. Puede generar costes y requiere autorización para tratar voces y datos personales. GPT-Transcribe genera texto en bloques aproximados de 20 s (180 solicitudes por hora; revisar y dividir tiempos manualmente). Whisper-1 genera segmentos temporales de bloques de hasta 600 s; según documentación vigente está en retirada con fecha anunciada 26/02/2027. No se requiere IA local. Se pueden cancelar las operaciones y conservar bloques completados; los temporales se eliminan al finalizar normalmente. No se guarda la clave. Los subtítulos no se guardan automáticamente; exporta SRT/VTT antes de cerrar. Solo se ha comprobado lógica de formatos (10 comprobaciones); se añaden 12 pruebas Node.js. Pendiente prueba API real, pista MP4, interfaz y compilación. Referencia API: https://developers.openai.com/api/docs/guides/speech-to-text.

Se incorpora una prueba multimedia de CI que extrae MP3 y verifica una pista española mov_text añadida a un MP4 sintético. No realiza solicitudes a la API; su resultado está pendiente.

## 1.0 RC1 — estabilización

Versión candidata, no estable. Límites de escritura de 64 MiB, guardado en memoria limitado a 512 MiB, exclusión de inicios simultáneos, errores de grabación diferenciados de finalización normal y mejoras de adaptación de interfaz. Cuatro pruebas de almacenamiento y prueba de arranque/MediaRecorder sintético en Electron añadidas a CI. Consulta [AUDITORIA-RC1.md](AUDITORIA-RC1.md) para criterios de aceptación y pruebas pendientes. No se han validado dispositivos físicos ni grabación real de una hora.

## 1.0 RC2 — Corrección del flujo de grabación

RC1 superó 131 pruebas unitarias y la prueba de instalación de FFmpeg, pero falló la grabación sintética desde una ventana oculta. RC2 refuerza el reloj de audio silencioso y la emisión de fotogramas; sustituye la prueba por una prueba de integración con main/preload reales y guardado directo. Se verifica la reproducción del WebM con FFmpeg y su registro en biblioteca. Resultado RC2 pendiente. No se certifica una grabación larga ni hardware físico.

## 1.0 RC3 — Rutas de arranque

RC2 superó las pruebas unitarias y multimedia pero la prueba Electron no cargó el HTML por resolverlo desde el directorio de pruebas. RC3 corrige las cinco ventanas con rutas absolutas basadas en __dirname y añade verificaciones de apertura de módulos. No se rebaja la exigencia de grabación válida ni se omite la prueba. Resultado pendiente.

## Manual de usuario y pruebas presenciales

[Manual interactivo HTML](docs/manual-screen360.html): descargar el archivo y abrirlo en un navegador local. Incluye pasos marcables, impresión a PDF, guía de diagnóstico y exportación TXT de resultados. Documentación provisional de RC3 sin capturas físicas; no acredita la aceptación del programa. La compilación RC3 se consulta en https://github.com/atreyu1968/screen360/actions/runs/48194226474.

## 1.0 RC4 — Catalogación automática

RC3 generó un WebM válido en la prueba integral pero falló la confirmación del catálogo. RC4 registra la grabación antes de comunicar el fin del guardado, sin depender de FFprobe para esa alta. La duración del catálogo se toma del reloj del grabador y puede diferir ligeramente del archivo real. Si el catálogo falla, se informa y se mantiene el vídeo. La prueba compara rutas canónicas de Windows y exige persistencia y duración. Resultado CI pendiente.

## Portal y publicación de candidatos

[Presentación y descargas](docs/index.html) (HTML local; GitHub Pages aún no configurado). Manual actualizado a RC4. Flujo separado para publicar exclusivamente candidatos 1.0 con CI Windows completa y satisfactoria en GitHub Releases como pre-release, con instalador, portable y sumas SHA-256. Se puede ejecutar manualmente indicando el ID de una compilación correcta. No publica versiones estables ni reemplaza releases. Requiere permisos de escritura del token GitHub Actions; pendiente verificar su ejecución.

## Prueba de resistencia en Windows

Flujo independiente `.github/workflows/endurance.yml`: 2, 60 y 120 minutos de grabación real (tiempo de reloj), con fuentes virtuales, 1080p/30 fps, 5 Mbps y cambios periódicos de escena. Guarda informes JSON de memoria, bytes, duración y resultado; no publica los vídeos de ensayo. Prueba local desde código fuente con Node.js, dependencias instaladas y FFmpeg en PATH: `$env:SCREEN360_TEST_MINUTES='60'; npx electron test/electron-endurance.cjs`. No ejecutar mientras se usa otra instancia. Pendiente comprobar resultados, no equivale a prueba física. Los límites de memoria y tiempo son criterios del ensayo. La RC4 compilada se conserva como candidato. Se añade activación de publicación RC4 por cambio del flujo de releases, con validación de la ejecución original.
