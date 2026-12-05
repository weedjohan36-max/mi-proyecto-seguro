# Google Play Console — preparación de lanzamiento de Tostador QR

Documento de preparación; no se ha accedido a Play Console, enviado una compilación ni publicado la app. Los valores entre corchetes requieren confirmación del titular. Los formularios deben completarse a partir del binario que finalmente se audite, no de suposiciones.

## Requisitos y declaraciones de Google Play

### Target API

Para una app móvil nueva o una actualización enviada desde el **31 de agosto de 2026**, el requisito vigente es **Android 16 / API level 36 o superior**. Tostador QR debe comprobar el `targetSdkVersion` efectivo del AAB de producción: `minSdkVersion` no sustituye este requisito. Las excepciones de la política mencionan Wear OS, Android Automotive OS, Android TV y Android XR con niveles específicos; no aplican a esta app Android móvil. [1]

### Data safety y política de privacidad

Todo desarrollador que publique una app debe completar el formulario Data safety, incluso si declara que no recopila ni comparte datos. Aplica a tracks cerrados, abiertos y de producción; una app activa únicamente en prueba interna está exenta del formulario mientras permanezca exclusivamente en ese track. También se exige una política de privacidad aunque no se recopilen datos. [2]

Google define como recopilación la transmisión de datos fuera del dispositivo. El procesamiento exclusivamente local no se declara como recopilación, pero hay que revisar también bibliotecas/SDKs, APIs, webviews bajo control de la app y todos los puntos de transferencia. La declaración es responsabilidad del desarrollador y debe reflejar el comportamiento real del release. [2]

El alcance funcional documentado de Tostador QR guarda inventario, recetas, ventas, mermas y cotizaciones en el dispositivo y permite importar/exportar respaldos JSON. Esto no basta para afirmar «no se recopilan datos»: antes de responder Data safety, auditar el build nativo y los servicios/SDKs realmente incluidos. En particular, el manifiesto Expo actual contempla configuración opcional de OAuth/API y permisos/plugins que deben cotejarse con el release. Hasta cerrar esa auditoría, **no fijar una respuesta final de recopilación, uso compartido, cifrado ni eliminación**.

La URL de privacidad se debe colocar en la ficha **y enlazar también desde dentro de la app**. Debe ser una página estándar editable, pública, específica de la app, con HTTPS/SSL válido, accesible mundialmente y sin login ni bloqueo geográfico; no usar un PDF como página de política. La política debe explicar las prácticas reales de tratamiento y las partes con quienes se comparten datos. [3]

- URL pública de política: **[URL HTTPS DE PRIVACIDAD — pendiente]**
- Enlace dentro de la app: **pendiente de implementación/verificación y aprobación del texto final**.
- Contacto del responsable dentro de la política: **[NOMBRE/ENTIDAD Y CORREO — pendiente]**.

### Anuncios

Play Console requiere contestar si la app contiene anuncios. Se consideran anuncios los servidos por SDKs, banners, intersticiales, nativos y anuncios propios promocionales, entre otros; la respuesta se refleja como etiqueta en la ficha. [3]

El MVP y las dependencias declaradas no describen monetización ni SDK publicitario. **Propuesta provisional: “No contiene anuncios”**, sujeta a comprobar el AAB, todos los SDKs y cualquier promoción integrada antes de guardar la declaración. No declarar «No» solo por no ver anuncios durante una prueba parcial.

### Audiencia objetivo y edad

Hay que declarar los grupos de edad objetivo en cada nueva app o actualización. Seleccionar únicamente grupos para los que la app esté diseñada. Si se incluye a menores como audiencia, se activan requisitos de Families; una app para todos que incluya niños en algún grupo también debe cumplir esa política. [4]

Por su uso profesional —control de inventario, costos y operación de cocina— la ficha propone **no está diseñada para niños** y audiencia de personas adultas. Como selección inicial a validar por el titular: **18 años o más**. No seleccionar grupos infantiles por buscar mayor alcance, y confirmar si el producto también se diseña para grupos adolescentes antes de fijar la respuesta. No es una calificación legal.

### Clasificación de contenido

Completar el cuestionario de clasificación en Play Console con respuestas veraces sobre contenido y funciones. IARC asigna clasificaciones por autoridad/territorio a partir de las respuestas, por lo que no se debe anticipar ni introducir manualmente una clasificación. Repetir el cuestionario si cambian contenido o funciones de forma que alteren las respuestas. [5]

### Acceso para revisores

Si alguna función o parte de la app requiere credenciales, ubicación, membresía u otra restricción, hay que proporcionar instrucciones y recursos válidos, reutilizables y accesibles desde cualquier región. Si no hay inicio de sesión, indicarlo con claridad y describir cualquier paso especial necesario para revisar la app. [3] [6]

**Borrador de notas de revisión, confirmar contra el build:** «Abra Inventario para consultar ingredientes y niveles mínimos; Recetas para ver costos estimados; registre una venta con existencias suficientes y consulte Historial; registre una merma; en Etiquetas genere una etiqueta QR para imprimir o compartir. La app genera QR para imprimir o compartir y no escanea con la cámara. Respaldo e importación están en [indicar ruta exacta en la versión candidata].» Confirmar que las rutas y el modo de acceso descritos coinciden con la compilación candidata.

Si el release requiere autenticación o contiene una sección bloqueada, no usar este texto sin cambios: agregar credenciales de prueba y pasos completos dentro de Play Console, siguiendo las condiciones para revisores. No incluir datos reales sensibles.

### Prueba cerrada según el tipo y antigüedad de la cuenta

La prueba obligatoria de **al menos 12 testers inscritos continuamente durante 14 días** y la posterior solicitud de acceso a producción se aplica a **cuentas personales de desarrollador creadas después del 13 de noviembre de 2023**. En el momento de solicitar acceso, los 12 deben haber mantenido la inscripción durante los 14 días consecutivos anteriores. La regla citada no se extiende automáticamente a cuentas personales creadas antes de esa fecha ni a cuentas de organización/empresa; aun así, deben completarse los requisitos generales de publicación y cualquier tarea adicional que muestre Play Console para esa cuenta. Verificar con el propietario el tipo y fecha de creación de la cuenta. [7]

- Tipo de cuenta: **[personal / organización — pendiente]**.
- Fecha de creación de la cuenta: **[pendiente]**.
- Si es personal y posterior al 13-nov-2023: planear prueba cerrada, 12 testers activos por 14 días consecutivos y solicitud de acceso a producción; no sustituirla por prueba interna. [7]

## Ficha de tienda — borrador en español de México

Textos propuestos, sujetos a aprobación del titular y revisión sobre la app candidata. Google establece un máximo de 30 caracteres para el título, 80 para la descripción breve y 4,000 para la descripción completa. La ficha debe describir la funcionalidad con veracidad; el copy debe ser claro, conciso y sin repetición artificial de keywords. Google también recomienda no duplicar la descripción breve en la completa. [8] [9]

- **Nombre de la app / título (23 de 30):** Tostador QR: Inventario
- **Idioma/locale:** Español (México) — `es-MX`
- **Descripción breve (69 de 80):** Controla inventario, costos por receta, ventas y mermas de tu cocina.
- **Descripción completa:**

> Tostador QR te ayuda a organizar los ingredientes y la operación diaria de tu cocina.
>
> Registra cada ingrediente con su unidad, existencia, costo y nivel mínimo. Consulta alertas cuando el stock está bajo para saber qué conviene reponer.
>
> Arma recetas con cantidades por ingrediente y consulta el costo teórico y el margen bruto estimado de cada platillo. Al registrar una venta, Tostador QR valida que haya existencias suficientes antes de descontar ingredientes.
>
> Anota mermas con su motivo, consulta el historial de movimientos y registra manualmente cotizaciones de proveedores para comparar precios por ingrediente.
>
> Genera etiquetas imprimibles con códigos QR que contienen el ID interno de cada ingrediente. Puedes imprimir o compartir la etiqueta; la app no escanea códigos QR con la cámara.
>
> Los registros de cocina se guardan en el dispositivo. No se sincronizan entre teléfonos ni se conectan a un sistema de caja o punto de venta. Puedes exportar e importar manualmente respaldos JSON.

> **Validación antes de publicar:** confirmar estas afirmaciones sobre los registros de cocina y los respaldos en el binario candidato. Este texto no afirma que la app no recopile ningún dato; no sustituye la auditoría ni la declaración de privacidad.

- **Categoría sugerida:** Negocios / Business (confirmar la opción disponible y que represente el propósito principal).
- **Etiquetas de Play Console:** elegir, si están disponibles, hasta cinco etiquetas del catálogo que describan realmente la gestión de inventario y la operación de cocina. No son palabras clave de texto libre; confirmar los rótulos exactos en Play Console. [12]
- **Enfoque de keywords:** Google Play no ofrece un campo de palabras clave de texto libre en la ficha estándar. Por eso se integran términos de forma natural en el título y las descripciones, y las etiquetas se eligen del catálogo de Play Console. No se consultaron volúmenes de búsqueda ni métricas ASO; los términos propuestos —inventario, cocina, ingredientes, costos por receta, ventas, mermas, cotizaciones y etiquetas QR— reflejan las funciones observadas, no una lista para repetir. Google permite probar variantes de textos localizados mediante experimentos de ficha después de publicar. [8] [9] [12] [13]
- **Nombre de desarrollador visible:** **[NOMBRE DEL TITULAR — pendiente]**.
- **Correo de soporte:** **[CORREO PÚBLICO — pendiente]**.
- **Sitio web/URL de soporte:** **[URL HTTPS DE SOPORTE — pendiente]**.
- **Política de privacidad:** **[URL HTTPS PÚBLICA — pendiente; debe coincidir con la enlazada en la app]**.
- **Territorios de distribución:** **[PAÍSES/REGIONES — pendiente de decisión]**.
- **Precio y modelo de distribución:** **[GRATUITA o DE PAGO; precio y moneda por territorio — pendiente]**. No insertar precios en el título, descripción ni creativos.
- **Anuncios:** propuesta provisional «No»; confirmar con auditoría del release.
- **Audiencia objetivo:** propuesta «no dirigida a menores / 18+»; confirmar.
- **Clasificación:** resultado pendiente del cuestionario IARC.
- **Texto de novedades:** **[redactar para la versión enviada; no inventar cambios]**.

### Assets de ficha

Preparar recursos tomados de la app candidata y coherentes con la identidad real. No mostrar pantallas ficticias, promesas de sincronización/POS/escaneo con cámara, rankings, promociones, precios ni datos sensibles. Google Play aplica sus políticas a títulos, iconos, capturas y gráficos. [8] [9]

- **Icono de tienda:** PNG 32-bit, 512 × 512 px, sRGB, máximo 1,024 KB. Entregar el arte cuadrado sin esquinas redondeadas ni sombra añadida; Google Play aplica máscara y sombra. El icono de tienda es distinto al icono de launcher/adaptativo incluido en el APK/AAB. [10]
- **Gráfico destacado (feature graphic):** preparar 1,024 × 500 px, JPEG o PNG de 24 bits sin alpha. Verificar en el formulario de la ficha si es exigido para la configuración seleccionada y cargarlo para cumplir con los elementos promocionales de Play. [11]
- **Capturas para teléfono:** preparar capturas reales, legibles y sin datos personales de Resumen, Inventario/stock bajo, detalle de receta/costo, registro de venta e Historial/merma, en español de México. Usar PNG o JPEG; la guía establece dimensión mínima de 320 px y máxima de 3,840 px y limita la proporción de lado largo respecto al corto a 2.3:1 para capturas estándar. Confirmar la cantidad y requisitos del tipo de dispositivo en Play Console al cargar. [11]
- **Video de vista previa:** opcional; no necesario para este primer borrador. Si se añade, debe representar la experiencia real y cumplir políticas. [11]

## Pendientes antes de completar la consola

1. Confirmar titular/cuenta, tipo y fecha de creación, correo y URL de soporte, URL pública de privacidad, países/territorios, precio y disponibilidad gratuita/de pago.
2. Auditar AAB, manifiesto, permisos, SDKs, endpoints y transferencias de datos; después completar Data safety y confirmar la respuesta de anuncios.
3. Aprobar audiencia objetivo, agregar y probar el enlace a privacidad en la app, y verificar que las notas de revisores describan el acceso real.
4. Completar cuestionario IARC y preparar assets finales desde la candidata nativa; comprobar target API 36 o superior.
5. Detenerse antes de cualquier envío: este documento prepara metadatos, pero no autoriza ni realiza carga, revisión o publicación.

## Referencias

[1]: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en "Target API level requirements for Google Play apps"
[2]: https://support.google.com/googleplay/android-developer/answer/10787469?hl=en "Provide information for Google Play Data safety"
[3]: https://support.google.com/googleplay/android-developer/answer/9859455?hl=en "Prepare your app for review"
[4]: https://support.google.com/googleplay/android-developer/answer/9867159?hl=en "Manage target audience and app content settings"
[5]: https://support.google.com/googleplay/android-developer/answer/9859655?hl=en "Content rating requirements for apps and games"
[6]: https://support.google.com/googleplay/android-developer/answer/15748846?hl=en "Requirements for providing sign-in details for review"
[7]: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en "App testing requirements for new personal developer accounts"
[8]: https://support.google.com/googleplay/android-developer/answer/9898842?hl=en "Metadata policy"
[9]: https://support.google.com/googleplay/android-developer/answer/13393723?hl=en "Best practices for your store listing"
[10]: https://developer.android.com/distribute/google-play/resources/icon-design-specifications "Google Play icon design specifications"
[11]: https://support.google.com/googleplay/android-developer/answer/9866151?hl=en "Add preview assets to showcase your app"
[12]: https://support.google.com/googleplay/android-developer/answer/9859673?hl=es "Elegir la categoría y las etiquetas de una aplicación o un juego"
[13]: https://support.google.com/googleplay/android-developer/answer/12053285?hl=es "Realizar pruebas A/B en tu ficha de Play Store"
