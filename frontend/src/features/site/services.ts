// The company's nine services, in the order of the current site.
export const SERVICE_KEYS = [
  'internalPlans',
  'selfProtection',
  'fireProjects',
  'eventPlans',
  'audits',
  'training',
  'anpcInspection',
  'safetyRecords',
  'civilProtection',
] as const;

export type ServiceKey = (typeof SERVICE_KEYS)[number];
