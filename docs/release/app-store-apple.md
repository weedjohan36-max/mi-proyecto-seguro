# App Store Connect — Tostador QR (iOS)

**Estado:** borrador de preparación; no es una ficha lista para enviar. No se ha enviado la app, accedido a App Store Connect ni modificado el código. Los requisitos siguientes se contrastaron con documentación oficial de Apple el 5 de diciembre de 2026.

## Obligatorio para completar antes del envío

- **Metadatos completos, exactos y consistentes con el binario.** Apple exige que la ficha, las capturas y los datos de privacidad representen la experiencia real. El nombre admite hasta 30 caracteres; el subtítulo, hasta 30; la descripción, hasta 4,000; y el campo de palabras clave, 100 caracteres en total. La URL de soporte es obligatoria y debe llevar a información de contacto real. El campo de copyright también es obligatorio. [1] [2] [3] [5]
- **Política de privacidad pública y accesible.** Para iOS se necesita una URL de política en App Store Connect y un enlace a esa política dentro de la app, en un lugar fácilmente accesible. La política debe explicar qué datos se recopilan (si los hay), cómo se obtienen y usan, los terceros con quienes se comparten, las reglas de conservación/eliminación y cómo retirar consentimiento o solicitar eliminación, cuando corresponda. La URL de opciones de privacidad es opcional. [1] [6]
- **Declaración App Privacy (etiqueta de privacidad).** Es necesaria para enviar una app nueva o una actualización. Debe describir las prácticas propias y las de los SDK y otros socios externos integrados. Apple define «recopilar» como transmitir datos fuera del dispositivo y mantenerlos accesibles más allá de lo necesario para atender la solicitud en tiempo real; la declaración debe basarse en la auditoría y no en una suposición sobre el almacenamiento principal. [6] [7]
- **Clasificación por edad.** La edad es un campo requerido y se determina contestando el cuestionario de App Store Connect; no se debe asignar una clasificación a partir de este borrador. Desde el 16 de noviembre de 2026, el cuestionario incluye descriptores de ubicación compartida y citas/relaciones; todas las apps deben completar esas declaraciones antes del 12 de enero de 2027. La app no puede publicarse sin clasificación. [8] [9] [10]
- **Capturas para las plataformas declaradas.** Se requiere al menos una captura; se permiten hasta 10 por tamaño de dispositivo, en JPEG/JPG/PNG y sin transparencia. La referencia actual de Apple requiere al menos una para iPhone con Dynamic Island (pantalla mediana) y, si la app funciona en iPad, una para iPad de 13 pulgadas. `app.config.ts` declara `ios.supportsTablet: true`, por lo que este borrador contempla iPhone y iPad; reconsiderar ese soporte solo mediante una decisión y build aprobados, no solo omitiendo capturas. [4]
- **Disponibilidad y versión candidata.** Configurar países/regiones antes de enviar; Apple permite elegir todos o territorios específicos. Seleccionar y comprobar el build correcto para la versión. El envío a revisión ocurre al pulsar “Submit for Review” en App Store Connect. Este documento no autoriza hacerlo. [11] [12]
- **Cumplimiento de exportación/cifrado.** Contestar el cuestionario aplicable en App Store Connect según el cifrado que realmente incorpora la app y sus dependencias; si se requieren documentos, cargarlos y asociarlos al build. El `ITSAppUsesNonExemptEncryption: false` de `app.config.ts` no sustituye la determinación sobre el uso efectivo ni confirma por sí mismo que las respuestas estén resueltas. [13]
- **Privacidad de SDK y APIs.** Revisar el archivo final y las dependencias nativas. Apple requiere manifiestos de privacidad válidos para ciertos SDK de terceros incluidos en el binario y firmas para los que correspondan; el uso de Required Reason APIs también debe documentarse conforme a los requisitos vigentes. [14]
- **Derechos sobre el contenido.** Si la app presenta o accede a contenido de terceros, confirmar que se tienen los derechos necesarios para cada territorio elegido y responder la declaración de derechos de contenido. [1] [2]

## Recomendado para preparar una revisión clara

- **Revisión funcional en dispositivos reales.** Probar estabilidad y funciones de la versión de tienda en iPhone y iPad antes de enviarla. Entregar al equipo de revisión pasos para llegar a funciones no evidentes, acceso completo y recursos de prueba necesarios. Para Tostador QR, conviene aclarar que los QR de ingredientes se generan para imprimir y que el MVP no los escanea con cámara. No afirmar que la app no requiere cuenta ni que opera sin conexión hasta comprobarlo en el build final. [1]
- **Capturas útiles y veraces.** Mostrar pantallas reales en uso, priorizando las primeras una a tres; no usar solo splash art. Se pueden añadir textos superpuestos, pero no deben prometer funciones ausentes ni alterar la interfaz de manera engañosa. Si la versión final soporta modo oscuro, Apple sugiere considerar una captura que lo muestre. [1] [5]
- **Categoría adecuada y metadatos sin relleno.** Elegir la categoría más fiel a la utilidad de la app y usar palabras clave específicas, pertinentes y no duplicadas; evitar marcas ajenas, nombres de apps competidoras y reclamos que no se puedan verificar. [1] [3] [5]
- **App preview.** Video de vista previa opcional; si se incluye, debe ser grabación de la app en uso, con hasta 30 segundos y hasta tres previews por página/localización. [5]
- **Notas de revisión.** Explicar de forma específica cualquier comportamiento no evidente y las rutas para probarlo. No incluir credenciales reales en este documento; si el build finalmente ofrece funciones con cuenta, seguir el procedimiento de Apple para acceso de revisión. [1] [11]

## Datos de App Store Connect por confirmar

Completar los campos entre corchetes con el titular. No son valores listos para copiar a producción.

- **Nombre de la app:** `Tostador QR: Inventario` (23/30 caracteres; propuesta, confirmar disponibilidad y derechos del nombre).
- **Subtítulo:** `Recetas, costos y mermas` (24/30 caracteres; propuesta).
- **Idioma principal/localización:** Español (México) — confirmar que será la localización principal y que toda la metadata y capturas coinciden.
- **Vendedor/desarrollador visible:** `[NOMBRE LEGAL DE LA PERSONA O ENTIDAD TITULAR EN APPLE DEVELOPER]`.
- **SKU interno:** `[SKU ÚNICO DEFINIDO POR EL TITULAR; NO VISIBLE A CLIENTES]`.
- **Bundle ID:** `space.manus.tostadorqr.t006184228575679` (según configuración actual; mantenerlo y comprobar que coincide exactamente con el binario y el registro de App Store Connect).
- **Versión configurada actualmente:** `1.0.0` (según `app.config.ts`; confirmar versión final y build number del archivo que se suba).
- **URL de soporte requerida:** `[URL HTTPS PÚBLICA DE SOPORTE CON INFORMACIÓN REAL DE CONTACTO]`.
- **Contacto de soporte que debe aparecer en esa página:** `[CORREO PÚBLICO]`, `[DOMICILIO O TELÉFONO SI APLICA/SE REQUIERE]`.
- **URL pública de política de privacidad requerida:** `[URL HTTPS PÚBLICA, ESTABLE, ACCESIBLE SIN CUENTA Y APROBADA POR EL TITULAR]`.
- **Política dentro de la app:** `[RUTA/LUGAR VISIBLE DEL ENLACE A LA POLÍTICA EN EL BUILD FINAL; PENDIENTE DE VERIFICAR]`.
- **URL de marketing:** `[URL PÚBLICA O “NO APLICA” — OPCIONAL]`.
- **Titular del copyright y año:** `[AÑO DE ADQUISICIÓN DE DERECHOS] [NOMBRE LEGAL DEL TITULAR]`.
- **Territorios de distribución:** `[DECISIÓN DEL TITULAR: MÉXICO ÚNICAMENTE / LISTA EXPLÍCITA DE PAÍSES Y REGIONES / TODOS]`. No inferir distribución mundial por estar la ficha en español de México.
- **Precio y disponibilidad:** `[GRATUITA O PRECIO/TIER; CONFIRMAR]`.
- **Opción de lanzamiento:** `[MANUAL / AUTOMÁTICO TRAS APROBACIÓN / FECHA, SEGÚN OPCIONES VIGENTES EN APP STORE CONNECT]`.
- **Categoría primaria y secundaria:** `[DECISIÓN PENDIENTE; PROPUESTA PARA EVALUAR: Business, validar contra opciones y posicionamiento]`.
- **Acuerdo de licencia:** `[EULA ESTÁNDAR DE APPLE O URL/TEXTO DE LICENCIA PERSONALIZADA APROBADA; SI APLICA]`.
- **Condición de comerciante para la UE (DSA):** `[DETERMINAR SI LA DISTRIBUCIÓN INCLUYE UE Y SI EL TITULAR ES TRADER; SI APLICA, COMPLETAR DATOS LEGALES/CONTACTO EXIGIDOS]`.
- **Derechos de contenido:** `[CONFIRMAR TITULARIDAD/LICENCIAS DE ICONO, LOGOS, TIPOGRAFÍAS, ILUSTRACIONES, FOTOS Y OTROS RECURSOS INCLUIDOS; COMPLETAR DECLARACIÓN]`.
- **Contacto del equipo de revisión:** `[CONTACTO VIGENTE QUE PUEDA RESPONDER A APP REVIEW]`.

## Borrador de ficha — español de México

Textos promocionales propuestos. Validar contra el build final y reemplazar o retirar cualquier afirmación que ya no sea cierta.

**Nombre (23/30):** Tostador QR: Inventario

**Subtítulo (24/30):** Recetas, costos y mermas

**Texto promocional (119/170; opcional):** Controla existencias, costos por receta y mermas. Registra ventas y prepara etiquetas QR imprimibles desde Tostador QR.

**Descripción (borrador, límite Apple: 4,000 caracteres):**

Organiza el inventario y la operación diaria de tu cocina con Tostador QR. Registra ingredientes, consulta existencias y costos, y conoce el costo teórico y el margen bruto estimado de cada receta.

• Lleva existencias por ingrediente, unidad y costo; define mínimos y consulta alertas de stock bajo.
• Crea recetas y revisa su costo teórico y margen bruto estimado.
• Registra ventas por platillo; antes de descontar ingredientes, la app valida que haya existencias suficientes.
• Anota mermas con su motivo y consulta entradas, ajustes, ventas y otros movimientos en el historial.
• Guarda manualmente cotizaciones de proveedores y compara precios por ingrediente.
• Genera etiquetas imprimibles con códigos QR que contienen el ID interno del ingrediente. La app no escanea códigos con la cámara.
• Exporta e importa respaldos JSON de forma manual.

En esta versión, los registros de cocina se guardan en el dispositivo. No se sincronizan entre teléfonos ni se conectan a una caja o sistema de punto de venta.

**Revisión obligatoria antes de publicar:** los criterios del MVP describen los datos de cocina como guardados localmente y los respaldos como acciones manuales iniciadas por la persona usuaria. Confirmar ambos puntos en el binario final y revisar las llamadas de red y los servicios/SDK incluidos antes de conservar las afirmaciones sobre almacenamiento y respaldos. Esta descripción no afirma que la app no recopile datos ni sustituye la política o la etiqueta de privacidad.

**Palabras clave (97/100 caracteres; propuesta):** `cocina,stock,ingredientes,ventas,proveedor,etiquetas,desperdicio,cotizaciones,existencias,insumos`

La selección prioriza términos directamente relacionados con las funciones y el vocabulario de cocina; no se consultaron volúmenes de búsqueda ni métricas de dificultad en herramientas ASO. Se evita repetir términos incluidos en el nombre y el subtítulo. [5]

**Novedades de esta versión:** `[REDACTAR CON CAMBIOS REALES DE LA VERSIÓN. NO INVENTAR; CONFIRMAR SI APP STORE CONNECT LO SOLICITA PARA EL PRIMER ENVÍO.]`

## Privacidad: auditoría y declaraciones pendientes

Los criterios MVP dicen que el inventario se almacena localmente, que la persona usuaria puede exportar/importar respaldos JSON, y que el producto no sincroniza entre teléfonos ni se conecta a caja/POS. También especifican que QR no usa cámara. Son hechos del alcance documentado, pero no una auditoría del binario. En esta preparación se retiraron de las dependencias directas los módulos cliente de audio, vídeo y notificaciones al no encontrarse usos en las pantallas del MVP; aún deben cotejarse la configuración nativa, las dependencias transitivas, el scaffold de autenticación/red y el archivo de distribución. No derivar una respuesta App Privacy de la mera presencia o ausencia de paquetes. [7] [14]

**No marcar aún “No recopilamos datos”.** Primero, para la versión exacta que se pretende distribuir:

1. Revisar almacenamiento, llamadas de red, servicios configurados y tráfico de la app. Confirmar qué información sale del dispositivo, quién puede acceder a ella y si se conserva más allá de atender la solicitud en tiempo real.
2. Inventariar SDK de terceros y sus prácticas de datos. Apple hace responsable al desarrollador del código y las prácticas de los SDK integrados. Verificar cuáles requieren manifiesto y firma y que los manifiestos del binario sean válidos.
3. Comprobar APIs con razones requeridas y manifiestos de privacidad de la app y SDK incluidos.
4. Solo con esa evidencia decidir en App Store Connect si hay datos recopilados. Si los hay, declarar todos los tipos aplicables, propósito de uso, si se vinculan a la identidad y si se usan para tracking. No omitir una categoría solo porque su propósito sea la funcionalidad de la app. [7] [14]
5. Redactar y publicar la política de privacidad con los hechos confirmados, el contacto del responsable y las reglas reales de conservación, eliminación y solicitudes. Enlazar la misma política desde la ficha y desde un lugar accesible dentro de la app. El texto legal definitivo requiere revisión y aprobación del titular.

**Resultado de las respuestas en consola:** `[PENDIENTE DE AUDITORÍA Y APROBACIÓN DEL TITULAR; NO COPIAR UNA RESPUESTA HIPOTÉTICA]`.

## Edad, contenidos, cumplimiento y revisión

- **Cuestionario de edad:** `[RESPONDER CADA PREGUNTA EN APP STORE CONNECT SEGÚN LA APP FINAL; APPLE CALCULARÁ LA CLASIFICACIÓN]`. Incluye controles/capacidades, temas médicos o de bienestar, violencia y descriptores regionales. Completar también las preguntas sobre ubicación compartida y citas/relaciones; para todas las apps la fecha límite publicada es el 12 de enero de 2027. No asignar aquí “4+” ni otra clasificación por inferencia. [8] [9] [10]
- **Categoría “Made for Kids”:** `[DECISIÓN EXPLÍCITA DEL TITULAR; NO SELECCIONAR POR DEFECTO]`. Si se elige, revisar las reglas adicionales de la categoría infantil antes de distribuir.
- **Contenido de terceros:** `[LISTA DE CONTENIDO Y RECURSOS DE TERCEROS, LICENCIAS Y TERRITORIOS CUBIERTOS; O CONFIRMACIÓN DOCUMENTADA DE QUE NO APLICA]`.
- **Export compliance:** `[RESPUESTAS BASADAS EN EL CIFRADO DEL BINARIO Y SUS DEPENDENCIAS; DOCUMENTACIÓN, SI APPLE LA SOLICITA]`. No tomar la clave actual del plist como respuesta suficiente. [13]
- **Privacy manifests / SDK:** `[LISTA FINAL DE SDK NATIVOS DEL ARCHIVO; ESTADO DE MANIFESTS Y FIRMAS QUE APLIQUEN; ESTADO DE REQUIRED REASON APIs]`. [14]
- **Notas de revisión — borrador que se debe completar tras QA:** `Tostador QR permite registrar ingredientes, recetas, ventas, mermas y cotizaciones manuales; consultar el historial; y generar etiquetas imprimibles con códigos QR. El MVP no escanea QR con la cámara. Ruta de revisión para probar cada función: [INDICAR RUTA EXACTA]. Build/dispositivo probado: [VERSIÓN, BUILD Y MODELOS/OS]. Acceso o modo de demostración: [DESCRIBIR SOLO SI EXISTE Y ES NECESARIO].` Añadir cualquier instrucción o recurso necesario para una revisión completa; sustituir este texto provisional por notas específicas del binario. [1] [11]

## Assets y screenshots

### Requeridos para esta configuración

- [ ] **Icono de app incluido en el build de distribución.** Revisar que el icono final corresponde a la marca y a la ficha; confirmar los requisitos técnicos vigentes del catálogo de assets/build antes de enviar. La configuración actual referencia `./assets/images/icon.png`, pero aquí no se ha comprobado el contenido ni el recurso generado en el binario.
- [ ] **Al menos una screenshot real para iPhone con Dynamic Island, pantalla mediana.** Exportar en una de las resoluciones aceptadas que aparecen en la referencia actual de Apple; esa referencia incluye, por ejemplo, 1179 × 2556 o 1206 × 2622 px en vertical para tamaños soportados. Confirmar contra el dispositivo real y la matriz vigente al cargar. [4]
- [ ] **Al menos una screenshot real para iPad de 13 pulgadas**, porque la configuración actual declara soporte para iPad. La matriz de Apple incluye 2064 × 2752 o 2048 × 2732 px en vertical para los modelos correspondientes. [4]
- [ ] Cargar imágenes JPEG/JPG/PNG sin canal alfa; mínimo 1 y máximo 10 por tamaño de dispositivo. Revisar texto legible, recorte y localización español de México. [4]

### Guion sugerido para capturas finales

Capturar pantallas en el build final con datos ficticios de demostración, sin nombres, costos, inventario o proveedores reales del titular. La secuencia debe seguir el producto real y puede reducirse según claridad:

1. Resumen con ventas del día y alertas de ingredientes por reponer.
2. Inventario/ingredientes con unidad, existencia y stock mínimo.
3. Receta con costo teórico y margen bruto estimado.
4. Registro de venta y validación de existencias suficientes.
5. Registro de merma e historial de movimientos.
6. Cotizaciones manuales y comparación de precios por ingrediente.
7. Vista de etiqueta imprimible que muestra el QR y el identificador, dejando claro que se genera para imprimir y no se escanea con cámara.
8. Exportación/importación de respaldo JSON, si la pantalla representa el flujo final implementado.

- [ ] Si las capturas incluyen textos superpuestos, revisar que describan funciones reales, no simulen botones/controles inexistentes y no prometan sincronización, conexión a caja/POS o lectura con cámara. [1]
- [ ] Si el modo oscuro forma parte del build, decidir si conviene mostrar al menos una vista en ese modo. [5]
- [ ] Confirmar vista y legibilidad en iPad; no presentar como probado en iPad algo que no haya pasado QA.
- [ ] **App preview opcional:** `[NO PREPARAR PARA EL PRIMER ENVÍO, SALVO DECISIÓN DEL TITULAR]`. Si se produce, grabar la app real en uso y cumplir las especificaciones actuales. [5]

## Checklist de cierre del titular

- [ ] Completar todos los campos `[PLACEHOLDER]` de titular, contacto, soporte, política pública, territorios, precio, copyright y derechos legales.
- [ ] Publicar y aprobar la política de privacidad y habilitar su enlace accesible dentro de la app.
- [ ] Cerrar la auditoría de datos/red/SDK/manifiestos/permisos y completar Privacy Details con evidencia; sincronizar la etiqueta, la política y el binario.
- [ ] Contestar el cuestionario de edad y los descriptores vigentes de ubicación compartida y citas/relaciones antes de la fecha límite de Apple.
- [ ] Resolver export compliance y derechos de contenido; confirmar la decisión de categoría, público y territorios.
- [ ] Obtener las capturas exigidas para iPhone e iPad desde el build final y validar resolución/legibilidad.
- [ ] Probar el build en dispositivos reales y registrar versión, build, dispositivos, pasos y resultados para soporte y App Review.
- [ ] Revisar cada texto y declaración contra el binario final y sus dependencias. Retirar placeholders antes del envío; Apple indica que una app enviada no debe contener metadata incompleta ni URLs temporales o vacías. [1]
- [ ] Obtener aprobación explícita del titular por separado antes de añadir la versión a revisión y, nuevamente, antes de pulsar “Submit for Review”. [11]

## Bloqueos actuales

1. No se proporcionó razón social/nombre público del vendedor, contacto, URL de soporte, URL pública de privacidad, territorios, precio ni datos de copyright/licencias.
2. No hay auditoría verificada del binario candidato sobre red, SDK, permisos, manifiestos de privacidad y prácticas de recopilación. Por esa razón este documento no afirma “no recopilamos datos” ni prescribe respuestas de App Privacy.
3. El TODO indica que aún no se ha probado Expo Go en un teléfono físico; tampoco aporta un build nativo de distribución, QA de iPad ni screenshots de release. El paquete debe completarse con recursos de la app ya probada.
4. `supportsTablet: true` implica preparar capturas de iPad o decidir, probar y cambiar formalmente el soporte en una versión aprobada.
5. Falta que el titular conteste las preguntas de edad y los campos legales antes de enviar. Las preguntas de ubicación compartida y citas/relaciones tienen fecha límite publicada del 12 de enero de 2027.

## Referencias

[1]: https://developer.apple.com/app-store/review/guidelines/ "App Review Guidelines"
[2]: https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/ "App information"
[3]: https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/ "Platform version information"
[4]: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/ "Screenshot specifications"
[5]: https://developer.apple.com/app-store/product-page/ "Creating your product page"
[6]: https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/ "Manage app privacy"
[7]: https://developer.apple.com/app-store/app-privacy-details/ "App privacy details on the App Store"
[8]: https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/ "Set an app age rating"
[9]: https://developer.apple.com/news/?id=ks775ehf "Updated age ratings in App Store Connect"
[10]: https://developer.apple.com/news/?id=yxkh08us "New age rating content descriptors in App Store Connect"
[11]: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/ "Submit an app"
[12]: https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-for-your-app-on-the-app-store/ "Manage availability for your app on the App Store"
[13]: https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/ "Overview of export compliance"
[14]: https://developer.apple.com/support/third-party-SDK-requirements/ "Third-party SDK requirements"
