export type UserStatus = 'ACTIVE' | 'INVITED' | 'DISABLED';

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  organization: string;
  role: 'ADMIN' | 'USER';
  status: UserStatus;
  /** ISO date-time, or null if the person never signed in. */
  lastLoginAt: string | null;
};

// Mock until the users API exists (docs/features/training-accounts.md).
export const MOCK_USERS: AdminUser[] = [
  {
    id: '1',
    name: 'Hugo Faria',
    email: 'admin@example.com',
    organization: 'WiseSafety',
    role: 'ADMIN',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-06T09:12:00Z',
  },
  {
    id: '2',
    name: 'Demo Formando',
    email: 'demo@example.com',
    organization: 'WiseSafety',
    role: 'USER',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-05T16:40:00Z',
  },
  {
    id: '3',
    name: 'Marta Sousa',
    email: 'marta.sousa@altice-arena.example',
    organization: 'Altice Arena',
    role: 'USER',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-04T11:05:00Z',
  },
  {
    id: '4',
    name: 'Rui Almeida',
    email: 'rui.almeida@ccb.example',
    organization: 'Centro Cultural de Belém',
    role: 'USER',
    status: 'ACTIVE',
    lastLoginAt: '2026-11-28T08:30:00Z',
  },
  {
    id: '5',
    name: 'Inês Carvalho',
    email: 'ines.carvalho@nova.example',
    organization: 'Universidade Nova',
    role: 'USER',
    status: 'INVITED',
    lastLoginAt: null,
  },
  {
    id: '6',
    name: 'Pedro Gomes',
    email: 'pedro.gomes@nova.example',
    organization: 'Universidade Nova',
    role: 'USER',
    status: 'INVITED',
    lastLoginAt: null,
  },
  {
    id: '7',
    name: 'Joana Ribeiro',
    email: 'joana.ribeiro@rockinrio.example',
    organization: 'Rock in Rio',
    role: 'USER',
    status: 'DISABLED',
    lastLoginAt: '2026-09-14T10:20:00Z',
  },
  {
    id: '8',
    name: 'Tiago Lopes',
    email: 'tiago.lopes@ccb.example',
    organization: 'Centro Cultural de Belém',
    role: 'USER',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-02T17:55:00Z',
  },
];
