/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ProjectState, ProjectBriefing, BacklogTask, ContentPiece, TacticalCalendar, StepState } from './types';
import { STEPS_CONFIG, getInitialState } from './initialData';
import { BriefingForm } from './components/BriefingForm';
import { TaskBoard } from './components/TaskBoard';
import { StepBuilder } from './components/StepBuilder';
import { OutcomeDashboard } from './components/OutcomeDashboard';
import { Sliders, CheckCircle2, Award, Sparkles, FolderDot, AlertCircle, Info } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'portal_10p_strategy_project';

export default function App() {
  const [projectState, setProjectState] = useState<ProjectState>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure steps state has the correct format
        if (parsed.steps && typeof parsed.steps === 'object') {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load project state from local storage:", e);
    }
    return getInitialState();
  });

  const [activeTab, setActiveTab] = useState<'briefing' | 'steps' | 'outcome'>('briefing');
  const [selectedStepId, setSelectedStepId] = useState<number>(1);
  const [isAiRunning, setIsAiRunning] = useState(false);
  const [isConsolidating, setIsConsolidating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(projectState));
    } catch (e) {
      console.error("Failed to save project state:", e);
    }
  }, [projectState]);

  // Handler: Save Briefing Updates
  const handleUpdateBriefing = (updated: ProjectBriefing) => {
    setProjectState(prev => ({
      ...prev,
      briefing: updated
    }));
  };

  // Handler: Toggle Tasks Generation Backlog
  const handleGenerateTasks = () => {
    const freshState = getInitialState();
    setProjectState(prev => ({
      ...prev,
      tasks: freshState.tasks,
      isBacklogGenerated: true
    }));
    setErrorMessage("Backlog de 29 documentos carregado no Cérebro Organizador.");
    setTimeout(() => setErrorMessage(null), 3000);
  };

  // Handler: Update Specific Task Status in Kanban
  const handleUpdateTaskStatus = (taskId: string, newStatus: 'todo' | 'doing' | 'done') => {
    setProjectState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
    }));
  };

  // Handler: Insert customized custom task in Kanban
  const handleAddTask = (task: Omit<BacklogTask, 'id'>) => {
    const newTask: BacklogTask = {
      ...task,
      id: `task-custom-${Date.now()}`
    };
    setProjectState(prev => ({
      ...prev,
      tasks: [newTask, ...prev.tasks]
    }));
  };

  // Handler: Update dynamic step input values
  const handleUpdateStepInputs = (stepId: number, inputs: Record<string, string>) => {
    setProjectState(prev => {
      const step = prev.steps[stepId] || { stepId, inputs: {}, output: '', status: 'pending', isApproved: false };
      return {
        ...prev,
        steps: {
          ...prev.steps,
          [stepId]: {
            ...step,
            inputs
          }
        }
      };
    });
  };

  // Handler: Step Output Manuel Edit
  const handleUpdateStepOutput = (stepId: number, newOutput: string) => {
    setProjectState(prev => {
      const step = prev.steps[stepId];
      if (!step) return prev;
      return {
        ...prev,
        steps: {
          ...prev.steps,
          [stepId]: {
            ...step,
            output: newOutput
          }
        }
      };
    });
  };

  // Handler: Approve Toggle with subsequent context cascading
  const handleApproveToggle = (stepId: number) => {
    setProjectState(prev => {
      const step = prev.steps[stepId];
      if (!step) return prev;
      const isApproved = !step.isApproved;
      return {
        ...prev,
        steps: {
          ...prev.steps,
          [stepId]: {
            ...step,
            isApproved
          }
        }
      };
    });
  };

  // Core Chaining Service Trigger (Queries Server endpoint with cascade context)
  const handleTriggerAI = async (stepId: number) => {
    setIsAiRunning(true);
    setErrorMessage(null);
    try {
      // Gather previously approved steps for Chaining context
      const previousStepsData = (Object.values(projectState.steps) as StepState[])
        .filter(s => s.stepId < stepId && s.isApproved && s.output.trim() !== '')
        .map(s => {
          const config = STEPS_CONFIG.find(sc => sc.id === s.stepId);
          return {
            id: s.stepId,
            name: config ? config.name : `Passo ${s.stepId}`,
            output: s.output
          };
        });

      const activeStepState = projectState.steps[stepId];
      const stepInputs = activeStepState ? activeStepState.inputs : {};

      const response = await fetch('/api/generate-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          briefing: projectState.briefing,
          stepId,
          stepInputs,
          previousStepsData
        })
      });

      if (!response.ok) {
        throw new Error("Falha ao processar com o Agente de Conteúdo.");
      }

      const result = await response.json();
      
      setProjectState(prev => {
        const step = prev.steps[stepId] || { stepId, inputs: {}, output: '', status: 'pending', isApproved: false };
        return {
          ...prev,
          steps: {
            ...prev.steps,
            [stepId]: {
              ...step,
              output: result.output || "Erro ao receber do Agente de IA.",
              status: 'completed'
            }
          }
        };
      });

    } catch (e: any) {
      console.error(e);
      setErrorMessage(e.message || "Erro de conexão com o servidor Express 10P.");
    } finally {
      setIsAiRunning(false);
    }
  };

  // Core Consolidation service (combines all validated steps to generate structured Month 1..3 Calendar)
  const handleConsolidateStrategy = async () => {
    setIsConsolidating(true);
    setErrorMessage(null);
    try {
      const approvedSteps = (Object.values(projectState.steps) as StepState[])
        .filter(s => s.isApproved && s.output.trim() !== '')
        .map(s => {
          const config = STEPS_CONFIG.find(sc => sc.id === s.stepId);
          return {
            stepId: s.stepId,
            name: config ? config.name : `Passo ${s.stepId}`,
            output: s.output
          };
        });

      const response = await fetch('/api/consolidate-strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          briefing: projectState.briefing,
          approvedSteps
        })
      });

      if (!response.ok) {
        throw new Error("Ocorreu uma falha ao consolidar o mapa trimestral.");
      }

      const data = await response.json();
      
      setProjectState(prev => ({
        ...prev,
        calendar: data.calendar || null,
        finalRevision: data.finalRevision || ""
      }));

    } catch (e: any) {
      console.error(e);
      setErrorMessage(e.message || "Impossível consolidar sem conexão do servidor.");
    } finally {
      setIsConsolidating(false);
    }
  };

  // Handler: Add customized post to Calendar
  const handleAddContentPiece = (month: 'month1' | 'month2' | 'month3', piece: Omit<ContentPiece, 'id'>) => {
    const newPiece: ContentPiece = {
      ...piece,
      id: `piece-${Date.now()}`
    };
    setProjectState(prev => {
      if (!prev.calendar) return prev;
      return {
        ...prev,
        calendar: {
          ...prev.calendar,
          [month]: [newPiece, ...(prev.calendar[month] || [])]
        }
      };
    });
  };

  // Handler: Delete Content Piece from Calendar
  const handleDeleteContentPiece = (month: 'month1' | 'month2' | 'month3', id: string) => {
    setProjectState(prev => {
      if (!prev.calendar) return prev;
      return {
        ...prev,
        calendar: {
          ...prev.calendar,
          [month]: (prev.calendar[month] || []).filter(p => p.id !== id)
        }
      };
    });
  };

  // Clear/Reset App
  const handleClearAll = () => {
    if (window.confirm("Aviso: Isto limpará permanentemente seu progresso salvo. Deseja prosseguir?")) {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setProjectState(getInitialState());
      setActiveTab('briefing');
      setSelectedStepId(1);
    }
  };

  // Approved steps counts
  const approvedCount = (Object.values(projectState.steps) as StepState[]).filter(s => s.isApproved).length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans selection:bg-indigo-600 selection:text-white" id="main-portal-container">
      {/* Upper Navigation Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600/10 p-2 rounded-xl text-indigo-600 border border-indigo-100 shadow-inner">
              <Sliders className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5 font-sans">
                Portal Método 10P
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 uppercase animate-pulse">
                  Mecanismo Inteligente
                </span>
              </h1>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Plataforma de criação de estratégias e ancoragem de Inteligência Híbrida. Sair de 20h para 180min.
              </p>
            </div>
          </div>

          {/* Core Navigation Metrics */}
          <div className="flex items-center gap-4">
            <div className="bg-slate-50 border border-gray-200 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs">
              <Award className="w-4 h-4 text-amber-500" />
              <span className="text-slate-600 font-bold">Gates de Piloto Validado:</span>
              <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                {approvedCount}/10
              </span>
            </div>

            <button
              onClick={handleClearAll}
              className="text-xs text-slate-400 hover:text-red-500 font-semibold cursor-pointer py-1 px-2 border border-slate-200 hover:border-red-200 rounded transition-all"
            >
              Resetar Projeto
            </button>
          </div>
        </div>
      </header>

      {/* Global Tabs Control */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-white p-1 rounded-xl border border-gray-200 inline-flex shadow-inner">
          <button
            onClick={() => setActiveTab('briefing')}
            className={`px-4 sm:px-5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'briefing'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            📋 Painel do Briefing & Backlog
          </button>
          
          <button
            onClick={() => setActiveTab('steps')}
            className={`px-4 sm:px-5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'steps'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            ⚙️ Os 10 Passos do Fluxo
            {approvedCount > 0 && (
              <span className="bg-emerald-500 text-white text-[9px] px-1.5 py-0.2 rounded-full font-sans">
                {approvedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('outcome')}
            className={`px-4 sm:px-5 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'outcome'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            🌟 Outcome & Entrega
            {projectState.calendar && (
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
            )}
          </button>
        </div>
      </div>

      {/* Message feedback notifier */}
      {errorMessage && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-4 animate-fadeIn">
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs py-3 px-4 rounded-lg flex items-center gap-2 shadow-sm font-sans">
            <Info className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      {/* Main Body Switcher Section */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {activeTab === 'briefing' && (
          <div className="space-y-6">
            {/* Project Details Panel */}
            <BriefingForm
              briefing={projectState.briefing}
              onChange={handleUpdateBriefing}
              onGenerateTasks={handleGenerateTasks}
              isTasksGenerated={projectState.isBacklogGenerated}
            />

            {/* Backlog Kanban Block */}
            <TaskBoard
              tasks={projectState.tasks}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onAddTask={handleAddTask}
            />
          </div>
        )}

        {activeTab === 'steps' && (
          <StepBuilder
            stepsConfig={STEPS_CONFIG}
            stepsState={projectState.steps}
            selectedStepId={selectedStepId}
            onSelectStep={setSelectedStepId}
            onUpdateInputs={handleUpdateStepInputs}
            onTriggerAI={handleTriggerAI}
            onApproveToggle={handleApproveToggle}
            onUpdateOutput={handleUpdateStepOutput}
            isAiRunning={isAiRunning}
          />
        )}

        {activeTab === 'outcome' && (
          <OutcomeDashboard
            briefing={projectState.briefing}
            stepsState={projectState.steps}
            calendar={projectState.calendar}
            finalRevision={projectState.finalRevision}
            onConsolidate={handleConsolidateStrategy}
            onAddContentPiece={handleAddContentPiece}
            onDeleteContentPiece={handleDeleteContentPiece}
            isConsolidating={isConsolidating}
          />
        )}
      </main>

      {/* Footer Branding line */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-[11px] text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Sistema de Estratégia de Conteúdo com IA — Método 10P. Desenvolvido para Solopreneurs e Criadores Técnicos.</p>
          <p className="mt-1">"A Inteligência Artificial é o motor térmico (Engine), o estrategista sênior humano é o piloto (Pilot)."</p>
        </div>
      </footer>
    </div>
  );
}
