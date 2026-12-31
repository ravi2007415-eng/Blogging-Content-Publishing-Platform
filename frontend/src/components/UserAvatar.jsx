import React, { useEffect, useMemo, useState } from 'react';
import { resolveMediaUrl } from '../utils/helpers';

const AVATAR_TONES = ['#2b7a78', '#1f5f5d', '#17252a', '#3aafa9'];

const getInitials = (name) => {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'K';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getTone = (name) => {
  const value = String(name || 'K');
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 997;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
};

export const UserAvatar = ({
  src,
  name = '',
  size = 40,
  alt,
  ring = false,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  const initials = useMemo(() => getInitials(name), [name]);
  const showImage = Boolean(resolved) && !failed;
  const decorative = alt === '';
  const style = {
    '--kx-av-size': `${size}px`,
    ...(showImage ? {} : { backgroundColor: getTone(name) }),
  };

  return (
    <span
      className={`kx-avatar${ring ? ' kx-avatar--ring' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      {...(decorative
        ? { 'aria-hidden': 'true' }
        : { role: 'img', 'aria-label': alt ?? (name || 'User avatar') })}
    >
      {showImage ? (
        <img
          src={resolved}
          alt=""
          className="kx-avatar-img"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="kx-avatar-initials" aria-hidden="true">{initials}</span>
      )}
    </span>
  );
};

export default UserAvatar;
