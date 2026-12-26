import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const initials = (name = '') =>
  name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export function PersonAvatar({ name, className }) {
  return (
    <Avatar className={cn('size-9', className)}>
      <AvatarFallback className='bg-accent text-primary text-sm font-semibold'>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
