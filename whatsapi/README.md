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

**Archivo modificado:** `ProyectoPHP/slim/src/Middlewares/AuthOpcionalToken.php`

**Modificación realizada:**

Anteriormente, cuando se enviaba un token vencido o inválido, el middleware permitía continuar la petición como visitante.

Se incorporó una condición para devolver una respuesta HTTP 401 Unauthorized cuando se envía un token no válido.

Las peticiones realizadas por visitantes sin token y usuarios con tokens válidos conservan su funcionamiento original.

**Motivo de la modificación:**

Permitir que el frontend detecte sesiones vencidas o inválidas mediante el interceptor de Axios, cierre automáticamente la sesión local, notifique al usuario y lo redirija al login.

No se modificaron la ruta, el método HTTP ni los parámetros del endpoint.

Comportamiento ante el vencimiento de la sesión:

Una vez vencido el token de autenticación, el cierre de sesión se produce cuando el usuario realiza una nueva petición al backend.

Al recibir una respuesta HTTP 401, el interceptor de Axios detecta que la sesión ha expirado, elimina los datos de autenticación almacenados localmente, notifica al usuario y lo redirige a la página de login.

No se utiliza un temporizador en el frontend para cerrar la sesión automáticamente. Se delega al backend la validación de la vigencia del token, evitando duplicar esta lógica en el frontend.

Aunque la interfaz pueda mostrar temporalmente al usuario como autenticado, el token vencido no permite realizar operaciones que requieran autenticación.

Modificación adicional:

Archivo modificado: ProyectoPHP/slim/src/Models/Usuario.php

Se modificó el método buscarUsuarios() para incluir el campo username en la respuesta del endpoint.

Se estableció el ordenamiento ascendente y descendente utilizando el campo username.

Se permite realizar búsquedas tanto por username como por nombre.

Motivo:

Permitir que el frontend muestre los usuarios con el formato username (nombre) y que el criterio de ordenamiento coincida con el username mostrado en la tabla.

Se conservó el funcionamiento de la paginación y las restricciones de visibilidad de los usuarios.



### GET /usuarios/{user_id}

Archivo modificado: ProyectoPHP/slim/src/Controllers/UsuarioController.php.

Anteriormente, al consultar un usuario inexistente, el endpoint devolvía un error 500 debido a que el modelo retornaba false y ResponseJson::json() esperaba un array.

Se agregó una comprobación en el método getUsuarios() para devolver un código HTTP 404 y un mensaje indicando que el usuario no existe.

Motivo: gestionar correctamente la consulta de usuarios inexistentes y permitir que el frontend informe el error correspondiente.

No se modificó la ruta, el método HTTP ni los parámetros del endpoint.



### GET /chats

**Tipo de modificación:** endpoint existente modificado.

**Cambios realizados:**

- Se modificó el método obtenerChats() del modelo Chat.php para devolver los identificadores de los usuarios involucrados, el color del chat y la condición de administrador del contacto.

**Motivo:**

Permitir que el frontend identifique correctamente al contacto y al creador del chat, recupere su configuración y aplique las restricciones correspondientes.

### POST /chats/{user_id}

**Tipo de modificación:** endpoint existente modificado.

**Cambios realizados:**

- Se incorporó una validación para restringir los mensajes enviados por usuarios normales a administradores.
- Se utilizaron consultas preparadas para almacenar correctamente mensajes con caracteres especiales.
- Se incorporó una transacción para guardar conjuntamente el chat y su primer mensaje.
- Se ajustó la validación de mensajes vacíos para permitir el envío de mensajes válidos como "0".

**Motivo:**

Cumplir las restricciones de envío establecidas en la consigna de React y evitar la creación de chats vacíos cuando falla el almacenamiento del primer mensaje.

### PUT /chats/{user_id}

**Tipo de modificación:** endpoint existente modificado.

**Cambios realizados:**

- Se permitió enviar valores vacíos para la descripción y el color del chat.
- Se incorporó una comprobación para que únicamente el creador pueda modificar dichos campos.

**Motivo:**

Permitir eliminar la descripción, restablecer el color predeterminado y respetar los permisos establecidos en la consigna de React.

### DELETE /mensajes/{message_id}

Tipo de endpoint: endpoint existente utilizado desde React.

Modo de acceso:

Cada mensaje propio muestra un botón "Eliminar" debajo de su fecha y hora de envío. Al presionar dicho botón, se realiza una petición DELETE a la API REST utilizando Axios y el token de autenticación.

Los usuarios administradores también pueden acceder a esta opción en los mensajes recibidos.

Si la eliminación es exitosa, el mensaje desaparece del chat sin necesidad de recargar la página.

El endpoint recibe el identificador del mensaje que se desea eliminar.