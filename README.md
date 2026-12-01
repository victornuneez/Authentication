# Authentication App

Aplicación web de autenticación y gestión de usuarios desarrollada con Node.js, Express y TypeScript. El proyecto comenzó como una aplicación de backend en JavaScript y evolucionó mediante una migración progresiva a TypeScript, incorporando una interfaz web renderizada en el servidor y persistencia de datos con MongoDB.

## Live Demo

**[Probar Authentication en línea](https://authentication-demo-bj9d.onrender.com)**

La demo está alojada en Render (plan gratuito). El primer acceso puede demorar si el servidor está en reposo.

### Acceso público de administrador (modo demo)

1. Abrí **[Authentication](https://authentication-demo-bj9d.onrender.com/)**.
2. Pulsá **«Entrar como administrador demo»**. No necesitás registrarte ni copiar contraseñas.
3. Explorá el panel, eliminá usuarios **ficticios** y utilizá **«Restaurar usuarios ficticios»** para reponerlos.

El acceso funciona solamente con `DEMO_MODE=true`. La identidad demo utiliza una contraseña aleatoria interna que no se publica y una sesión de servidor protegida contra CSRF. El panel público lista y modifica **exclusivamente** documentos de la colección separada `portfolio_demo_users`, nunca cuentas de autenticación de `User`. Todos los visitantes comparten los datos ficticios, por lo que pueden modificarse durante la visita. No se admiten usuarios reales ni datos personales.

Para explorar el flujo de usuario normal, registrá una cuenta ficticia `@example.com` con una contraseña exclusiva de prueba.

## Características

- **Registro de usuarios:** creación de cuentas con username, email y contraseña.
- **Inicio y cierre de sesión:** autenticación mediante JWT o sesiones de servidor.
- **Gestión de tokens:** access tokens de corta duración y refresh tokens con rotación y persistencia en MongoDB.
- **Control de acceso por roles:** rutas protegidas según los permisos del usuario, con acceso administrativo.
- **Panel de administración:** consulta y eliminación de usuarios; en modo demo, sólo registros ficticios aislados, con restauración.
- **Gestión de sesiones:** persistencia de sesiones mediante `express-session` y `session-file-store`.
- **Protecciones de seguridad:** hash de contraseñas con bcrypt, cabeceras HTTP con Helmet, limitación de intentos de inicio de sesión y validación de tokens CSRF.
- **Interfaz web:** vistas EJS con estilos CSS propios y diseño adaptable a pantallas pequeñas.

## Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Node.js | Entorno de ejecución |
| TypeScript | Tipado estático y desarrollo del backend |
| Express 5 | Servidor HTTP y enrutamiento |
| MongoDB | Base de datos |
| Mongoose | Modelado y acceso a los datos |
| EJS | Renderizado de vistas del lado del servidor |
| CSS | Estilos de la interfaz |
| JSON Web Token | Autenticación basada en tokens |
| express-session | Gestión de sesiones |
| bcrypt | Hash de contraseñas |
| Helmet | Cabeceras de seguridad HTTP |
| express-rate-limit | Limitación de intentos de login |
| dotenv | Configuración mediante variables de entorno |

## Arquitectura del proyecto

La aplicación separa las responsabilidades en controladores, modelos, rutas, middlewares y utilidades. Esta organización facilita mantener el código y desarrollar nuevas funcionalidades.

```text
project/
├── src/
│   ├── app.ts
│   ├── config/
│   │   └── database.ts
│   ├── controller/
│   │   ├── admin-controller.ts
│   │   ├── auth-controller.ts
│   │   └── views-controller.ts
│   ├── middlewares/
│   │   ├── auth-jwt.ts
│   │   ├── auth-session.ts
│   │   ├── csrf-validator.ts
│   │   ├── filter-escape.ts
│   │   ├── rate-limit.ts
│   │   └── role-guard.ts
│   ├── models/
│   │   ├── refreshTokenRepository.ts
│   │   └── userRepository.ts
│   ├── routes/
│   │   ├── admin-routes.ts
│   │   └── authRoutes.ts
│   ├── types/
│   │   ├── type-express-request.ts
│   │   ├── type-express-session.ts
│   │   ├── type-refresh.ts
│   │   ├── typeDocumentsMongoDB.ts
│   │   ├── typeRefreshTokenDocument.ts
│   │   └── types.d.ts
│   ├── utils/
│   │   ├── cookie-helper.ts
│   │   ├── jwt-helpers.ts
│   │   ├── refresh-tokens.ts
│   │   └── session-manager.ts
│   ├── views/
│   │   ├── admin.ejs
│   │   ├── login.ejs
│   │   ├── register.ejs
│   │   └── user.ejs
│   └── public/
│       └── styles.css
├── sessions/
├── build/
├── .env
├── .gitignore
├── package.json
└── tsconfig.json
```

*Nota: `build/` se genera durante la compilación. La estructura mostrada resume las carpetas y archivos principales compartidos; algunos archivos auxiliares pueden variar según la versión del proyecto.*

## Autenticación y autorización

```mermaid
flowchart TD
    L[Login: validar credenciales] --> M{Método elegido}
    M -->|JWT| J[Access token y refresh token]
    M -->|Sesión| S[Sesión de servidor]
    J --> V[verifyJWT]
    S --> W[verifySession]
    V --> W
    W --> R{Ruta protegida}
    R -->|Usuario| U[Vista de usuario]
    R -->|Administración| C[Validar CSRF y rol]
    C --> A[Panel administrativo]
```


La aplicación permite elegir entre dos mecanismos de autenticación:

### JWT

- Access token con una duración de 15 minutos.
- Refresh token con una duración de 7 días.
- Tokens enviados mediante cookies configuradas con `HttpOnly` y `SameSite`.
- Persistencia del identificador único (`jti`) de los refresh tokens en MongoDB.
- Renovación de tokens cuando el access token expira, siempre que el refresh token siga siendo válido.

### Renovación y rotación de tokens

Cuando el access token vence o está ausente y existe una cookie de refresh, el middleware `verifyJWT` intenta renovar la autenticación. `refreshTokens()` verifica el refresh token, consulta al usuario en MongoDB y consume el registro anterior mediante su `jti` y el identificador de usuario. Solo una petición puede consumir ese registro. Luego guarda el nuevo refresh token y devuelve ambos tokens al navegador mediante cookies.

Si el token anterior ya fue consumido, es inválido o expiró, se requiere iniciar sesión nuevamente. El consumo y el guardado del nuevo registro no forman una única transacción: si el guardado falla, puede ser necesario volver a iniciar sesión. La renovación ocurre dentro del middleware, no mediante un endpoint independiente.

### Sesiones de servidor

- Gestión mediante `express-session`.
- Almacenamiento de sesiones en archivos con `session-file-store`.
- Regeneración del identificador de sesión al iniciar sesión.
- Token CSRF asociado a la sesión para validar las solicitudes protegidas.

### Roles y permisos

Las rutas administrativas utilizan una cadena de middlewares para comprobar la autenticación, recuperar la información del usuario, validar las solicitudes y verificar el rol requerido.

El panel de administración permite consultar los usuarios registrados y eliminar cuentas.

## Requisitos previos

Antes de ejecutar el proyecto, necesitás:

- Node.js 24 recomendado y npm.
- Una instancia de MongoDB local o una base de datos MongoDB accesible.
- Git para clonar el repositorio.

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/victornuneez/Authentication.git
cd Authentication
```

### 2. Instalar las dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Creá un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/authentication
SECRET_JWT_KEY=replace_with_a_long_random_secret
SALT_ROUNDS=12
```

- `PORT`: puerto del servidor.
- `NODE_ENV`: entorno de ejecución.
- `MONGO_URI`: cadena de conexión a MongoDB.
- `SECRET_JWT_KEY`: secreto utilizado para firmar y verificar los tokens y firmar las sesiones.
- `SALT_ROUNDS`: coste de hashing de las contraseñas con bcrypt.

Usá un secreto aleatorio y privado. No publiques el archivo `.env` ni incluyas credenciales reales en el repositorio.

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

Este comando ejecuta la aplicación desde TypeScript y reinicia el proceso al detectar cambios.

### 5. Compilar y ejecutar

```bash
npm run build
npm start
```

El proceso de compilación genera el JavaScript en `build/` y copia las vistas EJS y los archivos estáticos necesarios.

Una vez iniciado el servidor, abrí:

http://localhost:3000

## Rutas principales

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Pantalla de inicio de sesión |
| GET | `/register` | Formulario de registro |
| POST | `/register` | Registro de usuarios |
| POST | `/login` | Inicio de sesión |
| POST | `/logout` | Cierre de sesión |
| GET | `/user` | Pantalla de usuario autenticado |
| GET | `/admin` | Panel administrativo |
| GET | `/users` | Consulta de usuarios protegida |
| DELETE | `/delete/:id` | Eliminación de un usuario protegida |

Las rutas protegidas requieren la autenticación correspondiente y, en el caso de las rutas administrativas, el rol autorizado.

## Migración de JavaScript a TypeScript

Uno de los objetivos principales del proyecto fue practicar una migración progresiva de JavaScript a TypeScript, manteniendo la lógica de autenticación y reorganizando el código para mejorar su mantenibilidad.

Durante este proceso se trabajó en:

- Definición de tipos e interfaces para usuarios, sesiones y payloads JWT.
- Tipado de controladores, middlewares y funciones asíncronas.
- Extensión de los tipos de `Express.Request` y `express-session` para representar la información de autenticación.
- Uso de `HydratedDocument` para tipar documentos de Mongoose.
- Separación entre tipos de datos, acceso a la base de datos y lógica de negocio.
- Configuración de TypeScript con módulos ES y generación de archivos JavaScript en `build/`.

La aplicación también evolucionó desde una implementación centrada en el backend hacia una aplicación web con formularios, vistas renderizadas en el servidor y estilos propios.

### Acceso al panel de administración

Por defecto, los usuarios registrados tienen el rol `user`. En la demo pública, el acceso al panel se realiza con un botón de administrador limitado a usuarios ficticios, sin necesidad de modificar MongoDB. Para pruebas locales fuera de la demo, se puede otorgar el rol `admin` a un usuario propio desde MongoDB Compass.

**Pasos:**
1. Abrir la base de datos del proyecto en MongoDB Compass.
2. Entrar en la colección de usuarios.
3. Buscar el documento del usuario que se desea promover.
4. Cambiar el valor del campo `role` de `user` a `admin`.
5. Guardar los cambios e iniciar sesión con ese usuario.

> **Nota:** Este procedimiento es únicamente para pruebas y desarrollo. No compartas credenciales ni otorgues permisos de administrador en un entorno de producción sin los controles correspondientes.

Un detalle importante: después de cambiar el rol, cerrá la sesión y volvé a iniciar sesión para probarlo, especialmente si el rol queda incluido en el JWT o en los datos de sesión.

## Comprobaciones manuales

1. Registrar un usuario de prueba e iniciar sesión mediante JWT y mediante sesión de servidor, por separado.
2. Consultar `/user` sin autenticación y comprobar que se rechaza el acceso.
3. Probar la renovación eliminando únicamente la cookie de access token y conservando un refresh token válido.
4. Comprobar que un refresh token consumido no puede volver a utilizarse.
5. Verificar que un usuario normal no acceda al panel administrativo y que un administrador pueda consultar usuarios y eliminar una cuenta de prueba con el token CSRF correspondiente.
6. Cerrar sesión y comprobar que las rutas protegidas requieren autenticación nuevamente.
7. Ejecutar `npm run build` y `npm start` para comprobar la versión compilada.

## Despliegue de demostración en Render

El archivo `render.yaml` describe un servicio web Node.js gratuito (Oregon). Compilación: `npm ci --include=dev && npm run build`. Inicio: `npm start`. Health check: `/health`. Configurar `MONGO_URI` con un usuario exclusivo de la base `authentication_demo`, `SECRET_JWT_KEY` aleatorio y privado de al menos 32 caracteres, `SALT_ROUNDS=12`, `NODE_ENV=production` y `DEMO_MODE=true`. No compartir secretos en GitHub.

Render termina HTTPS en su proxy; Express confía en un salto de proxy para las cookies seguras y el rate limiter. La sesión basada en archivos y los límites en memoria no sobreviven reinicios; los usuarios y refresh tokens permanecen en MongoDB. El registro público acepta únicamente emails ficticios @example.com y limita las solicitudes de registro. No publicar claves de administradores reales. En `DEMO_MODE=true` la aplicación prepara una identidad administrativa reservada con contraseña aleatoria inaccesible al público, más usuarios ficticios en una colección separada. El acceso es mediante botón de sesión demo con CSRF; las rutas de administración verifican la cuenta actual en MongoDB y limitan las operaciones a su colección. El servicio gratuito puede tardar en despertar.

## Alcance y limitaciones

Proyecto académico para practicar backend y seguridad web. La aplicación publicada es una demo académica, no un servicio de autenticación para producción. Incluye pruebas automatizadas de los alcances de autorización (`npm test`); requieren pruebas de integración adicionales con una base de datos de prueba. Las cookies requieren HTTPS en producción; el almacenamiento de sesiones en archivos está orientado a la ejecución local. Las pruebas anteriores son un procedimiento de comprobación, no resultados certificados.

