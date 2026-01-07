
export enum QuestionType {
  MULTIPLE_CHOICE = 'mc',
  TRUE_FALSE = 'tf'
}

export interface Question {
  id: string;
  type: QuestionType;
  concurso: string;
  materia: string;
  enunciado: string;
  comentario?: string;
  options: string[];
  correctIndex: number;
  createdAt: string;
}

export interface Notebook {
  id: string;
  title: string;
  questionIds: string[];
  createdAt: string;
}

export interface AppState {
  questions: Question[];
  notebooks: Notebook[];
  categories: {
    contests: string[];
    subjects: string[];
  };
}
