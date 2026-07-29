/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'general' | 'calculations' | 'notes';
}

export interface MCQQuestion {
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface QuizData {
  topic: string;
  questions: MCQQuestion[];
  flashcards: Flashcard[];
}

export interface Flashcard {
  front: string;
  back: string;
  category: string;
}

export interface LabValue {
  parameter: string;
  value: string;
  referenceRange: string;
}

export interface ClinicalCase {
  title: string;
  patientProfile: string;
  labValues: LabValue[];
  narrative: string;
  questions: MCQQuestion[];
}

export interface ComparedDrug {
  name: string;
  drugClass: string;
  mechanism: string;
  advantages: string;
  disadvantages: string;
  sideEffects: string;
  clinicalUse: string;
}

export interface DrugComparison {
  title: string;
  drugs: ComparedDrug[];
}
