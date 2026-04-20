// ─── EmptyState — shown when a list is empty ──────────────────────────────────
/**
 * Props:
 *  icon    — emoji or JSX
 *  title   — heading text
 *  description — subtext
 *  action  — JSX button/link
 */
export default function EmptyState({ icon = '🗂️', title, description, action }) {
  return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      padding:'64px 24px', textAlign:'center',
      gap:16,
    }}
    className="animate-fade-in"
    >
      <div style={{ fontSize:56, lineHeight:1 }}>{icon}</div>
      {title && (
        <h3 style={{ fontSize:18, fontWeight:600, color:'var(--text-primary)', margin:0 }}>
          {title}
        </h3>
      )}
      {description && (
        <p style={{ fontSize:14, color:'var(--text-muted)', maxWidth:320, margin:0 }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop:8 }}>{action}</div>}
    </div>
  );
}
