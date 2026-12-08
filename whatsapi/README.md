# WhatsAPI

## Librerías externas utilizadas

- **React Router DOM (7.18.6):** utilizada para gestionar la navegación entre páginas y las rutas públicas y protegidas de la aplicación.

- **Axios (1.21.1):** utilizada para realizar peticiones HTTP a la API REST, enviar el token de autenticación y gestionar las respuestas del backend.

- **React Toastify (11.2.0):** utilizada para mostrar notificaciones de éxito, error y advertencia al usuario, evitando el uso de alertas nativas del navegador.



## Modificaciones realizadas en el backend

### POST /login

**Tipo de modificación:** endpoint existente modificado.

**Motivo:**

La respuesta original del endpoint no devolvía el token
de autenticación ni los datos del usuario, necesarios
para gestionar la sesión desde el frontend desarrollado
en React.

**Cambios realizados:**

- Se modificó el método obtenerUsuario() del modelo
  Usuario.php para recuperar el ID, username, nombre,
  is_admin y es_publico del usuario mediante una
  consulta preparada.

- Se modificó el método login() del controlador
  Autenticacion.php para incluir el token generado
  y los datos del usuario en la respuesta JSON
  cuando el inicio de sesión es exitoso.

- Se conservó la lógica original de validación de
  credenciales, generación, almacenamiento y
  vencimiento del token.

**Ejemplo de respuesta actualizada:**

```json
{
    "Status": "OK",
    "Message": "Sesion iniciada",
    "token": "token_de_ejemplo",
    "usuario": {
        "id": 1,
        "username": "@usuario123",
        "nombre": "Pedro",
        "is_admin": 0,
        "es_publico": 0
    }
}
```

Esta modificación permite almacenar la información
del usuario y el token de autenticación en el frontend,
gestionar las rutas privadas y autenticar las futuras
peticiones a la API REST.



### GET /usuarios

**Archivo modificado:** `ProyectoPHP/src/Middlewares/AuthOpcionalToken.php`

**Modificación realizada:**

Anteriormente, cuando se enviaba un token vencido o inválido, el middleware permitía continuar la petición como visitante.

Se incorporó una condición para devolver una respuesta HTTP 401 Unauthorized cuando se envía un token no válido.

Las peticiones realizadas por visitantes sin token y usuarios con tokens válidos conservan su funcionamiento original.

**Motivo de la modificación:**

Permitir que el frontend detecte sesiones vencidas o inválidas mediante el interceptor de Axios, cierre automáticamente la sesión local, notifique al usuario y lo redirija al login.

No se modificaron la ruta, el método HTTP ni los parámetros del endpoint.



### GET /usuarios/{user_id}

Archivo modificado: ProyectoPHP/src/Controllers/UsuarioController.php.

Anteriormente, al consultar un usuario inexistente, el endpoint devolvía un error 500 debido a que el modelo retornaba false y ResponseJson::json() esperaba un array.

Se agregó una comprobación en el método getUsuarios() para devolver un código HTTP 404 y un mensaje indicando que el usuario no existe.

Motivo: gestionar correctamente la consulta de usuarios inexistentes y permitir que el frontend informe el error correspondiente.

No se modificó la ruta, el método HTTP ni los parámetros del endpoint.



Utilizamos la libreria externa "react-router-dom"

Se modifico la funcion obtenerChats en el modelo de chat para que también devuelva el id de los usuarios involucrados
