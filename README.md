# Artextilo

Sistema web para la gestión dpedidos, inventario, clientes, empleados, roles y sucursales de Artextilo

## Tecnologías usadas

* React 19 
* Vite 8
* Node.js  
* Express 5
* MySQL
* Docker y Docker Compose
* Git y Github 

## Estructura del repositorio

```text
.
├── backend/
│   ├── src/
│   │   ├── config/          
│   │   ├── lib/             
│   │   ├── middlewares/     
│   │   ├── modules/
│   │   │   ├── caja/       
│   │   │   ├── categorias/
│   │   │   ├── clientes/
│   │   │   ├── empleados/
│   │   │   ├── inventario/
│   │   │   ├── pedidos/     
│   │   │   ├── productos/
│   │   │   ├── roles/
│   │   │   └── sucursales/
│   │   ├── routes/          
│   │   ├── app.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/             
│   │   ├── components/      
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/           
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── database/
│   ├── schema.sql           
│   └── seed.sql             
├── docker-compose.yml
├── package.json
└── README.md
```


### Instalación y Ejecución

## Requisitos

- Node.js 22 o superior
- npm 10 o superior
- Docker y Docker Compose

# Clonar el repositorio 
git clone https://github.com/Nicole-Paris/Artextilo 
cd Artextilo

# Iniciar la base de datos 
docker compose up -d db

# Configurar variables de entorno
Crea los archivos .env a partir de los ejemplos incluidos:

cp backend/.env.example backend/.env
cp frontend/src/.env.example frontend/.env

Completa `backend/.env` con los valores de la siguiente sección. El frontend usa `VITE_API_URL=/api`.

# Instalar dependencias 
Desde la carpeta raíz del proyecto ejecuta npm run install:all 

# Ejecutar la aplicación 
Abre dos terminales desde la carpeta raíz del proyecto
En la primera, inicia el backend: npm run dev:backend
En la segunda, inicia el frontend: npm run dev:frontend

Abre [http://localhost:5173](http://localhost:5173) en el navegador. El backend estará disponible en [http://localhost:4000](http://localhost:4000).
Para instalar y ejecutar el proyecto con los scripts:
npm run install:all
npm run dev:backend
npm run dev:frontend

# Prepara las tablas de la base de datos 

El esquema y los datos iniciales están en database/schema.sql y database/seed.sql si la base de datos no contiene las tablas, impórtalos desde la raíz del proyecto:
docker compose exec -T db mariadb -uroot -pParde4 < database/schema.sql
docker compose exec -T db mariadb -uroot -pParde4 < database/seed.sql

## Variables de entorno
### Backend (`backend/.env`)

PORT=4000
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=artextilo
DB_PASSWORD=artextilo
DB_NAME=artextilo_db

JWT_SECRET=CAMBIA_ESTE_VALOR_POR_UN_SECRETO_LARGO_Y_UNICO

SMTP_HOST=
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=

SMTP_HOST, SMTP_USER, SMTP_PASS y EMAIL_FROM se usan para configurar el envío de correo. Rellénalos con los datos de tu proveedor de correo si vas a usar esa función.

### Frontend (`frontend/.env`)
VITE_API_URL=/api

## Endpoints de la API

Base local: `http://localhost:4000/api`

### Estado y autenticación

| Método | Endpoint | Acceso |
| GET | `/health` | Público |
| GET | `/global-values/logo` | Público |
| POST | `/auth/login` | Público |
| POST | `/auth/logout` | Sesión iniciada |
| POST | `/auth/recuperar-password` | Público |
| POST | `/auth/verificar-codigo` | Público |
| POST | `/auth/restablecer-password` | Público |
| PUT | `/auth/perfil` | Sesión iniciada |

### Roles

| Método | Endpoint | Acceso |
| GET | `/roles` | Sesión iniciada |

### Sucursales

| Método | Endpoint | Acceso |
| GET | `/sucursales` | Sesión iniciada |
| GET | `/sucursales/:id` | Sesión iniciada |
| GET | `/sucursales/:id/dependencies` | Administrador |
| POST | `/sucursales` | Administrador |
| PUT | `/sucursales/:id` | Administrador |
| DELETE | `/sucursales/:id` | Administrador |
| POST | `/sucursales/:id/restore` | Administrador |

### Empleados

Todas las rutas de empleados requieren rol de administrador.

| Método | Endpoint |
| GET | `/empleados` |
| GET | `/empleados/:id` |
| POST | `/empleados` |
| PUT | `/empleados/:id` |
| DELETE | `/empleados/:id` |
| POST | `/empleados/:id/restore` |
| PATCH | `/empleados/:id/estado` |
| PATCH | `/empleados/:id/sucursal` |

### Clientes

| Método | Endpoint | Acceso |
| GET | `/clientes` | Sesión iniciada |
| GET | `/clientes/:id` | Sesión iniciada |
| POST | `/clientes` | Sesión iniciada |
| PUT | `/clientes/:id` | Sesión iniciada |
| DELETE | `/clientes/:id` | Sesión iniciada |
| POST | `/clientes/:id/restore` | Sesión iniciada |
| PATCH | `/clientes/:id/credito` | Administrador |

### Categorías

| Método | Endpoint | Acceso |
| GET | `/categorias` | Sesión iniciada |
| GET | `/categorias/:id` | Sesión iniciada |
| POST | `/categorias` | Administrador |
| PUT | `/categorias/:id` | Administrador |
| DELETE | `/categorias/:id` | Administrador |

### Productos

| Método | Endpoint | Acceso |
| GET | `/productos` | Sesión iniciada |
| GET | `/productos/:id` | Sesión iniciada |
| POST | `/productos` | Administrador |
| PUT | `/productos/:id` | Administrador |
| DELETE | `/productos/:id` | Administrador |

### Inventario

Las rutas de consulta y movimientos requieren rol de administrador, supervisor o gerente. Crear y eliminar registros, y cambiar el stock mínimo, requiere administrador.

| Método | Endpoint | Acceso |
| GET | `/inventario` | Administrador, supervisor o gerente |
| GET | `/inventario/stats` | Administrador, supervisor o gerente |
| GET | `/inventario/movimientos` | Administrador, supervisor o gerente |
| POST | `/inventario/movimientos` | Administrador, supervisor o gerente |
| GET | `/inventario/:id` | Administrador, supervisor o gerente |
| POST | `/inventario/:id/movimientos` | Administrador, supervisor o gerente |
| POST | `/inventario` | Administrador |
| PATCH | `/inventario/:id/stock-minimo` | Administrador |
| DELETE | `/inventario/:id` | Administrador |

### Caja

| Método | Endpoint | Acceso |
| GET | `/caja` | Sesión iniciada |
| GET | `/caja/abierta` | Sesión iniciada |
| GET | `/caja/:id` | Sesión iniciada |
| GET | `/caja/:id/pagos` | Sesión iniciada |
| POST | `/caja/abrir` | Administrador, supervisor o gerente |
| POST | `/caja/:id/cerrar` | Administrador, supervisor o gerente |

### Pedidos y pagos

| Método | Endpoint | Acceso |
| GET | `/pedidos` | Sesión iniciada |
| GET | `/pedidos/stats` | Sesión iniciada |
| GET | `/pedidos/:id` | Sesión iniciada |
| POST | `/pedidos` | Sesión iniciada |
| PUT | `/pedidos/:id` | Sesión iniciada |
| POST | `/pedidos/:id/pagos` | Sesión iniciada |
| PATCH | `/pedidos/:id/estado` | Sesión iniciada |
| POST | `/pedidos/:id/cancelar` | Sesión iniciada |

### Devoluciones

Todas las rutas requieren rol de administrador.

| Método | Endpoint |
| GET | `/devoluciones` |
| GET | `/devoluciones/:id` |
| GET | `/devoluciones/pedido/:idPedido` |
| POST | `/devoluciones` |

### Valores globales

La lectura requiere sesión iniciada. Las modificaciones requieren administrador. La ruta pública para consultar el logo aparece en la sección de estado y autenticación.

| Método | Endpoint | Acceso |
| GET | `/global-values` | Sesión iniciada |
| GET | `/global-values/:id` | Sesión iniciada |
| POST | `/global-values` | Administrador |
| PUT | `/global-values/:id` | Administrador |
| DELETE | `/global-values/:id` | Administrador |
| PUT | `/global-values/logo` | Administrador |

### Reportes
| Método | Endpoint | Acceso |
| GET | `/reportes` | Administrador |

## Arquitectura 
<img width="386" height="604" alt="image" src="https://github.com/user-attachments/assets/800d49b8-12da-4268-a218-5df59bd14bce" />

## Frontend 
Para el desarrollo de la interfaz de usuario se usó React debido a que permite actualizar la pantalla sin tener que recargar toda la página lo que ayuda al momento de agregar piezas de ropa al Ticket de Venta, calcular totales y verificar las existencias al momento, también la arquitectura basada en componentes que usa React facilita mantener un diseño uniforme en todos los módulos reduciendo los tiempos que tuvimos en el desarrollo y los errores visuales, también React ayudó agilizando la navegación entre módulos mostrando una respuesta rápida para los cajeros, supervisores y administradores

<img width="579" height="227" alt="image" src="https://github.com/user-attachments/assets/fdb98504-ccaa-4164-b96c-51cefc418fc9" />

## Despliegue en Netlify

Netlify publica el frontend. La API y la base de datos deben estar desplegadas por separado. El archivo `netlify.toml` configura el build de Vite, el enrutamiento de React y el proxy de `/api` al backend.

1. Sube el repositorio a GitHub y crea un sitio en Netlify conectado a ese repositorio. Netlify detectará los ajustes del archivo `netlify.toml`.
2. En la configuración del sitio, agrega la variable de entorno `API_ORIGIN` con la URL HTTPS base de tu backend, sin ruta ni barra final. Por ejemplo: `https://artextilo-api.onrender.com`.
3. Despliega el sitio. Netlify construirá el frontend y enviará las peticiones `/api` al backend mediante un proxy del mismo origen.
4. En el backend, configura `CLIENT_ORIGIN` con la URL pública de Netlify, `NODE_ENV=production` y las variables de conexión a la base de datos. Para una base TiDB Cloud, configura también `DB_SSL=true`.

Al desplegar desde una rama de vista previa, configura `API_ORIGIN` también para ese contexto. La URL del sitio de Netlify debe coincidir con uno de los orígenes permitidos por `CLIENT_ORIGIN` en el backend para que la sesión y las operaciones de escritura funcionen.

## Backend 
El backend se desarrolló usando JavaScript en entorno de Node.js para mantener un mismo lenguaje en el frontend y en el servidor unificando el desarrollo facilitando la comunicación con formato JSON y agiliza el mantenimiento, el backend es el intermediario entre la interfaz y la base de datos encargándose de validar las credenciales de inicio de sesión, cifrar contraseñas y automatizar los cálculos del negocio como el descuento de mayoreo  a partir de 10  piezas, el anticipo del 50% en los pedidos, los saldos pendientes y los cortes de caja para asegurar que por cada venta de un producto o cancelación de un pedidos el sistema actualice las existencias en el inventario en tiempo real en tiempo real para no tener inconsistencias 

<img width="450" height="237" alt="image" src="https://github.com/user-attachments/assets/0748c601-3edc-4604-a6d3-d28f543f4b61" />

## Base de datos 
Para almacenar y gestionar la información del sistema elegimos MySQL ya que Artextilo necesita un modelo relacional que pueda vincular a los clientes, pedidos, prendas, servicios, movimientos de inventario por sucursal y cortes de caja eliminando la duplicidad y pérdida de datos que pasa en las hojas de Excel que actualmente usa la empresa, además MySQL tiene una confiabilidad transaccional que garantiza que se hagan ventas de productos que no tengan stock disponible y permite realizar consultas rápidas para generar reportes financieros y de productos 

<img width="2329" height="1631" alt="Artextilov2 0_page-0001" src="https://github.com/user-attachments/assets/e4a2f732-8b3d-4599-88f7-241e783a6965" />





