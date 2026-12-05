# Tostador QR Store Release Readiness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Preparar Tostador QR para pruebas beta y revisión de publicación en Apple App Store y Google Play, sin enviar ni publicar una versión sin aprobación expresa del usuario.

**Architecture:** Mantener Expo Router, React Native y almacenamiento de datos local. Separar configuración reproducible de builds, verificación de privacidad y permisos, QA nativa, materiales de tienda y trámites de consola. Usar Expo EAS para crear los binarios firmados; las cuentas, credenciales, metadatos legales y el envío final pertenecen al usuario en los portales de las tiendas.

**Tech Stack:** Expo SDK 58, Expo Router, React Native 0.88, TypeScript, NativeWind, AsyncStorage, Expo Print/Document Picker/File System/Sharing y EAS Build/Submit.

**Spec:** `/home/ubuntu/tostadorqr/TODO.md` y la solicitud aprobada de preparar la aplicación móvil Tostador QR para publicación en iOS y Android. El alcance conservado del MVP incluye inventario, recetas, ventas, mermas, cotizaciones, historial, etiquetas QR imprimibles y respaldos JSON únicamente locales.

## Global Constraints

- Mantener los datos de cocina en el dispositivo; no añadir sincronización, caja/POS, escaneo de cámara ni analítica sin una nueva decisión del propietario.
- Conservar el identificador iOS y el package Android ya registrados en `app.config.ts`; un cambio posterior puede crear una app distinta en cada tienda.
- Mantener los permisos mínimos: el QR del MVP no usa cámara; verificar el uso real antes de conservar permisos/plugins de micrófono, audio, vídeo o notificaciones.
- Para nuevas aplicaciones y actualizaciones móviles de Google Play, validar que el binario de producción apunte a Android 16/API 36 o superior según el requisito vigente desde el 31 de agosto de 2026: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en
- Generar AAB para Google Play e IPA para App Store Connect mediante builds de producción firmados; no tratar la exportación web ni Expo Go como build de tienda.
- No poner credenciales de tiendas, claves de firma, datos personales ni secretos en Git o en el chat. Usar el flujo seguro de credenciales del Dashboard/EAS.
- No completar declaraciones legales con supuestos. El usuario revisará y aprobará la política de privacidad y los datos de titular/contacto antes de ingresarlos a las tiendas.
- No subir una versión a revisión ni liberarla a producción hasta que el usuario apruebe explícitamente ese envío.

## Review Focus

- Un respaldo JSON válido debe exportarse e importarse en iOS y Android sin perder ingredientes, recetas, movimientos ni ventas; un archivo malformado o de versión incompatible debe rechazarse sin alterar el estado actual. Añadir/priorizar prueba de dominio y reproducir la matriz manual de ambos sistemas.
- Una venta que excede el stock debe seguir bloqueada en interfaz nativa y no crear venta ni movimientos; verificar en QA física además de las pruebas de dominio existentes.
- La impresión de etiquetas QR debe abrir el diálogo o flujo de compartir disponible en cada sistema operativo y conservar el identificador interno en el QR; no depender de cámara ni de hardware de escaneo.
- Ningún dato de inventario/ventas debe transmitirse fuera del dispositivo; auditar llamadas de red y dependencias integradas, y comprobar que no se introduce telemetría en el release.
- El manifiesto final no debe solicitar permisos que no correspondan a una función del MVP; generar los manifiestos Android/iOS y compararlos con la lista de funciones/permisos aprobada.

---

## Mapa de archivos y responsabilidades

- `app.config.ts`: identidad, permisos, configuración nativa y plugins Expo.
- `eas.json` (nuevo): perfiles reproducibles de build interno y producción, con numeración de versiones administrada de forma segura.
- `app/(tabs)/more.tsx` y `components/tostador/backup-section.tsx`: avisos, acceso a privacidad/soporte y respaldos locales.
- `lib/tostador/` y `lib/tostador/domain.test.ts`: reglas locales y regresiones de inventario, ventas, mermas e importación.
- `docs/release/privacy-facts.md` (nuevo): inventario verificado de datos, almacenamiento, transferencia, SDK y permisos para redactar las declaraciones.
- `docs/release/device-test-matrix.md` (nuevo): casos repetibles para los teléfonos físicos y resultado/evidencia por sistema.
- `docs/release/store-listing-es-MX.md` (nuevo): textos, capturas requeridas, enlaces y checklist de metadatos para las consolas.
- `app/privacy.tsx` (nuevo, si la revisión confirma que hace falta una pantalla dedicada): explicación breve en la aplicación y enlace a la política pública aprobada.
- Sitio público indicado por el usuario (fuera de este repositorio): hospedar la política de privacidad y un contacto/URL de soporte bajo HTTPS.

### Task 1: Auditar identidad, SDK, permisos y configuración de builds

**Files:**
- Modify: `app.config.ts`
- Create: `eas.json`
- Create: `docs/release/release-baseline.md`

**Interfaces:**
- Consumes: identidad actual de `app.config.ts`, dependencias de `package.json` y alcance descrito en `TODO.md`.
- Produces: perfiles internos/producción y una lista de permisos, identificadores y versión Android/iOS que las tareas de QA y tienda usarán.

- [ ] **Step 1: Registrar la línea base de identidad y estado de SDK**

  Guardar el nombre visible, `bundleIdentifier`, `android.package`, `version`, `minSdkVersion` y versiones Expo/React Native en `docs/release/release-baseline.md`. Confirmar que no se cambien los identificadores durante la preparación.

- [ ] **Step 2: Auditar el uso de plugins y permisos antes de modificar configuración**

  Buscar llamadas reales a cámara, micrófono, audio, vídeo, notificaciones y ubicación; contrastar cada una con el MVP. Quitar permisos/plugins sin uso confirmado y mantener los que sí sostienen imprimir/compartir archivos.

- [ ] **Step 3: Escribir perfiles EAS de prueba y producción en `eas.json`**

  Definir build interno instalable para QA y build `production` para las tiendas. Usar numeración de versión no reutilizable y mantener las credenciales fuera de los perfiles versionados.

- [ ] **Step 4: Comprobar el target real de Android en la configuración de prebuild**

  Ejecutar `npx expo config --type prebuild` y generar/inspeccionar la configuración nativa mediante el flujo de build. El manifiesto de release debe declarar `targetSdkVersion >= 36`; si no, ajustar la configuración Expo compatible con SDK 58 y repetir la comprobación. No confundir `minSdkVersion: 24` con el target requerido.

- [ ] **Step 5: Validar configuración y código**

  Ejecutar `npx expo install --check`, `npx expo-doctor@latest`, `pnpm lint`, `pnpm check` y `pnpm test`. Resultado esperado: sin incompatibilidades de SDK ni errores; cualquier permiso declarado debe tener una función documentada.

### Task 2: Verificar privacidad y soporte

**Files:**
- Create: `docs/release/privacy-facts.md`
- Modify: `app/(tabs)/more.tsx`
- Create: `app/privacy.tsx` si se requiere una vista integrada separada.
- External: página de política de privacidad y página/contacto de soporte bajo URL HTTPS que el usuario proporcione o apruebe.

**Interfaces:**
- Consumes: configuración aprobada de Task 1 y funciones locales en `lib/tostador/`.
- Produces: hechos verificables para las declaraciones Apple/Google, contenido de privacidad mostrado en la aplicación y URL pública que se ingresará en las tiendas.

- [ ] **Step 1: Inventariar los datos y todos los puntos de transferencia**

  Inspeccionar almacenamiento, importación/exportación, dependencias y llamadas de red. Documentar por categoría qué información existe, dónde permanece, si algún tercero la recibe, retención, propósito y permisos.

- [ ] **Step 2: Redactar y obtener aprobación de la política**

  Escribir el borrador en español a partir de los hechos del inventario, incluyendo datos de cocina locales, exportaciones iniciadas por el usuario, servicios/SDK realmente usados, contacto del responsable y procedimiento de consulta/eliminación cuando aplique. No afirmar que no existe recopilación hasta cerrar la auditoría y obtener aprobación del usuario.

- [ ] **Step 3: Publicar una URL estable y enlazarla desde la app**

  Hospedar la política en una página HTML pública, estándar, editable solo por el titular, mundialmente accesible y con HTTPS; enlazarla desde “Más”/privacidad en la app. La URL de tienda y el enlace dentro de Google Play deben apuntar a la política aprobada.

- [ ] **Step 4: Validar el flujo de privacidad**

  Probar que el enlace abre, que funciona sin cuenta ni restricción geográfica, y que la pantalla explica correctamente el almacenamiento local y la ausencia o presencia real de transferencias. Criterio: mismo contenido aprobado dentro de la app y en el sitio público.

### Task 3: Completar QA nativa y prueba beta

**Files:**
- Create: `docs/release/device-test-matrix.md`
- Modify: `lib/tostador/domain.test.ts` si la cobertura de regresión lo requiere.
- Modify: `app/(tabs)/*.tsx` y `components/tostador/*` solo ante defectos reproducibles.

**Interfaces:**
- Consumes: build interno firmado de Task 1 y fixtures del MVP definidos en `lib/tostador/seed.ts`.
- Produces: resultados firmados por versión/dispositivo y una lista de defectos corregidos antes de redactar o enviar fichas.

- [ ] **Step 1: Escribir la matriz de aceptación para iOS y Android**

  Incluir arranque/primera ejecución, navegación y safe areas, persistencia tras forzar cierre, ingredientes y ajustes, venta con stock suficiente/insuficiente, merma, historial, cambio/restauración de demo, backup válido/inválido, impresión/compartir etiquetas, texto grande, modo claro/oscuro y uso sin conexión.

- [ ] **Step 2: Crear un build interno e instalarlo en al menos un teléfono iOS y uno Android**

  Ejecutar desde el flujo de builds de Expo/WebDev, guardar número de build y modelo/OS de cada dispositivo; no usar solo el Web Preview como evidencia nativa.

- [ ] **Step 3: Ejecutar los casos manuales y corregir cada bloqueo**

  Registrar pasos, resultado y captura/log no sensible. Probar en particular que los datos sobreviven a reinicio, las ventas insuficientes no mutan estado y las etiquetas se imprimen/comparten con contenido QR correcto.

- [ ] **Step 4: Repetir checks automatizados después de las correcciones**

  Ejecutar `pnpm lint`, `pnpm check` y `pnpm test`; añadir pruebas para defectos funcionales reproducidos. Criterio: todos los checks pasan y no quedan bloqueos de P0/P1 en la matriz.

- [ ] **Step 5: Recibir feedback beta y decidir el alcance de salida**

  Distribuir builds de prueba a un grupo representativo y registrar feedback. Para cuentas personales nuevas de Google Play creadas después del 13 de noviembre de 2023, confirmar la ruta aplicable: prueba cerrada con al menos 12 testers activos durante 14 días consecutivos y solicitud de acceso a producción según Play Console. Fuente: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en

### Task 4: Preparar listing y declaraciones de tienda

**Files:**
- Create: `docs/release/store-listing-es-MX.md`
- Create: `assets/store-listing/` con capturas finales de dispositivos y recursos específicos que solicite cada consola.

**Interfaces:**
- Consumes: política aprobada de Task 2, feedback de Task 3 y decisiones del usuario sobre nombre de vendedor, territorios, precio, edad objetivo y contacto.
- Produces: paquete de listing listo para copiar a App Store Connect y Google Play Console, sin datos declarados contradictorios.

- [ ] **Step 1: Obtener del usuario los datos de titular y distribución**

  Confirmar entidad/nombre visible del vendedor, correo público de soporte, URL de soporte, URL de privacidad, países/idiomas de distribución, modelo gratuito/de pago, edad/usuarios previstos, presencia de anuncios y fecha/versión de salida.

- [ ] **Step 2: Escribir la ficha de tienda en español de México**

  Preparar título, subtítulo/descripción corta, descripción larga, palabras clave/categoría, texto de actualización y guía de capturas con funciones reales y límites del MVP. No prometer sincronización, caja/POS, escaneo por cámara ni capacidades que no existen.

- [ ] **Step 3: Obtener capturas y validar legibilidad**

  Capturar pantallas limpias de la versión candidata en teléfonos, sin datos sensibles; verificar recorte, tipografía y consistencia de marca. Preparar los tamaños requeridos por cada tienda y confirmar si se mantendrá el soporte de iPad declarado.

- [ ] **Step 4: Completar las declaraciones de cada consola con los hechos aprobados**

  Apple: detalles de privacidad, clasificación de edad, cumplimiento/exportación y derechos del contenido. Google Play: Data safety, política, anuncios, acceso de revisores, audiencia objetivo, clasificación de contenido, permisos sensibles y target API. No marcar permisos/datos no auditados.

- [ ] **Step 5: Revisar consistencia entre aplicación, ficha y política**

  Comparar cada afirmación de la ficha/declaración con la app, inventario de datos, permisos y build. Resultado esperado: URLs activas, texto sin promesas falsas y respuestas concordantes entre las dos tiendas.

### Task 5: Crear builds de tienda y completar el envío aprobado

**Files:**
- Modify: `eas.json` solo si la prueba de Task 1 evidencia un requisito faltante.
- Create: `docs/release/submission-record.md` para versión, hashes/IDs de build, track, fechas y resultado de revisión.

**Interfaces:**
- Consumes: QA aprobado de Task 3 y listing/declaraciones listas de Task 4.
- Produces: AAB/IPA firmados y subidos a los tracks de prueba o a las consolas de producción, más el estado verificable de revisión/publicación.

- [ ] **Step 1: Confirmar cuentas y contratos de desarrollador**

  El usuario crea/valida sus cuentas de Apple Developer Program y Google Play Console, registra el titular/legal entity, acepta contratos y habilita la forma segura de firma. No pedir contraseñas ni credenciales por chat.

- [ ] **Step 2: Generar builds de producción y verificar binarios**

  Crear AAB Android y IPA iOS con los identificadores existentes, numeración única y firma de distribución. Revisar en los detalles del build que versión, permisos, target API, splash e iconos correspondan a la candidata probada.

- [ ] **Step 3: Subir primero a pistas de prueba y validar procesamiento**

  Subir AAB al canal de prueba elegido y IPA a TestFlight/App Store Connect. Verificar que la consola procese los binarios sin errores, ejecutar instalación final y comprobar que build y metadata coinciden.

- [ ] **Step 4: Preparar instrucciones de revisión y último checklist**

  Añadir notas para revisores: app local/offline, datos de prueba, ruta de navegación a ventas/mermas/backups y que QR se imprime sin escaneo con cámara. Confirmar que no hay login ni pasos inaccesibles que requieran credenciales del usuario.

- [ ] **Step 5: Detenerse para autorización explícita de envío**

  Mostrar al usuario el nombre de la versión, los binarios, las plataformas y la visibilidad/track que se enviará. Solo después de su aprobación explícita, enviar a revisión de Apple y/o iniciar la liberación de Google Play; registrar el resultado de cada consola y atender rechazos sin repetir envíos a ciegas.

## Estado de avance verificado — 5 de diciembre de 2026

- **Tarea 1 — parcial:** configuraciones EAS QA/producción creadas y JSON válido; dependencias Expo alineadas; Expo Doctor 20/20, lint y TypeScript pasan, 31 pruebas pasan y 1 permanece omitida. `targetSdkVersion: 36` quedó explícito y un prebuild temporal lo confirmó en Gradle; aún falta inspeccionar el manifiesto fusionado de un AAB candidato. Se quitaron dependencias/plugins de audio, vídeo y notificaciones no usados; quedan permisos Android de almacenamiento, sistema y vibración por revisar en el binario final.
- **Tarea 2 — auditoría estática:** `docs/release/privacy-facts.md` documenta flujos de datos, almacenamiento, OAuth/API y límites de evidencia. No se redactó política legal final ni se recibió contacto/URL aprobada; queda pendiente la auditoría del binario/servicios.
- **Tarea 3 — preparación documental:** la matriz física D-01–D-15 está lista para ejecutar; no hay builds internos ni pruebas registradas en iPhone/Android.
- **Tarea 4 — borradores:** existen checklists/listings separados para Apple y Google. Faltan decisión y datos del titular, política pública, assets finales, declaraciones basadas en binario y resultados QA.
- **Tarea 5 — no iniciada:** no hay builds, credenciales comprobadas, envíos a tiendas ni publicación. Requiere completar bloqueos y autorización expresa por separado.
- **Preview:** dependencias restauradas; los listeners administrados de Metro/API responden HTTP 200. No se inició ni publicó un build nativo.

## Decisiones necesarias del usuario antes de ejecutar

- Confirmar que el primer lanzamiento será en ambas tiendas y en español de México.
- Confirmar el nombre/entidad que aparecerá como vendedor y aportar un correo de soporte y una URL o dominio para privacidad/soporte.
- Revisar y aprobar la política de privacidad final y las declaraciones derivadas del inventario real de datos/SDK.
- Informar si la cuenta de Google Play es personal y cuándo se creó, para determinar si aplica el período de prueba cerrada obligatorio.
- Confirmar países, edad objetivo, precio y si la app se distribuirá gratuitamente.
- Acordar dispositivos/personas para el piloto, sin usar información real sensible de inventario.
- Aprobar por separado cualquier envío a revisión o liberación pública.
