import { useEffect, useState } from 'react';
import { Users, CheckSquare, Ticket, Calendar, Activity, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format } from 'date-fns';
import api from '../services/api';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="stat-card">
    <div className={`stat-icon ${color}`}><Icon size={22} /></div>
    <div className="stat-data">
      <h3>{value ?? '—'}</h3>
      <p>{label}</p>
      {sub && <div className="stat-change">{sub}</div>}
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, empRes, actRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/employees'),
          api.get('/admin/activity'),
        ]);
        setStats(statsRes.data);
        setEmployees(empRes.data);
        setActivity(actRes.data);
      } catch { }
      setLoading(false);
    };
    load();
  }, []);

  const taskChartData = stats
    ? [
        { name: 'Total', value: stats.totalTasks },
        { name: 'Completed', value: stats.completedTasks },
        { name: 'Active', value: stats.totalTasks - stats.completedTasks },
      ]
    : [];

  const statusChartData = employees.reduce((acc, emp) => {
    const s = emp.status || 'offline';
    const found = acc.find((x) => x.name === s);
    if (found) found.value++;
    else acc.push({ name: s, value: 1 });
    return acc;
  }, []);

  const getInitials = (name = '') => name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  if (loading) return <div className="empty-state" style={{ height: '60vh' }}><div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} /></div>;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="card card-xl mb-6" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))', border: '1px solid rgba(99,102,241,0.2)' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>Admin Dashboard 🛡️</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {format(new Date(), 'EEEE, MMMM d, yyyy')} · Monitoring {stats?.totalEmployees || 0} employees
        </p>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-6">
        <StatCard icon={Users} label="Total Employees" value={stats?.totalEmployees} color="accent" />
        <StatCard icon={Activity} label="Currently Working" value={stats?.activeEmployees} color="green" />
        <StatCard icon={CheckSquare} label="Total Tasks" value={stats?.totalTasks} color="blue"
          sub={`${stats?.completedTasks} completed`} />
        <StatCard icon={Ticket} label="Open Tickets" value={stats?.pendingTickets} color="red" />
        <StatCard icon={Calendar} label="Pending Leaves" value={stats?.pendingLeaves} color="yellow" />
        <StatCard icon={Clock} label="Today's Attendance" value={stats?.todayAttendance} color="purple" />
      </div>

      {/* Charts */}
      <div className="grid-2 mb-6">
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Task Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={taskChartData} barSize={40}>
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }}
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              />
              <Bar dataKey="value" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Employee Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={statusChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} paddingAngle={4}>
                {statusChartData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
              <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12, textTransform: 'capitalize' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        {/* Employees Table */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={16} style={{ color: 'var(--accent-light)' }} />
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Employees</h3>
          </div>
          <div style={{ maxHeight: 380, overflowY: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Dept</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.slice(0, 15).map((emp) => (
                  <tr key={emp._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar avatar-sm">{getInitials(emp.name)}</div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{emp.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{emp.position}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 12 }}>{emp.department}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <div className={`status-dot ${emp.status}`} />
                        <span style={{ fontSize: 12, textTransform: 'capitalize' }}>{emp.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Log */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} style={{ color: 'var(--accent-light)' }} />
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Recent Activity</h3>
          </div>
          <div style={{ maxHeight: 380, overflowY: 'auto' }}>
            {activity.length === 0 ? (
              <div className="empty-state" style={{ padding: 40 }}>
                <p className="text-muted text-sm">No activity yet.</p>
              </div>
            ) : (
              <div style={{ padding: '8px 0' }}>
                {activity.map((log) => (
                  <div key={log._id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 20px', borderBottom: '1px solid rgba(42,51,73,0.4)' }}>
                    <div className="avatar avatar-sm" style={{ marginTop: 2 }}>{getInitials(log.userId?.name)}</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{log.action}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
                        {log.userId?.name} · {format(new Date(log.timestamp), 'MMM d, h:mm a')}
                      </p>
                    </div>
                    <span className="badge badge-gray" style={{ fontSize: 10 }}>{log.module}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
