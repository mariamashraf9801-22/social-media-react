import { initials } from '../utils';

export default function Avatar({ src, name = '', size = 44, className = '', onClick }) {
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`avatar ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(12, size * 0.34) }}
      aria-label={name}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      ) : null}
      <span className="avatar-fallback">{initials(name) || '?'}</span>
    </Tag>
  );
}
