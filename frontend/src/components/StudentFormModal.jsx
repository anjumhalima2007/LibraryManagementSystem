import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import ModalDialog from './ModalDialog.jsx';

const EMPTY_FORM = {
  studentCode: '',
  fullName: '',
  email: '',
  phone: '',
  department: 'Computer Science',
  academicYear: '1st Year',
};

const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Data Science',
  'Electronics',
  'Mechanical Engineering',
  'Civil Engineering',
  'Mathematics',
  'Physics',
  'History',
  'Literature',
  'Economics',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate', 'PhD Scholar'];

export default function StudentFormModal({ open, student, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      if (student) {
        setForm({
          studentCode: student.studentCode || '',
          fullName: student.fullName || '',
          email: student.email || '',
          phone: student.phone || '',
          department: student.department || 'Computer Science',
          academicYear: student.academicYear || '1st Year',
        });
      } else {
        setForm(EMPTY_FORM);
      }
    }
  }, [open, student]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === 'studentCode') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 11);
      setForm((prev) => ({ ...prev, studentCode: digitsOnly }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({
        studentCode: form.studentCode.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        department: form.department.trim(),
        academicYear: form.academicYear.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save student record.');
    } finally {
      setSaving(false);
    }
  };

  const formId = 'student-form';

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={student ? 'Update Student Information' : 'Register New Student'}
      subtitle={
        student
          ? `Member record #${student.id} (${student.studentCode})`
          : 'Create a student library account for borrowing books'
      }
      footer={
        <>
          <button type="button" className="btn btn-secondary" disabled={saving} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={formId} className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : student ? 'Save Changes' : 'Register Student'}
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
        <div className="field">
          <label htmlFor="student-code">
            Registration Number<span className="required-mark">*</span>
          </label>
          <span id="student-code-hint" className="hint">11-digit format (e.g. 23110010007)</span>
          <input
            id="student-code"
            name="studentCode"
            type="text"
            inputMode="numeric"
            required
            autoFocus
            minLength={11}
            maxLength={11}
            pattern="\d{11}"
            aria-describedby="student-code-hint"
            value={form.studentCode}
            onChange={handleChange}
            placeholder="23110010007"
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter an exact 11-digit registration number.
          </div>
        </div>

        <div className="field">
          <label htmlFor="student-name">
            Full Name<span className="required-mark">*</span>
          </label>
          <input
            id="student-name"
            name="fullName"
            type="text"
            required
            maxLength={150}
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            placeholder="e.g. Siddharth Rao"
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter the student's full name.
          </div>
        </div>

        <div className="field full">
          <label htmlFor="student-email">
            Email Address<span className="required-mark">*</span>
          </label>
          <span id="student-email-hint" className="hint">Format: name@snuchennai.edu.in</span>
          <input
            id="student-email"
            name="email"
            type="email"
            required
            maxLength={160}
            pattern="[A-Za-z0-9._%+\-]+@snuchennai\.edu\.in"
            autoComplete="email"
            aria-describedby="student-email-hint"
            value={form.email}
            onChange={handleChange}
            placeholder="siddharth.rao@snuchennai.edu.in"
          />
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter an email address in the format name@snuchennai.edu.in.
          </div>
        </div>

        <div className="field">
          <label htmlFor="student-phone">Phone Number</label>
          <input
            id="student-phone"
            name="phone"
            type="tel"
            maxLength={30}
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91-9876543210"
          />
        </div>

        <div className="field">
          <label htmlFor="student-year">Academic Year</label>
          <select
            id="student-year"
            name="academicYear"
            value={form.academicYear}
            onChange={handleChange}
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <div className="field full">
          <label htmlFor="student-dept">
            Department<span className="required-mark">*</span>
          </label>
          <input
            id="student-dept"
            name="department"
            list="dept-suggestions"
            type="text"
            required
            maxLength={120}
            value={form.department}
            onChange={handleChange}
          />
          <datalist id="dept-suggestions">
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>
          <div className="error-msg">
            <span role="img" aria-label="Error">⚠</span> Enter the student's department.
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
