// ─── SignupPage ───────────────────────────────────────────────────────────────
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword, validateDisplayName } from '../utils/validators';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate   = useNavigate();

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState({});

  const validate = () => {
    const e = {};
    const nameErr  = validateDisplayName(name);
    const emailErr = validateEmail(email);
    const pwErr    = validatePassword(password);
    if (nameErr)  e.name     = nameErr;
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
      await signup(email, password, name.trim());
      toast.success('Account created! Welcome aboard 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'var(--bg-primary)',
      backgroundImage:'radial-gradient(ellipse at 20% 50%, rgba(20,184,166,0.08) 0%,transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.06) 0%,transparent 50%)',
      padding:24,
    }}>
      <div className="glass-card animate-slide-up" style={{ width:'100%', maxWidth:480, padding:40 }}>
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:32 }}>
          <span style={{ fontSize:28 }}>🧭</span>
          <span className="gradient-text" style={{ fontSize:22, fontWeight:800 }}>Voyage Log</span>
        </div>

        <h1 style={{ fontSize:24, fontWeight:700, color:'var(--text-primary)', marginBottom:6 }}>
          Create your account
        </h1>
        <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:28 }}>
          Start planning your dream trips today
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {/* Name */}
          <div style={{ marginBottom:16 }}>
            <label className="form-label" htmlFor="signup-name">Full Name</label>
            <div style={{ position:'relative' }}>
              <FiUser size={16} style={{ position:'absolute',left:13,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)' }}/>
              <input
                id="signup-name" type="text" className="form-input"
                placeholder="Sufiyan Khan"
                value={name} onChange={e => setName(e.target.value)}
                style={{ paddingLeft:38 }} autoComplete="name" autoFocus
              />
            </div>
            {errors.name && <p style={{ color:'var(--accent-rose)',fontSize:12,marginTop:5 }}>{errors.name}</p>}
          </div>

          {/* Email */}
          <div style={{ marginBottom:16 }}>
            <label className="form-label" htmlFor="signup-email">Email</label>
            <div style={{ position:'relative' }}>
              <FiMail size={16} style={{ position:'absolute',left:13,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)' }}/>
              <input
                id="signup-email" type="email" className="form-input"
                placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)}
                style={{ paddingLeft:38 }} autoComplete="email"
              />
            </div>
            {errors.email && <p style={{ color:'var(--accent-rose)',fontSize:12,marginTop:5 }}>{errors.email}</p>}
          </div>

          {/* Password */}
          <div style={{ marginBottom:28 }}>
            <label className="form-label" htmlFor="signup-password">Password</label>
            <div style={{ position:'relative' }}>
              <FiLock size={16} style={{ position:'absolute',left:13,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)' }}/>
              <input
                id="signup-password"
                type={showPw ? 'text' : 'password'}
                className="form-input"
                placeholder="Min. 6 characters"
                value={password} onChange={e => setPassword(e.target.value)}
                style={{ paddingLeft:38, paddingRight:44 }}
                autoComplete="new-password"
              />
              <button type="button" onClick={() => setShowPw(v => !v)}
                style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)' }}
                aria-label={showPw ? 'Hide' : 'Show'}
              >
                {showPw ? <FiEyeOff size={16}/> : <FiEye size={16}/>}
              </button>
            </div>
            {errors.password && <p style={{ color:'var(--accent-rose)',fontSize:12,marginTop:5 }}>{errors.password}</p>}
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width:'100%', marginBottom:20 }} disabled={loading}>
            {loading ? 'Creating account…' : <><span>Create Account</span><FiArrowRight size={16}/></>}
          </button>

          <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:14 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'var(--accent-teal)', fontWeight:600, textDecoration:'none' }}>
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
