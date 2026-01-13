# Cloudflare Hono Template - Astro + Hono + Cloudflare Workers

Este es un template completo para construir aplicaciones full-stack usando **Astro** para el frontend, **Hono** para el backend API, y desplegando todo en **Cloudflare Workers** con **Cloudflare Access** para autenticación.

## 📋 Tabla de Contenidos

- [Arquitectura General](#arquitectura-general)
- [Historial de Desarrollo](#historial-de-desarrollo)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Configuración y Setup](#configuración-y-setup)
- [Cómo Funciona la Integración](#cómo-funciona-la-integración)
- [Backend: Hono Worker](#backend-hono-worker)
- [Middleware de Autenticación](#middleware-de-autenticación)
- [Frontend: Astro + React](#frontend-astro--react)
- [Base de Datos: Cloudflare D1](#base-de-datos-cloudflare-d1)
- [Deployment](#deployment)
- [Scripts Disponibles](#scripts-disponibles)

---

## 🏗️ Arquitectura General

Este proyecto implementa una arquitectura **monorepo híbrida** donde:

1. **Frontend (Astro)**: Se genera como sitio estático y se sirve desde Cloudflare Workers
2. **Backend (Hono)**: API REST que corre como Cloudflare Worker
3. **Autenticación**: Cloudflare Access protege las rutas del API
4. **Base de Datos**: Cloudflare D1 (SQLite distribuido)

```
┌─────────────────────────────────────────────────┐
│           Cloudflare Workers                    │
│                                                 │
│  ┌──────────────┐        ┌──────────────┐     │
│  │  Astro SSG   │        │   Hono API   │     │
│  │  (Frontend)  │◄──────►│  (Backend)   │     │
│  │              │  /api   │              │     │
│  └──────────────┘         └──────┬───────┘     │
│                                  │             │
│                                  ▼             │
│                         ┌────────────────┐     │
│                         │ CF Access Auth │     │
│                         │   (JWT Verify) │     │
│                         └────────────────┘     │
│                                  │             │
│                                  ▼             │
│                         ┌────────────────┐     │
│                         │  Cloudflare D1 │     │
│                         │   (Database)   │     │
│                         └────────────────┘     │
└─────────────────────────────────────────────────┘
```

---

## 📜 Historial de Desarrollo

El proyecto se desarrolló en los siguientes commits:

1. **Initial commit from Astro** - Setup inicial del proyecto Astro
2. **first commit about workers** - Integración inicial de Cloudflare Workers con Hono
3. **add prettier format** - Configuración de Prettier para formateo de código
4. **add eslint config** - Configuración de ESLint para linting
5. **upload api in workers and add cloudflare access** - Implementación del API en Workers y configuración de Cloudflare Access para autenticación

---

## 📁 Estructura del Proyecto

```
cloudflare-hono-template/
├── src/
│   ├── client/              # Frontend (Astro)
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Card.astro
│   │   │   ├── Hero.astro
│   │   │   ├── ServerStatus.tsx  # Componente que consume el API
│   │   │   └── Signup.tsx
│   │   ├── layouts/
│   │   │   └── Layout.astro
│   │   ├── pages/
│   │   │   └── index.astro
│   │   └── styles/
│   │       └── global.css
│   └── server/              # Backend (Hono)
│       ├── index.ts         # Entry point del Worker
│       └── middleware/
│           └── auth.ts      # Middleware de Cloudflare Access
├── astro.config.mjs         # Configuración de Astro
├── wrangler.jsonc           # Configuración de Cloudflare Workers
├── package.json             # Dependencias y scripts
├── schema.sql               # Schema de base de datos D1
├── tsconfig.json            # Configuración de TypeScript
├── eslint.config.js         # Configuración de ESLint
└── README.md
```

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Astro 5.16.4**: Framework para sitios estáticos
- **React 19.2.1**: Para componentes interactivos
- **TailwindCSS 4.1.17**: Framework CSS
- **DaisyUI 5.5.8**: Componentes UI para Tailwind

### Backend
- **Hono 4.10.7**: Framework web ultrarrápido para edge computing
- **Cloudflare Workers**: Plataforma serverless
- **Cloudflare D1**: Base de datos SQLite distribuida

### Autenticación
- **Cloudflare Access**: Protección de aplicaciones
- **jose 6.1.3**: Librería para verificación de JWT

### Herramientas de Desarrollo
- **Wrangler 4.52.1**: CLI de Cloudflare Workers
- **ESLint 9.39.1**: Linter
- **Prettier 3.7.4**: Formateador de código
- **Bun**: Runtime y package manager
- **Concurrently 9.2.1**: Para ejecutar múltiples procesos

---

## ⚙️ Configuración y Setup

### 1. Instalación de Dependencias

```bash
bun install
```

### 2. Variables de Entorno

En `wrangler.jsonc` se configuran las variables de entorno por ambiente:

**Staging:**
```json
"staging": {
  "vars": {
    "ENVIRONMENT": "staging",
    "CF_ACCESS_DOMAIN": "https://sebacry.cloudflareaccess.com",
    "POLICY_AUD": "fab63debedb8e6e44dd7906af27f487a8a1cd5dc092c24f2374058f076de6f81"
  }
}
```

**Production:**
```json
"production": {
  "vars": {
    "ENVIRONMENT": "production"
  }
}
```

---

## 🔄 Cómo Funciona la Integración

### Desarrollo Local

Durante el desarrollo, se ejecutan **dos servidores en paralelo**:

1. **Astro Dev Server** (`localhost:4321`) - Frontend
2. **Wrangler Dev** (`localhost:8787`) - Backend Worker

El `astro.config.mjs` configura un **proxy** que redirige todas las peticiones `/api/*` al Worker:

```javascript
vite: {
  server: {
    proxy: {
      "/api/": {
        target: "http://localhost:8787"
      }
    }
  }
}
```

**Flujo en desarrollo:**
```
Browser → http://localhost:4321/api/health
         ↓ (proxy)
         → http://localhost:8787/api/health
         → Hono Worker
```

### Producción

En producción, **todo corre en un solo Worker de Cloudflare**:

1. Astro se compila a archivos estáticos → `/dist`
2. Wrangler empaqueta el Worker de Hono
3. El Worker sirve:
   - Archivos estáticos desde el binding `ASSETS`
   - Rutas API desde Hono

**Configuración en `wrangler.jsonc`:**
```json
{
  "main": "src/server/index.ts",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS"
  }
}
```

---

## 🚀 Backend: Hono Worker

### `src/server/index.ts`

Este es el **entry point** del Worker. Define la aplicación Hono con sus rutas:

```typescript
import { Hono } from "hono";
import { accessAuth } from "./middleware/auth";

const app = new Hono();

// Aplica el middleware de autenticación a todas las rutas
app.use(accessAuth)
    .get("/api/health", (c) => {
        return c.json("Healthy!🔥")
    });

export default app
```

**Características:**
- **Middleware global**: `accessAuth` se aplica a todas las rutas
- **Rutas RESTful**: Fácil de extender con más endpoints
- **Type-safe**: TypeScript completo
- **Edge-ready**: Optimizado para correr en edge computing

**Cómo extender:**
```typescript
app.post("/api/signup", async (c) => {
  const body = await c.req.json()
  // Lógica de signup
  return c.json({ success: true })
})
```

---

## 🔐 Middleware de Autenticación

### `src/server/middleware/auth.ts`

Este middleware implementa la **verificación de JWT de Cloudflare Access**:

```typescript
import { createMiddleware } from "hono/factory"
import { jwtVerify, createRemoteJWKSet } from "jose"

export const accessAuth = createMiddleware(async (c, next) => {
    // En desarrollo, skip autenticación
    if (c.env.ENVIRONMENT === "development") {
        await next();
    }

    // Verifica que exista la variable POLICY_AUD
    if (!c.env.POLICY_AUD) {
      return c.json("Missing required audince", 403);
    }

    // Obtiene el JWT del header
    const token = c.req.header('cf-access-jwt-assertion');

    if (!token) {
      return c.json("Missing required CF Access JWT", 403)
    }

    try {
      // Crea JWKS desde tu team domain
      const JWKS = createRemoteJWKSet(
        new URL(`${c.env.CF_ACCESS_DOMAIN}/cdn-cgi/access/certs`)
      );

      // Verifica el JWT
      await jwtVerify(token, JWKS, {
        issuer: c.env.CF_ACCESS_DOMAIN,
        audience: c.env.POLICY_AUD,
      });

      await next()

    } catch (err) {
      const error = err as Error
      return c.json(`Invalid token: ${error.message}`)
    }
})
```

### ¿Cómo Funciona Cloudflare Access?

1. **Usuario accede a la aplicación** → Cloudflare Access intercepta
2. **Cloudflare valida identidad** → Login con IdP (Google, GitHub, etc.)
3. **Genera JWT** → Lo incluye en el header `cf-access-jwt-assertion`
4. **Worker valida JWT** → Usando las claves públicas de Cloudflare
5. **Si es válido** → Permite acceso al recurso

**Flow de Autenticación:**
```
┌──────┐    ┌─────────────────┐    ┌──────────┐    ┌──────────┐
│User  │───►│Cloudflare Access│───►│IdP Login │───►│JWT Token │
└──────┘    └─────────────────┘    └──────────┘    └────┬─────┘
                                                          │
                                                          ▼
┌──────────────────────────────────────────────────────────────┐
│  Header: cf-access-jwt-assertion: eyJhbGc...                 │
└──────────────────────────────────────────────────────────────┘
                                                          │
                                                          ▼
┌──────────────────────────────────────────────────────────────┐
│  Worker Middleware                                           │
│  1. Obtiene JWKS de CF_ACCESS_DOMAIN                        │
│  2. Verifica firma del JWT                                  │
│  3. Valida issuer y audience                                │
│  4. ✓ Autorizado → next() / ✗ Error → 403                  │
└──────────────────────────────────────────────────────────────┘
```

**Ventajas:**
- ✅ **Zero Trust Security**: Verificación en cada request
- ✅ **No session management**: Stateless
- ✅ **Multi IdP**: Google, GitHub, SAML, etc.
- ✅ **Desarrollo flexible**: Se puede desactivar en local

---

## 🎨 Frontend: Astro + React

### Configuración de Astro

El `astro.config.mjs` configura:

```javascript
export default defineConfig({
  srcDir: "./src/client",  // Frontend en carpeta separada
  
  vite: {
    plugins: [tailwindcss()],
    server: {
      proxy: {  // Proxy para desarrollo
        "/api/": {
          target: "http://localhost:8787"
        }
      }
    }
  },
  
  integrations: [react()],  // Soporte para React
});
```

### Componente de Ejemplo: ServerStatus

`src/client/components/ServerStatus.tsx` demuestra cómo consumir el API:

```tsx
import { useEffect, useState } from "react"

export const ServerStatus = () => {
    const [status, setStatus] = useState<string>('')

    useEffect(() => {
        fetch('/api/health')  // Llama al Worker
            .then(res => res.json())
            .then(data => setStatus(data))
            .catch(err => console.log("Error "+ err))
    }, [])

    return (
        <div>
            <h1 className="text-lg text-center">Server Status</h1>
            <p className="text-center text-orange-400">{status}</p>
        </div>
    )
}
```

**Key Points:**
- Componente React dentro de Astro
- Fetch directo a `/api/health` (proxy en dev)
- Type-safe con TypeScript

---

## 🗄️ Base de Datos: Cloudflare D1

### Configuración en `wrangler.jsonc`

```json
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "dojo_local_db",
    "database_id": "123"
  }
]
```

**Por ambiente:**
- **Local**: `dojo_local_db` (SQLite local)
- **Staging**: `dojo_staging_db` (D1 en la nube)
- **Production**: TBD

### Schema

`schema.sql` define la estructura inicial:

```sql
DROP TABLE IF EXISTS Customers;
CREATE TABLE IF NOT EXISTS Customers (
  CustomerId INTEGER PRIMARY KEY, 
  CompanyName TEXT, 
  ContactName TEXT
);
INSERT INTO Customers (CustomerID, CompanyName, ContactName) VALUES 
  (1, 'Alfreds Futterkiste', 'Maria Anders'),
  (4, 'Around the Horn', 'Thomas Hardy');
```

### Cómo Usar D1 en el Worker

```typescript
app.get("/api/customers", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM Customers"
  ).all();
  
  return c.json(results);
});
```

---

## 🚀 Deployment

### Proceso de Deploy

El proyecto se construye y despliega en un solo Worker:

```bash
# 1. Build del frontend (Astro)
bun run build:client
# Output: ./dist/ con archivos estáticos

# 2. Deploy del Worker (que incluye frontend + backend)
wrangler deploy --env staging
```

### Ambientes

**Staging:**
```bash
bun run deploy:staging
```
- URL: `https://cloudflare-hono-waitlist-staging.sebacry.workers.dev`
- Con Cloudflare Access habilitado
- Base de datos: `dojo_staging_db`

**Production:**
```bash
bun run deploy:prod
```
- URL: TBD
- Configuración en `wrangler.jsonc` ambiente `production`

### Dry Run (Testing)

Antes de deployar, puedes hacer un dry-run:

```bash
bun run dryrun:staging
bun run dryrun:prod
```

---

## 📝 Scripts Disponibles

### Desarrollo

```bash
# Frontend solo (Astro dev server)
bun run client

# Backend solo (Wrangler dev)
bun run worker

# Ambos en paralelo (RECOMENDADO)
bun run dev
```

### Build y Deploy

```bash
# Build del cliente
bun run build:client

# Deploy a staging
bun run deploy:staging

# Deploy a production
bun run deploy:prod

# Dry run (simular deploy)
bun run dryrun:staging
```

### Calidad de Código

```bash
# Formatear código
bun run format

# Verificar formato
bun run format:check

# Lint
bun run lint
```

### Base de Datos

```bash
# Crear base de datos local
wrangler d1 create dojo_local_db

# Ejecutar migrations
wrangler d1 execute dojo_local_db --local --file=./schema.sql

# Ver datos
wrangler d1 execute dojo_local_db --local --command="SELECT * FROM Customers"
```

---

## 🔑 Configurar Cloudflare Access

### 1. Crear Application en Cloudflare Zero Trust

1. Dashboard de Cloudflare → Zero Trust → Access → Applications
2. Add an Application → Self-hosted
3. Configure:
   - **Application name**: API Workers
   - **Application domain**: `tu-worker.workers.dev`
   - **Session Duration**: 24 hours

### 2. Crear Access Policy

1. Add Policy
2. Configure:
   - **Policy name**: Allow authenticated users
   - **Action**: Allow
   - **Include**: Emails ending in `@tudominio.com`

### 3. Obtener Credenciales

1. En la aplicación creada, ir a **Overview**
2. Copiar:
   - **Team domain**: `https://tuteam.cloudflareaccess.com`
   - **Application Audience (AUD) tag**: `abc123...`

### 4. Configurar en `wrangler.jsonc`

```json
"vars": {
  "CF_ACCESS_DOMAIN": "https://tuteam.cloudflareaccess.com",
  "POLICY_AUD": "abc123..."
}
```

---

## 🎯 Ventajas de Esta Arquitectura

### Performance
- ✅ **Edge Computing**: Sub-20ms de latencia global
- ✅ **SSG + API**: Lo mejor de ambos mundos
- ✅ **Zero Cold Starts**: Workers siempre warm

### Developer Experience
- ✅ **TypeScript Full-Stack**: Type-safety completo
- ✅ **Hot Reload**: Dev experience fluido
- ✅ **Monorepo**: Todo en un proyecto

### Seguridad
- ✅ **Zero Trust**: Cloudflare Access
- ✅ **JWT Verification**: En cada request
- ✅ **Environment Variables**: Por ambiente

### Costo
- ✅ **Free Tier Generoso**: 100K requests/día gratis
- ✅ **Pay as you grow**: Escala según uso
- ✅ **Sin servidores**: No infra que mantener

---

## 📚 Referencias

- [Hono Documentation](https://hono.dev/)
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/identity/access/)
- [Astro Documentation](https://docs.astro.build/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)

---

## 🤝 Contribuir

Este es un template personal, pero siéntete libre de:
1. Fork el proyecto
2. Crear tu feature branch
3. Commit tus cambios
4. Push al branch
5. Crear un Pull Request

---

## 📄 Licencia

MIT

---

**Creado con ❤️ usando Astro, Hono y Cloudflare Workers**
