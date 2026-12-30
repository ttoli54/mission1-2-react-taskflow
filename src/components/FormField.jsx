export default function FormField({ id, label, error, children, required }) {
  return <div className="field"><label htmlFor={id}>{label}{required && <span className="required"> *</span>}</label>{children}{error && <p className="field-error" id={id + '-error'} role="alert">{error}</p>}</div>;
}