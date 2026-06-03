import { useEffect, useState } from 'react';
import { Clock, CheckSquare, Timer, Activity, LogIn, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import useAttendanceStore from '../store/attendanceStore';
import useTaskStore from '../store/taskStore';
import { format } from 'date-fns';

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div className="stat-card">
    <div className={`stat-icon ${color}`}>
      <Icon size={22} />
    </div>
    <div className="stat-data">
      <h3>{value}</h3>
      <p>{label}</p>
      {sub && <div className="stat-change up">{sub}</div>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuthStore();
  const { todayRecord, fetchAttendance, checkIn, checkOut } = useAttendanceStore();
  const { tasks, fetchTasks } = useTaskStore();
  const [checkingIn, setCheckingIn] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    fetchAttendance();
    fetchTasks();
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;

  const handleCheckIn = async () => {
    setCheckingIn(true);
    try {
      await checkIn();
      toast.success('✅ Checked in successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    setCheckingIn(true);
    try {
      const rec = await checkOut();
      toast.success(`✅ Checked out! Total: ${rec.totalHours}h`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setCheckingIn(false);
    }
  };

  const getElapsedTime = () => {
    if (!todayRecord?.checkIn) return '—';
    const start = new Date(todayRecord.checkIn);
    const diff = (time - start) / 1000;
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = Math.floor(diff % 60);
    return `${h}h ${m}m ${s}s`;
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="animate-fade-in">
      {/* Welcome Banner */}
      <div className="card card-xl mb-6" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.10))', border: '1px solid rgba(99,102,241,0.2)' }}>
        <div className="flex items-center justify-between">
          <div>
            <p style={{ fontSize: 13, color: 'var(--accent-light)', fontWeight: 600, marginBottom: 4 }}>
              {greeting()} 👋
            </p>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>
              {user?.name}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {user?.position} · {user?.department} · {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{format(time, 'EEEE, MMM d')}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-6">
        <StatCard
          icon={Activity}
          label="Current Status"
          value={user?.status === 'working' ? 'Working' : user?.status === 'online' ? 'Online' : 'Offline'}
          color={user?.status === 'working' ? 'blue' : user?.status === 'online' ? 'green' : 'gray'}
        />
        <StatCard
          icon={Clock}
          label="Check-in Time"
          value={todayRecord?.checkIn ? format(new Date(todayRecord.checkIn), 'h:mm a') : 'Not checked in'}
          color="accent"
        />
        <StatCard
          icon={Timer}
          label="Hours Today"
          value={todayRecord?.checkOut ? `${todayRecord.totalHours}h` : todayRecord?.checkIn ? getElapsedTime() : '0h'}
          color="green"
          sub={todayRecord?.checkIn && !todayRecord?.checkOut ? 'Live' : null}
        />
        <StatCard
          icon={CheckSquare}
          label="Active Tasks"
          value={activeTasks}
          color="purple"
          sub={completedTasks > 0 ? `${completedTasks} completed` : null}
        />
      </div>

      {/* Check-in / Check-out Panel */}
      <div className="grid-2 mb-6">
        <div className="card card-xl">
          <h3 className="font-bold text-primary mb-2" style={{ fontSize: 16 }}>
            {todayRecord?.checkOut ? 'Today Complete 🎉' : 'Attendance'}
          </h3>
          <p className="text-muted text-sm mb-4">
            {todayRecord?.checkOut
              ? `You worked ${todayRecord.totalHours} hours today.`
              : todayRecord?.checkIn
              ? 'You are currently working. Remember to check out!'
              : 'Start your workday by checking in.'}
          </p>

          {!todayRecord?.checkOut && (
            <button
              className={`checkin-btn ${todayRecord?.checkIn ? 'checkout' : 'checkin'}`}
              onClick={todayRecord?.checkIn ? handleCheckOut : handleCheckIn}
              disabled={checkingIn}
            >
              {checkingIn ? (
                <div className="spinner" style={{ borderTopColor: 'white' }} />
              ) : todayRecord?.checkIn ? (
                <LogOut size={20} />
              ) : (
                <LogIn size={20} />
              )}
              {todayRecord?.checkIn ? 'Check Out' : 'Check In'}
            </button>
          )}

          {todayRecord?.checkIn && (
            <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 8, fontSize: 13, display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Check-in</span>
              <span className="text-primary font-semibold">{format(new Date(todayRecord.checkIn), 'h:mm a')}</span>
            </div>
          )}
          {todayRecord?.checkOut && (
            <div style={{ marginTop: 8, padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 8, fontSize: 13, display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Check-out</span>
              <span className="text-primary font-semibold">{format(new Date(todayRecord.checkOut), 'h:mm a')}</span>
            </div>
          )}
        </div>

        {/* Recent Tasks */}
        <div className="card card-xl">
          <h3 className="font-bold text-primary mb-4" style={{ fontSize: 16 }}>Recent Tasks</h3>
          {tasks.slice(0, 4).length === 0 ? (
            <p className="text-muted text-sm">No tasks assigned yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {tasks.slice(0, 4).map((task) => (
                <div key={task._id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                      {task.title}
                    </div>
                    <div className="progress-bar">
                      <div
                        className={`progress-fill ${task.progress === 100 ? 'green' : task.progress > 50 ? '' : 'yellow'}`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 32, textAlign: 'right' }}>
                    {task.progress}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
