# Nest Star Wars API

Backend NestJS para gestión de películas de Star Wars, consumiendo la API pública [swapi.tech](https://www.swapi.tech/).

## Requisitos

- Node.js 18+
- npm 9+

## Instalación

```bash
npm install
```

## Variables de entorno

Copiar `.env.example` a `.env` y ajustar los valores:

```bash
cp .env.example .env
```

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `JWT_SECRET` | Clave secreta para firmar tokens JWT | `your-secret-key-here` |
| `PORT` | Puerto donde corre el servidor | `3000` |

## Ejecución

```bash
# Desarrollo (con watch)
npm run start:dev

# Producción
npm run build
npm run start:prod
```

El servidor queda disponible en `http://localhost:PORT`.

## Tests

```bash
# Unit tests
npm test


## Documentación API

Swagger disponible en `http://localhost:PORT/api/docs` una vez levantada la app.

## Roles

| Rol | Permisos |
|-----|----------|
| `regular` | Ver listado de películas, ver detalle de película |
| `admin` | Todos los anteriores + crear, actualizar, eliminar películas + sincronizar con SWAPI |

## Endpoints

### Auth

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/auth/signup` | Registrar usuario |
| `POST` | `/auth/login` | Login y obtener token |

### Films

| Método | Ruta | Rol requerido |
|--------|------|---------------|
| `GET` | `/films` | cualquiera |
| `GET` | `/films/:id` | cualquiera |
| `POST` | `/films` | admin |
| `PATCH` | `/films/:id` | admin |
| `DELETE` | `/films/:id` | admin |
| `POST` | `/films/sync` | admin |

## Stack

- **Runtime**: NestJS + TypeScript
- **Base de datos**: SQLite (better-sqlite3)
- **Auth**: JWT + bcrypt
- **Documentación**: Swagger (`@nestjs/swagger`)
