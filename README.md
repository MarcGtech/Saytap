# Voz a Interfaz

**Hablas 3 segundos. Aparece la pantalla.** El asistente por voz sin chat para llevar un negocio local: reseñas, agenda y gastos en un toque. Web app para el buildathon [Burn The Chat](https://burnthechat.com) de OpenUI: dices una frase y OpenUI dibuja en streaming la pantalla exacta para actuar con un toque. Sin burbujas de chat ni muros de texto.

La demo gira en torno a un único negocio local ficticio, **Centro Aura** (centro de estética: tratamientos faciales, cabina y diagnóstico de piel). En `Demo en vivo` puedes cambiar a otros dos negocios ficticios, **Gestoría Norte** e **Inmobiliaria Soler**.

## Tres casos de Centro Aura (datos 100 % ficticios)

1. **Reseña de cliente**: elige el tono (Cercano / Formal / Breve) y el gesto comercial (Tratamiento gratis / 15 % / Sin oferta), edita la respuesta, cópiala o apruébala.
2. **Recolocar agenda**: línea temporal del día con el hueco liberado, lista de espera con encaje horario, **Asignar este hueco**, **Copiar aviso**, dejar libre o bloquear.
3. **Gastos del mes** (suscripciones y créditos de IA que paga el estudio): gasto mensual, ahorro potencial que se recalcula en vivo y créditos que caducan; Mantener, Cancelar renovación o Usar créditos ya, y **Confirmar plan de ahorro**.

Interruptor **Contexto largo (Savant)**: añade un historial largo ficticio de Centro Aura (60 reseñas o 6 meses de cargos) y lo analiza con SubQ Savant para mostrar hallazgos accionables encima de la pantalla.

## Cómo funciona

- `src/lib/library.tsx`: biblioteca OpenUI propia (`@openuidev/react-lang`: `defineComponent` + `createLibrary`), con componentes interactivos.
- `npm run generate` (se lanza antes de `dev` y `build`) genera `src/generated/spec.json` con el CLI de OpenUI.
- `src/app/api/generar/route.ts`: construye el system prompt con `generateSystemPrompt` y pide **OpenUI Lang** en streaming a Gemini (o a Savant en modo contexto largo). Si Savant no responde a tiempo, entra Gemini; si Gemini falla por red o cuota, un respaldo local emite en streaming un programa OpenUI Lang válido para que la demo nunca se rompa.
- `src/components/voz-app.tsx`: zona de voz (Web Speech API en `es-ES`, chips de ejemplo, campo de texto) y `<Renderer>` de OpenUI que dibuja la pantalla mientras llega el stream.

## Arrancar en local

```bash
npm install
cp .env.example .env.local   # y rellena tus claves
npm run dev
```

## Variables de entorno

| Variable | Para qué |
| --- | --- |
| `GEMINI_API_KEY` | Clave de Google AI Studio (nivel gratuito) |
| `GEMINI_MODEL` | Modelos en orden, separados por comas (por defecto `gemini-3-flash-preview,gemini-3.8-flash`) |
| `SUBQ_API_KEY` | Clave de SubQ, opcional (modo Contexto largo) |
| `SAVANT_MODEL`, `SAVANT_TIMEOUT_MS` | Modelo de Savant y espera máxima del primer texto (45 s) |
| `NEXT_PUBLIC_SITE_URL` | URL pública, para las etiquetas Open Graph |
| `FORZAR_RESPALDO` | `1` para probar el respaldo local sin llamar a ningún modelo |

## Desplegar (Vercel / Netlify, plan gratuito)

App Next.js estándar: importa el repositorio, añade las variables de entorno de arriba y despliega. Para un dominio `.tech`, apúntalo al proyecto y pon `NEXT_PUBLIC_SITE_URL=https://tu-dominio.tech`.

## Autoría y licencia

Marco Guilla · Ana Gui ([@AnaGuiDev](https://github.com/AnaGuiDev)). Licencia [Apache-2.0](./LICENSE).
