# Saytap

**Hablas 3 segundos. Aparece la pantalla.** Saytap es el asistente por voz sin chat para llevar un negocio local: reseñas, agenda y gastos en un toque.

- 🌐 Web: [https://saytap.tech](https://saytap.tech)
- 📦 Código: [https://github.com/MarcGtech/Saytap](https://github.com/MarcGtech/Saytap)
- ⚖️ Licencia: [Apache-2.0](./LICENSE)

Dices una frase y la IA dibuja **en streaming** la pantalla exacta para actuar con un toque. Sin burbujas de chat ni muros de texto: la respuesta es la interfaz.

La demo gira en torno a negocios locales **100 % ficticios**: **Centro Aura · Estética** (por defecto), **Gestoría Norte** e **Inmobiliaria Soler**. Se cambian con un toque en `Demo en vivo`.

## Tres flujos interactivos

1. **Responder y ajustar una reseña**: elige el tono (Cercano / Formal / Breve) y el gesto comercial (Tratamiento gratis / 15 % / Sin oferta), edita la respuesta, cópiala o apruébala.
2. **Recolocar agenda**: línea temporal del día con el hueco liberado, lista de espera con encaje horario, **Asignar este hueco**, **Copiar aviso**, dejar libre o bloquear.
3. **Gastos y suscripciones del mes**: suscripciones y créditos de IA que caducan, gasto mensual y ahorro potencial que se recalcula en vivo; Mantener, Cancelar renovación o Usar créditos ya, y **Confirmar plan de ahorro**.

Además:

- **«Ponme al día»**: un único resumen del turno que junta los tres bloques en una pantalla para resolverlos uno a uno (`3 de 3 · Turno al día`).
- **Edición por voz**: con una pantalla abierta, di o escribe un ajuste («más breve», «sin oferta») y se redibuja solo esa pantalla.
- **Reglas aprendidas**: si pides guardar una preferencia del negocio, queda como regla activa y se aplica a las siguientes pantallas.
- **Contexto largo (Savant)**: interruptor que añade un historial largo ficticio (60 reseñas o 6 meses de cargos) y lo analiza con SubQ Savant para mostrar hallazgos accionables encima de la pantalla.

## Cómo se usa OpenUI

Saytap está construido con OpenUI (`@openuidev/react-lang` + `@openuidev/lang-core`), el motor de interfaces generativas:

- `src/lib/library.tsx`: biblioteca de componentes OpenUI propia, definida con `defineComponent` y `createLibrary` de `@openuidev/react-lang`: tarjetas de reseña, línea temporal de agenda, paneles de gastos, hallazgos de contexto largo y el resumen «Ponme al día». Todos son interactivos (botones, selectores y acciones de un toque).
- `npm run generate` (se lanza antes de `dev` y `build`) usa el CLI de OpenUI para generar `src/generated/spec.json`, la especificación de esa biblioteca.
- `src/app/api/generar/route.ts`: con `generateSystemPrompt` de `@openuidev/lang-core` construye el system prompt que obliga al modelo a responder **solo con un programa OpenUI Lang**, nunca con texto de chat. El programa se devuelve en streaming.
- `src/components/voz-app.tsx`: zona de voz (Web Speech API en `es-ES`, chips de ejemplo de un toque y campo de texto) y el `<Renderer>` de `@openuidev/react-lang`, que dibuja la pantalla mientras llega el stream (`isStreaming`). El resultado es una pantalla para tocar y actuar, no una conversación.

## Cómo se usa SubQ Savant (contexto largo)

Con el interruptor **Contexto largo (Savant)** activado, Saytap añade al mensaje un historial largo 100 % ficticio del negocio (`src/lib/historial.ts`: 60 reseñas de clientes o 6 meses de cargos de suscripciones y créditos) y envía la petición a **`subq-savant-latest`** en `https://api.subq.ai/v1/chat/completions` (`src/app/api/generar/route.ts`).

Savant analiza ese contexto largo y devuelve un programa OpenUI Lang con hallazgos accionables (patrones repetidos en reseñas, cargos duplicados o créditos a punto de caducar) que se muestran encima de la pantalla interactiva. La insignia de motor indica **SubQ Savant** y el tiempo de respuesta.

Si Savant no emite texto visible antes de `SAVANT_TIMEOUT_MS` (45 s por defecto) o no hay `SUBQ_API_KEY`, entra Gemini; si Gemini falla por red o cuota, un respaldo local emite en streaming un programa OpenUI Lang válido para que la demo nunca se rompa. El modelo que ha respondido siempre se muestra en pantalla.

## Arrancar en local

```bash
npm install
cp .env.example .env.local   # y rellena tus claves
npm run dev
```

`.env.local` está excluido de Git: nunca subas claves al repositorio.

## Variables de entorno

| Variable | Para qué |
| --- | --- |
| `GEMINI_API_KEY` | Clave de Google AI Studio (nivel gratuito) |
| `GEMINI_MODEL` | Modelos en orden, separados por comas (por defecto `gemini-3-flash-preview,gemini-3.8-flash`) |
| `SUBQ_API_KEY` | Clave de SubQ para el modo Contexto largo (Savant) |
| `SAVANT_MODEL`, `SAVANT_TIMEOUT_MS` | Modelo de Savant (`subq-savant-latest`) y espera máxima del primer texto (45 s) |
| `NEXT_PUBLIC_SITE_URL` | Opcional; los metadatos ya apuntan a `https://saytap.tech` |
| `FORZAR_RESPALDO` | `1` para probar el respaldo local sin llamar a ningún modelo |

## Desplegar (Vercel / Netlify)

App Next.js estándar: importa [MarcGtech/Saytap](https://github.com/MarcGtech/Saytap), añade las variables de entorno de arriba y despliega. Después conecta el dominio `saytap.tech` al proyecto.

## Concursos

- [Burn The Chat · OpenUI](https://burnthechat.com): interfaces generativas sin chat; la respuesta es la pantalla.
- [Subquadratic Contextmaxxing](https://subq.ai/contextmax): análisis de contexto largo con SubQ Savant.
- [.tech No Excuses Fund](https://noexcuses.get.tech/): dominio `saytap.tech`.
- [Merry Shipmas · NERDCONF](https://merryshipmas.com/rules).

## Autoría y licencia

MarcGtech. Licencia [Apache-2.0](./LICENSE).

## Languages / Idiomas (EN | ES)

Saytap is fully bilingual. The language is detected from the browser (`navigator.language` starting with `es` → Spanish, anything else → English), can be forced with `?lang=en` / `?lang=es`, is remembered in `localStorage` (`saytap_lang`) and can be switched at any time with the **EN | ES** toggle in the header.
`POST /api/generar` accepts `idioma: "en" | "es"` (default `"es"`); prompts, cache keys and offline OpenUI fallbacks are language-specific.
