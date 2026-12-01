'use client';

import React, { useState } from 'react';

import { useBreakpoint } from '../../hook/breakpoints.hook.js';
import { resolveResponsiveVariant } from '../../utils/breakpoint.util.js';
import { Circle } from '../circle/circle.component.js';
import { PersonIcon } from '../icon/components/person-icon.js';

import { styles as avatarStyles } from './avatar.styles.js';
import { type AvatarProps } from './avatar.types.js';

export function Avatar({ className, size = 'medium', decorative = false, initials, name, src, ...props }: AvatarProps) {
  const breakpoint = useBreakpoint();
  const [failedSrc, setFailedSrc] = useState<string>();
  const styles = avatarStyles({ size: resolveResponsiveVariant(size, breakpoint) });

  return (
    <Circle
      tag="span"
      {...props}
      className={styles.base({ className })}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : props['aria-label'] || name}
      aria-hidden={decorative || props['aria-hidden']}
    >
      {src && src !== failedSrc ? (
        // GEL is framework-neutral; consumers need not use Next.js to render avatars.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className={styles.image()} onError={() => setFailedSrc(src)} />
      ) : (
        initials || <PersonIcon className={styles.icon()} aria-hidden />
      )}
    </Circle>
  );
}
