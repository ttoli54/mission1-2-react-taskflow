import Button from './Button.jsx';
export default function StatePanel({ kind = 'empty', title, detail, actionLabel, to, onAction }) {
  return <section className="state-panel" role={kind === 'error' ? 'alert' : 'status'}>
    {kind === 'loading' ? <span className="spinner" aria-hidden="true" /> : <span className="state-icon" aria-hidden="true">{kind === 'error' ? '!' : '○'}</span>}
    <h2>{title}</h2>{detail && <p>{detail}</p>}
    {actionLabel && <Button to={to} onClick={onAction} variant="secondary">{actionLabel}</Button>}
  </section>;
}