TELAR · AUTENTICACIÓN EN LA PÁGINA PRINCIPAL

Esta versión añade a la portada:
- Inicio de sesión con correo y contraseña.
- Registro con correo y contraseña (con confirmación por correo si está activada en Supabase).
- Inicio de sesión con Google.
- Persistencia de sesión con Supabase y menú de cuenta/cierre de sesión.

CONFIGURACIÓN NECESARIA EN SUPABASE
1. Authentication > URL Configuration:
   - Site URL: https://alonsoarayaj.github.io
   - Redirect URLs: https://alonsoarayaj.github.io/Telar/
   - Añade también la URL local que uses para probar, si corresponde.
2. Authentication > Providers > Google:
   - Activa Google.
   - Configura el Client ID y Client Secret de OAuth de Google.
   - En Google Cloud, registra como URI de redirección autorizada la URL de callback que indica Supabase en la configuración del proveedor.
3. Authentication > Providers > Email:
   - Decide si mantendrás activa la confirmación de correo. La interfaz contempla ese flujo.

NOTAS
- Se utiliza el mismo proyecto Supabase y la misma clave publicable que ya usa el editor.
- La portada y TelarApp están publicadas bajo el mismo origen https://alonsoarayaj.github.io, por lo que Supabase puede compartir la sesión persistida entre ambas rutas usando el almacenamiento del navegador.
- Esta entrega conecta la autenticación en la portada. El botón Publicar del editor todavía no se ha modificado; esa es la siguiente etapa.
- No ejecutar aún el SQL de perfiles y políticas de historias: primero debemos corregir la visibilidad de borradores y revisar las políticas existentes de stories.
