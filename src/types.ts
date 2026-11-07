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

export interface PharmacokineticsInfo {
  absorption: string;
  distribution: string;
  metabolism: string;
  excretion: string;
  halfLife: string;
}

export interface DrugProfile {
  id: string;
  genericName: string;
  brandNames: string[];
  drugClass: string;
  therapeuticClass: string;
  mechanismOfAction: string;
  indications: string[];
  dosageForms: string[];
  routesOfAdministration: string[];
  commonAdverseEffects: string[];
  seriousAdverseEffects: string[];
  contraindications: string[];
  precautionsAndWarnings: string[];
  drugInteractions: string[];
  foodInteractions: string[];
  pharmacokinetics: PharmacokineticsInfo;
  monitoringParameters: string[];
  patientCounselingPoints: string[];
  storageInformation: string;
  clinicalPearls: string[];
  quickRevisionSummary: string;

  // Architectural metadata for Database Expansion
  isAmbiguous?: boolean;
  ambiguousOptions?: string[];
  clarificationPrompt?: string;
  matchedBrandName?: string;
  sourceAuthority?: string;
  lastUpdated?: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  level: string;
  registeredAt: string;
  lastActiveAt?: string;
  lastLoginAt?: string;
  usageCount?: number;
  status: 'Active' | 'Suspended' | 'Pending Review';
  isDemo?: boolean;
  isAdmin?: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  level: string;
  isAdmin: boolean;
  status: 'Active' | 'Suspended' | 'Pending Review';
  registeredAt: string;
  lastLoginAt?: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: AuthUser;
  error?: string;
  message?: string;
  resetCode?: string;
}
