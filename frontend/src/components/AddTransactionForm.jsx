import { useState } from 'react'
import { createTransaction } from '../api.js'

const emptyForm = {
  title: '',
  amount: '',
  type: 'expense',
  category: '',
  date: '',
}

function getToday() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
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

function AddTransactionForm({ onCreated }) {
  const [form, setForm] = useState(() => ({ ...emptyForm, date: getToday() }))
  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: '' }))
    setServerError('')
  }

  function validate() {
    const errors = {}
    if (!form.title.trim()) {
      errors.title = 'Title is required.'
    } else if (form.title.trim().length > 100) {
      errors.title = 'Title must be 100 characters or fewer.'
    }
    if (amountToCents(form.amount) === null) {
      errors.amount = 'Enter a positive amount with at most 2 decimal places.'
    }
    if (!['income', 'expense'].includes(form.type)) {
      errors.type = 'Choose income or expense.'
    }
    if (!form.category.trim()) {
      errors.category = 'Category is required.'
    }
    if (!isValidDate(form.date)) {
      errors.date = 'Choose a valid date.'
    }
    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = validate()
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setServerError('')
      return
    }

    setSaving(true)
    setServerError('')
    try {
      await createTransaction({
        title: form.title.trim(),
        amount: amountToCents(form.amount),
        type: form.type,
        category: form.category.trim(),
        date: form.date,
      })
      setForm({ ...emptyForm, date: getToday() })
      setFieldErrors({})
      await onCreated()
    } catch (submitError) {
      setServerError(submitError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="transaction-form-section" aria-labelledby="add-transaction-heading">
      <h2 id="add-transaction-heading">Add transaction</h2>
      <form className="transaction-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={updateField}
            maxLength={100}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'title-error' : undefined}
          />
          {fieldErrors.title && <p className="field-error" id="title-error">{fieldErrors.title}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="amount">Amount (EGP)</label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={updateField}
            aria-invalid={Boolean(fieldErrors.amount)}
            aria-describedby={fieldErrors.amount ? 'amount-error' : undefined}
          />
          {fieldErrors.amount && <p className="field-error" id="amount-error">{fieldErrors.amount}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="type">Type</label>
          <select id="type" name="type" value={form.type} onChange={updateField}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          {fieldErrors.type && <p className="field-error">{fieldErrors.type}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="category">Category</label>
          <input
            id="category"
            name="category"
            value={form.category}
            onChange={updateField}
            aria-invalid={Boolean(fieldErrors.category)}
            aria-describedby={fieldErrors.category ? 'category-error' : undefined}
          />
          {fieldErrors.category && <p className="field-error" id="category-error">{fieldErrors.category}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            value={form.date}
            onChange={updateField}
            aria-invalid={Boolean(fieldErrors.date)}
            aria-describedby={fieldErrors.date ? 'date-error' : undefined}
          />
          {fieldErrors.date && <p className="field-error" id="date-error">{fieldErrors.date}</p>}
        </div>

        {serverError && <p className="server-error" role="alert">{serverError}</p>}

        <button className="submit-button" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Add transaction'}
        </button>
      </form>
    </section>
  )
}

export default AddTransactionForm
