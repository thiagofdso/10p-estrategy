/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BacklogTask } from '../types';
import { ListTodo, CheckCircle2, Circle, Clock, Flame, ChevronRight, Plus, Search, Filter } from 'lucide-react';

interface TaskBoardProps {
  tasks: BacklogTask[];
  onUpdateTaskStatus: (taskId: string, newStatus: 'todo' | 'doing' | 'done') => void;
  onAddTask: (task: Omit<BacklogTask, 'id'>) => void;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({
  tasks,
  onUpdateTaskStatus,
  onAddTask
}) => {
  const [selectedStepFilter, setSelectedStepFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Custom Task states
  const [newTitle, setNewTitle] = useState('');
  const [newStepId, setNewStepId] = useState<number>(1);
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newDesc, setNewDesc] = useState('');

  const filteredTasks = tasks.filter(t => {
    const stepMatch = selectedStepFilter === 'all' || t.stepId === selectedStepFilter;
    const searchMatch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return stepMatch && searchMatch;
  });

  const getStepLabel = (stepId: number) => {
    if (stepId === 11) return 'Outcome / Geral';
    return `Passo ${stepId}`;
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    onAddTask({
      title: newTitle,
      stepId: newStepId,
      status: 'todo',
      priority: newPriority,
      description: newDesc
    });

    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  const todoTasks = filteredTasks.filter(t => t.status === 'todo');
  const doingTasks = filteredTasks.filter(t => t.status === 'doing');
  const doneTasks = filteredTasks.filter(t => t.status === 'done');

  // Calculate progress
  const doneCount = tasks.filter(t => t.status === 'done').length;
  const progressPercentage = Math.round((doneCount / tasks.length) * 100) || 0;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm space-y-6" id="geste-backlog-board">
      {/* Header and Progress Indicator */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-indigo-600" />
            Cérebro Organizador (Backlog Geste Notion)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mapeamento automatizado dos 29 documentos essenciais de suporte para os 11 blocos de trabalho estratégico.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-xs font-semibold text-slate-700 block">Progresso Geral</span>
            <span className="text-xs text-slate-500">{doneCount} de {tasks.length} concluídos</span>
          </div>
          <div className="w-32 bg-slate-100 rounded-full h-3 overflow-hidden border border-slate-200">
            <div 
              className="bg-indigo-600 h-3 rounded-full transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <span className="text-sm font-bold text-indigo-700">{progressPercentage}%</span>
        </div>
      </div>

      {/* Control Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            className="w-full bg-white text-slate-800 border border-slate-300 rounded-lg pl-9 pr-4 py-2 text-sm outline-none focus:border-indigo-500"
            placeholder="Pesquisar documento ou tarefa..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Step Filter selection */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-300">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            className="text-xs font-medium text-slate-700 bg-transparent outline-none cursor-pointer"
            value={selectedStepFilter}
            onChange={(e) => setSelectedStepFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          >
            <option value="all">Filtro: Todos os Blocos</option>
            {Array.from({ length: 11 }, (_, i) => i + 1).map(num => (
              <option key={num} value={num}>
                {getStepLabel(num)}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Fechar Form' : 'Adicionar Tarefa Customizada'}
        </button>
      </div>

      {/* Task Insertion Form */}
      {showAddForm && (
        <form onSubmit={handleCreateTask} className="bg-white p-5 rounded-lg border border-indigo-100 shadow-inner grid grid-cols-1 md:grid-cols-4 gap-4 animate-fadeIn">
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Título do Documento / Tarefa</label>
            <input
              type="text"
              required
              className="w-full text-slate-800 rounded border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              placeholder="Ex: Roteiro Secundário de Carrosséis"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Bloco Associado</label>
            <select
              className="w-full text-slate-800 rounded border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
              value={newStepId}
              onChange={(e) => setNewStepId(Number(e.target.value))}
            >
              {Array.from({ length: 11 }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>{getStepLabel(num)}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Prioridade</label>
            <select
              className="w-full text-slate-800 rounded border border-slate-300 px-3 py-1.5 text-xs outline-none"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as any)}
            >
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Alta</option>
            </select>
          </div>
          <div className="md:col-span-3 space-y-1">
            <label className="text-xs font-semibold text-slate-600 block">Descrição / Processo Interno</label>
            <input
              type="text"
              className="w-full text-slate-800 rounded border border-slate-300 px-3 py-1.5 text-xs outline-none"
              placeholder="Ex: Roteiro pragmático focado no empilhamento de dores..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded py-2 text-xs font-semibold cursor-pointer"
            >
              Confirmar Cadastro
            </button>
          </div>
        </form>
      )}

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: TODO */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
              <Circle className="w-3.5 h-3.5 text-amber-500 fill-amber-500/10" />
              1. Backlog (Aguardando)
            </h4>
            <span className="text-slate-500 bg-slate-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {todoTasks.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[450px] pr-1">
            {todoTasks.length === 0 ? (
              <p className="text-[11px] text-slate-400 text-center py-10">Nenhuma tarefa nesta coluna.</p>
            ) : (
              todoTasks.map(t => (
                <div key={t.id} className="bg-slate-50 border border-slate-200 hover:border-slate-300 p-3 rounded-lg shadow-sm group">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                      {getStepLabel(t.stepId)}
                    </span>
                    {t.priority === 'high' && (
                      <span className="text-[10px] text-red-600 font-bold flex items-center gap-0.5 bg-red-50 px-1 py-0.5 rounded">
                        <Flame className="w-3 h-3" /> Alta
                      </span>
                    )}
                  </div>
                  <h5 className="text-xs font-bold text-slate-800 mt-2">{t.title}</h5>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{t.description}</p>
                  
                  <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => onUpdateTaskStatus(t.id, 'doing')}
                      className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-0.5 transition-all cursor-pointer"
                    >
                      Iniciar Execução <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 2: DOING */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 text-blue-500" />
              2. Executando (Processo)
            </h4>
            <span className="text-slate-500 bg-slate-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {doingTasks.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[450px] pr-1">
            {doingTasks.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[11px] text-slate-400">Arraste tarefas aqui ou clique em "Iniciar Execução" nas tarefas da esquerda.</p>
              </div>
            ) : (
              doingTasks.map(t => (
                <div key={t.id} className="bg-blue-50/50 border border-blue-150 p-3 rounded-lg shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                      {getStepLabel(t.stepId)}
                    </span>
                    <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" /> Ativo
                    </span>
                  </div>
                  <h5 className="text-xs font-bold text-slate-800 mt-2">{t.title}</h5>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">{t.description}</p>
                  
                  <div className="mt-3 pt-2 border-t border-blue-100 flex justify-between gap-2">
                    <button
                      onClick={() => onUpdateTaskStatus(t.id, 'todo')}
                      className="text-[11px] text-slate-500 hover:text-slate-700"
                    >
                      Pausar
                    </button>
                    <button
                      onClick={() => onUpdateTaskStatus(t.id, 'done')}
                      className="text-[11px] text-emerald-600 hover:text-emerald-800 font-bold flex items-center gap-0.5 cursor-pointer"
                    >
                      Marcar Concluído <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 3: DONE */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              3. Concluído & Integrado
            </h4>
            <span className="text-slate-500 bg-slate-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {doneTasks.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[450px] pr-1">
            {doneTasks.length === 0 ? (
              <p className="text-[11px] text-slate-400 text-center py-10">Nenhum documento finalizado ainda.</p>
            ) : (
              doneTasks.map(t => (
                <div key={t.id} className="bg-slate-50 border border-slate-150 p-3 rounded-lg shadow-sm hover:bg-white transition-all group">
                  <div className="flex items-start justify-between gap-1">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      {getStepLabel(t.stepId)}
                    </span>
                    <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1 py-0.5 rounded uppercase">
                      Gate OK
                    </span>
                  </div>
                  <h5 className="text-xs font-bold text-slate-700 mt-2 line-through">{t.title}</h5>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1 italic">{t.description}</p>
                  
                  <div className="mt-3 pt-2 border-t border-slate-100 flex justify-start">
                    <button
                      onClick={() => onUpdateTaskStatus(t.id, 'doing')}
                      className="text-[10px] text-slate-400 hover:text-slate-600 flex items-center gap-1 cursor-pointer"
                    >
                      Restaurar para Execução
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
