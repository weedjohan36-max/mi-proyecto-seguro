# Tostador QR — resultados del MVP

## Inventario local y alertas
- [x] Registrar ingredientes con identificador interno, nombre, unidad base (g, ml o pza), existencia inicial, costo del paquete en MXN, tamaño del paquete expresado en la unidad base, alerta de stock mínimo y proveedor habitual opcional.
- [x] Mostrar existencia, estado Disponible/Stock bajo, costo por kg/L o pieza y valor estimado; mostrar alerta cuando la existencia sea menor o igual al mínimo.
- [x] Registrar entradas de mercancía que aumentan existencias y ajustes de inventario que establecen la nueva existencia física; registrar cada cambio en movimientos.
- [x] Incluir datos demo iniciales: Jitomate (ING-TOM-001, 5.000 g, mínimo 1.000 g, paquete de 1.000 g a $32 MXN, Proveedor A); Cebolla (ING-CEB-002, 3.000 g, mínimo 500 g, paquete de 1.000 g a $24 MXN, Proveedor A); Pollo (ING-POL-003, 8.000 g, mínimo 2.000 g, paquete de 1.000 g a $115 MXN, Proveedor B); Arroz (ING-ARR-004, 4.000 g, mínimo 1.000 g, paquete de 1.000 g a $28 MXN, Proveedor A).

## Recetas y ventas
- [x] Crear recetas con nombre, precio de venta MXN, uno o más ingredientes y cantidad de cada ingrediente por platillo; permitir añadir ingredientes adicionales a una receta.
- [x] Mostrar costo teórico de cada receta y margen bruto estimado (precio menos costo teórico).
- [x] Registrar venta de una receta por cantidad; confirmar solo si existen cantidades suficientes de todos sus ingredientes y, al confirmar, descontar ingredientes, registrar movimientos y guardar venta, importe total y costo teórico.
- [x] Incluir recetas demo: Platillo de pollo a $180 MXN (200 g de jitomate, 150 g de cebolla y 250 g de pollo) y Arroz preparado a $65 MXN (180 g de arroz y 30 g de cebolla).

## Mermas
- [x] Registrar merma indicando ingrediente, cantidad y motivo (Caducidad, Preparación, Producto dañado, Error de cocina u Otro); rechazar cantidades no positivas o superiores a la existencia, descontar inventario, calcular costo y registrar movimiento.

## Proveedores y cotizaciones
- [x] Guardar cotizaciones manuales por ingrediente, proveedor y precio en MXN por kg/L o pieza; comparar ofertas por ingrediente y señalar la de menor precio. No consultar tiendas automáticamente.
- [x] Incluir cotizaciones demo del prototipo: Jitomate, Proveedor A, $32/kg; Jitomate, Proveedor B, $28/kg; Pollo, Proveedor A, $119/kg; Pollo, Proveedor B, $115/kg.

## Resumen e historial
- [x] El resumen diario muestra ventas registradas hoy, costo teórico vendido, costo de mermas y número de productos bajo mínimo; debe listar ingredientes que requieren reposición y ofrecer accesos a las acciones principales.
- [x] El historial muestra fecha, producto, tipo de movimiento, cantidad con unidad y detalle; incluir altas, entradas, ajustes, ventas y mermas.

## Etiquetas QR
- [x] Generar una etiqueta imprimible por ingrediente cuyo QR contiene el identificador interno y cuyo texto muestra nombre e identificador. El escaneo con cámara no forma parte del MVP.

## Respaldo y límites de la demo
- [x] Guardar datos únicamente en el almacenamiento local del dispositivo; no sincronizar entre teléfonos ni conectarse a caja/POS.
- [x] Permitir exportar e importar respaldos JSON; rechazar archivos inválidos o incompatibles, y permitir restablecer los datos demo con confirmación.
- [x] Mostrar el aviso: «Versión de prueba: los datos se guardan únicamente en este dispositivo. No sincroniza entre teléfonos ni se conecta a caja/POS. Exporta respaldos con frecuencia. No uses datos reales sensibles.»

## Integración continua

- [x] Preparar `.github/workflows/ci.yml` para pull requests y pushes a `main`; ejecuta `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm check`, `pnpm test` (incluye las pruebas de dominio) y `pnpm build`. La primera ejecución remota queda pendiente porque `origin` actualmente es el repositorio administrado por Manus, no un remoto de GitHub.

## Verificación
- `pnpm lint` y `pnpm check` pasan.
- `pnpm test`: 33 pruebas pasan y 1 prueba existente está omitida.
- La exportación Expo para Web y la respuesta de Metro se verificaron; Expo Go no se ha probado en un teléfono físico y la app no se ha publicado.
