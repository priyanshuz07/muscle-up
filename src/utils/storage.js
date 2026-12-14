// Private browsing and storage quotas should never interrupt a shopping session.
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('mu-' + key)) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem('mu-' + key, JSON.stringify(value))
  } catch {
    // React state still holds the current cart or preference.
  }
}
