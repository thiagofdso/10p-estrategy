/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TacticalCalendar, ContentPiece, ProjectBriefing, StepState } from '../types';
import { Calendar, ChevronRight, Share2, Sparkles, AlertTriangle, CheckCircle, FileText, Download, Copy, Plus, Trash2, Clock } from 'lucide-react';

interface OutcomeDashboardProps {
  briefing: ProjectBriefing;
  stepsState: Record<number, StepState>;
  calendar: TacticalCalendar | null;
  finalRevision: string;
  onConsolidate: () => Promise<void>;
  onAddContentPiece: (month: 'month1' | 'month2' | 'month3', piece: Omit<ContentPiece, 'id'>) => void;
  onDeleteContentPiece: (month: 'month1' | 'month2' | 'month3', id: string) => void;
  isConsolidating: boolean;
}

export const OutcomeDashboard: React.FC<OutcomeDashboardProps> = ({
  briefing,
  stepsState,
  calendar,
  finalRevision,
  onConsolidate,
  onAddContentPiece,
  onDeleteContentPiece,
  isConsolidating
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'calendar' | 'timeline' | 'revision'>('calendar');
  const [expandedPieceId, setExpandedPieceId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  // Form custom state for adding content piece
  const [showAddPiece, setShowAddPiece] = useState<'month1' | 'month2' | 'month3' | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'topo' | 'meio' | 'fundo'>('topo');
  const [newChannel, setNewChannel] = useState('Instagram (Reels)');
  const [newPillar, setNewPillar] = useState('Autoridade');
  const [newBrief, setNewBrief] = useState('');
  const [newHeadline, setNewHeadline] = useState('');
  const [newCopy, setNewCopy] = useState('');

  const approvedStepsCount = (Object.values(stepsState) as StepState[]).filter(s => s.isApproved).length;
  const isReadyToConsolidate = approvedStepsCount >= 1; // Require at least one step approved

  const handleCopy = () => {
    const textToCopy = `=== ESTRATÉGIA INTEGRADA DE CONTEÚDO 10P ===\n\nPROJETO: ${briefing.projectName}\nSEGMENTO: ${briefing.segment}\n\n=== DIAGNÓSTICO FINAL DE IA ===\n${finalRevision}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleCreatePiece = (month: 'month1' | 'month2' | 'month3') => {
    if (!newTitle) return;
    onAddContentPiece(month, {
      title: newTitle,
      type: newType,
      channel: newChannel,
      pillar: newPillar,
      briefing: newBrief,
      headline: newHeadline,
      copyIdea: newCopy
    });

    // Clear form
    setNewTitle('');
    setNewBrief('');
    setNewHeadline('');
    setNewCopy('');
    setShowAddPiece(null);
  };

  const getFunnelLabelAndStyle = (type: 'topo' | 'meio' | 'fundo') => {
    switch (type) {
      case 'topo':
        return { label: 'Topo de Funil', style: 'bg-emerald-50 text-emerald-700 border-emerald-100' };
      case 'meio':
        return { label: 'Meio de Funil', style: 'bg-amber-50 text-amber-700 border-amber-100' };
      case 'fundo':
        return { label: 'Fundo de Funil', style: 'bg-rose-50 text-rose-700 border-rose-100' };
    }
  };

  return (
    <div className="space-y-6" id="outcome-portal">
      {/* State Verification Warning Banner */}
      {!calendar && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6 text-indigo-600" />
          </div>

          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">Consolidação e Geração do Outcome Tático</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              O Portal de Entrega compila as matrizes editoriais aprovadas em um calendário trimestral de pautas executáveis semanaas, acompanhado do relatório tático do Agente de Revisão Final.
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 text-[11px] text-slate-600 flex items-center justify-center gap-1.5 border border-slate-100">
            <CheckCircle className="w-4 h-4 text-indigo-500" />
            Você aprovou <strong> {approvedStepsCount} de 10 passos</strong>
          </div>

          {!isReadyToConsolidate && (
            <div className="text-xs text-amber-700 bg-amber-50 rounded-lg p-3 border border-amber-100/50 flex gap-2 items-center text-left">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
              <span>Aprove pelo menos <strong>1 passo estratégico</strong> na aba anterior para habilitar a geração inicial do Mapa de Conteúdo e Consolidação.</span>
            </div>
          )}

          <button
            onClick={onConsolidate}
            disabled={!isReadyToConsolidate || isConsolidating}
            className={`w-full py-3 rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 ${
              isReadyToConsolidate && !isConsolidating
                ? 'bg-slate-900 border border-slate-900 text-white hover:bg-slate-800'
                : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isConsolidating ? (
              <>
                <Loader2Icon />
                <span>Unificando Inteligência & Criando Roteiros...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Unificar 10P & Gerar Mapa de Conteúdo</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Activated Outcome Portal */}
      {calendar && (
        <div className="space-y-6">
          {/* Header Action bar */}
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Unificado - Portal de Entrega 10P
              </span>
              <h2 className="text-lg font-bold text-slate-800 mt-1">{briefing.projectName} - Mapa do Sucesso</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onConsolidate}
                disabled={isConsolidating}
                className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCwIcon />
                {isConsolidating ? 'Recalculando...' : 'Regerar Tudo'}
              </button>

              <button
                onClick={handleCopy}
                className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedText ? 'Copiado!' : 'Copiar Diagnóstico'}
              </button>
            </div>
          </div>

          {/* Nav Sub Tabs */}
          <div className="flex border-b border-gray-200 bg-white px-4 pt-2 rounded-xl border">
            <button
              onClick={() => setActiveSubTab('calendar')}
              className={`pb-3 pt-1 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeSubTab === 'calendar'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              🗓️ 1. Calendário Tático Trimestral
            </button>
            <button
              onClick={() => setActiveSubTab('timeline')}
              className={`pb-3 pt-1 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeSubTab === 'timeline'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              ⏳ 2. Cronograma de Implementação
            </button>
            <button
              onClick={() => setActiveSubTab('revision')}
              className={`pb-3 pt-1 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeSubTab === 'revision'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              🔬 3. Gate de Revisão Final IA
            </button>
          </div>

          {/* Sub Tab: Calendar */}
          {activeSubTab === 'calendar' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Month Columns */}
              {(['month1', 'month2', 'month3'] as const).map((monthKey, mIdx) => {
                const monthTitle = {
                  month1: 'Mês 1: Despertar de Sintomas',
                  month2: 'Mês 2: Revelar Causa e Método',
                  month3: 'Mês 3: Fechamento & Respostas'
                }[monthKey];

                const pieces = calendar[monthKey] || [];

                return (
                  <div key={monthKey} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col space-y-4 min-h-[480px]">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                        {monthTitle}
                      </h3>
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">
                        {pieces.length} posts
                      </span>
                    </div>

                    {/* Pieces stack */}
                    <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1">
                      {pieces.length === 0 ? (
                        <p className="text-[11px] text-slate-400 text-center py-8">Nenhuma pauta cadastrada.</p>
                      ) : (
                        pieces.map(piece => {
                          const badge = getFunnelLabelAndStyle(piece.type);
                          const isExpanded = expandedPieceId === piece.id;

                          return (
                            <div key={piece.id} className="border border-slate-200 rounded-lg p-3 hover:border-slate-350 transition-all bg-slate-50/50">
                              <div className="flex items-start justify-between gap-2.5">
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase ${badge.style}`}>
                                  {badge.label}
                                </span>
                                <button
                                  onClick={() => onDeleteContentPiece(monthKey, piece.id)}
                                  className="text-slate-400 hover:text-red-500 cursor-pointer"
                                  title="Remover pauta"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>

                              <h4 className="text-xs font-bold text-slate-800 mt-2">{piece.title}</h4>
                              <p className="text-[11px] font-semibold text-indigo-700 mt-1">{piece.channel} • <span className="text-slate-500">{piece.pillar}</span></p>
                              
                              <div className="bg-white border border-slate-100 rounded p-2 mt-2 text-[11px] text-slate-600 font-medium">
                                <span className="font-bold text-slate-800 block text-[10px] uppercase">Giro Verbal (Headline):</span>
                                "{piece.headline}"
                              </div>

                              {isExpanded ? (
                                <div className="mt-3 pt-3 border-t border-slate-200/50 space-y-2 animate-fadeIn">
                                  <div className="text-[10px] text-slate-600">
                                    <strong className="block text-slate-700">Explicação / Briefing Operacional:</strong>
                                    {piece.briefing}
                                  </div>
                                  <div className="text-[10px] text-slate-600">
                                    <strong className="block text-slate-700">Ideia de Roteiro / Carrossel:</strong>
                                    {piece.copyIdea}
                                  </div>
                                  <button
                                    onClick={() => setExpandedPieceId(null)}
                                    className="text-[10.5px] text-indigo-600 font-bold hover:underline"
                                  >
                                    Recolher detalhes
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setExpandedPieceId(piece.id)}
                                  className="text-[10.5px] text-slate-500 hover:text-indigo-600 font-bold mt-2 flex items-center gap-0.5"
                                >
                                  Ver briefings completos <ChevronRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Quick helper input inside Month Column */}
                    {showAddPiece === monthKey ? (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2 animate-fadeIn">
                        <h4 className="text-[10px] font-bold text-slate-700 uppercase">Novo Ativo de Conteúdo</h4>
                        <input
                          type="text"
                          required
                          placeholder="Título da pauta..."
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          className="w-full bg-white border text-slate-850 px-2 py-1 text-xs rounded"
                        />
                        <input
                          type="text"
                          placeholder="Headline marcante..."
                          value={newHeadline}
                          onChange={(e) => setNewHeadline(e.target.value)}
                          className="w-full bg-white border text-slate-850 px-2 py-1 text-xs rounded"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={newType}
                            onChange={(e) => setNewType(e.target.value as any)}
                            className="bg-white text-slate-800 border rounded px-1.5 py-1 text-[10px]"
                          >
                            <option value="topo">Topo</option>
                            <option value="meio">Meio</option>
                            <option value="fundo">Fundo</option>
                          </select>
                          <input
                            type="text"
                            placeholder="Canal..."
                            value={newChannel}
                            onChange={(e) => setNewChannel(e.target.value)}
                            className="bg-white border rounded px-1.5 py-1 text-[10px]"
                          />
                        </div>
                        <textarea
                          placeholder="Dicas de copy ideias..."
                          value={newCopy}
                          onChange={(e) => setNewCopy(e.target.value)}
                          className="w-full bg-white border rounded p-1.5 text-[10px] h-12"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setShowAddPiece(null)}
                            className="text-[10px] text-slate-500 hover:text-slate-700"
                          >
                            Voltar
                          </button>
                          <button
                            onClick={() => handleCreatePiece(monthKey)}
                            className="bg-indigo-600 text-white rounded font-bold px-2 py-1 text-[10px] cursor-pointer"
                          >
                            Adicionar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowAddPiece(monthKey)}
                        className="w-full bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-350 p-2 text-center rounded-lg text-xs font-semibold text-slate-600 flex items-center justify-center gap-1 cursor-pointer transition-all"
                      >
                        <Plus className="w-3.5 h-3.5 animate-pulse" /> Adicionar pauta customizada
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub Tab: Implementation Timeline */}
          {activeSubTab === 'timeline' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  Roteiro de Implementação Operacional
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Arquitetura de processamento e cronograma projetado para o lançamento estruturado em blocos continuados.
                </p>
              </div>

              {/* Timeline Steps */}
              <div className="relative border-l border-slate-200 ml-4 pl-6 space-y-8 py-3">
                {/* Step 1 */}
                <div className="relative">
                  <span className="absolute -left-10 top-0.5 bg-slate-900 text-white rounded-full w-8 h-8 font-mono font-bold text-xs flex items-center justify-center border-4 border-white shadow-sm">
                    1
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Fase de Curação e Alinhamento Interno (Dia 1 a 2)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Piloto e copiloto preenchem os inputs de <strong>Objetivos e DNA/Voz</strong> no Notion.</p>
                    <div className="mt-2 bg-slate-50 border border-slate-100 p-2.5 rounded-lg text-[11px] text-slate-600 italic">
                      "Sem um roteiro forte de DNA estabelecido, os agentes de IA gerarão conteúdos triviais de mercado."
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative">
                  <span className="absolute -left-10 top-0.5 bg-indigo-650 text-white rounded-full w-8 h-8 font-mono font-bold text-xs flex items-center justify-center border-4 border-white shadow-sm">
                    2
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Investigação da Concorrência e Persona (Dia 3 a 4)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Executar o <strong>Deep Research Mode</strong> nos termos de concorrentes para mapear frestas estéticas e dores psicológicas reais das personas buyer/user.</p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="relative">
                  <span className="absolute -left-10 top-0.5 bg-indigo-650 text-white rounded-full w-8 h-8 font-mono font-bold text-xs flex items-center justify-center border-4 border-white shadow-sm">
                    3
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Desenho da Trilha Micose de Unha e Funis (Dia 5 a 6)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Estruturar os roteiros que agitam os <strong>sintomas graves</strong> e organizam a distribuição por funis (Atração vs. Objeção vs. Direct).</p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="relative">
                  <span className="absolute -left-10 top-0.5 bg-indigo-650 text-white rounded-full w-8 h-8 font-mono font-bold text-xs flex items-center justify-center border-4 border-white shadow-sm">
                    4
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Criação de Roteiros e Gravação em Lote (Dia 7 em diante)</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Aplicar os coeficientes de **Guia de Linguagem** para ligar a câmera e gravar 15 pautas consolidadas de uma vez só em 120 minutos.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sub Tab: Review Report */}
          {activeSubTab === 'revision' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-3 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    🔬 Parecer do Agente de Revisão Final IA
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Gate de fechamento para conferência de coesão, tom de voz e prevenção de alucinações.
                  </p>
                </div>
                <button
                  onClick={handleCopy}
                  className="bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-850 p-2 rounded-lg"
                  title="Copiar Relatório"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              {/* Read Only Renderized Report */}
              <div className="prose prose-sm max-w-none text-slate-800 space-y-4 font-sans bg-slate-50 p-6 rounded-lg border border-slate-100 max-h-[500px] overflow-y-auto">
                {finalRevision.split('\n').map((line, idx) => {
                  const trimmed = line.trim();
                  if (trimmed.startsWith('##')) {
                    return (
                      <h3 key={idx} className="text-base font-bold text-slate-900 mt-5 pb-1 border-b border-slate-200">
                        {trimmed.replace(/^##\s*/, '')}
                      </h3>
                    );
                  }
                  if (trimmed.startsWith('###')) {
                    return (
                      <h4 key={idx} className="text-sm font-bold text-slate-800 mt-3">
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
                  return (
                    <p key={idx} className="text-xs text-slate-700 leading-relaxed">
                      {trimmed}
                    </p>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Simple embedded Icon elements to bypass duplicate typescript builds
const Loader2Icon = () => (
  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-indigo-500" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const RefreshCwIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
  </svg>
);
