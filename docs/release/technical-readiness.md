# Preparación técnica de release — Tostador QR

## Línea base observada

- Nombre y versión visibles declarados en `app.config.ts`: **Tostador QR**, `1.0.0`.
- Identificador iOS (`ios.bundleIdentifier`): `space.manus.tostadorqr.t006184228575679`.
- Identificador Android (`android.package`): `space.manus.tostadorqr.t006184228575679`.
- `package.json` declara Expo `~58.0.26` y React Native `0.88.1`.
- En la configuración de `expo-build-properties` se declara **`minSdkVersion: 24`**. No es el target SDK.
- **Target SDK Android: no verificado.** `app.config.ts` no fija `targetSdkVersion`; tampoco se generó ni inspeccionó la configuración nativa efectiva o el manifiesto del binario. Por tanto, no hay evidencia aquí de que el target sea API 36 o superior. La versión del SDK de Expo por sí sola no confirma el target de este proyecto.
- En la configuración inicial revisada, `app.config.ts` declaraba el permiso Android `POST_NOTIFICATIONS`; se retiró posteriormente al no hallar uso de notificaciones en las pantallas cliente del MVP. Ver el estado de validación para los permisos que siguen en el prebuild temporal.
- No se encontró `eas.json` existente. No se asignó `projectId` ni se añadieron credenciales, certificados o secretos.

## Perfiles EAS agregados

`eas.json` define dos perfiles mínimos:

- `qa`: distribución `internal`, con `autoIncrement: true` para generar instalaciones internas; Expo documenta APK como salida Android por defecto para distribución interna. En iOS se requiere aprovisionamiento interno y dispositivos registrados para distribución Ad Hoc.
- `production`: perfil de tienda sin `distribution: internal`; la salida Android predeterminada para tiendas es AAB. También activa `autoIncrement: true`.
- En `cli`, `appVersionSource: remote` y `autoIncrement: true` hacen que EAS administre de forma remota los números de build Android (`versionCode`) e iOS (`buildNumber`), reduciendo el riesgo de reutilizarlos. La versión de usuario `1.0.0` no se incrementa automáticamente. Antes de compilar, hay que confirmar si existen números usados/publicados previamente y, si corresponde, inicializar/sincronizar los valores remotos con ellos. [1] [2]

La sintaxis de esos campos se verificó contra la referencia oficial de Expo. [1] [2] No se configuró `projectId` porque no consta en los archivos examinados y no debe inventarse.

## Estado de validación — 5 de diciembre de 2026

- `pnpm install --prefer-offline` restauró `node_modules`. Se alinearon seis paquetes Expo con las versiones compatibles recomendadas para SDK 58.
- Pasaron `npx expo install --check`, `npx expo-doctor@latest` (20/20), `pnpm lint` y `pnpm check`. `pnpm test`: 31 pruebas pasaron y 1 prueba quedó omitida (`tests/auth.logout.test.ts`).
- Preview Web en 8081 y salud de API en 3000 respondieron HTTP 200 después de reiniciar ambos procesos por WebDev.
- Se fijó `targetSdkVersion: 36` en `expo-build-properties`. Un `npx expo prebuild --platform android --no-install` temporal escribió `android.targetSdkVersion=36` en `android/gradle.properties`; **esto es evidencia de configuración generada, no una inspección del manifiesto fusionado de release ni del AAB firmado; validar otra vez en el build candidato.**
- Al no encontrarse usos cliente de audio, vídeo o notificaciones, se retiraron `expo-audio`, `expo-video` y `expo-notifications` de dependencias directas, plugins y permiso Android explícito `POST_NOTIFICATIONS`. En el AndroidManifest temporal quedaron `INTERNET`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW` y `VIBRATE`; revisar límites/justificación de cada uno en el manifiesto fusionado. No se generaron los artefactos nativos iOS.
- La matriz QA física quedó completa como procedimiento con casos D-01 a D-15, pero sigue sin ejecutarse en teléfonos.
- No se generó ningún binario, no se probó en dispositivos físicos, no se entró a consolas ni se envió o publicó la app.

## Bloqueos y alcance pendientes

- Inspeccionar el manifiesto efectivo del AAB de producción y confirmar que su target es API 36 o superior; el valor obtenido en configuración Expo/Gradle no sustituye esa verificación.
- Revisar permisos Android restantes (`READ/WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW`, `VIBRATE`) y verificar `Info.plist` y entitlements iOS del release.
- Vincular el proyecto EAS mediante el flujo legítimo y confirmar el `projectId`, historial de numeración remota y ruta de firma. No se añadieron identificadores inventados ni credenciales.
- Confirmar cuentas de Apple/Google, dispositivos internos iOS registrados, datos legales y contacto, URLs públicas aprobadas, territorios, precio y audiencia.
- Ejecutar la matriz en iPhone y Android físicos con build interno firmado. Solo después, preparar y revisar artefactos finales de tienda.
- El envío, revisión y publicación continúan sin realizarse y requieren autorización separada del usuario.

## Referencias

[1]: https://docs.expo.dev/build/eas-json/ "Configure Expo Build with eas.json"
[2]: https://docs.expo.dev/build-reference/app-versions/ "App version management"
[3]: https://docs.expo.dev/build/internal-distribution/ "Internal distribution"
