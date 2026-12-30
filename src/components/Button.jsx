import { Link } from 'react-router-dom';
export default function Button({ to, children, variant = 'primary', type = 'button', ...props }) {
  const className = 'button button-' + variant;
  return to ? <Link to={to} className={className} {...props}>{children}</Link>
    : <button className={className} type={type} {...props}>{children}</button>;
}