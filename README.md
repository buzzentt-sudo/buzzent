# Buzzent
Sitio de venta de servicios web con Next.js 14 + Tailwind + Framer Motion + Supabase.

## Correr localmente
1. Instalar Node.js 18.17+.
2. Ejecutar `npm install`.
3. Copiar `.env.example` como `.env.local`.
4. Crear un proyecto en Supabase y pegar URL + anon key en `.env.local`.
5. Ejecutar `schema.sql` desde el SQL Editor de Supabase.
6. Crear el bucket Storage `proyectos` (privado recomendado) y configurar sus policies.
7. Crear el usuario del equipo en Supabase Auth > Users y agregar su UUID a `admin_users` como indica el SQL.
8. Ejecutar `npm run dev` y abrir `http://localhost:3000`.

La home intenta leer servicios desde Supabase y usa un fallback completo si la tabla está vacía o Supabase no está configurado. El formulario necesita Supabase para persistir proyectos.

## Mercado Pago
Los botones de seña y saldo están mockeados. La integración real se hará luego en backend. Los puntos están marcados con `// TODO: Mercado Pago`.
