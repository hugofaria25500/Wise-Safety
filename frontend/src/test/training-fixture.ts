import type { Catalog } from '@/features/training/types';

type Lesson = Catalog['lessons'][number];
type TrainingModule = Catalog['modules'][number];
type Course = Catalog['courses'][number];

// A catalogue like the real one: Portuguese content (it is data from the backend, not UI text).
// The fake API serves it when a test asks for it.

type LessonSeed = [title: string, minutes: number];

function buildModule(
  courseId: string,
  id: string,
  title: string,
  description: string,
  seeds: LessonSeed[],
) {
  const lessons: Lesson[] = seeds.map(([lessonTitle, durationMinutes], index) => ({
    id: `${id}-${index + 1}`,
    moduleId: id,
    title: lessonTitle,
    description: '',
    durationSeconds: durationMinutes * 60,
  }));
  const trainingModule: TrainingModule = {
    id,
    courseId,
    title,
    description,
    lessonIds: lessons.map((lesson) => lesson.id),
  };
  return { trainingModule, lessons };
}

// In catalogue order: courses by title, then their modules in order.
const built = [
  buildModule(
    'first-aid',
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
    'fire-safety',
    'fire-basics',
    'Fundamentos do fogo',
    'Como o fogo nasce, se propaga e se previne.',
    [
      ['O triângulo do fogo', 6],
      ['Classes de fogo', 8],
      ['Causas mais comuns de incêndio', 7],
    ],
  ),
  buildModule(
    'fire-safety',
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
    'fire-safety',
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
    'buildings',
    'risk-analysis',
    'Análise de risco',
    'Identificar perigos num edifício e priorizar medidas.',
    [
      ['Identificar perigos', 8],
      ['Avaliar probabilidade e gravidade', 10],
      ['Medidas de controlo', 7],
    ],
  ),
  buildModule(
    'events',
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
    'events',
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
    'events',
    'emergency-comms',
    'Comunicação em emergência',
    'Falar com clareza e coordenar equipas sob pressão.',
    [
      ['Cadeia de comunicação', 7],
      ['Mensagens ao público', 6],
      ['Rádio e códigos', 8],
    ],
  ),
];

export const TRAINING_MODULES: TrainingModule[] = built.map((entry) => entry.trainingModule);
export const TRAINING_LESSONS: Lesson[] = built.flatMap((entry) => entry.lessons);

function modulesOf(courseId: string) {
  return TRAINING_MODULES.filter((module) => module.courseId === courseId).map(
    (module) => module.id,
  );
}

export const TRAINING_COURSES: Course[] = [
  {
    id: 'first-aid',
    title: 'Primeiros socorros',
    description: 'Saber agir nos primeiros minutos de uma emergência médica.',
    icon: 'FIRST_AID',
    moduleIds: modulesOf('first-aid'),
  },
  {
    id: 'fire-safety',
    title: 'Segurança contra incêndio',
    description: 'Prevenir, combater e evacuar em caso de incêndio.',
    icon: 'FIRE',
    moduleIds: modulesOf('fire-safety'),
  },
  {
    id: 'buildings',
    title: 'Segurança de edifícios',
    description: 'Avaliar riscos e manter edifícios seguros.',
    icon: 'BUILDINGS',
    moduleIds: modulesOf('buildings'),
  },
  {
    id: 'events',
    title: 'Segurança em eventos',
    description: 'Proteger pessoas em concertos, festivais e grandes encontros.',
    icon: 'EVENTS',
    moduleIds: modulesOf('events'),
  },
];

export const TRAINING_CATALOG: Catalog = {
  courses: TRAINING_COURSES,
  modules: TRAINING_MODULES,
  lessons: TRAINING_LESSONS,
  completedLessonIds: [],
};
