const db = require("../config/DB");
const bcrypt = require("bcrypt");

class AuthController {
  // Registrar un usuario
  async registrar(usuarioData) {
    try {
      // Verificar que el email no exista
      const [existeEmail] = await db.query(
        "SELECT mail FROM usuarios WHERE mail = ?",
        [usuarioData.mail]
      );

      if (existeEmail.length > 0) {
        throw new Error("El email ya está registrado");
      }

      // Encriptar la contraseña
      const saltRounds = 10;
      const hashedClave = await bcrypt.hash(usuarioData.clave, saltRounds);

      // Guardar el usuario con la contraseña encriptada
      const [resultado] = await db.query(
        "INSERT INTO usuarios SET ?",
        [{ ...usuarioData, clave: hashedClave }]
      );

      return resultado.insertId;
    } catch (error) {
      console.error("Error al registrar usuario:", error);
      throw error;
    }
  }

  // Iniciar sesión
  async iniciarSesion(mail, clave) {
    try {
      const [usuario] = await db.query(
        "SELECT * FROM usuarios WHERE mail = ?",
        [mail]
      );

      if (usuario.length === 0) {
        throw new Error("Credenciales inválidas");
      }

      const usuarioData = usuario[0];
      const passwordMatch = await bcrypt.compare(clave, usuarioData.clave);

      if (!passwordMatch) {
        throw new Error("Credenciales inválidas");
      }

      // Devolver objeto con los datos del usuario (excluyendo la contraseña)
      return {
        id_usuario: usuarioData.id_usuario,
        nombre: usuarioData.nombre,
        apellido: usuarioData.apellido,
        mail: usuarioData.mail,
      };
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      throw error;
    }
  }

  // Verificar si el usuario está autenticado
  async verificarUsuario(id_usuario) {
    try {
      const [usuario] = await db.query(
        "SELECT id_usuario, nombre, apellido, mail FROM usuarios WHERE id_usuario = ?",
        [id_usuario]
      );

      if (usuario.length === 0) {
        return false;
      }

      return usuario[0];
    } catch (error) {
      console.error("Error al verificar usuario:", error);
      throw error;
    }
  }
}

module.exports = new AuthController();
