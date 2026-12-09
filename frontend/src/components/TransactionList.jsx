import { useState } from 'react'
import { deleteTransaction, updateTransaction } from '../api.js'

function formatMoney(cents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EGP',
  }).format(cents / 100)
}

function TransactionList({ transactions, onDeleted }) {
  const [deletingId, setDeletingId] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [editingId, setEditingId] = useState('')
  const [editForm, setEditForm] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [editError, setEditError] = useState('')
  const [savingId, setSavingId] = useState('')

  function centsToAmount(cents) {
    const whole = Math.floor(cents / 100)
    const remainder = String(cents % 100).padStart(2, '0')
    return `${whole}.${remainder}`
  }

  function amountToCents(amount) {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amount)
    if (!match) {
      return null
    }
    const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0') || 0)
    return Number.isSafeInteger(cents) && cents > 0 ? cents : null
  }

  function isValidDate(date) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
    if (!match) {
      return false
    }
    const year = Number(match[1])
    const month = Number(match[2])
    const day = Number(match[3])
    const parsed = new Date(Date.UTC(year, month - 1, day))
    return parsed.getUTCFullYear() === year
      && parsed.getUTCMonth() === month - 1
      && parsed.getUTCDate() === day
  }

  function startEdit(transaction) {
    setEditingId(transaction.id)
    setEditForm({
      title: transaction.title,
      amount: centsToAmount(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
    })
    setFieldErrors({})
    setEditError('')
  }

  function cancelEdit() {
    setEditingId('')
    setEditForm(null)
    setFieldErrors({})
    setEditError('')
  }

  function updateEditField(event) {
    const { name, value } = event.target
    setEditForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: '' }))
    setEditError('')
  }

  function validateEdit() {
    const errors = {}
    if (!editForm.title.trim()) {
      errors.title = 'Title is required.'
    } else if (editForm.title.trim().length > 100) {
      errors.title = 'Title must be 100 characters or fewer.'
    }
    if (amountToCents(editForm.amount) === null) {
      errors.amount = 'Enter a positive amount with at most 2 decimal places.'
    }
    if (!['income', 'expense'].includes(editForm.type)) {
      errors.type = 'Choose income or expense.'
    }
    if (!editForm.category.trim()) {
      errors.category = 'Category is required.'
    }
    if (!isValidDate(editForm.date)) {
      errors.date = 'Choose a valid date.'
    }
    return errors
  }

  async function handleSave(transaction) {
    const errors = validateEdit()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setEditError('')
      return
    }

    setSavingId(transaction.id)
    setEditError('')
    try {
      await updateTransaction(transaction.id, {
        title: editForm.title.trim(),
        amount: amountToCents(editForm.amount),
        type: editForm.type,
        category: editForm.category.trim(),
        date: editForm.date,
      })
      cancelEdit()
      await onDeleted()
    } catch (error) {
      setEditError(error.message)
    } finally {
      setSavingId('')
    }
  }

  async function handleDelete(transaction) {
    setDeletingId(transaction.id)
    setDeleteError('')
    try {
      await deleteTransaction(transaction.id)
      await onDeleted()
    } catch (error) {
      setDeleteError(`Could not delete "${transaction.title}": ${error.message}`)
    } finally {
      setDeletingId('')
    }
  }

  return (
    <section className="transaction-list-section" aria-labelledby="transactions-heading">
      <h2 id="transactions-heading">Transactions</h2>

      {transactions.length === 0 ? (
        <p className="state-message">No transactions yet.</p>
      ) : (
        <ul className="transaction-list">
          {transactions.map((transaction) => (
            <li className="transaction-item" key={transaction.id}>
              {editingId === transaction.id ? (
                <form
                  className="edit-transaction-form"
                  onSubmit={(event) => {
                    event.preventDefault()
                    handleSave(transaction)
                  }}
                  noValidate
                >
                  <div className="edit-form-grid">
                    <div className="form-field">
                      <label htmlFor={`edit-title-${transaction.id}`}>Title</label>
                      <input
                        id={`edit-title-${transaction.id}`}
                        name="title"
                        value={editForm.title}
                        onChange={updateEditField}
                        maxLength={100}
                        aria-invalid={Boolean(fieldErrors.title)}
                      />
                      {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
                    </div>
                    <div className="form-field">
                      <label htmlFor={`edit-amount-${transaction.id}`}>Amount (EGP)</label>
                      <input
                        id={`edit-amount-${transaction.id}`}
                        name="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={editForm.amount}
                        onChange={updateEditField}
                        aria-invalid={Boolean(fieldErrors.amount)}
                      />
                      {fieldErrors.amount && <p className="field-error">{fieldErrors.amount}</p>}
                    </div>
                    <div className="form-field">
                      <label htmlFor={`edit-type-${transaction.id}`}>Type</label>
                      <select
                        id={`edit-type-${transaction.id}`}
                        name="type"
                        value={editForm.type}
                        onChange={updateEditField}
                      >
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                      {fieldErrors.type && <p className="field-error">{fieldErrors.type}</p>}
                    </div>
                    <div className="form-field">
                      <label htmlFor={`edit-category-${transaction.id}`}>Category</label>
                      <input
                        id={`edit-category-${transaction.id}`}
                        name="category"
                        value={editForm.category}
                        onChange={updateEditField}
                        aria-invalid={Boolean(fieldErrors.category)}
                      />
                      {fieldErrors.category && <p className="field-error">{fieldErrors.category}</p>}
                    </div>
                    <div className="form-field">
                      <label htmlFor={`edit-date-${transaction.id}`}>Date</label>
                      <input
                        id={`edit-date-${transaction.id}`}
                        name="date"
                        type="date"
                        value={editForm.date}
                        onChange={updateEditField}
                        aria-invalid={Boolean(fieldErrors.date)}
                      />
                      {fieldErrors.date && <p className="field-error">{fieldErrors.date}</p>}
                    </div>
                  </div>

                  {editError && <p className="server-error" role="alert">{editError}</p>}

                  <div className="edit-actions">
                    <button
                      type="submit"
                      className="save-button"
                      disabled={savingId === transaction.id}
                    >
                      {savingId === transaction.id ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={cancelEdit}
                      disabled={savingId === transaction.id}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="transaction-details">
                    <div>
                      <h3>{transaction.title}</h3>
                      <p>{transaction.category} · {transaction.date}</p>
                    </div>
                    <p className={`transaction-amount ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '-'}{formatMoney(transaction.amount)}
                    </p>
                  </div>

                  <div className="transaction-actions">
                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => startEdit(transaction)}
                      disabled={Boolean(editingId) || deletingId === transaction.id}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(transaction)}
                      disabled={deletingId === transaction.id || Boolean(editingId)}
                    >
                      {deletingId === transaction.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {deleteError && (
        <p className="delete-error" role="alert">{deleteError}</p>
      )}
    </section>
  )
}

export default TransactionList
