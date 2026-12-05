# Tostador QR — hechos de privacidad verificados en el código

**Alcance de esta auditoría:** revisión estática de los archivos de la tarea y de las pantallas, componentes, dependencias, rutas cliente/servidor y esquemas pertinentes del repo compartido. No se generaron ni inspeccionaron los manifiestos nativos finales de iOS/Android, binarios de tienda, configuración de despliegue/entorno ni servicios ejecutados en producción. Esto es un inventario técnico para revisión, no una política legal ni una declaración ya aprobada para las tiendas.

## Cómo leer los hallazgos

- **Evidencia de código** describe lo que implementan los archivos revisados; no prueba por sí sola qué está activo en una instalación o despliegue concretos.
- **Inferencia / límite** señala lo que parece resultar del código, pero depende de plataforma, configuración, comportamiento del sistema operativo, terceros o verificación de un build real.
- La falta de una llamada observada en las pantallas del MVP **no equivale** a demostrar que todas las dependencias, binarios, servicios de despliegue o flujos posibles carecen de telemetría o recopilación.

## Datos que las pantallas permiten introducir o generan

| Categoría | Campos presentes en el modelo/interfaz | Evidencia y contexto |
|---|---|---|
| Ingredientes e inventario | ID interno, nombre, unidad (g/ml/pza), existencia, mínimo, costo del paquete, tamaño del paquete y proveedor habitual | `lib/tostador/types.ts`, `app/(tabs)/inventory.tsx`. Se registran también entradas y ajustes de cantidad. |
| Recetas | Nombre del platillo, precio, IDs de ingredientes y cantidades por platillo | `types.ts`, `app/(tabs)/recipes.tsx`. El costo teórico/margen se calcula con esos datos. |
| Cotizaciones | Ingrediente, proveedor, precio y unidad de comparación | `types.ts`, `components/tostador/suppliers-section.tsx`; captura manual, no consulta tiendas automáticamente. |
| Ventas | ID, fecha/día, hora, nombre de receta, cantidad, total y costo teórico | `types.ts`, `recipes.tsx` y lógica de dominio. No hay campos de cliente/comprador, forma de pago o identificador de transacción bancaria en el flujo inspeccionado. |
| Mermas | Día, nombre del ingrediente, cantidad, unidad, motivo (incluye “Otro”) y costo | `types.ts`, `app/(tabs)/waste.tsx`. |
| Movimientos | Fecha, artículo, tipo, cantidad, unidad y nota | `types.ts`. La interfaz observada permite entrada y ajuste; no encontré captura de nota de movimiento en las pantallas revisadas. |
| Etiquetas | Nombre e ID interno del ingrediente; el QR codifica el ID | `components/tostador/labels-section.tsx`. La app indica que no escanea con cámara. |
| Datos técnicos de OAuth, si se inicia su callback | Código y `state` del flujo, token de sesión, identificador OAuth, nombre, correo, método de login y fecha del último inicio | `app/oauth/callback.tsx`, `lib/_core/api.ts`, `server/_core/oauth.ts`, `drizzle/schema.ts`. Es un flujo distinto de las pantallas de cocina y su uso real depende de que se invoque/configure. |

**Inferencia importante sobre datos personales:** el modelo de cocina no define campos de nombre de cliente ni de empleado; sí admite texto libre para nombres de ingredientes, platillos, proveedores, notas/motivos. No puede asegurarse por el esquema que una persona usuaria nunca escriba allí datos personales o comerciales sensibles. Los datos de costo, venta, existencias y proveedor pueden ser información comercial confidencial aunque no identifiquen a una persona.

Los datos iniciales incluyen ejemplos ficticios de ingredientes, recetas y proveedores (`lib/tostador/seed.ts`); ventas, mermas y movimientos empiezan vacíos. El código también permite restaurar esos ejemplos, sustituyendo la base de trabajo.

## Dónde persisten

### Flujo de cocina

**Evidencia:** `components/tostador/store-provider.tsx` carga y guarda un objeto `AppDatabase` serializado como JSON mediante AsyncStorage, con la clave `tostador_qr_mvp_01` (`lib/tostador/storage.ts`). Las altas/cambios/ventas/mermas reemplazan el estado y guardan la base. Si no existe registro, inicializa ejemplos; si el contenido guardado está dañado o no pasa la validación, carga los ejemplos. La interfaz y el plan describen esta base como local y sin sincronización.

**Inferencia / por confirmar:** esto prueba el mecanismo de almacenamiento local usado por la app, no el medio físico exacto de cada versión/plataforma, cifrado, respaldo del sistema operativo, retención tras desinstalación, ni política de copias del dispositivo. No encontré una fecha de caducidad ni una rutina de borrado/retención para la base. La opción “Restablecer datos demo” sí la sustituye por los ejemplos; no es una eliminación total vacía.

### OAuth / servidor (separado del almacén de cocina)

**Evidencia:** si entra en funcionamiento el callback servidor OAuth, `server/_core/oauth.ts` sincroniza `openId`, nombre, correo, método de login y `lastSignedIn` mediante `server/db.ts`. `drizzle/schema.ts` define una tabla MySQL de usuarios con además ID, rol y marcas de creación/actualización. `server/db.ts` solo crea la conexión si existe `DATABASE_URL`; si está ausente, el upsert no persiste en base de datos.

**Límite:** se auditó el código, no se confirmó si el servidor está desplegado, si hay `DATABASE_URL`, retención/borrado real de registros, quién opera el OAuth/MySQL ni sus contratos y políticas.

## Importación y exportación

- **Exportar:** a petición de la persona usuaria, convierte la base completa (ingredientes, recetas, cotizaciones, ventas, mermas y movimientos) a JSON. En web crea una descarga local; en iOS/Android escribe primero un archivo en el directorio de caché y abre la hoja nativa de compartir (`components/tostador/backup-section.tsx`). No hay carga automática del backup en el código de este componente.
- **Importar:** a petición, el selector del sistema elige un solo archivo JSON, lo copia a caché en la configuración del picker, se lee y valida contra el esquema y luego reemplaza la base local. En web lee la URI seleccionada con `fetch`; en móvil usa FileSystem. Un JSON inválido/incompatible se rechaza antes de reemplazar el estado.
- **Alcance de compartir:** el acto de abrir la hoja de compartir es explícito, pero la app no controla el destino que elija la persona (otra app, proveedor de nube, correo, etc.) ni el tratamiento posterior. Por tanto, el contenido exportado puede salir del dispositivo por decisión del usuario y del destino elegido. El código tampoco muestra que el archivo temporal de caché se borre expresamente tras compartir.
- **Impresión/QR:** al pedir imprimir, genera HTML con nombre e ID de cada ingrediente y lo pasa a `expo-print`. El QR solo representa el ID. La aplicación no inicia escaneo/cámara ni una llamada de red para crear la etiqueta. El diálogo/servicio de impresión del sistema o impresora elegida puede tener su propio tratamiento externo, no auditado aquí.

## Transmisiones de red y cuándo ocurren

### Datos de cocina

**Evidencia observada:** en las pantallas `app/(tabs)/*` y componentes de cocina inspeccionados, altas, ventas, mermas, cotizaciones, historial, impresión e importación/exportación operan sobre el almacén local. No encontré llamadas de esas pantallas a procedimientos tRPC ni envío de la base de cocina a una API. El servidor no define tablas/endpoints de ingredientes, recetas, ventas, mermas ni movimientos. Las únicas expresiones `fetch` del componente de respaldo leen la URI del archivo seleccionado en web; no constituyen por sí solas envío a servidor.

**No convertir esta observación en una afirmación absoluta** de “la app no recopila/transmite ningún dato”: falta comprobar binarios/manifiestos finales, servicios y configuración de producción, dependencias transitivas y comportamiento de plataformas/terceros. Esta revisión tampoco sustituye pruebas de tráfico de un build instalado.

### OAuth y API scaffold

**Evidencia:** el layout raíz crea un cliente tRPC y lo proporciona a la navegación (`app/_layout.tsx`, `lib/trpc.ts`). El cliente está configurado para llamar a `/api/trpc`, incluir cookies y, en nativo, añadir un token Bearer si existe. Sin embargo, no encontré usos de hooks/procedimientos tRPC en las pantallas del MVP revisadas; el `appRouter` observado solo contiene `system` y `auth.me`/`auth.logout`, no operaciones de cocina.

Existe la ruta `app/oauth/callback.tsx`: si recibe un callback con `code` y `state`, llama a `/api/oauth/mobile`, recibe token y perfil, y guarda el token y perfil; en nativo usa SecureStore, y en web el código de `lib/_core/auth.ts` usa `localStorage` para el perfil y cookies para sesión. `constants/oauth.ts` prepara un inicio OAuth con URL de portal y `appId`, pero las pantallas visibles del MVP no ofrecen inicio de sesión ni encontré una llamada a `startOAuthLogin`. El callback podría ejecutarse si se invoca por enlace profundo/URL; su actividad/configuración efectiva no está confirmada.

En el servidor, si se despliega/configura, están registrados `/api/oauth/callback`, `/api/oauth/mobile`, `/api/auth/me`, `/api/auth/logout`, `/api/auth/session`, `/api/health` y el middleware tRPC (`server/_core/index.ts`, `server/_core/oauth.ts`). El callback envía el código/estado al proveedor OAuth mediante el SDK servidor, obtiene datos del perfil y puede guardarlos en la tabla de usuarios. Estas rutas no demuestran que las pantallas de cocina envíen datos de cocina.

### Capacidades de servidor que requieren decisión/configuración y no aparecen enlazadas a las pantallas auditadas

`server/storage.ts` implementa subida directa de contenido a almacenamiento tipo S3 tras pedir URL firmada a Forge; `server/_core/storageProxy.ts` implementa descargas por redirección. La búsqueda de usos no encontró llamadas desde las pantallas del MVP a `storagePut`/`storageGet` ni uso de `/manus-storage` en el cliente de cocina. El servidor también contiene módulos genéricos de LLM, generación de imagen, transcripción de voz, notificación y Data API. No vi procedimientos de cocina que los expongan en el `appRouter` leído ni llamadas desde las pantallas, pero no se auditó toda posible configuración/despliegue o código generado/transitivo como garantía de ausencia.

### Vista previa web embebida

En web dentro de un iframe, `lib/_core/manus-runtime.ts` envía al contenedor padre un mensaje `appDevServerReady` con carga vacía; recibe métricas de área segura. El código usa `postMessage` con destino `"*"` y no valida origen entrante/saliente (lo comenta como pendiente si se transfirieran datos sensibles). No se observa que este canal envíe la base de cocina, y no es una conexión propia del flujo nativo de cocina.

## SDKs/dependencias de terceros y permisos declarados

### Dependencias directas relevantes (`package.json`)

- Almacenamiento local de cocina: `@react-native-async-storage/async-storage`.
- Archivos/impresión/compartición: `expo-document-picker`, `expo-file-system`, `expo-sharing`, `expo-print`.
- QR: `qrcode` aparece en `devDependencies`, aunque se importa en la pantalla de etiquetas; confirmar el empaquetado/instalación de producción.
- Navegación y módulos Expo: Expo/Expo Router, `expo-linking`, `expo-secure-store`, `expo-web-browser`, `expo-haptics`, entre otros. Linking/SecureStore se usan en el código OAuth scaffold. En la revisión de preparación no se encontraron usos de audio, vídeo ni notificaciones en las pantallas cliente del MVP; se retiraron `expo-audio`, `expo-video` y `expo-notifications` de las dependencias directas.
- Scaffold de servidor: Express, tRPC, Axios, jose, Drizzle ORM y `mysql2`; su presencia en el manifiesto no demuestra que una función concreta se ejecute en la app ni qué servicios estén habilitados.

En la búsqueda del manifiesto/lockfile no aparecieron nombres de SDK de analítica/ads/crash-reporting habituales como Firebase Analytics, Sentry, Mixpanel, Amplitude, Segment o PostHog. Esto se limita a nombres localizados en los archivos buscados y **no** demuestra ausencia de telemetría transitiva, de la plataforma, del proveedor de build/tienda o de servicios desplegados.

### Configuración/permisos nativos visible en `app.config.ts`

- La configuración actual ya no declara explícitamente `POST_NOTIFICATIONS` ni incluye plugins de audio/vídeo; tampoco conserva las dependencias directas de audio, vídeo o notificaciones que no se usan en las pantallas del MVP.
- `expo-build-properties` declara `minSdkVersion: 24` y `targetSdkVersion: 36` para Android. El target se comprobó en los archivos generados por un `expo prebuild` temporal.
- No se declara permiso de cámara y no se encontró una función de cámara en las pantallas del MVP revisadas.
- En la configuración iOS permanece `ITSAppUsesNonExemptEncryption: false`; es metadato de exportación de cifrado, no permiso de acceso a datos.
- El AndroidManifest generado temporalmente todavía incluía `INTERNET`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW` y `VIBRATE`; comprobar su aplicabilidad y límites del SDK en el manifiesto fusionado del release. No se generaron/inspeccionaron `Info.plist`, entitlements ni un binario firmado.

**Límite:** el prebuild es evidencia de configuración nativa generada, no de los permisos efectivos del AAB/IPA final ni de todos los cambios de SDK de build. Volver a auditar manifiestos fusionados y capacidades del binario candidato antes de completar declaraciones de tienda.

## Scaffold servidor/OAuth frente a las pantallas de cocina

La arquitectura real observada tiene dos planos que no deben confundirse:

1. **Pantallas de cocina:** inventario, recetas/ventas, mermas, cotizaciones, historial, QR y respaldos; el estado de dominio usa AsyncStorage y no encontré llamadas de API en esos flujos.
2. **Plantilla servidor/autenticación:** el proyecto contiene servidor Express, cliente tRPC, OAuth, tabla de usuarios, clientes de base de datos y helpers de almacenamiento/servicios. La ruta OAuth de callback y la configuración pueden manejar identificador/nombre/correo/token y persistir perfil si se invocan y configuran. No hay pantalla de login visible en la navegación de cocina ni un router de dominio de cocina del lado servidor en lo inspeccionado.

La inicialización de un cliente tRPC no equivale a una transmisión: su enlace define cómo se haría una petición cuando una consulta/mutación se invoque. La ruta de callback OAuth sí contiene una llamada condicional real al endpoint al recibir un callback con código/estado. Debe confirmarse si ese scaffold permanecerá en el build/deployment de tienda, si OAuth se pretende habilitar y qué URLs/servicios/variables se usarán. No asumir que el servidor local de desarrollo es el backend de producción.

## Afirmaciones sustentables ahora y afirmaciones que no deben presentarse como cerradas

### Afirmaciones limitadas que sí tienen soporte de código

- La base de trabajo de cocina se guarda localmente mediante AsyncStorage en la clave indicada y el producto incluye ejemplos precargados/restaurables.
- La app ofrece importación/exportación manual de una base JSON completa y la hoja de compartir del sistema; no hay sincronización automática en el componente de respaldo revisado.
- Los QR generados contienen ID interno, no escaneo de cámara.
- Los datos de cocina no aparecen en el esquema de usuarios servidor ni en endpoints de cocina del router inspeccionado; sus operaciones revisadas no llaman a la API.
- El repo contiene una ruta OAuth y capacidad de guardar/perfilar datos de cuenta si se usa; contiene además capacidades servidor de almacenamiento remoto que no vi conectadas a las pantallas de cocina.
- Los permisos/plugins expresamente configurados en `app.config.ts` son los enumerados arriba; la configuración fuente aún requiere contraste con artefactos nativos.

Estas frases deben mantener su alcance (“según el código revisado”, “en el flujo actual de estas pantallas”) hasta completar pruebas de build y configuración.

### No afirmar todavía en política, Apple App Privacy ni Google Play Data safety

- No declarar de forma global “no recopilamos datos”, “no se transmiten datos”, “sin terceros/SDK”, “sin datos personales”, “no se requiere permiso” o marcar “ningún dato recopilado/compartido” en una consola basándose solo en esta revisión estática.
- No dar por cerrada la declaración de cuenta/perfil OAuth, datos técnicos/diagnóstico, telemetría, SDK nativo/transitivo, flujo de impresión/compartición, backup del sistema operativo o almacenamiento remoto de servidor.
- No afirmar cifrado en reposo, retención/eliminación, disponibilidad de borrado de cuenta, privacidad del destino de exportación, ausencia de publicidad o términos de tratamiento de los proveedores sin confirmación y evidencia adicional.
- No redactar ni publicar una política legal final a partir de este inventario. Las declaraciones necesitan propietario/contacto, finalidades, destinatarios/encargados, territorios, retención, derechos/procedimiento de eliminación y aprobación del responsable.

## Confirmaciones requeridas del usuario / equipo antes de declarar

1. ¿OAuth/inicio de sesión se mantendrá y estará accesible en la versión de tienda? ¿Cuál será el backend real y sus URLs, proveedor OAuth, operador, base de datos, regiones, retención y proceso para acceso/borrado de datos de perfil? ¿Debe eliminarse del release si no se usa?
2. ¿Se desplegarán o habilitarán Forge/S3, LLM, generación de imágenes, transcripción, notificaciones, Data API u otros servicios? ¿Qué datos podrían enviar y qué subencargados/retenciones aplican?
3. ¿Se incluirán en producción los módulos de audio/vídeo/notificaciones y qué función los necesita? Aprobar o retirar permisos/capacidades no requeridos; proporcionar revisión de AndroidManifest, Info.plist y entitlements generados para iOS y Android.
4. ¿Hay SDKs añadidos por EAS/build, configuración de crash reporting, analítica, publicidad, atribución, métricas del proveedor, Expo Updates o telemetría de la plataforma? Entregar la lista/configuración efectiva para contrastarla con el manifiesto de dependencias.
5. ¿Qué tratamiento y retención desea el responsable para datos locales, copias temporales, copias del sistema operativo, archivos exportados y datos de cuenta? ¿La app necesita una acción de borrar todos los datos/cuenta además de restaurar demo?
6. ¿Se permite a usuarios enviar nombres de personas o datos de clientes/proveedores en campos libres? ¿Se recomendará expresamente no capturar datos personales/confidenciales?
7. ¿Qué nombre legal/comercial, correo de soporte, URL pública de privacidad/soporte y responsable aprobará la política? ¿En qué países se distribuirá y a qué audiencia/edad?
8. ¿Quién recibe el JSON o documento impreso cuando se elige compartir/imprimir, y qué texto de advertencia se mostrará antes de exportar? Confirmar que el flujo y los destinos disponibles se probaron en dispositivos reales.
9. ¿Se hará prueba de tráfico de una compilación candidata instalada, en red normal y offline, incluyendo arranque, import/export, impresión y callback OAuth, antes de marcar las declaraciones de Apple/Google?

## Archivos revisados principales

`package.json`, `app.config.ts`, `lib/tostador/{types,storage,seed}.ts`, `components/tostador/{store-provider,backup-section,labels-section,suppliers-section}.tsx`, `app/(tabs)/{_layout,index,inventory,recipes,waste,more}.tsx`, `app/_layout.tsx`, `lib/trpc.ts`, `lib/_core/{auth,api,manus-runtime}.ts`, `constants/oauth.ts`, `app/oauth/callback.tsx`, `server/_core/{index,oauth,storageProxy,context}.ts`, `server/{routers,db,storage}.ts` y `drizzle/schema.ts`.
