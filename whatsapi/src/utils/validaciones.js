export function validarUsername(username) {
    const errores = [];

    if (username.trim() === '') {
        errores.push('El username es obligatorio');
        return errores;
    }

    if (!username.startsWith('@')) {
        errores.push('Debe comenzar con @');
    }

    if (username.length < 6 || username.length > 12) {
        errores.push('Debe tener entre 6 y 12 caracteres');
    }

    if (!/^@[a-zA-Z0-9]+$/.test(username)) {
        errores.push('Después del @ solo se permiten letras y números');
    }

    return errores;
}

export function validarNombre(nombre) {
    const errores = [];

    if (nombre.trim() === '') {
        errores.push('El nombre es obligatorio');
        return errores;
    }

    if (nombre.trim() === '@') {
        errores.push('No puede ser únicamente @');
    }

    if (nombre.length > 30) {
        errores.push('No puede superar los 30 caracteres');
    }

    return errores;
}

export function validarPassword(password) {
    const errores = [];

    if (password === '') {
        errores.push('La contraseña es obligatoria');
        return errores;
    }

    if (password.length < 8 || password.length > 15) {
        errores.push('Debe tener entre 8 y 15 caracteres');
    }

    if (!/[A-Z]/.test(password)) {
        errores.push('Debe contener una mayúscula');
    }

    if (!/[a-z]/.test(password)) {
        errores.push('Debe contener una minúscula');
    }

    if (!/[0-9]/.test(password)) {
        errores.push('Debe contener un número');
    }

    if (!/[^a-zA-Z0-9\s]/.test(password)) {
        errores.push('Debe contener un carácter especial');
    }

    return errores;
}

export function validarRepetirPassword(password, repetirPassword) {
  const errores = [];

  if (password !== repetirPassword) {
    errores.push('Las contraseñas no coinciden');
  }

  return errores;
}

export function validarMensaje(mensaje) {
  const errores = [];

  if (mensaje.trim() === '') {
    errores.push('El mensaje no puede estar vacío');
  }

  if (mensaje.length > 255) {
    errores.push('El mensaje no puede superar los 255 caracteres');
  }

  return errores;
}

export function validarDescripcion(descripcion) {
  const errores = [];

  if (descripcion === '') {
    return errores;
  }

  if (descripcion.trim() === '') {
    errores.push('La descripción no puede contener solo espacios');
  }

  if (descripcion.length < 20 || descripcion.length > 40) {
    errores.push('La descripción debe tener entre 20 y 40 caracteres');
  }

  if (!/^[a-zA-Z0-9 ]+$/.test(descripcion)) {
    errores.push('La descripción solo puede contener letras, números y espacios');
  }

  return errores;
}

export function validarColor(color) {
  const errores = [];

  if (color === '') {
    return errores;
  }

  if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
    errores.push('El color debe tener formato hexadecimal');
  }

  return errores;
}