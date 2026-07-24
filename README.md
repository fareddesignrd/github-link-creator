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

### Repositorios privados mediante GitHub App

Para habilitar acceso de solo lectura a repositorios privados, crea una GitHub App con el permiso **Repository permissions → Contents: Read-only**, instálala únicamente en los repositorios seleccionados y configura estas variables en Vercel:

```env
GITHUB_APP_ID=
GITHUB_APP_PRIVATE_KEY=
GITHUB_APP_INSTALLATION_ID=
PRIVATE_ASSET_ACCESS_KEY=
```

Las tres variables `GITHUB_APP_*` son necesarias para el acceso privado. `PRIVATE_ASSET_ACCESS_KEY` es opcional y se usa para firmar los enlaces internos a archivos privados.

La clave privada puede contener saltos de línea reales o `\n` escapados. Protégela, rótala si se sospecha exposición y nunca subas archivos `.pem`, `.key` o `.env.local` al repositorio.

Los repositorios públicos conservan sus enlaces GitHub Raw y jsDelivr. Esos servicios no ofrecen enlaces públicos utilizables para repositorios privados, por lo que la aplicación sirve esos archivos mediante `/api/github/file`.

Un enlace privado publica el archivo a través de esta aplicación: cualquier persona que conozca la URL puede abrirlo. Configurar `PRIVATE_ASSET_ACCESS_KEY` añade una firma no reversible a cada enlace, pero no sustituye un sistema de usuarios o permisos.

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
- Acceso de solo lectura a repositorios privados autorizados mediante GitHub App.
- Explorador de carpetas y archivos con selector de ramas.
- Persistencia local en el navegador.
- Enlaces GitHub Raw y jsDelivr CDN.
- Copia, apertura y vista previa de imágenes compatibles.

## Limitaciones actuales

- Solo se admiten repositorios privados incluidos en la instalación configurada de la GitHub App.
- No se suben archivos ni se modifican repositorios.
- No existen cuentas internas.
- La configuración local no se sincroniza entre dispositivos.
