import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  BookOpen,
  LayoutDashboard,
  Library,
  Menu,
  RefreshCw,
  RotateCcw,
  Users,
} from 'lucide-react';
import { api } from './api/client.js';
import DashboardPage from './pages/DashboardPage.jsx';
import BooksPage from './pages/BooksPage.jsx';
import StudentsPage from './pages/StudentsPage.jsx';
import IssuePage from './pages/IssuePage.jsx';
import ReturnsPage from './pages/ReturnsPage.jsx';
import ReturnBookModal from './components/ReturnBookModal.jsx';
import ToastContainer from './components/Toast.jsx';
import { formatMoney } from './utils/format.js';

const PAGE_META = {
  dashboard: {
    title: 'Library Dashboard',
    subtitle: 'Real-time overview of catalog inventory, students, loans, and overdue alerts',
  },
  books: {
    title: 'Book Management',
    subtitle: 'Add, update, remove, search, and check availability across the catalog',
  },
  students: {
    title: 'Student Management',
    subtitle: 'Register library members, search by name or ID, and review borrowing history',
  },
  issue: {
    title: 'Book Issue Management',
    subtitle: 'Checkout available books to students with tracked issue and due dates',
  },
  returns: {
    title: 'Book Return Management',
    subtitle: 'Process pending returns, restore availability, and calculate late return fines',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [backendError, setBackendError] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);
  const [preselectedBook, setPreselectedBook] = useState(null);
  const [returningIssue, setReturningIssue] = useState(null);

  const [toasts, setToasts] = useState([]);
  const toastSeqRef = useRef(0);

  const notify = useCallback((message, type = 'success') => {
    const id = ++toastSeqRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const data = await api.getDashboard();
      setDashboard(data);
      setBackendError('');
    } catch (err) {
      setBackendError(
        err.message ||
          'Unable to connect to the Spring Boot backend on http://localhost:8080.'
      );
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDataChanged = useCallback(() => {
    loadDashboard();
    setRefreshKey((k) => k + 1);
  }, [loadDashboard]);

  const handleNavigate = (page) => {
    setActivePage(page);
    setMobileNavOpen(false);
  };

  const handleQuickIssue = (book) => {
    setPreselectedBook(book);
    setActivePage('issue');
  };

  const handleConfirmReturn = async (issueId, payload) => {
    const updated = await api.returnBook(issueId, payload);
    const fineText =
      Number(updated.fineAmount) > 0
        ? ` Late fine: ${formatMoney(updated.fineAmount, dashboard?.currencySymbol || '\u20B9')}.`
        : ' Returned on time.';
    notify(`Returned "${updated.bookTitle}".${fineText}`, 'success');
    handleDataChanged();
  };

  const currencySymbol = dashboard?.currencySymbol || '\u20B9';
  const finePerDay = dashboard?.finePerDay ?? 5;
  const defaultLoanDays = dashboard?.defaultLoanDays ?? 14;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'books', label: 'Books', icon: BookOpen, badge: dashboard?.totalBookTitles },
    { id: 'students', label: 'Students', icon: Users, badge: dashboard?.totalStudents },
    { id: 'issue', label: 'Issue Books', icon: BookCheck, badge: dashboard?.currentlyBorrowedBooks },
    {
      id: 'returns',
      label: 'Returns & Fines',
      icon: RotateCcw,
      badge: dashboard?.overdueBooks > 0 ? dashboard.overdueBooks : undefined,
      danger: true,
    },
  ];

  const meta = PAGE_META[activePage];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileNavOpen ? 'open' : ''}`}
        onClick={() => setMobileNavOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${mobileNavOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Library size={22} />
          </div>
          <div>
            <p className="brand-title">THE LIBRARY</p>
          </div>
        </div>

        <nav>
          <ul className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="nav-btn"
                    aria-current={activePage === item.id ? 'page' : undefined}
                    onClick={() => handleNavigate(item.id)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className={`nav-badge ${item.danger ? 'danger' : ''}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div>
            Fine Policy: <strong>{formatMoney(finePerDay, currencySymbol)}/day</strong>
          </div>
          <div style={{ marginTop: '0.25rem' }}>
            Standard Loan: <strong>{defaultLoanDays} days</strong>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <div>
              <h1 className="page-heading">{meta.title}</h1>
              <p className="page-subtitle">{meta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleDataChanged}
              title="Refresh data from server"
            >
              <RefreshCw size={15} aria-hidden="true" />
              Refresh
            </button>
            {activePage !== 'issue' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => handleNavigate('issue')}
              >
                <BookCheck size={15} aria-hidden="true" />
                Issue Book
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          {backendError && (
            <div className="form-alert error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <div>
                <strong>Backend Connection Error:</strong> {backendError} Make sure MySQL and the
                Spring Boot server are running on port 8080, then click Refresh.
              </div>
            </div>
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              dashboard={dashboard}
              loading={dashboardLoading}
              onNavigate={handleNavigate}
              onOpenReturn={setReturningIssue}
            />
          )}

          {activePage === 'books' && (
            <BooksPage
              onDataChanged={handleDataChanged}
              onQuickIssue={handleQuickIssue}
              notify={notify}
            />
          )}

          {activePage === 'students' && (
            <StudentsPage
              currencySymbol={currencySymbol}
              onDataChanged={handleDataChanged}
              notify={notify}
            />
          )}

          {activePage === 'issue' && (
            <IssuePage
              preselectedBook={preselectedBook}
              onClearPreselectedBook={() => setPreselectedBook(null)}
              defaultLoanDays={defaultLoanDays}
              onDataChanged={handleDataChanged}
              onOpenReturn={setReturningIssue}
              notify={notify}
              refreshKey={refreshKey}
            />
          )}

          {activePage === 'returns' && (
            <ReturnsPage
              finePerDay={finePerDay}
              currencySymbol={currencySymbol}
              onOpenReturn={setReturningIssue}
              notify={notify}
              refreshKey={refreshKey}
            />
          )}
        </main>
      </div>

      <ReturnBookModal
        open={Boolean(returningIssue)}
        issue={returningIssue}
        finePerDay={finePerDay}
        currencySymbol={currencySymbol}
        onClose={() => setReturningIssue(null)}
        onConfirmReturn={handleConfirmReturn}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
