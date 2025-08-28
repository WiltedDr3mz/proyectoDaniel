const db = require("../config/DB");
const fs = require("fs");
const path = require("path");

class ImagenController {
  // Subir imagen
  async subirImagen(tabla, campoId, id, archivo) {
    try {
      // Verificar si existe el registro
      const [registro] = await db.query(
        `SELECT * FROM ${tabla} WHERE ${campoId} = ?`,
        [id]
      );

      if (registro.length === 0) {
        throw new Error("El registro no existe en la base de datos");
      }

      // Convertir la imagen en base64 y guardarla
      const imagenBuffer = fs.readFileSync(archivo.path);
      const imagenBase64 = imagenBuffer.toString("base64");

      await db.query(
        `UPDATE ${tabla} SET imagen = ? WHERE ${campoId} = ?`,
        [imagenBase64, id]
      );

      return { mensaje: "Imagen subida correctamente" };
    } catch (error) {
      console.error("Error al subir la imagen:", error);
      throw error;
    }
  }

  // Obtener imagen por id
  async obtenerImagen(tabla, campoId, id) {
    try {
      const [resultado] = await db.query(
        `SELECT imagen FROM ${tabla} WHERE ${campoId} = ?`,
        [id]
      );

      if (resultado.length === 0 || !resultado[0].imagen) {
        throw new Error("No se encontró la imagen en este registro");
      }

      const imagenBase64 = resultado[0].imagen;
      return Buffer.from(imagenBase64, "base64");
    } catch (error) {
      console.error("Error al obtener la imagen:", error);
      throw error;
    }
  }

  // Eliminar imagen (se elimina de la base de datos)
  async eliminarImagen(tabla, campoId, id) {
    try {
      const [registro] = await db.query(
        `SELECT * FROM ${tabla} WHERE ${campoId} = ?`,
        [id]
      );

      if (registro.length === 0) {
        throw new Error("El registro no existe en la base de datos");
      }

      await db.query(
        `UPDATE ${tabla} SET imagen = NULL WHERE ${campoId} = ?`,
        [id]
      );

      return { mensaje: "Imagen eliminada correctamente" };
    } catch (error) {
      console.error("Error al eliminar la imagen:", error);
      throw error;
    }
  }

  // Actualizar imagen (remplaza la anterior por la nueva)
  async actualizarImagen(tabla, campoId, id, archivo) {
    try {
      // Verificar si existe el registro
      const [registro] = await db.query(
        `SELECT * FROM ${tabla} WHERE ${campoId} = ?`,
        [id]
      );

      if (registro.length === 0) {
        throw new Error("El registro no existe en la base de datos");
      }

      // Convertir la nueva imagen en base64
      const imagenBuffer = fs.readFileSync(archivo.path);
      const imagenBase64 = imagenBuffer.toString("base64");

      await db.query(
        `UPDATE ${tabla} SET imagen = ? WHERE ${campoId} = ?`,
        [imagenBase64, id]
      );

      return { mensaje: "Imagen actualizada correctamente" };
    } catch (error) {
      console.error("Error al actualizar la imagen:", error);
      throw error;
    }
  }

  // Insertar imagen en nuevo registro
  async insertarImagen(tabla, campos, valores, archivo) {
    try {
      const imagenBuffer = fs.readFileSync(archivo.path);
      const imagenBase64 = imagenBuffer.toString("base64");

      // Añadir la imagen a los valores
      valores.push(imagenBase64);
      campos.push("imagen");

      const sql = `INSERT INTO ${tabla} (${campos.join(",")}) VALUES (${campos.map(() => "?").join(",")})`;

      await db.query(sql, valores);

      return { mensaje: "Registro insertado con imagen" };
    } catch (error) {
      console.error("Error al insertar la imagen:", error);
      throw error;
    }
  }
}

module.exports = new ImagenController();
