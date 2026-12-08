# Sistema de Gestión de Préstamos

Proyecto final de Desarrollo Web.

Frontend en React con Vite, backend en Express y base de datos PostgreSQL (Supabase).

## Módulos

- Clientes y garantes
- Tipos de préstamo
- Apertura de préstamos
- Recibo de ingresos
- Renovación de préstamos

## Cómo correrlo

1. Ejecutar los scripts de la carpeta `db` en la base de datos, primero `01_estructura.sql` y después `02_datos_prueba.sql`.

2. En la carpeta `backend` copiar `.env.example` como `.env` y poner la cadena de conexión de la base de datos.

3. Backend:

```
cd backend
npm install
npm run dev
```

4. Frontend:

```
cd frontend
npm install
npm run dev
```

Abrir http://localhost:5173
