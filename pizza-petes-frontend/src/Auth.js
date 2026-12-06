// Gestion simple de l'utilisateur connecté (côté navigateur uniquement).
// On ne stocke jamais le mot de passe.

const USER_KEY = "user";
const ORDER_KEY = "pendingOrder";

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveUser(user) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* stockage indisponible : on ignore */
  }
}

export function logoutUser() {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    /* ignoré */
  }
}

export function hasPendingOrder() {
  try {
    return sessionStorage.getItem(ORDER_KEY) !== null;
  } catch {
    return false;
  }
}