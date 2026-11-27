import bcrypt from "bcryptjs"; // Importa la biblioteca bcryptjs para el manejo de contraseñas

/**
 * Genera un hash seguro a partir de una contraseña en texto plano.
 * @param plain - Contraseña en texto plano que se desea hashear.
 * @returns Promesa que resuelve con la cadena de hash generada.
 */
export async function hashPassword(plain: string) {
  const salt = await bcrypt.genSalt(10); // Genera un salt aleatorio con 10 rondas de costo.
  return bcrypt.hash(plain, salt); // Retorna el hash de la contraseña utilizando el salt generado.
}

/**
 * Verifica si una contraseña en texto plano coincide con un hash almacenado.
 * @param plain - Contraseña en texto plano a verificar.
 * @param hash - Hash previamente generado para comparar.
 * @returns Promesa que resuelve con true si coinciden, false en caso contrario.
 */
export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash); // Compara la contraseña con el hash y retorna el resultado.
}

