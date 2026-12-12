import { Link } from 'react-router-dom';
import './Button.css';

/**
 * Button — reusable action component
 *
 * @param {'primary'|'secondary'|'ghost'|'danger'|'outline'} variant
 * @param {'xs'|'sm'|'md'|'lg'} size
 * @param {string}  to        — renders as <Link> when provided
 * @param {string}  href      — renders as <a> when provided
 * @param {boolean} fullWidth
 * @param {boolean} disabled
 * @param {ReactNode} iconLeft  — icon before label
 * @param {ReactNode} iconRight — icon after label
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  type = 'button',
  to,
  href,
  onClick,
  iconLeft,
  iconRight,
  className = '',
  ...props
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth ? 'btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {iconLeft && <span className="btn__icon btn__icon--left">{iconLeft}</span>}
      {children && <span className="btn__label">{children}</span>}
      {iconRight && <span className="btn__icon btn__icon--right">{iconRight}</span>}
    </>
  );

  // Render as React Router Link
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  // Render as anchor tag
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  // Default: button element
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {content}
    </button>
  );
}

export default Button;
