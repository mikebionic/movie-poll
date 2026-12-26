import React, { useState } from 'react';
import { UserProfile } from '../types';

interface UserAvatarProps {
  user?: Pick<UserProfile, 'name' | 'initials' | 'color' | 'avatarUrl'> | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
  xs: 'h-4 w-4 text-[8px]',
  sm: 'h-5 w-5 text-[9px]',
  md: 'h-6 w-6 text-[10px]',
  lg: 'h-7 w-7 text-[11px]',
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const avatarUrl = user?.avatarUrl && !imgFailed ? user.avatarUrl : undefined;
  const sizeClass = SIZE_CLASSES[size];

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={user?.name || 'User'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`}
      style={{ backgroundColor: user?.color || '#0A84FF' }}
    >
      {user?.initials || '??'}
    </span>
  );
};
