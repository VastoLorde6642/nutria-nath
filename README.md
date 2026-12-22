# Nutria Nath — código fuente

Aplicación web React + TypeScript basada en los tres Excel adjuntos.

## Ejecutar localmente

1. Instala Node.js 20 o superior.
2. Descomprime el proyecto y abre una terminal en esta carpeta.
3. Ejecuta:

```bash
npm install
npm run dev
```

4. Abre la URL local que indique Vite (normalmente http://localhost:5173).
5. Para compilar: `npm run build`.

## Qué incluye

- Calculadora de requerimiento energético con Harris-Benedict, Mifflin-St Jeor y kcal/kg; peso de referencia IMC 22 y rango IMC 18.5–24.9.
- Distribución de macros configurable y modo de distribución diabética 45/25/30 que figura en el Excel energético.
- Base de equivalentes y suplementos extraída de las fórmulas del archivo “Cálculo Distribución de Nutrientes Nath”.
- Porciones interactivas, totales y comparación contra metas.
- Importación de múltiples PDF con extracción de texto mediante PDF.js y segmentación heurística por encabezados de comida. La clasificación debe revisarse: documentos con tablas complejas, encabezados en columnas o PDF escaneados pueden requerir OCR y ajuste manual.
- Biblioteca visual de menús y exportación de biblioteca a PDF.
- Biblioteca de ejercicios con series, repeticiones, peso, frecuencia y PDF de rutina.
- Guardado local de demostración mediante localStorage.

## Persistencia multi-equipo y privacidad

La aplicación tal como se entrega guarda los datos en el navegador local. Para uso real multi-equipo, crea un proyecto Supabase, ejecuta `supabase-schema.sql`, configura `.env` con URL y anon key, y conecta la autenticación y las operaciones CRUD al cliente Supabase. El esquema aplica Row Level Security y crea un bucket privado para archivos. No publiques expedientes de pacientes en un bucket público.

## Notas de fidelidad de Excel

Los valores por porción en `src/nutrition.ts` se transcribieron de las fórmulas visibles del Excel de distribución. Los tres Excel tienen criterios de cálculo distintos: el de requerimiento energético presenta ecuaciones HB/MSJ, AF, ajustes y escenarios de pérdida/mantenimiento/ganancia; el de cálculo de nutrientes presenta una distribución 43/22/35 y 2,200 kcal de ejemplo; el de distribución Nath presenta cantidades por porción y reparto por tiempos. La interfaz permite seleccionar ecuación y editar porcentajes para no asumir que una sola distribución aplica a todos los pacientes. Revisar las celdas de los Excel antes de usar clínicamente, especialmente productos cuyas fórmulas no especifican todos los macros.

## Importación PDF

La importación intenta detectar los encabezados Desayuno, Almuerzo, Cena y Merienda y agrupar el texto que sigue hasta el próximo encabezado. No puede garantizar la clasificación perfecta en cualquier formato; se recomienda validar la vista previa antes de guardar o prescribir. PDF escaneado necesita OCR adicional.
