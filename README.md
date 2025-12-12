# Backend-Pasteleria

Backend desarrollado con NestJS para un sistema de e-commerce de pastelería. Incluye gestión de productos, categorías, usuarios, ventas y autenticación JWT.

## Tecnologías Utilizadas

- **NestJS** - Framework Node.js
- **TypeORM** - ORM para base de datos
- **MySQL** - Base de datos relacional
- **JWT** - Autenticación con tokens
- **Bcrypt** - Hash de contraseñas
- **Swagger** - Documentación de API

## Configuración de Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=tu_password
DB_DATABASE=pasteleria_db

JWT_SECRET=tu_clave_secreta_muy_segura
PORT=3006
```

## Instalación

```bash
npm install
```

## Ejecución

```bash
# Desarrollo
npm run start:dev

# Producción
npm run start:prod
```

## Seed de Datos

Para poblar la base de datos con datos iniciales:

```bash
GET http://localhost:3006/api/v1/seed
```

Esto creará:
- 3 usuarios (1 admin, 2 clientes)
- 7 categorías de productos
- 16 productos iniciales
- 4 ventas de ejemplo

## Estructura del Proyecto

```
src/
├── auth/           # Autenticación y guards JWT
├── categorias/     # Gestión de categorías
├── productos/      # Gestión de productos y reseñas
├── users/          # Gestión de usuarios
├── ventas/         # Gestión de ventas y boletas
├── common/         # Entidades y enums compartidos
└── seed/           # Datos iniciales
```

## Endpoints Principales

### Autenticación
- `POST /api/v1/auth/login` - Iniciar sesión

### Productos
- `GET /api/v1/productos` - Listar productos
- `POST /api/v1/productos` - Crear producto (Admin)
- `GET /api/v1/productos/:id` - Ver detalle de producto
- `PATCH /api/v1/productos/:id` - Actualizar producto (Admin)
- `DELETE /api/v1/productos/:id` - Eliminar producto (Admin)

### Categorías
- `GET /api/v1/categorias` - Listar categorías
- `POST /api/v1/categorias` - Crear categoría (Admin)

### Usuarios
- `POST /api/v1/users/register` - Registrar usuario
- `GET /api/v1/users/perfil` - Ver perfil (Autenticado)
- `PATCH /api/v1/users/perfil` - Actualizar perfil (Autenticado)

### Ventas
- `POST /api/v1/ventas` - Crear pedido
- `GET /api/v1/ventas/mis-pedidos` - Ver mis pedidos (Autenticado)
- `GET /api/v1/ventas/historial-admin` - Ver todas las ventas (Admin)
- `PATCH /api/v1/ventas/:id/estado` - Cambiar estado de pedido (Admin)

## Documentación API

La documentación completa de la API está disponible en Swagger:

```
http://localhost:3006/docs
```

## Credenciales de Prueba

### Admin
- Identifier: `1-9`
- Password: `admin123`

### Cliente
- Email: `maria@gmail.com`
- Password: `cliente123`

## Características

- Autenticación con JWT
- Registro de usuarios (RUT opcional)
- Gestión de productos con categorías
- Sistema de ventas con boletas
- Control de stock automático
- Diferentes métodos de pago (EFECTIVO, DEBITO, CREDITO)
- Tipos de entrega (ENVIO, RETIRO)
- Estados de pedido (PENDIENTE, CONFIRMADO, EN_PREPARACION, ENTREGADO)
- Sistema de reseñas para productos
- Gestión de usuarios con roles (admin/cliente)
- Compras como invitado o usuario registrado

## Autor

Desarrollado como proyecto de backend para sistema de pastelería.
