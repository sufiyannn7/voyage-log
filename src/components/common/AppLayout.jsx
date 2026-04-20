// ─── AppLayout — Sidebar + Header + Outlet (for authenticated routes) ─────────
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState, useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import {
  FiGrid, FiMap, FiDollarSign, FiFileText, FiLogOut,
  FiMenu, FiX, FiMoon, FiSun, FiBell, FiUser, FiCalendar
} from 'react-icons/fi';

import { useAuth } from '../../context/AuthContext';
import { useUI }   from '../../context/UIContext';
import { useTrip } from '../../context/TripContext';

const NAV = [
  { to: '/dashboard',  icon: FiGrid,       label: 'Dashboard' },
  { to: '/trips',      icon: FiMap,        label: 'My Trips'  },
];

export default function AppLayout() {
  const { user, logout }               = useAuth();
  const { sidebarOpen, toggleSidebar, darkMode, toggleDarkMode } = useUI();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifsOpen, setNotifsOpen] = useState(false);

  // UI context imports:
  // Need to import useTrip at the top!
  const { trips, nextTrip, selectedTrip } = useTrip() || { trips: [] };

  // Context-aware Smart Notifications
  const notifications = useMemo(() => {
    const notifs = [];
    if (trips?.length === 0) {
      notifs.push({ id: 1, title: 'Welcome to Voyage Log!', desc: 'Start by creating your first trip on the dashboard.', time: 'Just now', icon: '✨' });
    } else {
      if (nextTrip) {
        notifs.push({ id: 2, title: `Upcoming: ${nextTrip.title}`, desc: `Don't forget to review your itinerary for ${nextTrip.destination}.`, time: 'Reminder', icon: '✈️' });
      }
      notifs.push({ id: 3, title: 'Smart Budgeting', desc: 'Try adding your daily expenses to keep track of your budget!', time: 'Tip', icon: '💡' });
    }
    return notifs;
  }, [trips, nextTrip]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/login');
      toast.success('Logged out successfully');
    } catch {
      toast.error('Logout failed');
    }
  }, [logout, navigate]);

  const initials = user?.displayName
    ? user.displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? 'U';

  const sidebarW = sidebarOpen ? 240 : 68;


  const navigateToFeature = (tab) => {
    if (trips?.length === 0) {
      toast('Please create a trip first! ✈️', { icon: 'ℹ️' });
      navigate('/dashboard');
      return;
    }
    const trip = selectedTrip || nextTrip || trips[0];
    navigate(`/trips/${trip.id}#${tab}`);
  };

  const navItemStyle = (open, isActive) => ({
    display:'flex', alignItems:'center', gap:12,
    padding: open ? '11px 14px' : '11px 18px',
    borderRadius:9,
    color:  isActive ? 'var(--accent-teal)' : 'var(--text-secondary)',
    background: isActive ? 'rgba(20,184,166,0.1)' : 'transparent',
    fontWeight: isActive ? 600 : 400,
    fontSize:14,
    transition:'all 0.2s',
    textDecoration:'none', whiteSpace:'nowrap', overflow:'hidden',
  });

  const featureBtnStyle = {
    display:'flex', alignItems:'center', gap:12,
    padding: sidebarOpen ? '11px 14px' : '11px 18px',
    borderRadius:9, width:'100%', border:'none', cursor:'pointer',
    background:'transparent', color:'var(--text-secondary)',
    fontSize:14, whiteSpace:'nowrap', overflow:'hidden',
    transition:'all 0.2s', textAlign: 'left'
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'var(--bg-primary)' }}>

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside style={{
        width: sidebarW,
        minHeight:'100vh',
        background:'var(--bg-secondary)',
        borderRight:'1px solid var(--border-glass)',
        display:'flex', flexDirection:'column',
        position:'fixed', top:0, left:0, zIndex:100,
        transition:'width 0.3s cubic-bezier(0.4,0,0.2,1)',
        overflow:'hidden',
      }}>
        {/* Logo */}
        <div style={{
          height:64, display:'flex', alignItems:'center',
          padding: sidebarOpen ? '0 20px' : '0 18px',
          borderBottom:'1px solid var(--border-glass)',
          gap:12, overflow:'hidden', whiteSpace:'nowrap',
        }}>
          <span style={{ fontSize:24, flexShrink:0 }}>🧭</span>
          {sidebarOpen && (
            <span style={{
              fontSize:17, fontWeight:800,
              background:'linear-gradient(135deg, #14b8a6, #0ea5e9)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            }}>
              Voyage Log
            </span>
          )}
        </div>

        {/* Nav links */}
        <nav style={{ flex:1, padding:'12px 8px', display:'flex', flexDirection:'column', gap:2 }}>
          {/* Main sections */}
          <NavLink
            to="/dashboard" title={!sidebarOpen ? 'Dashboard' : undefined}
            style={({ isActive }) => navItemStyle(sidebarOpen, isActive)}
          >
            {({ isActive }) => (
              <> <FiGrid size={19} style={{ flexShrink:0, color: isActive ? 'var(--accent-teal)' : 'inherit' }} /> {sidebarOpen && <span>Dashboard</span>} </>
            )}
          </NavLink>
          
          <NavLink
            to="/trips" title={!sidebarOpen ? 'My Trips' : undefined}
            style={({ isActive }) => navItemStyle(sidebarOpen, isActive)}
            className={({ isActive }) => isActive ? 'active-nav' : ''}
          >
            {({ isActive }) => (
              <> <FiMap size={19} style={{ flexShrink:0, color: isActive ? 'var(--accent-teal)' : 'inherit' }} /> {sidebarOpen && <span>My Trips</span>} </>
            )}
          </NavLink>

          <div style={{ margin:'16px 8px 8px', fontSize:11, fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em' }}>
            {sidebarOpen ? 'Quick Access' : '—'}
          </div>

          <button onClick={() => navigateToFeature('itinerary')} title={!sidebarOpen ? 'Itinerary' : undefined} style={featureBtnStyle}>
            <FiCalendar size={19} style={{ flexShrink:0 }} />
            {sidebarOpen && <span>Itinerary</span>}
          </button>
          
          <button onClick={() => navigateToFeature('budget')} title={!sidebarOpen ? 'Budget' : undefined} style={featureBtnStyle}>
            <FiDollarSign size={19} style={{ flexShrink:0 }} />
            {sidebarOpen && <span>Budget</span>}
          </button>
          
          <button onClick={() => navigateToFeature('documents')} title={!sidebarOpen ? 'Documents' : undefined} style={featureBtnStyle}>
            <FiFileText size={19} style={{ flexShrink:0 }} />
            {sidebarOpen && <span>Documents</span>}
          </button>
        </nav>

        {/* Logout */}
        <div style={{ padding:'12px 8px', borderTop:'1px solid var(--border-glass)' }}>
          <button
            onClick={handleLogout}
            title={!sidebarOpen ? 'Logout' : undefined}
            style={{
              display:'flex', alignItems:'center', gap:12,
              padding: sidebarOpen ? '11px 14px' : '11px 18px',
              borderRadius:9, width:'100%', border:'none', cursor:'pointer',
              background:'transparent', color:'var(--text-secondary)',
              fontSize:14, whiteSpace:'nowrap', overflow:'hidden',
              transition:'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color='#f43f5e'; e.currentTarget.style.background='rgba(244,63,94,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.color='var(--text-secondary)'; e.currentTarget.style.background='transparent'; }}
          >
            <FiLogOut size={19} style={{ flexShrink:0 }} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main area (offset by sidebar width) ─────────────────────────────── */}
      <div style={{
        marginLeft: sidebarW,
        flex:1,
        display:'flex', flexDirection:'column',
        minHeight:'100vh',
        transition:'margin-left 0.3s cubic-bezier(0.4,0,0.2,1)',
      }}>

        {/* ── Top Header ────────────────────────────────────────────────────── */}
        <header style={{
          height:64, display:'flex', alignItems:'center',
          padding:'0 24px', gap:16,
          background:'var(--bg-secondary)',
          borderBottom:'1px solid var(--border-glass)',
          position:'sticky', top:0, zIndex:50,
        }}>
          {/* Sidebar toggle */}
          <button onClick={toggleSidebar} className="btn btn-icon" aria-label="Toggle sidebar">
            {sidebarOpen ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>

          <div style={{ flex:1 }} />

          {/* Dark mode toggle */}
          <button
            onClick={toggleDarkMode}
            className="btn btn-icon"
            aria-label="Toggle dark mode"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          {/* Notifications */}
          <div style={{ position:'relative' }}>
            <button 
              className="btn btn-icon" 
              aria-label="Notifications" 
              onClick={() => setNotifsOpen(v => !v)}
              style={{ position:'relative' }}
            >
              <FiBell size={17} />
              <span style={{
                position:'absolute', top:6, right:6,
                width:7, height:7, borderRadius:'50%',
                background:'var(--accent-teal)',
                boxShadow:'0 0 8px var(--accent-teal)'
              }} />
            </button>
            
            {notifsOpen && (
              <div style={{
                position:'absolute', right:0, top:44,
                background:'var(--bg-secondary)',
                border:'1px solid var(--border-glass)',
                borderRadius:12, width:320, zIndex:200,
                boxShadow:'0 16px 40px rgba(0,0,0,0.4)',
                overflow:'hidden'
              }}
              onMouseLeave={() => setNotifsOpen(false)}
              >
                <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--border-glass)', background:'rgba(255,255,255,0.02)' }}>
                  <p style={{ fontSize:14, fontWeight:700, color:'var(--text-primary)' }}>Notifications</p>
                </div>
                <div style={{ maxHeight:320, overflowY:'auto' }}>
                  {notifications.map(n => (
                    <div key={n.id} style={{ 
                      padding:'14px 16px', borderBottom:'1px solid var(--border-glass)',
                      transition:'background 0.2s', cursor:'pointer'
                    }}
                    className="hoverable"
                    >
                      <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                        <div style={{ fontSize:20 }}>{n.icon}</div>
                        <div style={{ flex:1 }}>
                          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                            <span style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)' }}>{n.title}</span>
                            <span style={{ fontSize:10, color:'var(--text-muted)' }}>{n.time}</span>
                          </div>
                          <p style={{ fontSize:12, color:'var(--text-secondary)', lineHeight:1.4 }}>{n.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ padding:'10px', textAlign:'center', background:'rgba(255,255,255,0.02)' }}>
                  <button onClick={() => setNotifsOpen(false)} style={{ background:'none', border:'none', fontSize:12, color:'var(--accent-teal)', cursor:'pointer', fontWeight:600 }}>
                    Mark all as read
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User avatar + menu */}
          <div style={{ position:'relative' }}>
            <button
              onClick={() => setUserMenuOpen(v => !v)}
              style={{
                width:36, height:36, borderRadius:'50%',
                background:'linear-gradient(135deg,#14b8a6,#0ea5e9)',
                border:'2px solid rgba(20,184,166,0.3)',
                color:'#fff', fontWeight:700, fontSize:13,
                cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
              }}
              aria-label="User menu"
            >
              {initials}
            </button>

            {userMenuOpen && (
              <div style={{
                position:'absolute', right:0, top:44,
                background:'var(--bg-secondary)',
                border:'1px solid var(--border-glass)',
                borderRadius:10, padding:8,
                minWidth:180, zIndex:200,
                boxShadow:'0 16px 40px rgba(0,0,0,0.4)',
              }}
              onMouseLeave={() => setUserMenuOpen(false)}
              >
                <div style={{ padding:'8px 12px', borderBottom:'1px solid var(--border-glass)', marginBottom:4 }}>
                  <p style={{ fontSize:13, fontWeight:600, color:'var(--text-primary)' }}>
                    {user?.displayName || 'Traveller'}
                  </p>
                  <p style={{ fontSize:11, color:'var(--text-muted)' }}>{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  style={{
                    display:'flex', alignItems:'center', gap:8,
                    padding:'9px 12px', width:'100%', border:'none',
                    background:'transparent', cursor:'pointer',
                    color:'#f43f5e', fontSize:13, borderRadius:7,
                  }}
                >
                  <FiLogOut size={14}/> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ── Page content ───────────────────────────────────────────────────── */}
        <main style={{ flex:1, padding:'24px', maxWidth:1400, width:'100%', margin:'0 auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
