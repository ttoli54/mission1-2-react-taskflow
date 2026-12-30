import { Link } from 'react-router-dom';
export default function PageHeading({ title, subtitle, action, back }) {
  return <div className="page-heading">
    <div>{back && <Link to={back.to} className="back">← {back.label}</Link>}<h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}
  </div>;
}