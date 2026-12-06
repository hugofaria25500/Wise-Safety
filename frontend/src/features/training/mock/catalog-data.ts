import type { Category, Lesson, TrainingModule } from '../types';

// Mock content, written in Portuguese like the real catalogue will be (it is data from the
// backend, not UI text). Replaced by the API in the courses feature.

type LessonSeed = [title: string, minutes: number];

function buildModule(id: string, title: string, description: string, seeds: LessonSeed[]) {
  const lessons: Lesson[] = seeds.map(([lessonTitle, durationMinutes], index) => ({
    id: `${id}-${index + 1}`,
    moduleId: id,
    title: lessonTitle,
    durationMinutes,
  }));
  const trainingModule: TrainingModule = {
    id,
    title,
    description,
    lessonIds: lessons.map((lesson) => lesson.id),
  };
  return { trainingModule, lessons };
}

const built = [
  buildModule('fire-basics', 'Fundamentos do fogo', 'Como o fogo nasce, se propaga e se previne.', [
    ['O triângulo do fogo', 6],
    ['Classes de fogo', 8],
    ['Causas mais comuns de incêndio', 7],
  ]),
  buildModule(
    'first-response',
    'Meios de primeira intervenção',
    'Extintores, carretéis e quando é seguro atuar.',
    [
      ['Tipos de extintores', 9],
      ['Como usar um extintor', 7],
      ['Carretéis e mantas', 6],
      ['Quando não intervir', 5],
    ],
  ),
  buildModule(
    'evacuation',
    'Evacuação e emergência',
    'Planos de evacuação, vias de saída e comportamento em emergência.',
    [
      ['Sinalética de emergência', 6],
      ['Planos de evacuação', 10],
      ['Pontos de encontro e contagem', 5],
    ],
  ),
  buildModule(
    'crowd-management',
    'Gestão de multidões',
    'Fluxos de pessoas, densidades e sinais de risco em grandes eventos.',
    [
      ['Dinâmica de multidões', 9],
      ['Cálculo de lotação', 8],
      ['Sinais de alerta', 7],
      ['Casos reais', 12],
    ],
  ),
  buildModule(
    'access-control',
    'Controlo de acessos',
    'Credenciação, revistas e gestão de entradas.',
    [
      ['Credenciação', 6],
      ['Revistas e objetos proibidos', 8],
      ['Entradas e filas', 5],
    ],
  ),
  buildModule(
    'emergency-comms',
    'Comunicação em emergência',
    'Falar com clareza e coordenar equipas sob pressão.',
    [
      ['Cadeia de comunicação', 7],
      ['Mensagens ao público', 6],
      ['Rádio e códigos', 8],
    ],
  ),
  buildModule(
    'basic-life-support',
    'Suporte básico de vida',
    'Avaliar a vítima, chamar ajuda e iniciar manobras de reanimação.',
    [
      ['Avaliar a situação', 5],
      ['Compressões torácicas', 9],
      ['Uso do desfibrilhador', 8],
    ],
  ),
  buildModule(
    'risk-analysis',
    'Análise de risco',
    'Identificar perigos num edifício e priorizar medidas.',
    [
      ['Identificar perigos', 8],
      ['Avaliar probabilidade e gravidade', 10],
      ['Medidas de controlo', 7],
    ],
  ),
];

export const MOCK_MODULES: TrainingModule[] = built.map((entry) => entry.trainingModule);
export const MOCK_LESSONS: Lesson[] = built.flatMap((entry) => entry.lessons);

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'fire-safety',
    title: 'Segurança contra incêndio',
    description: 'Prevenir, combater e evacuar em caso de incêndio.',
    icon: 'fire',
    moduleIds: ['fire-basics', 'first-response', 'evacuation'],
  },
  {
    id: 'events',
    title: 'Segurança em eventos',
    description: 'Proteger pessoas em concertos, festivais e grandes encontros.',
    icon: 'events',
    moduleIds: ['crowd-management', 'access-control', 'evacuation', 'emergency-comms'],
  },
  {
    id: 'first-aid',
    title: 'Primeiros socorros',
    description: 'Saber agir nos primeiros minutos de uma emergência médica.',
    icon: 'firstAid',
    moduleIds: ['basic-life-support', 'emergency-comms'],
  },
  {
    id: 'buildings',
    title: 'Segurança de edifícios',
    description: 'Avaliar riscos e manter edifícios seguros.',
    icon: 'buildings',
    moduleIds: ['risk-analysis', 'fire-basics'],
  },
];
