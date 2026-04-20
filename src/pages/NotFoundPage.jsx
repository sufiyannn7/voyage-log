// ─── NotFoundPage ─────────────────────────────────────────────────────────────
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{
      minHeight:'100vh', display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'center',
      background:'var(--bg-primary)', textAlign:'center', padding:24,
    }}>
      <div className="animate-float" style={{ fontSize:80, marginBottom:24 }}>🗺️</div>
      <h1 style={{ fontSize:64, fontWeight:800, lineHeight:1 }} className="gradient-text">
        404
      </h1>
      <h2 style={{ fontSize:22, fontWeight:600, color:'var(--text-primary)', margin:'12px 0 10px' }}>
        Page Not Found
      </h2>
      <p style={{ color:'var(--text-muted)', fontSize:15, maxWidth:360, marginBottom:32 }}>
        Looks like you've wandered off the map. Don't worry — even the best explorers get lost sometimes.
      </p>
      <Link to="/dashboard" className="btn btn-primary btn-lg">
        ← Back to Dashboard
      </Link>
    </div>
  );
}
