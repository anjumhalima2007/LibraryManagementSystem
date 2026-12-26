import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';

const EMPTY_FORM = {
  isbn: '',
  title: '',
  author: '',
  category: 'Computer Science',
  publisher: '',
  publicationYear: '',
  totalCopies: '1',
  shelfLocation: '',
};

const COMMON_CATEGORIES = [
  'Computer Science',
  'Software Engineering',
  'Algorithms',
  'Distributed Systems',
  'Data Science',
  'Mathematics',
  'Electronics',
  'History',
  'Classics',
  'Literature',
  'General',
];

export default function BookFormModal({ open, book, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      if (book) {
        setForm({
          isbn: book.isbn || '',
          title: book.title || '',
          author: book.author || '',
          category: book.category || 'General',
          publisher: book.publisher || '',
          publicationYear: book.publicationYear ?? '',
          totalCopies: String(book.totalCopies ?? 1),
          shelfLocation: book.shelfLocation || '',
        });
      } else {
        setForm(EMPTY_FORM);
      }
    }
  }, [open, book]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({
        isbn: form.isbn.trim(),
        title: form.title.trim(),
        author: form.author.trim(),
        category: form.category.trim(),
        publisher: form.publisher.trim() || null,
        publicationYear: form.publicationYear ? Number(form.publicationYear) : null,
        totalCopies: Number(form.totalCopies),
        shelfLocation: form.shelfLocation.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save book.');
    } finally {
      setSaving(false);
    }
  };

  const formId = 'book-form';

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={book ? 'Update Book Details' : 'Add New Book'}
      subtitle={
        book
          ? `Currently ${book.availableCopies} of ${book.totalCopies} copies available`
          : 'Register a new book title into the library catalog'
      }
      footer={
        <>
          <button type="button" className="btn btn-secondary" disabled={saving} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={formId} className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : book ? 'Save Changes' : 'Add Book'}
          </button>
        </>
      }
    >
      {error && (
        <div className="form-alert error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form id={formId} onSubmit={handleSubmit} className="form-grid">
        <div className="field full">
          <label htmlFor="book-title">
            Book Title<span className="required-mark">*</span>
          </label>
          <input
            id="book-title"
            name="title"
            type="text"
            required
            autoFocus
            maxLength={200}
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Clean Architecture"
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter the book title.
          </div>
        </div>

        <div className="field">
          <label htmlFor="book-author">
            Author<span className="required-mark">*</span>
          </label>
          <input
            id="book-author"
            name="author"
            type="text"
            required
            maxLength={150}
            value={form.author}
            onChange={handleChange}
            placeholder="e.g. Robert C. Martin"
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter the author name.
          </div>
        </div>

        <div className="field">
          <label htmlFor="book-isbn">
            ISBN<span className="required-mark">*</span>
          </label>
          <span id="book-isbn-hint" className="hint">Must be unique (e.g. 978-0134494166)</span>
          <input
            id="book-isbn"
            name="isbn"
            type="text"
            required
            maxLength={32}
            aria-describedby="book-isbn-hint"
            value={form.isbn}
            onChange={handleChange}
            placeholder="978-0134494166"
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter a valid ISBN.
          </div>
        </div>

        <div className="field">
          <label htmlFor="book-category">
            Category<span className="required-mark">*</span>
          </label>
          <input
            id="book-category"
            name="category"
            list="category-suggestions"
            type="text"
            required
            maxLength={100}
            value={form.category}
            onChange={handleChange}
          />
          <datalist id="category-suggestions">
            {COMMON_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Specify a category.
          </div>
        </div>

        <div className="field">
          <label htmlFor="book-copies">
            Total Copies<span className="required-mark">*</span>
          </label>
          <span id="book-copies-hint" className="hint">
            {book
              ? `Minimum ${book.borrowedCopies} (currently borrowed)`
              : 'Available copies start equal to total'}
          </span>
          <input
            id="book-copies"
            name="totalCopies"
            type="number"
            required
            min={book ? book.borrowedCopies : 0}
            max={10000}
            aria-describedby="book-copies-hint"
            value={form.totalCopies}
            onChange={handleChange}
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter a valid number of copies.
          </div>
        </div>

        <div className="field">
          <label htmlFor="book-publisher">Publisher</label>
          <input
            id="book-publisher"
            name="publisher"
            type="text"
            maxLength={150}
            value={form.publisher}
            onChange={handleChange}
            placeholder="e.g. Prentice Hall"
          />
        </div>

        <div className="field">
          <label htmlFor="book-year">Publication Year</label>
          <input
            id="book-year"
            name="publicationYear"
            type="number"
            min={1400}
            max={2100}
            value={form.publicationYear}
            onChange={handleChange}
            placeholder="e.g. 2017"
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter a year between 1400 and 2100.
          </div>
        </div>

        <div className="field full">
          <label htmlFor="book-shelf">Shelf Location</label>
          <input
            id="book-shelf"
            name="shelfLocation"
            type="text"
            maxLength={50}
            value={form.shelfLocation}
            onChange={handleChange}
            placeholder="e.g. CS-A1"
          />
        </div>
      </form>
    </ModalDialog>
  );
}
