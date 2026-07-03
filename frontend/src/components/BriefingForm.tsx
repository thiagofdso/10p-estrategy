/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ProjectBriefing } from '../types';
import { Target, Layers, FileText, Sparkles } from 'lucide-react';

interface BriefingFormProps {
  briefing: ProjectBriefing;
  onChange: (updated: ProjectBriefing) => void;
  onGenerateTasks: () => void;
  isTasksGenerated: boolean;
}

export const BriefingForm: React.FC<BriefingFormProps> = ({
  briefing,
  onChange,
  onGenerateTasks,
  isTasksGenerated
}) => {
  const handleChange = (field: keyof ProjectBriefing, value: string) => {
    onChange({
      ...briefing,
      [field]: value
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden" id="briefing-panel">
      {/* Header */}
      <div className="bg-slate-50 border-b border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 font-sans tracking-tight">
            <Target className="w-5 h-5 text-indigo-600" />
            1. Entrada de Dados Primários (Notion Curation)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Insira os dados brutos recolhidos no formulário do cliente para abastecer de contexto os agentes de IA.
          </p>
        </div>
        <button
          onClick={onGenerateTasks}
          className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
            isTasksGenerated
              ? 'bg-slate-100 hover:bg-slate-100 border border-slate-300 text-slate-700'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-700'
          }`}
          id="btn-cadastrar-tarefas"
        >
          <Layers className="w-4 h-4" />
          {isTasksGenerated ? 'Reiniciar Cérebro (Re-carregar Tarefas)' : 'Cadastrar 29 Documentos Geste'}
        </button>
      </div>

      {/* Grid Fields */}
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Project Name */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Nome do Projeto / Expert</label>
            <input
              type="text"
              value={briefing.projectName}
              onChange={(e) => handleChange('projectName', e.target.value)}
              className="w-full text-slate-800 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              placeholder="Ex: Engenheiro do Zero"
            />
          </div>

          {/* Segment */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Segmento de Mercado</label>
            <input
              type="text"
              value={briefing.segment}
              onChange={(e) => handleChange('segment', e.target.value)}
              className="w-full text-slate-800 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
              placeholder="Ex: Consultoria de Planejamento Financeiro"
            />
          </div>
        </div>

        {/* Target Audience */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-600 block">Público-Alvo Detalhado</label>
          <textarea
            rows={2}
            value={briefing.targetAudienceBrief}
            onChange={(e) => handleChange('targetAudienceBrief', e.target.value)}
            className="w-full text-slate-800 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
            placeholder="Ex: Solopreneurs cansados de dancinhas, que procuram autoridade e sofisticação."
          />
        </div>

        {/* Product Description */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-600 block">Produto ou Serviço Vendido</label>
          <textarea
            rows={2}
            value={briefing.productDescription}
            onChange={(e) => handleChange('productDescription', e.target.value)}
            className="w-full text-slate-800 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
            placeholder="Ex: Mentorias e templates específicos que resolvem a procrastinação do conteúdo."
          />
        </div>

        {/* Additional details */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-600 block">Observações e Informações Extra</label>
          <textarea
            rows={2}
            value={briefing.additionalDetails}
            onChange={(e) => handleChange('additionalDetails', e.target.value)}
            className="w-full text-slate-800 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
            placeholder="Ex: O cliente tem preferência por vídeos em formato Reels curtos e carrosséis textuais limpos."
          />
        </div>

        {/* Instruction Note */}
        <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 flex items-start gap-3 mt-2">
          <Sparkles className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-bold text-amber-800">Regra de Inteligência Híbrida:</p>
            <p className="text-[11px] text-amber-700 mt-0.5 leading-relaxed">
              O modelo processa o preenchimento de cada um dos 10 passos na próxima aba utilizando o Método do Encadeamento Sequencial (Chaining). 
              Sempre aprove e revise com cuidado cada passo para criar uma fundação sólida contra alucinações.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
