// ─── BudgetTab — expense list + charts ───────────────────────────────────────
import { useState, useCallback } from 'react';
import { FiPlus, FiTrash2, FiEdit } from 'react-icons/fi';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';

import { useBudget }       from '../../hooks/useBudget';
import EmptyState          from '../common/EmptyState';
import Modal               from '../common/Modal';
import ConfirmDialog       from '../common/ConfirmDialog';
import { EXPENSE_CATEGORIES, EXPENSE_CHART_COLORS } from '../../utils/constants';
import { formatCurrency, getBudgetColor } from '../../utils/formatCurrency';
import { formatDate }                     from '../../utils/formatDate';
import { validateAmount }                 from '../../utils/validators';
import { todayISO }                       from '../../utils/formatDate';

// Expense form component (inline, uses controlled components + lifted state)
function ExpenseForm({ isOpen, onClose, onSubmit, initial = null }) {
  const [title,    setTitle]    = useState(initial?.title || '');
  const [amount,   setAmount]   = useState(initial?.amount?.toString() || '');
  const [category, setCategory] = useState(initial?.category || 'food');
  const [date,     setDate]     = useState(initial?.date || todayISO());
  const [notes,    setNotes]    = useState(initial?.notes || '');
  const [loading,  setLoading]  = useState(false);
  const [errors,   setErrors]   = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!title.trim()) err.title = 'Title required';
    const amErr = validateAmount(amount);
    if (amErr) err.amount = amErr;
    if (Object.keys(err).length) { setErrors(err); return; }
    setLoading(true);
    try {
      await onSubmit({ title: title.trim(), amount: parseFloat(amount), category, date, notes: notes.trim() });
      onClose();
    } catch (ex) { setErrors({ submit: ex.message }); }
    finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? '✏️ Edit Expense' : '➕ Add Expense'} size="sm">
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom:14 }}>
          <label className="form-label">Title *</label>
          <input type="text" className="form-input" placeholder="e.g. Taxi to Airport"
            value={title} onChange={e => setTitle(e.target.value)} autoFocus />
          {errors.title && <p style={{ color:'var(--accent-rose)',fontSize:12,marginTop:4 }}>{errors.title}</p>}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:14 }}>
          <div>
            <label className="form-label">Amount *</label>
            <input type="number" className="form-input" placeholder="0.00" min="0" step="0.01"
              value={amount} onChange={e => setAmount(e.target.value)} />
            {errors.amount && <p style={{ color:'var(--accent-rose)',fontSize:12,marginTop:4 }}>{errors.amount}</p>}
          </div>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              {EXPENSE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginBottom:14 }}>
          <label className="form-label">Date</label>
          <input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} />
        </div>
        <div style={{ marginBottom:22 }}>
          <label className="form-label">Notes</label>
          <input type="text" className="form-input" placeholder="Optional note…"
            value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
        {errors.submit && <p style={{ color:'var(--accent-rose)',fontSize:13,marginBottom:12 }}>{errors.submit}</p>}
        <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth:100 }}>
            {loading ? 'Saving…' : initial ? 'Save' : 'Add Expense'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// Custom pie tooltip
const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-secondary)', border:'1px solid var(--border-glass)',
      borderRadius:8, padding:'8px 12px', fontSize:12, color:'var(--text-primary)' }}>
      <strong>{payload[0].name}</strong>: ${payload[0].value.toFixed(2)}
    </div>
  );
};

export default function BudgetTab({ tripId, trip }) {
  const { expenses, budget, totalSpent, remaining, pct, isOverBudget, pieData, addExpense, deleteExpense } = useBudget(tripId);

  const [showAdd,   setShowAdd]   = useState(false);
  const [editExp,   setEditExp]   = useState(null);
  const [delExp,    setDelExp]    = useState(null);
  const [deleting,  setDeleting]  = useState(false);

  const handleDelete = useCallback(async () => {
    setDeleting(true);
    try { await deleteExpense(delExp.id); toast.success('Expense removed'); }
    catch { toast.error('Failed'); }
    finally { setDeleting(false); setDelExp(null); }
  }, [delExp, deleteExpense]);

  const barColor = getBudgetColor(pct);
  const currency = trip?.currency || 'USD';

  return (
    <div>
      {/* ── Summary cards ─────────────────────────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:28 }}>
        {[
          { label:'Total Budget', value: formatCurrency(budget, currency), grad:'teal' },
          { label:'Total Spent',  value: formatCurrency(totalSpent, currency), grad: isOverBudget ? 'rose' : 'violet' },
          { label:'Remaining',    value: formatCurrency(remaining, currency), grad:'emerald' },
        ].map(s => (
          <div key={s.label} className={`glass-card glass-${s.grad}`} style={{ padding:'16px 20px' }}>
            <p style={{ fontSize:11, color:'var(--text-muted)', fontWeight:500, marginBottom:6 }}>{s.label}</p>
            <p style={{ fontSize:22, fontWeight:800, color:'var(--text-primary)' }}>{s.value}</p>
            {s.label === 'Total Spent' && budget > 0 && (
              <>
                <div className="progress-bar" style={{ marginTop:10 }}>
                  <div className="progress-fill" style={{ width:`${pct}%`, background:barColor }} />
                </div>
                <p style={{ fontSize:11, color: barColor, marginTop:5, fontWeight:600 }}>{pct}% used</p>
              </>
            )}
          </div>
        ))}
      </div>

      {/* ── Charts ───────────────────────────────────────────────────────── */}
      {pieData.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:28 }}>
          <div className="glass-card" style={{ padding:20 }}>
            <h3 style={{ fontSize:14, fontWeight:600, color:'var(--text-secondary)', marginBottom:16 }}>
              Spending by Category
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="glass-card" style={{ padding:20 }}>
            <h3 style={{ fontSize:14, fontWeight:600, color:'var(--text-secondary)', marginBottom:16 }}>
              Category Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={pieData} margin={{ top:0,right:0,left:-20,bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill:'#64748b', fontSize:11 }} tickLine={false} />
                <YAxis tick={{ fill:'#64748b', fontSize:11 }} tickLine={false} axisLine={false} />
                <Tooltip content={<PieTooltip />} />
                <Bar dataKey="value" radius={[4,4,0,0]}>
                  {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Expense list ──────────────────────────────────────────────────── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <h3 style={{ fontSize:16, fontWeight:700, color:'var(--text-primary)' }}>
          💸 Expenses ({expenses.length})
        </h3>
        <button className="btn btn-primary btn-sm" id="add-expense-btn" onClick={() => setShowAdd(true)}>
          <FiPlus size={14}/> Add Expense
        </button>
      </div>

      {expenses.length === 0 ? (
        <EmptyState icon="💸" title="No expenses yet" description="Track your spending by adding expenses." />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {/* List with keys */}
          {expenses.map(exp => {
            const cat = EXPENSE_CATEGORIES.find(c => c.value === exp.category) ?? EXPENSE_CATEGORIES[5];
            const clr = EXPENSE_CHART_COLORS[exp.category] ?? '#94a3b8';
            return (
              <div key={exp.id} style={{
                display:'flex', alignItems:'center', gap:12,
                padding:'12px 16px', borderRadius:10,
                background:'rgba(255,255,255,0.03)',
                border:'1px solid var(--border-glass)',
              }}>
                <span style={{ fontSize:20 }}>{cat.emoji}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontWeight:600, fontSize:14, color:'var(--text-primary)' }}>{exp.title}</p>
                  <p style={{ fontSize:12, color:'var(--text-muted)' }}>
                    {formatDate(exp.date)} · <span style={{ color:clr }}>{cat.label}</span>
                    {exp.notes && ` · ${exp.notes}`}
                  </p>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <span style={{ fontSize:16, fontWeight:700, color:'var(--text-primary)' }}>
                    {formatCurrency(exp.amount, currency)}
                  </span>
                  <button className="btn btn-icon btn-sm" onClick={() => setEditExp(exp)}><FiEdit size={13}/></button>
                  <button className="btn btn-icon btn-sm" onClick={() => setDelExp(exp)} style={{ color:'var(--accent-rose)' }}><FiTrash2 size={13}/></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <ExpenseForm isOpen={showAdd} onClose={() => setShowAdd(false)}
        onSubmit={async (d) => { await addExpense(d); toast.success('Expense added!'); }} />
      <ExpenseForm isOpen={!!editExp} onClose={() => setEditExp(null)} initial={editExp}
        onSubmit={async () => { toast.success('Expense updated!'); setEditExp(null); }} />
      <ConfirmDialog isOpen={!!delExp} onClose={() => setDelExp(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Delete Expense?" message={`"${delExp?.title}" will be deleted.`} />
    </div>
  );
}
