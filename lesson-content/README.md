# Contenido curricular de Cadence

**schemaVersion: 1.0.0**

`approved/` es la fuente única del contenido que carga la app: 6 categorías, 30 habilidades, 91 lecciones, 406 etapas, 408 ejemplos musicales, 2240 eventos de acorde y 11847 eventos de nota. Cada etapa tiene un ejemplo principal; dos incluyen además una alternativa.

El laboratorio «Acompañar sin marcar todos los tiempos» es la lección 16 de Acompañamiento y voicings: seis etapas de nivel 10 a 15, con swing escrito, voicings sin fundamental, tensiones y dominantes alteradas. Su referencia final contiene cuatro vueltas y un cierre. La dificultad admite valores de 1 a 15 sin recalificar las lecciones existentes; cada categoría conserva al menos 15 lecciones y puede crecer con orden correlativo.

## Estructura

- `approved/`: siete arrays JSON con categorías, habilidades, lecciones, etapas, progresiones, acordes y notas.
- `schemas/`: contratos JSON Schema de esas siete entidades.
- `tools/scripts/curriculum.py`: validación, exportación MIDI e importación a SQLite.
- `tools/tests/test_curriculum.py`: pruebas del contrato y de las herramientas.
- `tools/requirements.txt`: dependencias Python de las herramientas.

La app consume directamente los JSON aprobados; no necesita MIDI preexportados ni una base SQLite curricular. Los backups, borradores duplicados, reportes y scripts del proceso de revisión por agentes no forman parte de esta estructura.

## Validar y exportar

Requiere Python 3.10 o superior. Desde `lesson-content/`:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r tools/requirements.txt
.venv/bin/python -m unittest discover -s tools/tests -v
.venv/bin/python tools/scripts/curriculum.py validate --mode global --data approved
.venv/bin/python tools/scripts/curriculum.py export-midi prog-rhythm-004-02-primary --data approved --output /tmp/ejemplo.mid
.venv/bin/python tools/scripts/curriculum.py import-sqlite --mode global --data approved --database /tmp/curriculum.sqlite
```

La importación SQLite es una utilidad de referencia, no la base de datos de la app. Para evitar residuos de versiones anteriores, importa a una base nueva.

## Relaciones y tiempos

Carga una lección, sus etapas por `order` y las progresiones de cada etapa. Los acordes y notas deben pertenecer siempre al mismo `progressionId`; cambiar de ejemplo cambia ambos conjuntos de eventos.

Los tiempos se expresan en beats de negra y BPM significa negras por minuto. La duración total es `totalBars × numerator × (4 / denominator)`. El validador comprueba los esquemas, las relaciones, la cobertura curricular y la coherencia temporal; no sustituye la escucha ni la revisión musical.

Las sugerencias `simplifyHint` y `extendHint` son instrucciones escritas, no versiones musicales adicionales. Las variantes reproducibles solo existen cuando tienen su propia progresión y sus propios eventos.
