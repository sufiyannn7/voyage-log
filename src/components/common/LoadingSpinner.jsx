// ─── LoadingSpinner ──────────────────────────────────────────────────────────
/**
 * Props:
 *  size     — 'sm' | 'md' | 'lg'  (default: 'md')
 *  color    — CSS color string     (default: var(--accent-teal))
 *  fullPage — boolean: centers in viewport
 */
export default function LoadingSpinner({
  size = 'md',
  color = 'var(--accent-teal)',
  fullPage = false,
}) {
  const dim = size === 'sm' ? 20 : size === 'lg' ? 48 : 32;

  const spinner = (
    <svg
      width={dim} height={dim}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ animation: 'spin 0.8s linear infinite' }}
      aria-label="Loading"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke={color} />
    </svg>
  );

  if (fullPage) {
    return (
      <div style={{
        position:'fixed', inset:0,
        display:'flex', alignItems:'center', justifyContent:'center',
        background: 'var(--bg-primary)',
        zIndex: 9999,
      }}>
        {spinner}
      </div>
    );
  }

  return spinner;
}
