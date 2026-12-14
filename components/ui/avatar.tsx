'use client';

import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import {User} from 'lucide-react';
import {cn} from '@/lib/utils';

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({className, ...props}, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex size-10 shrink-0 overflow-hidden rounded-full border border-border bg-secondary',
      className
    )}
    {...props}
  />
));
Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({className, ...props}, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn('aspect-square size-full object-cover', className)}
    {...props}
  />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({className, ...props}, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      'flex size-full items-center justify-center rounded-full bg-gradient-to-br from-primary/25 via-secondary to-secondary text-primary',
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

function UserAvatar({
  className,
  iconClassName,
  size = 'default'
}: {
  className?: string;
  iconClassName?: string;
  size?: 'sm' | 'default' | 'lg';
}) {
  return (
    <Avatar
      className={cn(
        size === 'sm' && 'size-8',
        size === 'lg' && 'size-14',
        className
      )}
    >
      <AvatarFallback>
        <User
          className={cn(
            'size-4 text-primary',
            size === 'lg' && 'size-6',
            iconClassName
          )}
          aria-hidden
        />
      </AvatarFallback>
    </Avatar>
  );
}

export {Avatar, AvatarImage, AvatarFallback, UserAvatar};
