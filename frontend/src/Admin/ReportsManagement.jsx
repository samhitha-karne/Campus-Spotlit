
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './ReportsManagement.css'

const demoReports = [
  {
    id: 1,
    reporter: 'Aarav Mehta',
    reportedUser: 'unknown_user22',
    type: 'Post',
    reason: 'Inappropriate Content',
    description: 'This post contains inappropriate content.',
    date: '15 Dec 2026',
    status: 'Pending',
  },
  {
    id: 2,
    reporter: 'Priya Sharma',
    reportedUser: 'campus.fake',
    type: 'Account',
    reason: 'Fake Account',
    description: 'This account appears to be impersonating another student.',
    date: '14 Dec 2026',
    status: 'Pending',
  },
  {
    id: 3,
    reporter: 'Rahul Verma',
    reportedUser: 'student_creator',
    type: 'Comment',
    reason: 'Harassment',
    description: 'The comment contains insulting language.',
    date: '13 Dec 2026',
    status: 'Under Review',
  },
  {
    id: 4,
    reporter: 'Sneha Reddy',
    reportedUser: 'reel_master',
    type: 'Reel',
    reason: 'Spam',
    description: 'Repeated promotional content.',
    date: '12 Dec 2026',
    status: 'Resolved',
  },
  {
    id: 5,
    reporter: 'Kiran Kumar',
    reportedUser: 'anonymous123',
    type: 'Account',
    reason: 'Suspicious Activity',
    description: 'Suspicious activity noticed on this account.',
    date: '11 Dec 2026',
    status: 'Pending',
  },
]

const initialReports = () => {
  try {
    const saved = localStorage.getItem('campusSpotlitAdminReports')
    return saved ? JSON.parse(saved) : demoReports
  } catch {
    return demoReports
  }
}

function ReportsManagement() {
  const [reports, setReports] = useState(initialReports)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedReport, setSelectedReport] = useState(null)

  const saveReports = (updated) => {
    setReports(updated)
    localStorage.setItem(
      'campusSpotlitAdminReports',
      JSON.stringify(updated)
    )
  }

  const updateStatus = (id, status) => {
    const updated = reports.map((report) =>
      report.id === id ? { ...report, status } : report
    )
    saveReports(updated)
    if (selectedReport?.id === id) {
      setSelectedReport({ ...selectedReport, status })
    }
  }

  const deleteReport = (id) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return
    saveReports(reports.filter((report) => report.id !== id))
    setSelectedReport(null)
  }

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesFilter =
        filter === 'All' || report.status === filter

      const searchText = [
        report.reporter,
        report.reportedUser,
        report.type,
        report.reason,
      ].join(' ').toLowerCase()

      return matchesFilter && searchText.includes(search.toLowerCase())
    })
  }, [reports, filter, search])

  const pendingCount = reports.filter((r) => r.status === 'Pending').length
  const reviewCount = reports.filter((r) => r.status === 'Under Review').length
  const resolvedCount = reports.filter((r) => r.status === 'Resolved').length

  return (
    <div className="reports-page">
      <header className="reports-header">
        <div>
          <Link to="/admin" className="reports-back">← Admin Dashboard</Link>
          <p className="reports-eyebrow">CAMPUS SPOTLIT ADMIN</p>
          <h1>Reports Management</h1>
          <p className="reports-subtitle">
            Review and manage reports submitted by students.
          </p>
        </div>
        <div className="reports-header-icon">⚑</div>
      </header>

      <section className="reports-stats">
        <div className="report-stat-card">
          <span className="report-stat-icon">📋</span>
          <div>
            <p>Total Reports</p>
            <h2>{reports.length}</h2>
          </div>
        </div>
        <div className="report-stat-card pending-stat">
          <span className="report-stat-icon">⏳</span>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>
        <div className="report-stat-card review-stat">
          <span className="report-stat-icon">🔍</span>
          <div>
            <p>Under Review</p>
            <h2>{reviewCount}</h2>
          </div>
        </div>
        <div className="report-stat-card resolved-stat">
          <span className="report-stat-icon">✓</span>
          <div>
            <p>Resolved</p>
            <h2>{resolvedCount}</h2>
          </div>
        </div>
      </section>

      <section className="reports-content">
        <div className="reports-toolbar">
          <div>
            <h2>Student Reports</h2>
            <p>Review reported content and take action.</p>
          </div>
          <input
            type="search"
            placeholder="Search reports..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="reports-filters">
          {['All', 'Pending', 'Under Review', 'Resolved', 'Dismissed'].map(
            (item) => (
              <button
                key={item}
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            )
          )}
        </div>

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Reporter</th>
                <th>Reported User</th>
                <th>Content</th>
                <th>Reason</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td>{report.reporter}</td>
                  <td>@{report.reportedUser}</td>
                  <td>
                    <span className="report-type">{report.type}</span>
                  </td>
                  <td>{report.reason}</td>
                  <td>{report.date}</td>
                  <td>
                    <span className={`report-status ${report.status.toLowerCase().replaceAll(' ', '-')}`}>
                      {report.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="report-view-btn"
                      onClick={() => setSelectedReport(report)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan="7" className="reports-empty">
                    No reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="reports-count">
          Showing {filteredReports.length} of {reports.length} reports
        </p>
      </section>

      {selectedReport && (
        <div className="report-modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="report-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="report-modal-close"
              onClick={() => setSelectedReport(null)}
            >
              ×
            </button>

            <p className="reports-eyebrow">REPORT DETAILS</p>
            <h2>Review Report #{selectedReport.id}</h2>

            <div className="report-detail-list">
              <p><strong>Reporter:</strong> {selectedReport.reporter}</p>
              <p><strong>Reported User:</strong> @{selectedReport.reportedUser}</p>
              <p><strong>Content Type:</strong> {selectedReport.type}</p>
              <p><strong>Reason:</strong> {selectedReport.reason}</p>
              <p><strong>Date:</strong> {selectedReport.date}</p>
              <p><strong>Status:</strong> {selectedReport.status}</p>
              <div className="report-description">
                <strong>Description</strong>
                <p>{selectedReport.description}</p>
              </div>
            </div>

            <div className="report-modal-actions">
              <button
                className="review-action"
                onClick={() => updateStatus(selectedReport.id, 'Under Review')}
              >
                Review
              </button>
              <button
                className="resolve-action"
                onClick={() => updateStatus(selectedReport.id, 'Resolved')}
              >
                Resolve
              </button>
              <button
                className="dismiss-action"
                onClick={() => updateStatus(selectedReport.id, 'Dismissed')}
              >
                Dismiss
              </button>
              <button
                className="delete-report-action"
                onClick={() => deleteReport(selectedReport.id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="reports-demo-note">
        Demo data only. Connect the student-side report submission feature
        to display real student reports here.
      </p>
    </div>
  )
}

export default ReportsManagement
