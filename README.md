# GitHub Link Creator

Aplicación Next.js para generar enlaces directos GitHub Raw y jsDelivr CDN, configurar repositorios públicos y explorar sus ramas, carpetas y archivos.

## Requisitos

- Node.js 20 o superior.
- npm 10 o superior.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre la URL local indicada por Next.js. Para comprobar el build de producción:

```bash
npm run build
npm start
```

## Variables de entorno

`GITHUB_TOKEN` es opcional y se utiliza exclusivamente en el servidor para aumentar el límite de solicitudes de GitHub API. No uses el prefijo `NEXT_PUBLIC_` y nunca guardes tokens reales en Git.

Crea `.env.local` solo si deseas usarlo:

```env
GITHUB_TOKEN=
```

La aplicación funciona sin token, sujeta al límite público de GitHub API.

## Subir a GitHub

Usa la URL real de un repositorio creado por ti:

```bash
git init
git add .
git commit -m "Initial production-ready release"
git branch -M main
git remote add origin URL_DEL_REPOSITORIO
git push -u origin main
```

Este proyecto ya contiene Git, por lo que no es necesario repetir `git init`. No se configura ni publica ningún remoto automáticamente.

## Desplegar en Vercel

1. Importa el repositorio desde el panel de Vercel.
2. Confirma que Vercel detecte el framework Next.js.
3. Mantén la configuración predeterminada de build y salida.
4. Agrega `GITHUB_TOKEN` en las variables de entorno solo si lo deseas.
5. Ejecuta el despliegue.

La aplicación utiliza rutas internas relativas y no necesita conocer previamente el dominio de Vercel o un dominio personalizado futuro.

## Alcance actual

- Generación manual desde rutas y URLs compatibles.
- Conexión de múltiples repositorios públicos.
- Explorador de carpetas y archivos con selector de ramas.
- Persistencia local en el navegador.
- Enlaces GitHub Raw y jsDelivr CDN.
- Copia, apertura y vista previa de imágenes compatibles.

## Limitaciones actuales

- Los repositorios privados todavía no están soportados.
- No se suben archivos ni se modifican repositorios.
- No existen cuentas internas.
- La configuración local no se sincroniza entre dispositivos.
