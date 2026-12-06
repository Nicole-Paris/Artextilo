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
* GitHub Actions


## Requisitos

- Node.js 22 o superior
- npm 10 o superior
- Docker y Docker Compose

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


### Instalación 

Para instalar y ejecutar el proyecto con los scripts:

```bash
npm run install:all
npm run dev:backend
npm run dev:frontend
```

## Arquitectura 
<img width="386" height="604" alt="image" src="https://github.com/user-attachments/assets/800d49b8-12da-4268-a218-5df59bd14bce" />

## Frontend 
Para el desarrollo de la interfaz de usuario se usó React debido a que permite actualizar la pantalla sin tener que recargar toda la página lo que ayuda al momento de agregar piezas de ropa al Ticket de Venta, calcular totales y verificar las existencias al momento, también la arquitectura basada en componentes que usa React facilita mantener un diseño uniforme en todos los módulos reduciendo los tiempos que tuvimos en el desarrollo y los errores visuales, también React ayudó agilizando la navegación entre módulos mostrando una respuesta rápida para los cajeros, supervisores y administradores

<img width="579" height="227" alt="image" src="https://github.com/user-attachments/assets/fdb98504-ccaa-4164-b96c-51cefc418fc9" />

## Backend 
El backend se desarrolló usando JavaScript en entorno de Node.js para mantener un mismo lenguaje en el frontend y en el servidor unificando el desarrollo facilitando la comunicación con formato JSON y agiliza el mantenimiento, el backend es el intermediario entre la interfaz y la base de datos encargándose de validar las credenciales de inicio de sesión, cifrar contraseñas y automatizar los cálculos del negocio como el descuento de mayoreo  a partir de 10  piezas, el anticipo del 50% en los pedidos, los saldos pendientes y los cortes de caja para asegurar que por cada venta de un producto o cancelación de un pedidos el sistema actualice las existencias en el inventario en tiempo real en tiempo real para no tener inconsistencias 

<img width="450" height="237" alt="image" src="https://github.com/user-attachments/assets/0748c601-3edc-4604-a6d3-d28f543f4b61" />

## Base de datos 
Para almacenar y gestionar la información del sistema elegimos MySQL ya que Artextilo necesita un modelo relacional que pueda vincular a los clientes, pedidos, prendas, servicios, movimientos de inventario por sucursal y cortes de caja eliminando la duplicidad y pérdida de datos que pasa en las hojas de Excel que actualmente usa la empresa, además MySQL tiene una confiabilidad transaccional que garantiza que se hagan ventas de productos que no tengan stock disponible y permite realizar consultas rápidas para generar reportes financieros y de productos 
<img width="2329" height="1631" alt="Artextilov2 0_page-0001" src="https://github.com/user-attachments/assets/e4a2f732-8b3d-4599-88f7-241e783a6965" />





