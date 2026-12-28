import { Link } from 'react-router';

// Internal links get view transitions; external links open normally.
export function AppLink({ to, ...props }) {
  return /^(https?:|mailto:|tel:)/.test(to) ? <a href={to} {...props} /> : <Link to={to} viewTransition {...props} />;
}
