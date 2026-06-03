import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../services/api';
import useAuthStore from '../store/authStore';

const statusBadge = { open: 'badge-red', in_progress: 'badge-yellow', resolved: 'badge-green', closed: 'badge-gray' };
const priorityBadge = { high: 'badge-red', medium: 'badge-yellow', low: 'badge-green' };
const categoryLabel = { technical: 'Technical', hr: 'HR', payroll: 'Payroll', it_support: 'IT Support', other: 'Other' };

const Tickets = () => {
  const { user } = useAuthStore();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'other', priority: 'medium' });
  const [resolution, setResolution] = useState({ status: 'in_progress', resolution: '' });

  const load = async () => {
    try {
      const { data } = await api.get('/tickets');
      setTickets(data);
    } catch { }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/tickets', form);
      setTickets([data, ...tickets]);
      toast.success('🎫 Ticket raised!');
      setShowModal(false);
      setForm({ title: '', description: '', category: 'other', priority: 'medium' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/tickets/${selectedTicket._id}`, resolution);
      setTickets(tickets.map((t) => (t._id === data._id ? data : t)));
      toast.success('Ticket updated!');
      setSelectedTicket(null);
    } catch (err) {
      toast.error('Failed to update ticket');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Tickets</h2>
          <p className="page-subtitle">Raise and track support tickets</p>
        </div>
        <button id="raise-ticket-btn" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Raise Ticket
        </button>
      </div>

      {loading ? <div className="empty-state"><div className="spinner" /></div>
      : tickets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎫</div>
          <p className="empty-title">No tickets yet</p>
          <p className="empty-desc">Raise a ticket if you have an issue or request.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {tickets.map((ticket) => (
            <div key={ticket._id} className="card card-sm" style={{ cursor: user?.role === 'admin' ? 'pointer' : 'default' }} onClick={() => user?.role === 'admin' && setSelectedTicket(ticket)}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex gap-2">
                  <span className={`badge ${statusBadge[ticket.status]}`}>{ticket.status.replace('_', ' ')}</span>
                  <span className={`badge ${priorityBadge[ticket.priority]}`}>{ticket.priority}</span>
                  <span className="badge badge-gray">{categoryLabel[ticket.category]}</span>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{format(new Date(ticket.createdAt), 'MMM d, yyyy')}</span>
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{ticket.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{ticket.description}</p>
              {ticket.userId?.name && (
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>By: {ticket.userId.name}</p>
              )}
              {ticket.resolution && (
                <div style={{ marginTop: 10, padding: '8px 12px', background: 'var(--green-light)', borderRadius: 8, fontSize: 12, color: 'var(--green)' }}>
                  Resolution: {ticket.resolution}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Ticket Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Raise a Ticket</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label className="label">Title *</label>
                <input className="input" placeholder="Brief issue title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="label">Description *</label>
                <textarea className="input" placeholder="Describe your issue in detail..." required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="input-group">
                  <label className="label">Category</label>
                  <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {Object.entries(categoryLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="label">Priority</label>
                  <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Resolve Modal */}
      {selectedTicket && user?.role === 'admin' && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Update Ticket</h2>
              <button className="modal-close" onClick={() => setSelectedTicket(null)}><X size={18} /></button>
            </div>
            <div style={{ marginBottom: 16, padding: '12px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 10 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{selectedTicket.title}</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{selectedTicket.description}</p>
            </div>
            <form onSubmit={handleResolve} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label className="label">Status</label>
                <select className="input" value={resolution.status} onChange={(e) => setResolution({ ...resolution, status: e.target.value })}>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div className="input-group">
                <label className="label">Resolution Note</label>
                <textarea className="input" placeholder="What was done to resolve this..." value={resolution.resolution} onChange={(e) => setResolution({ ...resolution, resolution: e.target.value })} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedTicket(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tickets;
