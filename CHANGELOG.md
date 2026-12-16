# Changelog

## v1.5.8-beta.1 - 2026-12-16

**MHL Music 1.5.8-beta.1 (Salto Automático de Clientes YouTube / Anti-SABR)**

🛠 **Correcciones de Descarga en Android y Desktop**
- **Salto Automático de `player_client` en `yt-dlp`:** Si YouTube activa el experimento *SABR-only* (`Only images are available` / `Requested format is not available`), requiere *PO Token* o devuelve HTTP 403 en un cliente, `YtDlpPlugin` (Android) y `bridge.py` (Desktop) saltan automáticamente por la cadena de clientes (`default` → `android_sdkless` → `android_creator` → `android_vr,tv_simply,web_safari`) antes de abortar la descarga de audio o videoclips.
- **Eliminado Cliente Fijo `android,web` en Android:** Se reemplaza el parámetro estático `--extractor-args youtube:player_client=android,web` que bloqueaba las descargas en dispositivos Android cuando YouTube fuerza SABR.
- **Auto-Actualización Reactiva Ampliada:** Se reconocen los errores SABR, `Requested format is not available`, `Only images are available`, `PO Token` y `n challenge` para disparar la actualización automática reactiva de `yt-dlp` y reintentar la cadena de clientes.
- **Identidad Android:** `versionCode 84`, `versionName 1.5.8-beta.1`, firmado con el certificado oficial de MHL Music y acompañado del manifiesto canónico `MHL-Music-Android.json`.

## v1.5.7 - 2026-12-10

**MHL Music 1.5.7 (7 Idiomas, 13 Temas Renovados, Karaoke Local y Videoclips Opcionales)**

✨ **Nuevas Funciones y Experiencia de Usuario**
- **Soporte Completo en 7 Idiomas (i18n):** Interfaz y traducción de letras disponibles de forma íntegra en **Español, Inglés, Portugués, Francés, Alemán, Italiano y Japonés** (`ES`, `EN`, `PT`, `FR`, `DE`, `IT`, `JA`), con detección automática del idioma del sistema y selector manual.
- **Rediseño Total de los 13 Temas Visuales:** Renovación completa de las 13 paletas con fondos ambientales dedicados (`ThemeBackdrop`), tipografías, radios, brillos y acentos coherentes en toda la interfaz, incluyendo avisos y notificaciones.
- **Ajustes Compactos y Desplegables:** Nueva arquitectura de la pantalla de Ajustes con tarjetas equilibradas y secciones expandibles para navegar rápidamente en Desktop y Android sin saturación visual.
- **Reproducción Local con Modo Karaoke:** Reproduce canciones descargadas directamente desde el reproductor integrado con un visor de letras sincronizadas en tiempo real (`LyricsDrawer`) que realiza desplazamiento automático y permite saltar a cualquier verso con un toque (*tap-to-seek*).
- **Sección de Videoclips Opcional (Opt-In):** Nueva sección de videoclips desactivada por defecto y habilitable desde Ajustes, con descarga en Desktop y Android y elección de calidad (**720p**, **1080p**, **Máxima**) y códec (**AV1** o **H.264**).

🛠 **Correcciones, Estabilidad y Actualizaciones**
- **Auto-Actualización Proactiva de `yt-dlp` cada 14 Días:** Se reduce el intervalo de comprobación proactiva de 30 a 14 días para mantener el extractor al día frente a cambios de YouTube antes de que produzcan errores.
- **Visibilidad de Notificaciones y Overlays:** Ajustes de capas (`z-index`), márgenes de área segura (`--sat` / `--sab`), botón de cierre y estilos adaptados al tema activo en toasts (`Sonner`), banner de actualización (`AppUpdateNotice`) y cajón de letras (`LyricsDrawer`), evitando recortes con barras del sistema o solapamientos.
- **Compatibilidad del Actualizador Desktop con ZIP Portable:** El detector de releases oficiales para Windows ahora reconoce tanto `MHL-Music-Portable-{version}.zip` como el formato alternativo `MHL-Music-{version}-Windows-Portable.zip`.

🛡️ **Seguridad y Contrato de Actualización**
- **Endurecimiento de Bridges y Privacidad:** Correcciones de seguridad en bridges de Desktop y Android y limpieza de rutas locales.
- **Identidad Android:** `versionCode 83`, `versionName 1.5.7`, firmado con el certificado oficial de MHL Music y acompañado del manifiesto canónico `MHL-Music-Android.json`.

## v1.5.6 - 2026-11-28

**MHL Music 1.5.6 (Rendimiento Zero-Base64, Álbumes/Playlists en 1 Clic, Anime por Temporadas y Respaldo Nativo)**

🚀 **Rendimiento y Arquitectura Local**
- **Transferencia Zero-Base64 y Pools Aislados:** El audio se transfiere mediante rutas temporales en disco con pools dedicados para descargas, búsquedas y playlists, pool HTTP keep-alive y scraping paralelo en Desktop y Android.

✨ **Nuevas Funciones**
- **Álbumes y Playlists en 1 Clic:** Soporte para enlaces de Deezer, YouTube / YouTube Music y Spotify Embed con vista previa, deduplicación y descarga por lotes.
- **Modo Anime por Temporadas (Opt-In):** Descubrimiento cronológico de temporadas y resolución de openings/endings con **AnisongDB** como fuente principal y respaldo en **Jikan / AnimeThemes / MAL**.
- **Tres Canales de Actualización y Respaldo Nativo:** Incorporación del canal **Experimental** junto a **Estable** y **Beta**, comprobación automática de actualizaciones en PC y exportación/restauración nativa de ajustes.

🛠 **Correcciones y Contrato Android**
- **Alineación Avanzada de Letras:** Filtrado de timestamps sintéticos y mejor emparejamiento difuso y kana-romaji.
- **Identidad Android:** `versionCode 75`, `versionName 1.5.6`, certificado oficial verificado y manifiesto `MHL-Music-Android.json`.

## v1.5.6-beta.3 - 2026-11-18

**MHL Music 1.5.6-beta.3 (Integración Íntegra de Letras Sincronizadas y Multi-Escritura en M4A/MP3)**

🎵 **Inyección de Letras en Metadatos en Tiempo Real (`©lyr` / `USLT`)**
- **Letras Sincronizadas Nativas:** Las canciones descargadas en formato M4A (y MP3) ahora integran directamente en sus metadatos (átomo `©lyr` en M4A y marco `USLT` en MP3) las letras sincronizadas en tiempo real con timestamps precisos (`[mm:ss.xx]`), permitiendo su lectura y scroll sincronizado en reproductores modernos sin depender de archivos externos.
- **Soporte Completo de Capas y Escrituras de Figuras:** El pipeline respeta rigurosamente los ajustes del usuario, combinando en cada segundo sincronizado: texto original (figuras kanji, kana, hanzi, hangul), romanización (romaji) y traducción, o bien forzando solo caracteres latinos (`lyricsLatinOnly`) según las preferencias guardadas.
- **Identificación de Cliente LRCLIB (Fin de Errores 403):** Se incorporan las cabeceras requeridas `Lrclib-Client` y `X-User-Agent`, evitando bloqueos silenciosos por parte del cortafuegos de LRCLIB.
- **Búsqueda Escalonada con Sanitización:** Se eliminan los fallos por títulos con ruido (`feat`, `remastered`, `official audio`) y tolerancias rígidas de duración, implementando búsqueda difusa en `/api/search` cuando la coincidencia exacta no existe.
- **Scraper Universal para Letras.com:** Reestructuración de `parseLetrasSongPage` y `parseLetrasTranslationPage` para parsear letras y traducciones de canciones estándar (`.cnt-letra`, `.lyric-original`, `<p>` con `<br>`) además de las páginas romanizadas.
- **Proxy Nativo LRCLIB en Desktop:** Nuevo método `lrclib_fetch` en el bridge Python para PyWebView Desktop, asegurando consultas directas sin problemas de CORS ni cabeceras bloqueadas.

🛡️ **Seguridad y Contrato de Actualización**
- **Identidad Android:** `versionCode 69`, `versionName 1.5.6-beta.3`, certificado canónico verificado y sincronización con el manifiesto `MHL-Music-Android.json`.

## v1.5.6-beta.2 - 2026-10-06

**MHL Music 1.5.6-beta.2 (Auto-Update Inteligente de yt-dlp en Desktop y Android)**

⚡ **Auto-Actualización y Auto-Healing de yt-dlp**
- **Detección Reactiva (Auto-Healing Transparente):** Si una búsqueda o descarga de audio falla por cambios de firma de YouTube (HTTP 403, error de extractor, n-sig o "Sign in to confirm you're not a bot"), el motor activa de inmediato una actualización automática de yt-dlp y reintenta la operación de forma transparente sin interrumpir al usuario.
- **Detección Proactiva:** Verificación periódica al arrancar y en Ajustes que actualiza automáticamente el motor si su versión tiene más de 30 días de antigüedad.
- **Blindaje Concurrente (Mutex y Circuit Breaker):** Bloqueo global concurrente que evita carreras y estampidas (*thundering herd*) cuando múltiples descargas fallan en paralelo, junto con un cooldown estricto de 12 horas para prevenir bucles infinitos con pistas geo-bloqueadas o privadas.
- **Aislamiento en Espacio de Usuario (Windows):** `yt-dlp.exe` opera en `%USERPROFILE%\.mhl-music\bin\`, garantizando actualizaciones atómicas sin bloqueos de permisos ni UAC en entornos de instalación restringidos.
- **Paridad de Ajustes en Desktop y Android:** La sección "Motor de Descargas" en Ajustes ahora está activa y sincronizada en ambas plataformas con indicador de estado, versión y botón de actualización manual.

🛡️ **Seguridad y Contrato de Actualización**
- **Identidad Android:** `versionCode 68`, `versionName 1.5.6-beta.2`, certificado canónico verificado y sincronización con el manifiesto `MHL-Music-Android.json`.

## v1.5.6-beta.1 - 2026-09-05

**MHL Music 1.5.6-beta.1 (Paridad Bilingüe Total & Resiliencia de Actualizaciones)**

🛠 **Correcciones y Estabilidad**
- **Actualizador Multiversión Sin Fricción:** Detección de versiones previas en instalaciones de escritorio antiguas que carecían de los métodos modernos del bridge nativo (`get_app_info` / `apply_desktop_update`), ofreciendo fallback inmediato al navegador oficial para descarga directa.
- **Desbloqueo de Archivos en Windows:** El asistente de actualización `update_runner.ps1` ahora cierra de forma limpia procesos secundarios en segundo plano (`yt-dlp.exe`, `ffmpeg.exe`) antes de extraer nuevos binarios, agregando reintentos escalonados y fallback a `robocopy` para evitar errores de archivo bloqueado.
- **Lógica de Comparación SemVer 2.0:** Normalización del orden de precedencia de versiones para tratar pre-releases (`-beta`, `-rc`) con máxima rigurosidad, asegurando que las versiones estables y betas se reconozcan en el orden correcto.

✨ **Experiencia de Usuario e Internacionalización (i18n)**
- **Paridad Bilingüe al 100% (EN / ES):** Localización completa del botón dinámico "Ver más" (`showMore`) en el área de descargas, los avisos de fallback a catálogo de reserva en búsquedas, los avisos de límite de tasa, y la validación de enlaces externos.
- **Diálogos de Ajustes y Notificaciones:** Sustitución de alertas genéricas del navegador por notificaciones estilizadas y traducidas al restaurar o respaldar configuraciones, junto a la localización de badges de rendimiento y formato de audio activo.
- **Servicio en Primer Plano Android:** Las notificaciones nativas de descarga en Android ahora adaptan automáticamente su título y descripción al idioma seleccionado por el usuario.

🛡️ **Seguridad y Contrato de Actualización**
- **Verificación de Identidad Android:** `versionCode 67`, firmado con el certificado oficial de MHL Music y acompañado de su manifiesto canónico `MHL-Music-Android.json`.

## v1.5.5 - 2026-08-23

**MHL Music 1.5.5 (Blindaje de Seguridad y Resiliencia Extrema)**

🛡️ **Mejoras de Seguridad**
- **Sandboxing y Validación de Rutas Reforzada:** El bridge de escritorio ahora valida estrictamente los límites del directorio mediante resolución canónica segura (`relative_to`), permitiendo la organización en subcarpetas de álbumes y artistas mientras bloquea de raíz cualquier intento de *path traversal*.
- **Contratos de Actualización Tipados al 100%:** Se erradicaron los castings inseguros (`any`) en el subsistema del actualizador Desktop, garantizando la verificación rígida de la API interna de PyWebView.
- **Saneamiento Determinista de Consultas:** Se reemplazaron expresiones regulares potencialmente problemáticas por un filtrado estricto basado en códigos de caracteres ASCII, blindando la barra de búsqueda contra inyecciones y caracteres de control invisibles.

🚀 **Rendimiento y Prevención de Fugas**
- **Ciclo de Vida Limpio en Descargas Android:** Se implementó una bandera de estado activo que asegura la desuscripción y liberación inmediata de los listeners de progreso nativo (`addDownloadProgressListener`), evitando handles huérfanos o acumulación en segundo plano.
- **Memoización Optimizada de Hooks:** Se envolvieron las funciones de verificación de descargas en `useCallback` sincronizado con las dependencias del ciclo de vida de React, previniendo re-renderizados innecesarios en la pantalla de búsqueda.

🛠 **Correcciones y Estabilidad**
- **Entorno de Pruebas Desktop Aislado:** Configuración de `pytest.ini` con basetemp local en Windows, eliminando fallos y bloqueos de permisos en directorios temporales compartidos del sistema.
- **Suite de Pruebas al 100% Verde:** Verificación exhaustiva superada con 246 pruebas Vitest, 49 pruebas Pytest Desktop y 5 pruebas del contrato de actualización Android.

## v1.4.9 - 2026-08-20

**MHL Music 1.4.9 (Estabilidad Extrema y Sandboxing)**

🚀 **Rendimiento Extremo**
- **Descargas Ultra Ligeras (Cero RAM):** Rediseño completo de la vía de descarga de audio para escribirse directamente al disco local en lugar de pasar por RAM en formato Base64. Las descargas masivas (mixes de más de 1 hora) ya no causan cierres inesperados de la aplicación.
- **Adiós a los Congelamientos (CPU):** Se añadió un semáforo interno para limitar las descargas concurrentes en segundo plano a un máximo de 2. La interfaz ahora indica correctamente el estado "En cola..." para el resto de las descargas, evitando sobrecargar el CPU del dispositivo.

🛠 **Correcciones y Estabilidad**
- **Historial de Descargas sin Corrupción:** Se corrigió un problema crítico donde descargar cientos de canciones provocaba que la aplicación superara la cuota de memoria local (LocalStorage), corrompiendo los ajustes del usuario. Ahora el historial trunca inteligentemente a las últimas 100 canciones.
- **Collapsible Downloads:** La interfaz de descargas fue rediseñada para poder colapsar los elementos completados, manteniendo una vista limpia, y agregando un botón de reintento.
- **YouTube Music Fallback (SABR):** Hotfix de extracción de audio fallback a `/bestaudio/best` para evadir el experimento SABR que bloqueaba yt-dlp.

🛡️ **Mejoras de Seguridad**
- **Protección de Archivos Locales (Sandboxing):** Aplicado un bloqueo estricto de Path Traversal en la versión de Escritorio. La aplicación ahora tiene prohibido por completo leer, escribir o crear archivos fuera de la carpeta designada de `MHL Music`.

🌐 **Red y Conectividad**
- **Resiliencia Automática (Plan B):** Añadido fallback transparente a la API de iTunes en caso de que la búsqueda principal mediante Deezer arroje un error o rate limit (429/403). La UI notifica sutilmente al usuario sobre la búsqueda en el catálogo de respaldo para evitar confusión.

## v1.4.8-beta.6 - 2026-08-17

- Rediseñada la "Artist Discovery" para ser mucho más sutil y elegante, usando un formato de píldoras ("pills") que reduce la sobrecarga visual y encaja mejor en el tema LUXURY DARK.
- Optimizadas drásticamente las animaciones pesadas y desenfoques (`blur`) mediante aceleración por hardware (`transform-gpu` / `translateZ`) para prevenir tirones y lag en el scroll de Android.
- Aumentada la superficie táctil (touch target) de los botones de "Reproducir" y "Descargar" en la lista móvil a un mínimo accesible de 44x44px.
- Mejorado el rendimiento de `BottomPlayer` eliminando las transiciones de `width` en favor de `scaleX`, lo cual erradica por completo los costosos repintados del layout (reflows) durante la reproducción continua a 60 FPS.
- Añadida transición suave al redimensionamiento del hero ("MHL Music") al momento de realizar búsquedas, evitando cortes abruptos.
- `versionCode` actualizado para reflejar la versión `1.4.8-beta.6`.

## v1.4.8-beta.5 - 2026-07-28

- Renovada la pantalla principal con una composición más expresiva sin perder
  el estilo oscuro, limpio y ligero de MHL Music.
- La colección de descubrimiento crece hasta 336 artistas repartidos en 18
  géneros, con 12 sugerencias visibles y rotación manual.
- Las nuevas tandas evitan los 36 artistas mostrados recientemente y equilibran
  afinidad con los géneros escuchados y exploración global.
- Incorporadas 24 paletas cromáticas con resolución de colisiones para que los
  12 artistas visibles no repitan color principal ni secundario.
- Añadidos tests de diversidad, deduplicación, rotación y estabilidad visual.
- `versionCode` incrementado a `31` y versión alineada en frontend, Android y
  Desktop.

## v1.4.8-beta.4 - 2026-07-28

- La primera Song de YouTube Music pasa a ser la opción principal salvo que
  exista una contradicción demostrable de versión o edición.
- Los resultados semánticamente equivalentes se colapsan, conservando por
  separado variantes reales como colaboradores, Radio Edit, Extended, THE
  FIRST TAKE, directo, remix, acústica o remaster.
- La resolución automática y el selector inicial usan búsquedas ligeras; el
  enriquecimiento y YouTube general quedan bajo `Buscar más opciones`.
- Retiradas del flujo activo las rutas Web/Railway, el modo mantenimiento y
  APIs sin consumidores de los bridges Desktop y Android.
- Eliminadas tres dependencias y varias utilidades de interfaz sin uso,
  conservando `kuromoji` para la romanización japonesa.
- `versionCode` incrementado a `30` y versión alineada en frontend, Android y
  Desktop.

## v1.4.8-beta.3 - 2026-07-23

- Simplificado el selector: la primera Song de YouTube Music se usa directamente
  cuando no hay contradicciones y el picker aparece solo ante versiones,
  colaboraciones o ediciones realmente ambiguas.
- Eliminados los porcentajes sintéticos y sustituidos por estados públicos
  `Principal`, `Elegir versión` y `Otra versión`.
- Corregida la distinción entre Radio Edit, Extended, remix, acústica, remaster,
  cambios de velocidad y colaboradores `feat./with`.
- Android vuelve a enriquecer los candidatos profundos con artista, duración,
  canal e ISRC, conservando además todos los artistas estructurados.
- El LRC genera una sola entrada por timestamp, completa romaji japonés/coreano
  por línea y evita duplicar la misma letra sincronizada entre ID3 y sidecar.
- La escritura de metadatos limita la espera de portada, usa una conversión
  Base64 eficiente y expone un timeout tipado al guardar en MediaStore.
- `versionCode` incrementado a `29` y versión alineada en frontend, Android y
  Desktop.

## v1.4.7-beta.5 - 2026-06-20

- Optimizado el selector de candidatos en Android con una primera búsqueda
  amplia y única (`ytsearch12`) para reducir esperas antes de elegir canción.
- Añadida búsqueda manual de más opciones en Android; las queries extra se
  ejecutan en paralelo desde el plugin nativo, no en cola por Capacitor.
- Un candidato no oficial puede mostrarse como coincidencia azul muy alta si
  título, artista y duración son fiables; el verde queda como señal extra de
  fuente oficial.
- La inicialización Android de yt-dlp ya no intenta actualizar el binario en el
  camino crítico; la actualización sigue disponible desde Ajustes.
- `versionCode` incrementado a `25` y versión alineada en frontend, Android y
  Desktop.

## v1.4.7-beta.4 - 2026-06-15

- Corregida la extracción de romanización desde letras.com usando el HTML real
  actual, incluyendo spans anidados y `class = "romanization"`.
- Añadida la opción "Solo letras latinas / romaji" para ocultar kanji, kana,
  hangul o hanzi y guardar la romanización como letra principal.
- Desktop obtiene letras.com mediante el bridge Python para evitar bloqueos del
  WebView y se cachean resultados positivos durante la sesión.
- La combinación con LRCLIB alinea timestamps por texto cuando hay intros o
  líneas extra, en vez de asumir el mismo índice.

## v1.4.7-beta.3 - 2026-06-15

- Alineada la documentación con el alcance real Desktop + Android y archivados
  los handoffs y convenios del backend legado.
- Retiradas las opciones incompletas de descarga solo por Wi-Fi y los controles
  multimedia de pista siguiente/anterior; se conservan la cola interna de
  descargas, reproducción, pausa, seek, volumen y metadatos.
- Eliminados los restos PWA, la pantalla de playlists sin uso, el escaneo de
  biblioteca Desktop y dependencias frontend huérfanas.
- El contrato de release ahora valida también la versión del bridge Desktop.
- Android verifica el asset `yt-dlp` durante el build y CI ejecuta sus tests
  nativos.
- Activadas las comprobaciones TypeScript de símbolos no usados y actualizadas
  dependencias compatibles sin cambios mayores.

## v1.4.7-beta.2 - 2026-06-14

- Corregida la lectura nativa de tamaños, versiones y timestamps enviados por Capacitor al descargar e instalar actualizaciones.
- Unificado `FileProvider` para que el instalador Android pueda leer el APK validado sin errores de autoridad.

## v1.4.7-beta.1 - 2026-06-14

- Corregido el canal beta para aceptar inmediatamente la release más reciente, sea estable o prerelease.
- Mejorada la detección de letras en español y eliminadas capas duplicadas entre original, romanización y traducción.

## v1.4.6 - 2026-06-14

- Eliminada la biblioteca local, su navegación, estado, plugin Android y dependencia de selección de archivos.
- Las descargas quedan fijadas a MP3 con la calidad máxima de yt-dlp; formato y calidad dejan de ser ajustes.
- El updater usa una sola acción para comprobar, descargar, validar y abrir el instalador.
- El canal estable conserva siete días de maduración; los prereleases beta son elegibles desde su publicación.

## v1.4.5 - 2026-06-13

### Anime

- Los títulos y artistas de AnimeThemes se usan como identidad canónica de la canción, conservando el anime como álbum y su portada.
- YouTube selecciona la canción completa; el audio TV-size de AnimeThemes queda como fallback explícito.
- Eliminado el fallback ambiguo al primer resultado y mantenidos los temas sin audio curado para búsquedas en YouTube.

### Desktop

- Corregida la transferencia de audio Base64, la búsqueda/scoring Python y la escritura segura dentro de la carpeta configurada.
- Las descargas ya no se marcan como completadas si falla la escritura.
- AAC queda deshabilitado mientras el pipeline de metadatos solo sea compatible con MP3.

### Android y frontend

- Restauradas la cola atómica y la restauración de archivos reales.
- Restaurado el periodo obligatorio de maduración de siete días y restringido el canal beta a prereleases.
- Bloqueados downgrades, restringido FileProvider y corregidos los contratos TypeScript del updater.
- `versionCode` incrementado a `19` con el paquete y certificado oficiales.

### Verificación

- Lint, TypeScript, tests frontend, Desktop y Android, builds de producción y contratos de release superados.
- ZIP portable y APK firmada verificados antes de publicar.

## v1.4.4 - 2026-06-13

### 📱 Android

- Corregida la apertura del instalador del sistema en móviles que no aceptaban la acción genérica usada por versiones anteriores.
- El APK descargado se comparte con el instalador mediante un permiso de lectura explícito y compatible con distintos fabricantes.
- Al volver de autorizar "Instalar aplicaciones desconocidas", MHL Music comprueba el permiso y reanuda la instalación automáticamente.
- Si el instalador del sistema no está disponible, la aplicación muestra un error concreto en vez de quedar bloqueada.
- `versionCode` incrementado a `18` y certificado oficial conservado.

### ✅ Verificación

- Tests frontend, lint, build de producción y tests Android superados.
- Actualización firmada desde 1.4.3 verificada conservando paquete y certificado.

## v1.4.3 - 2026-06-13

### 💻 Desktop

- Corregida la pantalla negra causada por una dependencia circular entre el store y la API de descargas.
- Corregido el acceso a una función de búsquedas recientes antes de inicializarla, que impedía montar la pantalla de búsqueda.
- El ajuste de búsqueda anime se pasa explícitamente al ranking, caché y descarga sin acoplar la API al estado global.
- El empaquetado ahora solo supera el smoke test cuando React confirma que la interfaz terminó de montar.

### 📱 Android

- La consulta del manifiesto de actualización usa HTTP nativo de Capacitor para evitar el bloqueo CORS de los assets de GitHub Releases.
- Eliminado el service worker legado que podía mezclar `index.html` y chunks JavaScript de versiones distintas tras actualizar.
- Cada `versionCode` limpia una vez los caches PWA antiguos antes de cargar la interfaz nueva.
- Una release remota anterior se muestra como aplicación actualizada, no como un fallo de downgrade.
- Ajustes vuelve a consultar la identidad nativa si el estado persistido no contiene la versión instalada.
- Ajustes muestra el código y detalle real cuando una comprobación o instalación falla.
- `versionCode` incrementado a `17` y certificado oficial conservado.

### ✅ Verificación

- Tests frontend, lint, build de producción y tests Desktop superados.
- Portable Windows construido con Python 3.12 y apertura real verificada.
- APK release firmada verificada en instalación limpia y actualización conservando datos.
- Flujo anime Android verificado con AniList, AnimeThemes y descarga directa completada.

## v1.4.2 - 2026-06-11

### 🎌 Búsqueda de anime (OP/ED)

- Nueva sección "Búsqueda" en Ajustes (toggle **off** por defecto) que activa el modo anime en SearchPage.
- Cuando la query matchea heurísticas anime (palabras como "anime", "opening", "ending", o termina en `OP 1`, `ED 2`, etc.), SearchPage muestra tarjetas de anime con cover, título, año, tipo y episodios.
- Click en una tarjeta lista los OP/ED obtenidos desde AnimeThemes.
- Click en un tema descarga el audio directo de AnimeThemes; si no está disponible, usa YouTube mediante el selector de candidatos existente.
- i18n completo en `es` y `en` (`animeModeActive`, `animeToggleTitle`, `animeThemesDownload`, etc.).
- Desktop (pywebview): nuevos métodos `bridge.anime_search` y `bridge.anime_get_themes` que llaman directo a AniList y animethemes.moe desde Python (sin backend). Respuesta en camelCase para coincidir con la interface TS.

### 📐 Arquitectura

- Alcance del proyecto actualizado: **solo Desktop (pywebview) + Android (Capacitor)**. La web/PWA está fuera de scope — la IP del servidor de Google rechaza el tráfico de yt-dlp. `AGENTS.md` y `TECH_DESIGN.md` documentan el cambio.
- Backend FastAPI `services/ytdlp-service/` queda como código legacy — no se despliega, no se verifica en releases.

### 🔧 Compatibilidad

- `versionCode` incrementado a `16`.
- Esta es la primera release estable tras 1.4.1 (que rompió la cuarentena de 7 días de 1.4.0). Desde esta release, las versiones estables futuras son inmediatas.

## v1.4.1 - 2026-06-10

### 📱 Canales de actualización

- El canal estable ofrece inmediatamente la última release pública.
- Nuevo canal **Beta tester** opcional para recibir prereleases oficiales.
- El canal elegido queda guardado y se comprueba al cambiarlo.
- Ajustes muestra el canal activo y la versión remota detectada.
- Se mantienen SHA-256, package, versión, certificado, bloqueo de downgrade y reconsulta antes de instalar.
- Las versiones intermedias no se descargan: cada canal resuelve únicamente su candidato más reciente.

### 🔧 Compatibilidad

- Los APK beta admiten versiones como `1.4.2-beta.1`.
- `versionCode` incrementado a `15`.
- La actualización desde `1.4.0` requiere instalar `1.4.1` manualmente o esperar la cuarentena que ya estaba compilada en `1.4.0`. Desde `1.4.1`, las siguientes versiones estables son inmediatas.

## v1.4.0 - 2026-06-10

### 📱 Auto-update Android

- Detección automática de nuevas versiones publicadas únicamente en `ParaSyteTwo/music-mhl`.
- Comprobación manual desde Ajustes y comprobación no bloqueante cada 24 horas.
- Identidad de compilación mediante `versionCode`, `versionName` y SHA-256 del APK.
- Periodo de seguridad estable de siete días desde el último cambio del asset APK.
- La hora confiable de GitHub impide acortar la espera modificando el reloj del dispositivo.
- Descarga privada con progreso, cancelación y prevención de descargas duplicadas.
- Validación de digest, paquete `com.mhl.music`, versión y certificado firmante.
- Reconsulta de GitHub antes de descargar y antes de instalar.
- Instalación asistida mediante el instalador del sistema y permiso de fuente desconocida.
- Compatibilidad de firma para Android API 24-27 y API 28+.

### 🔍 Selector de candidatos

- Nueva presentación visual para coincidencias exactas, muy altas, revisables y alternativas.
- Porcentaje, etiquetas y explicación individual basados en canal, versión y duración.
- Avisos claros para covers, directos, remixes, instrumentales, videos con letras y duraciones incorrectas.
- Los visualizers y videos musicales dejan de mostrarse como coincidencia exacta.

### 🔒 Release y firma

- Credenciales de firma eliminadas de la configuración versionada.
- Verificación obligatoria del certificado release antes de compilar.
- Generación automática de `MHL-Music-Android.json`.
- Validación contractual del APK antes de preparar los assets de GitHub.

### ✅ Verificación

- Pruebas unitarias del parser de releases, política de seguridad, bridge, store, UI y contrato de publicación.
- TypeScript, ESLint, build de producción y compilación Android debug/release superados.
- Certificado Android preservado sin rotación de clave.

## v1.3.5 - 2026-06-09

### 💻 Windows Desktop

- Aplicación portable autocontenida con `yt-dlp.exe`, `ffmpeg.exe`, entorno Python y pywebview incluidos.
- Búsqueda directa en Deezer y descargas locales sin utilizar el backend de Fly.io.
- Marco nativo de Windows y ventanas de comandos ocultas durante las descargas.

### 🌐 English Update

- Interfaz completa en español e inglés con detección del idioma del dispositivo y selección manual.
- Modos de idioma `Sistema`, `Español` e `Inglés`.
- Descargas, Búsqueda, Ajustes, reproductor, avisos, estados y acciones respetan el idioma seleccionado.
- Migración automática de la preferencia de idioma anterior.

### 🎤 Letras sincronizadas multicapa

- Capas sincronizadas de letra original, romanizada y traducida.
- Archivos `.lrc` opcionales guardados junto a los MP3 descargados.
- La traducción se omite cuando el idioma original ya coincide con el idioma de destino.

### 📱 Android

- Detección de reproductores externos y reproductor predeterminado configurable.
- La reproducción comienza en `00:00` al abrir canciones externamente.
- Fases de descarga, velocidad y tiempo estimado en directo.
- Búsqueda adaptativa de candidatos con entre dos y cuatro trabajadores.

### 🔍 Búsqueda y picker de candidatos

- Caché de búsqueda, reutilización de peticiones en curso, debounce y protección contra respuestas antiguas.
- El precalentado del picker reutiliza la petición iniciada con el primer toque.
- Un máximo de tres candidatos únicos ordenados por calidad.
- Clasificación basada en título, artista, álbum, canal oficial, duración e ISRC cuando está disponible.
- Porcentaje, estado, etiquetas y explicación individual para cada candidato.
- Colores semánticos: lima para coincidencia exacta, cian para muy alta, ámbar para revisar y rojo suave para versiones alternativas.
- Los visualizers y videos de letras ya no aparecen como coincidencia exacta solo por ocupar la primera posición.
- Penalizaciones mayores para covers, directos, remixes, versiones alteradas, instrumentales, videos musicales y duraciones incorrectas.
- Las consultas adicionales solo se ejecutan cuando el resultado principal no tiene confianza suficiente.
- Animaciones reducidas y carga diferida de portadas en dispositivos modestos.

### ⚡ Rendimiento de descargas

- Audio, metadatos y letras comienzan en paralelo.
- Windows y Android ya no esperan tres segundos entre descargas en cola.
- Web/PWA conserva una pausa protectora para la infraestructura remota compartida.
- La concurrencia de descargas se mantiene limitada a dos.

### ✅ Verificación

- Pruebas frontend del ranking, caché, concurrencia y presentación visual superadas.
- Pruebas Python de candidatos, puntuación y empaquetado Desktop superadas.
- TypeScript, lint, PWA, compilación Android release y portable de Windows superados.

## v1.2.3 - 2026-03-31

### Fixed

- Fixed an issue that could create duplicate files when downloading tracks.

### Improved

- Improved metadata extraction and writing with more fields and greater accuracy.

### Optimized

- Reduced CPU and memory usage during download and processing.

### Notes

- Android and Web builds were updated with the metadata and performance fixes.

## v1.1.0 - 2026-03-29

### Added

- Candidate picker before downloading so the user can choose the exact YouTube result.
- Download modes for `Original`, `Cover`, and `Live`.
- Direct `videoId` override support in Web and native download flows.
- Backend candidate lookup endpoint and broker fallback logic for better resilience.

### Changed

- Web downloads no longer depend on guessing a single result before user confirmation.
- Candidate search prefers official audio by default and separates alternate versions more clearly.
- Error handling surfaces backend messages instead of showing only a generic failure.

### Fixed

- Improved selection for songs where the first automatic YouTube match was incorrect.
- Reduced failures when the external download service does not expose the newest candidate endpoint.

### Notes

- Android was aligned to version `1.1.0`.
- The Supabase `yt-stream` function was redeployed for this release.
