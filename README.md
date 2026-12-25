# Gym Routines

![CI](https://github.com/FelipePoliszuk/gym-routines/actions/workflows/ci.yml/badge.svg)

Genera una rutina de gimnasio con inteligencia artificial a partir de la edad, el peso, la experiencia, el objetivo y los días disponibles. También tiene en cuenta lesiones u otras observaciones. Está publicada en https://gym-routines-ygr.vercel.app.

![Pantalla principal en el tema oscuro, con el formulario completo](docs/formulario.webp)

Es una app de React con TypeScript y Tailwind CSS. El navegador nunca habla con Gemini: llama a una función serverless de Vercel que valida los datos, le pide la rutina a Google Gemini y controla la respuesta antes de devolverla. La clave de la API queda en el servidor.

## Qué hace

- Arma la rutina en español o en inglés, según el idioma de la interfaz.
- Guarda las últimas 20 rutinas en el navegador, para volver a verlas sin generarlas de nuevo.
- Comparte una rutina con un link que la lleva adentro, sin base de datos.
- Copia la rutina como texto, la imprime o la guarda en PDF.
- Tiene tema claro y oscuro. Arranca con el del sistema y recuerda el que se elija.

![Rutina de tres días adaptada a una molestia de rodilla](docs/rutina.webp)

## Cómo funciona

1. El formulario valida los datos y los manda a `POST /api/generate-routine`.
2. La función limita los pedidos por IP, vuelve a validar los datos y arma el prompt.
3. Gemini responde un JSON que sigue un schema con la forma de la rutina.
4. La función revisa ese JSON y lo devuelve. Si algo falla, el front muestra un mensaje claro.

## Requisitos

- Node.js 22 o superior.
- Una clave de la API de Gemini. Se crea en [Google AI Studio](https://aistudio.google.com/app/apikey).

## Puesta en marcha

```bash
npm install
cp .env.example .env   # completar GOOGLE_API_KEY
npm run dev            # app y API en http://localhost:5173
```

## Comandos

```bash
npm run dev       # servidor local con la app y la API
npm test          # tests unitarios con Vitest
npm run test:e2e  # tests de punta a punta con Playwright
npm run lint      # ESLint
npm run build     # chequeo de tipos y build en dist/
npm run preview   # servir dist/ para revisar el build (sin la API)
```

Los tests de Playwright usan el Google Chrome instalado, en tamaño de escritorio y de celular. Corren sobre el build y con la API simulada, así que no llaman a Gemini ni necesitan una clave.

## Variables de entorno

| Variable | Uso |
|---|---|
| `GOOGLE_API_KEY` | Clave de la API de Gemini. Obligatoria. |
| `GEMINI_MODEL` | Modelo de Gemini. Opcional, por defecto `gemini-3.5-flash-lite`. |

En local se leen de `.env`, que git ignora. En Vercel se cargan en las variables de entorno del proyecto.

## Estructura

```
api/
  generate-routine.js   función serverless: método, límite por IP, validación y errores
  _lib/                 validación, prompt, cliente de Gemini, rate limit y sus tests
docs/                   capturas de este README
e2e/                    tests de Playwright
public/                 favicon, ícono para iOS e imagen de vista previa para redes
src/
  assets/               imagen del hero en WebP
  components/           Header, Hero, Form, ChoiceGroup, RoutineSkeleton, ErrorAlert,
                        RoutineCard, RoutineActions, SavedRoutines, Footer,
                        LanguageProvider e íconos SVG
  hooks/                idioma, tema y rutinas guardadas
  lib/
    routine.ts          tipos, límites, llamada a la API y formato del resultado
    messages.ts         textos de la interfaz en español y en inglés
    saved-routines.ts   historial en localStorage
    share.ts            link que lleva la rutina comprimida
    preferences.ts      lectura y escritura segura de localStorage
vite.config.ts          plugin que sirve la función de api/ durante el desarrollo
```

## Publicación

En Vercel, `dist/` se publica como sitio estático y cada archivo de `api/` como una función. Solo hace falta cargar `GOOGLE_API_KEY` en el proyecto.

GitHub Actions corre lint, tests unitarios, build y tests de Playwright en cada push a `main` y en cada pull request.

## Notas

- La carpeta `api/_lib/` empieza con guion bajo para que Vercel no publique sus archivos como funciones. Por eso los tests de la función también están ahí.
- El límite es de 15 pedidos cada 15 minutos por IP y se guarda en memoria. En Vercel cada instancia lleva su propia cuenta, así que frena el abuso pero no es un límite global exacto.
- La API no manda encabezados CORS: desde el navegador solo la puede usar la propia app.
- El link para compartir lleva la rutina comprimida después del `#`, la parte que el navegador no manda al servidor. No incluye las respuestas del formulario, aunque la descripción que escribe Gemini puede mencionarlas.
- El idioma se manda junto con los datos y Gemini escribe la rutina en ese idioma, en la misma llamada. Cambiar el idioma de la interfaz no traduce las rutinas ya generadas.
- La tipografía Inter se sirve desde el propio sitio con `@fontsource-variable/inter`, sin pedidos a Google Fonts.
- El amarillo de acento (`#ffd500`, el mismo del portafolio) se define una sola vez, como color `brand`, en `src/index.css`. Ahí también están los colores de cada tema.
- Las etiquetas Open Graph de `index.html` apuntan a la URL de producción. Si cambia el dominio, hay que actualizarlas.

## Autor

Felipe Poliszuk. Más proyectos en https://felipepoliszuk.vercel.app.
