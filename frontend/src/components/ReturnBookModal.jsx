import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';
import { daysBetween, formatDate, formatMoney, todayISO } from '../utils/format.js';

export default function ReturnBookModal({
  open,
  issue,
  finePerDay = 5,
  currencySymbol = '\u20B9',
  onClose,
  onConfirmReturn,
}) {
  const [returnDate, setReturnDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setReturnDate(todayISO());
      setNotes('');
      setError('');
    }
  }, [open, issue]);

  const effectiveRate = Number(issue?.finePerDay ?? finePerDay);
  const lateDays = issue ? daysBetween(issue.dueDate, returnDate) : 0;
  const computedFine = lateDays * effectiveRate;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!issue) return;
    setError('');
    setSaving(true);
    try {
      await onConfirmReturn(issue.id, {
        returnDate,
        notes: notes.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not process book return.');
    } finally {
      setSaving(false);
    }
  };

  const formId = 'return-book-form';

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Return Borrowed Book"
      subtitle="Verify return date and late fine before completing the return"
      footer={
        <>
          <button type="button" className="btn btn-secondary" disabled={saving} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={formId} className="btn btn-primary" disabled={saving}>
            {saving ? 'Processing…' : 'Confirm Return'}
          </button>
        </>
      }
    >
      {issue && (
        <>
          {error && (
            <div className="form-alert error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="info-grid">
            <div className="info-item">
              <div className="info-item-label">Book</div>
              <div className="info-item-value">{issue.bookTitle}</div>
              <div className="cell-secondary">{issue.bookAuthor}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Borrowed By</div>
              <div className="info-item-value">{issue.studentName}</div>
              <div className="cell-secondary mono">{issue.studentCode}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Issue Date</div>
              <div className="info-item-value tabular">{formatDate(issue.issueDate)}</div>
            </div>
            <div className="info-item">
              <div className="info-item-label">Due Date</div>
              <div className="info-item-value tabular">{formatDate(issue.dueDate)}</div>
            </div>
          </div>

          <form id={formId} onSubmit={handleSubmit} className="form-grid">
            <div className="field full">
              <label htmlFor="return-date">
                Actual Return Date<span className="required-mark">*</span>
              </label>
              <span id="return-date-hint" className="hint">
                Must be on or after {formatDate(issue.issueDate)}. Rate: {formatMoney(effectiveRate, currencySymbol)} / late day.
              </span>
              <input
                id="return-date"
                type="date"
                required
                autoFocus
                min={issue.issueDate}
                aria-describedby="return-date-hint"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
              />
              <div className="error-msg">
                <span role="img" aria-label="Error">⚠</span> Select a return date on or after the issue date.
              </div>
            </div>

            <div className="field full">
              <label htmlFor="return-notes">Return Notes (optional)</label>
              <textarea
                id="return-notes"
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Book condition, fine payment note, etc."
              />
            </div>
          </form>

          <div className={`fine-summary ${lateDays > 0 ? 'overdue' : ''}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {lateDays > 0 ? (
                <AlertCircle size={20} color="var(--danger)" aria-hidden="true" />
              ) : (
                <CheckCircle2 size={20} color="var(--success)" aria-hidden="true" />
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                  {lateDays > 0 ? `Late Return (${lateDays} day${lateDays === 1 ? '' : 's'} overdue)` : 'Returned On Time'}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {lateDays > 0
                    ? `${lateDays} × ${formatMoney(effectiveRate, currencySymbol)} per day`
                    : 'No late fine applies for this return date'}
                </div>
              </div>
            </div>
            <div
              className="fine-amount-big"
              style={{ color: lateDays > 0 ? 'var(--danger)' : 'var(--success)' }}
            >
              {formatMoney(computedFine, currencySymbol)}
            </div>
          </div>
        </>
      )}
    </ModalDialog>
  );
}
