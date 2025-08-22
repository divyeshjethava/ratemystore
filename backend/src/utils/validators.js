const nameRegex = /^.{20,60}$/; // length check
const addressMax = 400;
const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name) {
  return typeof name === "string" && nameRegex.test(name.trim());
}

export function validateAddress(address) {
  return typeof address === "string" && address.trim().length <= addressMax;
}

export function validatePassword(password) {
  return typeof password === "string" && passwordRegex.test(password);
}

export function validateEmail(email) {
  return typeof email === "string" && emailRegex.test(email.trim());
}

export function validateRole(role) {
  return ["ADMIN", "USER", "OWNER"].includes(role);
}

export function toSortClause(allowed, sort = "name", order = "asc") {
  const safeCol = allowed.includes(sort) ? sort : allowed[0];
  const safeOrder = order?.toLowerCase() === "desc" ? "DESC" : "ASC";
  return { safeCol, safeOrder };
}
