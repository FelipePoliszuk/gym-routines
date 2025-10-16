# 🚀 Guía de Despliegue en Vercel

Este documento explica cómo desplegar la aplicación **Gym Routines** en Vercel.

## 📋 Prerequisitos

1. Una cuenta en [Vercel](https://vercel.com)
2. Tu API Key de Google Generative AI (Gemini)
   - Obtén tu API Key aquí: https://makersuite.google.com/app/apikey

## 🔧 Pasos para Desplegar

### 1. Preparar el Repositorio

Asegúrate de que tu código esté en un repositorio de Git (GitHub, GitLab, o Bitbucket).

```bash
git add .
git commit -m "Preparado para despliegue en Vercel"
git push origin main
```

### 2. Importar Proyecto en Vercel

1. Ve a [https://vercel.com](https://vercel.com) e inicia sesión
2. Haz clic en **"Add New Project"**
3. Importa tu repositorio de Git
4. Vercel detectará automáticamente que es un proyecto Vite

### 3. Configurar Variables de Entorno

Antes de desplegar, necesitas configurar la variable de entorno para la API Key:

1. En la página de configuración del proyecto en Vercel, ve a **"Environment Variables"**
2. Agrega la siguiente variable:
   - **Name**: `GOOGLE_API_KEY`
   - **Value**: Tu API Key de Google Generative AI
   - **Environment**: Production (y opcionalmente Preview y Development)

### 4. Configuración de Build

Vercel debería detectar automáticamente la configuración, pero verifica que sea correcta:

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 5. Desplegar

1. Haz clic en **"Deploy"**
2. Espera a que Vercel construya y despliegue tu aplicación (2-3 minutos)
3. Una vez completado, recibirás una URL de producción (ej: `https://gym-routines.vercel.app`)

## 🔄 Despliegues Futuros

Cada vez que hagas push a tu rama principal, Vercel automáticamente:

- Construirá tu aplicación
- Ejecutará las pruebas (si las hay)
- Desplegará la nueva versión

## 🧪 Testing en Local

Para probar el proyecto localmente con las funciones serverless:

```bash
# Instalar dependencias
npm install

# Crear archivo .env con tu API Key
echo "GOOGLE_API_KEY=tu_api_key_aquí" > .env

# Instalar Vercel CLI (opcional, para testing local de funciones serverless)
npm install -g vercel

# Ejecutar en modo desarrollo
vercel dev
```

## 📝 Estructura del Proyecto

```
gym-routines/
├── api/                      # Serverless functions (backend)
│   └── generate-routine.js   # Endpoint de generación de rutinas
├── src/                      # Frontend (React + Vite)
│   ├── components/
│   └── App.tsx
├── vercel.json              # Configuración de Vercel
├── .env.example             # Ejemplo de variables de entorno
└── package.json
```

## ⚠️ Notas Importantes

1. **API Key Segura**: Nunca subas tu archivo `.env` al repositorio. La API Key debe estar solo en las variables de entorno de Vercel.

2. **Rate Limiting**: La función serverless incluye rate limiting básico (15 requests por 15 minutos por IP). En producción considera usar una solución más robusta como Vercel KV o Upstash Redis.

3. **Costos**:

   - Vercel tiene un plan gratuito generoso
   - Google Generative AI tiene límites gratuitos, verifica los costos en https://ai.google.dev/pricing

4. **Dominios Personalizados**: Puedes agregar tu propio dominio en la configuración del proyecto en Vercel.

## 🐛 Troubleshooting

### Error: "Server does not have an API key configured"

- Verifica que la variable de entorno `GOOGLE_API_KEY` esté configurada correctamente en Vercel
- Asegúrate de haber desplegado nuevamente después de agregar la variable

### Error 429: Too Many Requests

- El rate limiting está activo. Espera 15 minutos antes de intentar nuevamente
- Considera implementar un sistema de autenticación para límites personalizados

### La aplicación no carga

- Verifica los logs en el Dashboard de Vercel
- Asegúrate de que el build se completó exitosamente
- Revisa que todas las rutas de la API estén correctas

## 📞 Soporte

Si tienes problemas, revisa:

- [Documentación de Vercel](https://vercel.com/docs)
- [Documentación de Google Generative AI](https://ai.google.dev/docs)
