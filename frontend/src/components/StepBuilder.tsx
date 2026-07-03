/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { StepConfig, StepState, ProjectBriefing, StepField } from '../types';
import { Sparkles, Cpu, ShieldCheck, Check, Edit3, HelpCircle, Save, ArrowRight, Loader2, RefreshCw } from 'lucide-react';

interface StepBuilderProps {
  stepsConfig: StepConfig[];
  stepsState: Record<number, StepState>;
  selectedStepId: number;
  onSelectStep: (id: number) => void;
  onUpdateInputs: (stepId: number, inputs: Record<string, string>) => void;
  onTriggerAI: (stepId: number) => Promise<void>;
  onApproveToggle: (stepId: number) => void;
  onUpdateOutput: (stepId: number, newOutput: string) => void;
  isAiRunning: boolean;
}

export const StepBuilder: React.FC<StepBuilderProps> = ({
  stepsConfig,
  stepsState,
  selectedStepId,
  onSelectStep,
  onUpdateInputs,
  onTriggerAI,
  onApproveToggle,
  onUpdateOutput,
  isAiRunning
}) => {
  const currentStep = stepsConfig.find(s => s.id === selectedStepId)!;
  const currentState = stepsState[selectedStepId] || {
    stepId: selectedStepId,
    inputs: {},
    output: '',
    status: 'pending',
    isApproved: false
  };

  const [localInputs, setLocalInputs] = useState<Record<string, string>>({ ...currentState.inputs });
  const [isEditingRaw, setIsEditingRaw] = useState(false);
  const [editOutputText, setEditOutputText] = useState(currentState.output);
  const [loadingText, setLoadingText] = useState('Ancorando reservatórios de contexto...');

  // Sync inputs when selected step changes
  useEffect(() => {
    setLocalInputs({ ...currentState.inputs });
    setEditOutputText(currentState.output);
    setIsEditingRaw(false);
  }, [selectedStepId, currentState.inputs, currentState.output]);

  // Loading text animator
  useEffect(() => {
    if (!isAiRunning) return;
    const texts = [
      'Injetando dados do Briefing Principal...',
      'Ancorando histórico de passos anteriores aprovados (Chaining)...',
      'Ativando Agente e controlando alucinações táticas...',
      'Formatando relatório em padrões do Método 10P...',
      'Aguardando aprovação final do piloto humano...'
    ];
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % texts.length;
      setLoadingText(texts[idx]);
    }, 2800);
    return () => clearInterval(timer);
  }, [isAiRunning]);

  const handleFieldChange = (key: string, val: string) => {
    const updated = { ...localInputs, [key]: val };
    setLocalInputs(updated);
    onUpdateInputs(selectedStepId, updated);
  };

  const executeAIMethod = async () => {
    try {
      await onTriggerAI(selectedStepId);
    } catch (e) {
      console.error(e);
    }
  };

  const saveEditedText = () => {
    onUpdateOutput(selectedStepId, editOutputText);
    setIsEditingRaw(false);
  };

  // Simple formatter to split text into readable paragraphs and lists
  const renderFormattedOutput = (text: string) => {
    if (!text) {
      return (
        <div className="text-center py-16 text-slate-400 italic">
          Nenhum relatório gerado para este passo. Preencha os campos e acione o Agente de IA para iniciar o processamento térmico do Método 10P.
        </div>
      );
    }

    return (
      <div className="prose prose-sm max-w-none text-slate-800 space-y-4">
        {text.split('\n').map((line, idx) => {
          const trimmed = line.trim();
          if (trimmed.startsWith('##')) {
            return (
              <h3 key={idx} className="text-base font-bold text-slate-850 mt-6 pb-1 border-b border-slate-100 flex items-center gap-2 font-sans">
                {trimmed.replace(/^##\s*/, '')}
              </h3>
            );
          }
          if (trimmed.startsWith('###')) {
            return (
              <h4 key={idx} className="text-sm font-bold text-slate-800 mt-4">
                {trimmed.replace(/^###\s*/, '')}
              </h4>
            );
          }
          if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
            return (
              <ul key={idx} className="list-disc pl-5 text-xs text-slate-700 leading-relaxed">
                <li>{trimmed.replace(/^[\*\-]\s*/, '')}</li>
              </ul>
            );
          }
          if (trimmed.match(/^\d+\.\s/)) {
            return (
              <ol key={idx} className="list-decimal pl-5 text-xs text-slate-700 leading-relaxed">
                <li>{trimmed.replace(/^\d+\.\s*/, '')}</li>
              </ol>
            );
          }
          if (trimmed === '') {
            return <div key={idx} className="h-2" />;
          }
          if (trimmed.startsWith('[ENGINE')) {
            return (
              <div key={idx} className="font-mono text-[10px] tracking-widest text-[#00E5FF] bg-slate-900 border border-slate-800 px-3 py-1.5 rounded inline-block">
                {trimmed}
              </div>
            );
          }
          return (
            <p key={idx} className="text-xs text-slate-755 leading-relaxed font-sans">
              {trimmed}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="steps-builder-area">
      {/* 10 Steps Selector Sidebar */}
      <div className="xl:col-span-3 space-y-2">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 px-1">Blueprint dos 10 Passos</h3>
        <div className="space-y-1">
          {stepsConfig.map(s => {
            const state = stepsState[s.id] || { isApproved: false, output: '' };
            const isActive = s.id === selectedStepId;
            let statusBadge = (
              <span className="w-2 h-2 rounded-full bg-slate-200" />
            );
            if (state.isApproved) {
              statusBadge = (
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              );
            } else if (state.output) {
              statusBadge = (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              );
            }

            return (
              <button
                key={s.id}
                onClick={() => onSelectStep(s.id)}
                className={`w-full text-left p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 border-slate-900 text-white shadow-md'
                    : 'bg-white hover:bg-slate-100 border-gray-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {s.id}
                  </span>
                  <span className="text-[12px] font-bold tracking-tight">{s.name}</span>
                </div>
                {statusBadge}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Active Step Interface */}
      <div className="xl:col-span-9 space-y-6">
        {/* Step Metadata Card */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Mecanismo Estratégico {currentStep.id}/10
              </span>
              <h2 className="text-lg font-extrabold text-slate-850 mt-1">{currentStep.name}</h2>
            </div>
            
            <div className="flex items-center gap-2 text-xs font-mono bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-slate-600">
              <Cpu className="w-4 h-4 text-slate-500" />
              Agente: {currentStep.agentName}
            </div>
          </div>
          
          <p className="text-xs text-slate-600 italic leading-relaxed">{currentStep.description}</p>
          <div className="text-[11px] text-slate-500 bg-indigo-50/20 border border-indigo-100/50 p-2.5 rounded-lg">
            <strong>Como funciona (Engine Process):</strong> {currentStep.processDetails}
          </div>
        </div>

        {/* Input Form Fields */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1">
            <Edit3 className="w-4 h-4 text-indigo-600" />
            Parâmetros de Refinamento (Inteligência Natural)
          </h3>

          <div className="grid grid-cols-1 gap-4">
            {currentStep.fields.map(field => {
              const currentVal = localInputs[field.key] || '';
              return (
                <div key={field.key} className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 flex items-center gap-1">
                    {field.label}
                    {field.placeholder && (
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 cursor-help" title={field.placeholder} />
                    )}
                  </label>
                  
                  {field.type === 'textarea' ? (
                    <textarea
                      className="w-full text-slate-800 border border-slate-300 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500 resize-none"
                      rows={3}
                      value={currentVal}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                    />
                  ) : field.type === 'select' ? (
                    <select
                      className="w-full text-slate-850 border border-slate-300 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500 cursor-pointer"
                      value={currentVal}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                    >
                      {(field.options || []).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="w-full text-slate-800 border border-slate-300 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500"
                      value={currentVal}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
            <button
              onClick={executeAIMethod}
              disabled={isAiRunning}
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all ${
                isAiRunning
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : 'bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {isAiRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                  <span>Gerando Estratégia...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Acionar Agente Inteligente (Chaining)</span>
                </>
              )}
            </button>

            {isAiRunning && (
              <span className="text-[11px] text-slate-600 font-medium italic animate-pulse">
                {loadingText}
              </span>
            )}
          </div>
        </div>

        {/* Output Strategy Report */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 p-4 flex items-center justify-between gap-4">
            <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Relatório Emitido pelo Agente
            </h3>

            {currentState.output && !isEditingRaw && (
              <button
                onClick={() => {
                  setEditOutputText(currentState.output);
                  setIsEditingRaw(true);
                }}
                className="text-[11px] hover:bg-slate-100 font-bold border border-slate-300 rounded px-2.5 py-1 text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Refinar Manualmente
              </button>
            )}
          </div>

          <div className="p-6">
            {isEditingRaw ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-medium">Você está editando o rascunho de IA (Modo Piloto)</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsEditingRaw(false)}
                      className="text-[11px] text-slate-500 hover:text-slate-700"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={saveEditedText}
                      className="text-[11px] bg-indigo-600 text-white font-bold px-2.5 py-1 rounded shadow-sm hover:bg-indigo-700 cursor-pointer flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Salvar Modificações
                    </button>
                  </div>
                </div>
                <textarea
                  className="w-full text-slate-800 border border-slate-300 rounded-lg p-3 text-xs outline-none focus:border-indigo-500 font-mono resize-none"
                  rows={14}
                  value={editOutputText}
                  onChange={(e) => setEditOutputText(e.target.value)}
                />
              </div>
            ) : (
              renderFormattedOutput(currentState.output)
            )}
          </div>

          {/* Gate Approval Switch / Status Panel */}
          {currentState.output && (
            <div className={`border-t p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              currentState.isApproved
                ? 'bg-emerald-50/50 border-emerald-100'
                : 'bg-amber-50/50 border-amber-100'
            }`}>
              <div className="flex items-start gap-2.5">
                <Check className={`w-4 h-4 rounded-full p-0.5 mt-0.5 flex-shrink-0 ${
                  currentState.isApproved ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-500'
                }`} />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {currentState.isApproved ? 'Passo Aprovado e Integrado ao Conteúdo' : 'Aguardando Validação Humana (Gate Control)'}
                  </p>
                  <p className="text-[10px] text-slate-600 mt-0.5">
                    {currentState.isApproved 
                      ? 'Este módulo agora alimentará sistematicamente as próximas etapas, mantendo a coerência narrativa.'
                      : 'Revise o conteúdo e clique no botão ao lado para assinar a validação intelectual deste bloco.'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => onApproveToggle(currentState.stepId)}
                className={`py-2 px-4 rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer ${
                  currentState.isApproved
                    ? 'bg-slate-200 border border-slate-300 text-slate-700 hover:bg-slate-300'
                    : 'bg-emerald-600 border border-emerald-700 text-white hover:bg-emerald-700'
                }`}
              >
                {currentState.isApproved ? 'Remover Aprovação' : 'Aprovar e Ancorar Contexto'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
