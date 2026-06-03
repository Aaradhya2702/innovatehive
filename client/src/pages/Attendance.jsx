import { useEffect } from 'react';
import { LogIn, LogOut, Clock, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import useAttendanceStore from '../store/attendanceStore';

const statusBadge = {
  present: 'badge-green',
  half_day: 'badge-yellow',
  absent: 'badge-red',
  leave: 'badge-blue',
};

const Attendance = () => {
  const { records, todayRecord, fetchAttendance, checkIn, checkOut, loading } = useAttendanceStore();

  useEffect(() => { fetchAttendance(); }, []);

  const handleCheckIn = async () => {
    try {
      await checkIn();
      toast.success('✅ Checked in!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      const rec = await checkOut();
      toast.success(`✅ Checked out! ${rec.totalHours}h logged.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Attendance</h2>
          <p className="page-subtitle">Track your daily check-in and check-out</p>
        </div>
      </div>

      {/* Today's Panel */}
      <div className="card card-xl mb-6" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(59,130,246,0.05))', border: '1px solid rgba(16,185,129,0.15)' }}>
        <div className="flex items-center justify-between" style={{ flexWrap: 'wrap', gap: 16 }}>
          <div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
              Today — {format(new Date(), 'EEEE, MMMM d yyyy')}
            </p>
            <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
              <div style={{ padding: '10px 16px', background: 'rgba(255,255,255,0.05)', borderRadius: 10, minWidth: 100 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Check-in</p>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--green)', marginTop: 2 }}>
                  {todayRecord?.checkIn ? format(new Date(todayRecord.checkIn), 'h:mm a') : '—'}
                </p>
              </div>
              <div style={{ padding: '10px 16px', background: 'rgba(255,255,255,0.05)', borderRadius: 10, minWidth: 100 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Check-out</p>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--red)', marginTop: 2 }}>
                  {todayRecord?.checkOut ? format(new Date(todayRecord.checkOut), 'h:mm a') : '—'}
                </p>
              </div>
              <div style={{ padding: '10px 16px', background: 'rgba(255,255,255,0.05)', borderRadius: 10, minWidth: 100 }}>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Hours</p>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent-light)', marginTop: 2 }}>
                  {todayRecord?.totalHours ? `${todayRecord.totalHours}h` : '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            {!todayRecord?.checkIn && (
              <button id="checkin-btn" className="checkin-btn checkin" onClick={handleCheckIn}>
                <LogIn size={20} /> Check In
              </button>
            )}
            {todayRecord?.checkIn && !todayRecord?.checkOut && (
              <button id="checkout-btn" className="checkin-btn checkout" onClick={handleCheckOut}>
                <LogOut size={20} /> Check Out
              </button>
            )}
            {todayRecord?.checkOut && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', background: 'var(--green-light)', borderRadius: 12, color: 'var(--green)', fontWeight: 700 }}>
                ✅ Day Complete!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={16} style={{ color: 'var(--accent-light)' }} />
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Attendance History</h3>
        </div>
        <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Total Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No attendance records yet.</td></tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec._id}>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {format(new Date(rec.date), 'EEE, MMM d, yyyy')}
                    </td>
                    <td>{rec.checkIn ? format(new Date(rec.checkIn), 'h:mm a') : '—'}</td>
                    <td>{rec.checkOut ? format(new Date(rec.checkOut), 'h:mm a') : '—'}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {rec.totalHours ? `${rec.totalHours}h` : '—'}
                    </td>
                    <td>
                      <span className={`badge ${statusBadge[rec.status] || 'badge-gray'}`}>
                        {rec.status?.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
