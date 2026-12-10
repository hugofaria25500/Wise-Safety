import type { UserResponseRole } from '@/api/generated/model';

/** Where each role works: WiseSafety staff in the admin area, trainees in the training area. */
export function homePathFor(role: UserResponseRole): string {
  return role === 'ADMIN' ? '/admin' : '/formacao';
}
