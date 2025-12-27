export function generateUniqueId() {
  return Date.now() + Math.floor(Math.random() * 1000)
}