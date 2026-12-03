import bcrypt from "bcryptjs";

/** verify the inpu */
export async function verifyPassword(
  plainPassword: string,
  storedHash: string,
): Promise<boolean> {
  return bcrypt.compare(plainPassword, storedHash);
}
