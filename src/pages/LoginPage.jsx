// ─── LoginPage ────────────────────────────────────────────────────────────────
import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword } from '../utils/validators';

// Random Unsplash travel images for background
const BG_IMAGES = [
  'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&q=80',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
  'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=1200&q=80',
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80',
];
const BG = BG_IMAGES[Math.floor(Math.random() * BG_IMAGES.length)];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  // Controlled form inputs (useState for controlled components)
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState({});

  // useRef for auto-focus
  const emailRef = useRef(null);

  const validate = () => {
    const e = {};
    const emailErr = validateEmail(email);
    const pwErr    = validatePassword(password);
    if (emailErr) e.email    = emailErr;
    if (pwErr)    e.password = pwErr;
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:'100vh', display:'flex',
      background:'var(--bg-primary)',
    }}>
      {/* ── Left: Travel image panel ──────────────────────────────────────── */}
      <div style={{
        flex:1, position:'relative', overflow:'hidden',
        display:'none',
      }}
      className="md:block"
      >
        <img
          src={BG} alt="Travel"
          style={{ width:'100%', height:'100%', objectFit:'cover' }}
          loading="lazy"
        />
        {/* Gradient overlay */}
        <div style={{
          position:'absolute', inset:0,
          background:'linear-gradient(135deg, rgba(10,14,26,0.5) 0%, rgba(10,14,26,0.85) 100%)',
        }}/>
        {/* Brand */}
        <div style={{
          position:'absolute', inset:0,
          display:'flex', flexDirection:'column',
          justifyContent:'flex-end', padding:48,
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
            <span style={{ fontSize:36 }}>🧭</span>
            <span className="gradient-text" style={{ fontSize:28, fontWeight:800 }}>
              Voyage Log
            </span>
          </div>
          <p style={{ color:'rgba(255,255,255,0.7)', fontSize:17, lineHeight:1.6, maxWidth:360 }}>
            Plan your perfect journey. Budget smarter, explore further.
          </p>
        </div>
      </div>

      {/* ── Right: Login form ─────────────────────────────────────────────── */}
      <div style={{
        width:'100%', maxWidth:480,
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:32,
      }}>
        <div className="glass-card animate-slide-up" style={{ width:'100%', padding:40 }}>
          {/* Mobile logo */}
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:32 }}>
            <span style={{ fontSize:28 }}>🧭</span>
            <span className="gradient-text" style={{ fontSize:22, fontWeight:800 }}>
              Voyage Log
            </span>
          </div>

          <h1 style={{ fontSize:24, fontWeight:700, color:'var(--text-primary)', marginBottom:6 }}>
            Welcome back
          </h1>
          <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:28 }}>
            Sign in to continue planning your adventures
          </p>

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div style={{ marginBottom:18 }}>
              <label className="form-label" htmlFor="login-email">Email</label>
              <div style={{ position:'relative' }}>
                <FiMail size={16} style={{
                  position:'absolute', left:13, top:'50%', transform:'translateY(-50%)',
                  color:'var(--text-muted)',
                }}/>
                <input
                  id="login-email"
                  ref={emailRef}
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  style={{ paddingLeft:38 }}
                  autoComplete="email"
                  autoFocus
                />
              </div>
              {errors.email && (
                <p style={{ color:'var(--accent-rose)', fontSize:12, marginTop:5 }}>{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div style={{ marginBottom:24 }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={{ position:'relative' }}>
                <FiLock size={16} style={{
                  position:'absolute', left:13, top:'50%', transform:'translateY(-50%)',
                  color:'var(--text-muted)',
                }}/>
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ paddingLeft:38, paddingRight:44 }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  style={{
                    position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                    background:'none', border:'none', cursor:'pointer',
                    color:'var(--text-muted)',
                  }}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <FiEyeOff size={16}/> : <FiEye size={16}/>}
                </button>
              </div>
              {errors.password && (
                <p style={{ color:'var(--accent-rose)', fontSize:12, marginTop:5 }}>{errors.password}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width:'100%', marginBottom:20 }}
              disabled={loading}
            >
              {loading ? 'Signing in…' : (
                <><span>Sign In</span><FiArrowRight size={16}/></>
              )}
            </button>

            <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:14 }}>
              Don't have an account?{' '}
              <Link to="/signup" style={{ color:'var(--accent-teal)', fontWeight:600, textDecoration:'none' }}>
                Sign up free
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
