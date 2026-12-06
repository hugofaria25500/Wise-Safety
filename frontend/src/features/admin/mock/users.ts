export type UserStatus = 'ACTIVE' | 'INVITED' | 'DISABLED';

export const USER_STATUSES: UserStatus[] = ['ACTIVE', 'INVITED', 'DISABLED'];

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  organization: string;
  status: UserStatus;
  /** ISO date-time, or null if the person never signed in. */
  lastLoginAt: string | null;
};

// Sample data until the users API exists (docs/features/training-accounts.md). Names and
// organizations are made up on purpose; the pages say these are samples.
export const MOCK_USERS: AdminUser[] = [
  {
    id: '1',
    name: 'Admin WiseSafety',
    email: 'admin@example.com',
    organization: 'WiseSafety',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-06T09:12:00Z',
  },
  {
    id: '2',
    name: 'Formando Demo',
    email: 'demo@example.com',
    organization: 'WiseSafety',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-05T16:40:00Z',
  },
  {
    id: '3',
    name: 'Ana Exemplo',
    email: 'ana@empresa-exemplo.example',
    organization: 'Empresa Exemplo',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-04T11:05:00Z',
  },
  {
    id: '4',
    name: 'Bruno Teste',
    email: 'bruno@empresa-exemplo.example',
    organization: 'Empresa Exemplo',
    status: 'ACTIVE',
    lastLoginAt: '2026-11-28T08:30:00Z',
  },
  {
    id: '5',
    name: 'Carla Modelo',
    email: 'carla@universidade-exemplo.example',
    organization: 'Universidade Exemplo',
    status: 'INVITED',
    lastLoginAt: null,
  },
  {
    id: '6',
    name: 'Diogo Amostra',
    email: 'diogo@universidade-exemplo.example',
    organization: 'Universidade Exemplo',
    status: 'INVITED',
    lastLoginAt: null,
  },
  {
    id: '7',
    name: 'Eva Ficticia',
    email: 'eva@evento-exemplo.example',
    organization: 'Evento Exemplo',
    status: 'DISABLED',
    lastLoginAt: '2026-09-14T10:20:00Z',
  },
  {
    id: '8',
    name: 'Filipe Demonstracao',
    email: 'filipe@empresa-exemplo.example',
    organization: 'Empresa Exemplo',
    status: 'ACTIVE',
    lastLoginAt: '2026-12-02T17:55:00Z',
  },
];
