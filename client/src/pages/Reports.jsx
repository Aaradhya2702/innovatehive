import { useEffect, useState } from 'react';
import { Plus, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../services/api';

const moodEmoji = { great: '😄', good: '🙂', okay: '😐', stressed: '😰' };
const moodColor = { great: 'badge-green', good: 'badge-blue', okay: 'badge-yellow', stressed: 'badge-red' };

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [todayReport, setTodayReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ completed: '', workingOn: '', blockers: 'None', planTomorrow: '', mood: 'good' });

  useEffect(() => {
    const load = async () => {
      try {
        const [allRes, todayRes] = await Promise.all([api.get('/reports'), api.get('/reports/today')]);
        setReports(allRes.data);
        setTodayReport(todayRes.data);
      } catch { }
      setLoading(false);
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/reports', form);
      setTodayReport(data);
      setReports([data, ...reports]);
      toast.success('📋 Daily report submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Daily Reports</h2>
          <p className="page-subtitle">Submit your end-of-day progress report</p>
        </div>
      </div>

      <div className="grid-2">
        {/* Submit Form */}
        <div>
          {todayReport ? (
            <div className="card card-xl" style={{ border: '1px solid rgba(16,185,129,0.2)', background: 'rgba(16,185,129,0.05)' }}>
              <div className="flex items-center gap-2 mb-4">
                <span style={{ fontSize: 24 }}>✅</span>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Report Submitted</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Today's report is done!</p>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Completed', value: todayReport.completed },
                  { label: 'Working On', value: todayReport.workingOn },
                  { label: 'Blockers', value: todayReport.blockers },
                  { label: 'Plan Tomorrow', value: todayReport.planTomorrow },
                ].map(({ label, value }) => (
                  <div key={label} style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 8 }}>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 2 }}>{label}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-primary)' }}>{value}</p>
                  </div>
                ))}
                <div className="flex items-center gap-2 mt-2">
                  <span className={`badge ${moodColor[todayReport.mood]}`}>
                    {moodEmoji[todayReport.mood]} {todayReport.mood}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="card card-xl">
              <div className="flex items-center gap-2 mb-4">
                <FileText size={18} style={{ color: 'var(--accent-light)' }} />
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                  Today's Report — {format(new Date(), 'MMM d, yyyy')}
                </h3>
              </div>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="input-group">
                  <label className="label">What did you complete today? *</label>
                  <textarea className="input" placeholder="Tasks/features completed..." required value={form.completed} onChange={(e) => setForm({ ...form, completed: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label">What are you currently working on? *</label>
                  <textarea className="input" placeholder="In-progress work..." required value={form.workingOn} onChange={(e) => setForm({ ...form, workingOn: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label">Any blockers?</label>
                  <textarea className="input" placeholder="Issues or blockers..." value={form.blockers} onChange={(e) => setForm({ ...form, blockers: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label">Plan for tomorrow? *</label>
                  <textarea className="input" placeholder="Tasks for tomorrow..." required value={form.planTomorrow} onChange={(e) => setForm({ ...form, planTomorrow: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label">How are you feeling today?</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['great', 'good', 'okay', 'stressed'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setForm({ ...form, mood: m })}
                        style={{ flex: 1, padding: '10px 4px', borderRadius: 10, border: `1px solid ${form.mood === m ? 'var(--accent)' : 'var(--border)'}`, background: form.mood === m ? 'var(--accent-glow)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', fontSize: 13, color: form.mood === m ? 'var(--accent-light)' : 'var(--text-muted)', textAlign: 'center', transition: 'all 0.15s' }}
                      >
                        <div style={{ fontSize: 20 }}>{moodEmoji[m]}</div>
                        <div style={{ fontSize: 11, textTransform: 'capitalize' }}>{m}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <button id="submit-report-btn" type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? <div className="spinner" style={{ borderTopColor: 'white' }} /> : <Plus size={16} />}
                  Submit Report
                </button>
              </form>
            </div>
          )}
        </div>

        {/* History */}
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Report History</h3>
          {loading ? <div className="empty-state"><div className="spinner" /></div>
          : reports.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FileText size={28} /></div>
              <p className="empty-title">No reports yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {reports.map((r) => (
                <div key={r._id} className="card card-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {format(new Date(r.date), 'EEE, MMM d')}
                    </span>
                    <span className={`badge ${moodColor[r.mood]}`}>{moodEmoji[r.mood]} {r.mood}</span>
                  </div>
                  {r.userId?.name && (
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{r.userId.name} · {r.userId.department}</p>
                  )}
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }} className="truncate">{r.completed}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
