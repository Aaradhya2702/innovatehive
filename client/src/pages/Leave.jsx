import { useEffect, useState } from 'react';
import { Plus, X, CalendarOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, differenceInCalendarDays } from 'date-fns';
import api from '../services/api';
import useAuthStore from '../store/authStore';

const statusBadge = { pending: 'badge-yellow', approved: 'badge-green', rejected: 'badge-red' };
const leaveTypes = ['sick', 'casual', 'earned', 'unpaid', 'other'];

const Leave = () => {
  const { user } = useAuthStore();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ leaveType: 'casual', fromDate: '', toDate: '', reason: '' });

  const load = async () => {
    try {
      const { data } = await api.get('/leaves');
      setLeaves(data);
    } catch { }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/leaves', form);
      setLeaves([data, ...leaves]);
      toast.success('🌴 Leave application submitted!');
      setShowModal(false);
      setForm({ leaveType: 'casual', fromDate: '', toDate: '', reason: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleReview = async (id, status) => {
    try {
      const { data } = await api.put(`/leaves/${id}`, { status });
      setLeaves(leaves.map((l) => (l._id === id ? data : l)));
      toast.success(`Leave ${status}!`);
    } catch {
      toast.error('Failed to update');
    }
  };

  const calcDays = () => {
    if (form.fromDate && form.toDate) {
      const d = differenceInCalendarDays(new Date(form.toDate), new Date(form.fromDate)) + 1;
      return d > 0 ? d : 0;
    }
    return 0;
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Leave Management</h2>
          <p className="page-subtitle">Apply for leave and track your balance</p>
        </div>
        <button id="apply-leave-btn" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Apply Leave
        </button>
      </div>

      {/* Balance Card (intern only) */}
      {user?.role === 'intern' && (
        <div className="card mb-6" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.08))', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div className="flex items-center gap-4">
            <div className="stat-icon purple" style={{ width: 56, height: 56 }}>
              <CalendarOff size={24} />
            </div>
            <div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Leave Balance</p>
              <p style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)' }}>{user?.leaveBalance || 15}</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>days remaining this year</p>
            </div>
          </div>
        </div>
      )}

      {/* Leaves List */}
      {loading ? <div className="empty-state"><div className="spinner" /></div>
      : leaves.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><CalendarOff size={28} /></div>
          <p className="empty-title">No leave applications</p>
          <p className="empty-desc">Apply for leave when needed.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {leaves.map((leave) => (
            <div key={leave._id} className="card card-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex gap-2">
                  <span className={`badge ${statusBadge[leave.status]}`}>{leave.status}</span>
                  <span className="badge badge-gray" style={{ textTransform: 'capitalize' }}>{leave.leaveType}</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{leave.totalDays} day{leave.totalDays > 1 ? 's' : ''}</span>
              </div>
              {leave.userId?.name && (
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{leave.userId.name}</p>
              )}
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>{leave.reason}</p>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {format(new Date(leave.fromDate), 'MMM d')} → {format(new Date(leave.toDate), 'MMM d, yyyy')}
              </p>
              {leave.reviewNote && (
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, fontStyle: 'italic' }}>Note: {leave.reviewNote}</p>
              )}
              {user?.role === 'admin' && leave.status === 'pending' && (
                <div className="flex gap-2 mt-3">
                  <button className="btn btn-success btn-sm" onClick={() => handleReview(leave._id, 'approved')}>Approve</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleReview(leave._id, 'rejected')}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Apply Leave Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Apply for Leave</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label className="label">Leave Type</label>
                <select className="input" value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })}>
                  {leaveTypes.map((t) => <option key={t} value={t} style={{ textTransform: 'capitalize' }}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="input-group">
                  <label className="label">From Date *</label>
                  <input type="date" className="input" required value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label">To Date *</label>
                  <input type="date" className="input" required value={form.toDate} min={form.fromDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} />
                </div>
              </div>
              {calcDays() > 0 && (
                <div style={{ padding: '8px 14px', background: 'var(--accent-glow)', borderRadius: 8, fontSize: 13, color: 'var(--accent-light)', fontWeight: 600 }}>
                  📅 Duration: {calcDays()} day{calcDays() > 1 ? 's' : ''}
                </div>
              )}
              <div className="input-group">
                <label className="label">Reason *</label>
                <textarea className="input" placeholder="Reason for leave..." required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Application</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leave;
