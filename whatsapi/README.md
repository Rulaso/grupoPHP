Utilizamos la libreria externa "react-router-dom"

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

<<<<<<< HEAD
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
=======
Utilizamos la libreria externa "react-router-dom"

Se modifico la funcion obtenerChats en el modelo de chat para que también devuelva el id de los usuarios involucrados
>>>>>>> eae959eeee9eadd7c18614075d2163581013a160
