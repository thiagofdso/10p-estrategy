/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StepField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select';
  placeholder?: string;
  options?: string[];
  help?: string;
}

export interface StepConfig {
  id: number;
  name: string;
  description: string;
  inputPlaceholder: string;
  fields: StepField[];
  agentName: string;
  processDetails: string;
  suggestedPrompt: string;
}

export interface ProjectBriefing {
  projectName: string;
  segment: string;
  targetAudienceBrief: string;
  productDescription: string;
  additionalDetails: string;
}

export interface StepState {
  stepId: number;
  inputs: Record<string, string>;
  output: string;
  status: 'pending' | 'running' | 'completed';
  isApproved: boolean;
  updatedAt?: string;
}

export interface BacklogTask {
  id: string;
  title: string;
  stepId: number; // which step this is attached to (1-11, where 11 is Outcome/General)
  status: 'todo' | 'doing' | 'done';
  priority: 'low' | 'medium' | 'high';
  description: string;
}

export interface ContentPiece {
  id: string;
  title: string;
  type: 'topo' | 'meio' | 'fundo';
  channel: string;
  pillar: string;
  briefing: string;
  headline: string;
  copyIdea: string;
}

export interface TacticalCalendar {
  month1: ContentPiece[];
  month2: ContentPiece[];
  month3: ContentPiece[];
}

export interface ProjectState {
  briefing: ProjectBriefing;
  steps: Record<number, StepState>;
  tasks: BacklogTask[];
  calendar: TacticalCalendar | null;
  finalRevision: string;
  isBacklogGenerated: boolean;
}
