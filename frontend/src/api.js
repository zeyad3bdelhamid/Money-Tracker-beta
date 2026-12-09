// ALL calls to the backend live in this file.

// Shared helper: send a request and return the parsed JSON.
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })

  // fetch does NOT throw for statuses like 400 or 404, so we check ourselves.
  if (!response.ok) {
    // The error body may be empty or not JSON, e.g. when the backend is down.
    const body = await response.json().catch(() => null)
    throw new Error(body?.error ?? `Request failed with status ${response.status}`)
  }

  // 204 means "success, with nothing to send back" (used for deletes).
  if (response.status === 204) {
    return null
  }

  return response.json()
}

export function getHealth() {
  return request('/api/health')
}

export function getTransactions() {
  return request('/api/transactions')
}

export function getTransaction(id) {
  return request(`/api/transactions/${encodeURIComponent(id)}`)
}

export function createTransaction(transaction) {
  return request('/api/transactions', {
    method: 'POST',
    body: JSON.stringify(transaction),
  })
}

export function updateTransaction(id, changes) {
  return request(`/api/transactions/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  })
}

export function deleteTransaction(id) {
  return request(`/api/transactions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

export function getSummary() {
  return request('/api/summary')
}
