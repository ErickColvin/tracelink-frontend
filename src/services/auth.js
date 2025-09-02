const KEY = 'tracelink_token';
export function setToken(t){ localStorage.setItem(KEY, t) }
export function getToken(){ return localStorage.getItem(KEY) }
export function logout(){ localStorage.removeItem(KEY) }
