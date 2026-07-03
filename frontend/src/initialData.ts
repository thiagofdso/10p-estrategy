/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StepConfig, BacklogTask, ProjectState, ProjectBriefing } from './types';

export const STEPS_CONFIG: StepConfig[] = [
  {
    id: 1,
    name: 'Objetivos',
    description: 'Definição estruturada de metas conectadas aos resultados reais do negócio, seguindo a Metodologia 10P.',
    inputPlaceholder: 'Insira o diagnóstico e a visão estratégica...',
    agentName: 'Agente de Objetivos',
    processDetails: 'Baseado no Diagnóstico e na metodologia Issue Driven Path, traduzimos anseios vagos (ex: "mais seguidores") em Objetivos formalizados (Verbo + Meta + Prazo + Justificativa).',
    suggestedPrompt: 'Atue como o Agente de Objetivos do Método 10P. Avalie o diagnóstico e os anseios do projeto e defina o Objetivo Principal, Objetivos Secundários e Ações Estratégicas.',
    fields: [
      { key: 'businessGoal', label: 'Diagnóstico dos Canais Atuais (Opcional)', type: 'textarea', placeholder: 'Ex: O perfil no Instagram está estagnado, poucas vendas. O site tem tráfego, mas não converte.' },
      { key: 'primaryKPIs', label: 'Qual o principal objetivo estratégico a alcançar?', type: 'textarea', placeholder: 'Ex: Quero vender mais consultorias e não apenas ganhar likes.' },
      { key: 'secondaryKPIs', label: 'Quais os diferenciais competitivos e as restrições de tempo/recurso?', type: 'textarea', placeholder: 'Ex: Tenho apenas 3 horas por semana. O diferencial é meu método autoral e validado com 100 clientes.' }
    ]
  },
  {
    id: 2,
    name: 'DNA e Voz',
    description: 'Definição do DNA do Especialista, Empresa e Conteúdo, e diagnóstico do Manual de Tom de Voz.',
    inputPlaceholder: 'Insira as informações do expert, da empresa e amostras de textos...',
    agentName: 'Agente de DNA e Tom de Voz',
    processDetails: 'Combina as diretrizes do Especialista e Empresa para gerar a Big Idea do Conteúdo, além de processar amostras textuais para diagnosticar a Emoção Predominante e o Tom de Voz.',
    suggestedPrompt: 'Atue como Analista de Tom de Voz e Especialista de Posicionamento. Avalie os dados do especialista/empresa e defina os 3 DNAs. Em seguida, analise as amostras de texto e preencha o Template de Tom de Voz.',
    fields: [
      { key: 'expertData', label: 'Dados do Especialista', type: 'textarea', placeholder: 'Ex: Trajetória, história pessoal, especialidades e como gosta de ser visto.' },
      { key: 'companyData', label: 'Dados da Empresa', type: 'textarea', placeholder: 'Ex: Missão, cultura, diferenciais da marca e posicionamento.' },
      { key: 'contentIdeaData', label: 'Posicionamento e Big Idea', type: 'textarea', placeholder: 'Ex: Quero focar em "Inteligência Híbrida". O elemento exponencial será sempre gravar com um fundo escuro e tipografia amarela.' },
      { key: 'voiceTranscripts', label: 'Amostras de Comunicação (Mínimo 5 textos)', type: 'textarea', placeholder: 'Ex: Cole aqui trechos de legendas, e-mails ou transcrições de vídeos antigos para que a IA identifique seus padrões linguísticos e ganchos.' }
    ]
  },
  {
    id: 3,
    name: 'Concorrência',
    description: 'Mapeamento profundo de concorrentes (Diretos, Indiretos, Por Atenção) e Matriz SWOT Estratégica.',
    inputPlaceholder: 'Insira os nomes conhecidos, termos do projeto e os critérios de análise...',
    agentName: 'Agente de Inteligência Competitiva',
    processDetails: 'Classifica os concorrentes em Diretos, Indiretos e Por Atenção. Em seguida, processa os dados junto com os DNAs para gerar uma Análise SWOT focada no conteúdo digital.',
    suggestedPrompt: 'Atue como Analista de Inteligência Competitiva. Mapeie os concorrentes com base nos termos e critérios, e então elabore a Matriz SWOT conectada aos objetivos do projeto.',
    fields: [
      { key: 'competitorsKnown', label: 'Concorrentes Conhecidos', type: 'textarea', placeholder: 'Ex: Perfil X (foca em design mas sem profundidade), Canal Y (muito técnico mas visual ruim).' },
      { key: 'projectKeywords', label: 'Palavras-chave e Termos do Projeto', type: 'textarea', placeholder: 'Ex: Inteligência híbrida, design de sistemas, Notion, automação de processos.' },
      { key: 'competitiveCriteria', label: 'Critérios de Concorrência', type: 'textarea', placeholder: 'Ex: Concorrente direto = ensina estratégia de conteúdo; Indireto = agências que prestam serviço; Por atenção = perfis de humor para empreendedores.' }
    ]
  },
  {
    id: 4,
    name: 'Persona',
    description: 'Mapeamento psicológico detalhado distinguindo Buyer Persona de User Persona.',
    inputPlaceholder: 'Insira depoimentos, dores coletadas e relatos reais de clientes...',
    agentName: 'Agente de Persona',
    processDetails: 'Estrutura as dores reais, anseios e perfis de comportamento com precisão psicológica para nortear a tomada de decisão de tópicos.',
    suggestedPrompt: 'Atue como o Agente de Persona. Crie duas personas detalhadas: a Buyer Persona (quem toma a decisão de compra) e a User Persona (quem usa o produto no dia a dia). Liste dores ocultas estruturadas.',
    fields: [
      { key: 'painsAndDesires', label: 'Dores Principais e Desejos Profundos', type: 'textarea', placeholder: 'Ex: Dor: Sentem que perdem tempo demais pensando no que postar todos os dias. Desejo: Ter uma presença profissional impecável que gere vendas automáticas.' },
      { key: 'typicalClientQuote', label: 'Frase Típica do Cliente (Falas Clínicas ou de Campo)', type: 'textarea', placeholder: 'Ex: "Eu sei muito sobre o meu trabalho, mas na hora de gravar um vídeo ou escrever me dá um branco completo."' },
      { key: 'demographics', label: 'Perfil de Idade, Ocupação e Nível de Consciência', type: 'textarea', placeholder: 'Ex: Profissionais liberais, de 28 a 45 anos, nível de consciência médio (sabem do problema de marketing, mas não têm método).' }
    ]
  },
  {
    id: 5,
    name: 'Jornada',
    description: 'Engenharia da tomada de consciência com o percurso Sintoma -> Causa -> Solução.',
    inputPlaceholder: 'Insira os passos e barreiras da jornada de conversão...',
    agentName: 'Agente de Análise de Jornada (Trilha Micose de Unha)',
    processDetails: 'Emprega o framework "Micose de Unha": ativa o incômodo aparente (sintoma), expõe o real diagnóstico oculto (causa) e propõe o seu produto (solução).',
    suggestedPrompt: 'Atue como o Agente de Jornada 10P. Estruture a jornada do cliente baseada na "Lógica da Micose de Unha". Descreva como o conteúdo agita o Sintoma (problema incômodo externo) -> Causa (o real problema oculto na estrutura) -> Solução (o seu infoproduto/serviço).',
    fields: [
      { key: 'symptomDescription', label: 'Sintoma Aparente (O que incomoda visivelmente?)', type: 'textarea', placeholder: 'Ex: O perfil não cresce e os stories têm poucas visualizações (incômodo fácil de notar).' },
      { key: 'causeDescription', label: 'Causa Real Oculta (Qual o verdadeiro erro estrutural?)', type: 'textarea', placeholder: 'Ex: Falta de um motor tático de conteúdo que crie ganchos de retenção e amarre as publicações em funil (o cliente não enxerga isso sozinho).' },
      { key: 'solutionDescription', label: 'Solução Definitiva (Como o produto resolve as duas coisas?)', type: 'textarea', placeholder: 'Ex: A transição para o Método 10P no Notion, que estrutura pautas inteligentes e agiliza a roteirização em minutos.' }
    ]
  },
  {
    id: 6,
    name: 'Canais',
    description: 'Definição de presença digital estratégica baseada na densidade de encontro da persona.',
    inputPlaceholder: 'Insira os canais preferíveis da marca/expert...',
    agentName: 'Agente de Canais Digitais',
    processDetails: 'Monta a rede de pontos de contato prioritários, organizando as frequências e as linhas de conversão orgânica direta.',
    suggestedPrompt: 'Atue como o Agente de Canais do Método 10P. Recomende a arquitetura de canais ideal (Instagram, LinkedIn, YouTube, Twitter ou Newsletter). Defina a frequência recomendada para cada um e o objetivo de canal (Atração, Nutrição ou Conversão).',
    fields: [
      { key: 'mainChannels', label: 'Canais de Atuação Selecionados', type: 'textarea', placeholder: 'Ex: Instagram (foco em reels rápidos de atração), LinkedIn (artigos práticos de autoridade) e WhatsApp (canal de vendas rápidas).' },
      { key: 'postFrequencies', label: 'Frequência de Publicação Almejada', type: 'textarea', placeholder: 'Ex: 3 Reels por semana, 2 posts em carrossel, 2 publicações em texto longo no LinkedIn, stories diários.' }
    ]
  },
  {
    id: 7,
    name: 'Editoriais',
    description: 'Estruturação do conteúdo em Assuntos, Temas e Tópicos de Alta Conversão.',
    inputPlaceholder: 'Insira os macro-assuntos que o expert domina...',
    agentName: 'Agente de Linhas Editoriais',
    processDetails: 'Mapeia as colunas de autoridade da marca e cria editoriais ricos, evitando carrosséis vazios de autoajuda comercial.',
    suggestedPrompt: 'Atue como o Agente de Linhas Editoriais 10P. Defina 3 Pilares Editoriais específicos para o nicho do cliente, dividindo cada pilar em: Temas e Tópicos Práticos para roteiros.',
    fields: [
      { key: 'corePillars', label: 'Macro Pilares Editoriais (Assuntos-mãe)', type: 'textarea', placeholder: 'Ex: Pilar 1: Engenharia de Prompts para Negócios. Pilar 2: Táticas de Produtividade no Notion. Pilar 3: Bastidores de Lançamentos Digitais.' }
    ]
  },
  {
    id: 8,
    name: 'Funil',
    description: 'Distribuição dos ativos em Topo, Meio e Fundo de Funil de Consciência.',
    inputPlaceholder: 'Níveis de atenção e ofertas estruturadas...',
    agentName: 'Agente de Funil de Conteúdo',
    processDetails: 'Equilibra o ecossistema: Topo (para atrair com dores gerais), Meio (para nutrir com ensinamento prático) e Fundo (para ofertar com gatilhos de quebra de objeção).',
    suggestedPrompt: 'Atue como o Agente de Funil de Conteúdo 10P. Formule temas e formatos exatos para: Topo de Funil (alcance amplo), Meio de Funil (autoridade e profundidade) e Fundo de Funil (venda direta do produto).',
    fields: [
      { key: 'topoFocus', label: 'Ideias de Topo de Funil (Foco: Conexão e Atração Rápida)', type: 'textarea', placeholder: 'Ex: "A verdade chocante sobre por que suas pautas no Instagram não geram vendas."' },
      { key: 'meioFocus', label: 'Ideias de Meio de Funil (Foco: Autoridade, Ensino e Quebra de Objeções)', type: 'textarea', placeholder: 'Ex: Passo a passo para estruturar um banco de ideias no Notion sem depender da criatividade diária.' },
      { key: 'fundoFocus', label: 'Ideias de Fundo de Funil (Foco: Oferta Direta e Chamada para Ação)', type: 'textarea', placeholder: 'Ex: Demonstração rápida das automações do Portal 10P + Chamada por direct para adquirir acesso.' }
    ]
  },
  {
    id: 9,
    name: 'Linguagem',
    description: 'Guia de alinhamento visual e verbal corporificado de acordo com o tom de voz.',
    inputPlaceholder: 'Referências estéticas e visuais desejadas...',
    agentName: 'Agente de Linguagem Visual e Verbal',
    processDetails: 'Traduz os atributos psicológicos da marca em diretrizes gráficas de vibe (Elegante-Serif, Swiss-Modern, Cosmic-Slate) e ganchos verbais recorrentes.',
    suggestedPrompt: 'Atue como o Agente de Linguagem do Método 10P. Sintetize um Guia de Linguagem contendo a de Vibe Visual sugerida, paleta estilística analógica, famílias tipográficas ideais e 3 Ganchos Verbais poderosos para iniciar vídeos.',
    fields: [
      { key: 'visualAesthetics', label: 'Vibe Visual Desejada para Marca', type: 'select', options: ['Minimalista Suíço (Moderno, Limpo, Espaçado)', 'Cosmic Slate (Escuro, Neon Fino, Futurista)', 'Clean Editorial (Serifas Elegantes, Tons Quentes)', 'Tech Mono (Tipografia condensada, brutalista, técnico)'] },
      { key: 'verbalHooks', label: 'Expressões Marcantes ou Ganchos de Abertura', type: 'textarea', placeholder: 'Ex: "Chega de posts sem alma..." ou "Isto é engenharia de conteúdo pura. Olha isso:"' }
    ]
  },
  {
    id: 10,
    name: 'Análise',
    description: 'Protocolo de mensuração contínua e recálculo ágil de rota baseado em feedbacks.',
    inputPlaceholder: 'Insira dados de métricas (se houver) ou expectativas de acompanhamento...',
    agentName: 'Agente de Análise e Recálculo de Rota',
    processDetails: 'Cria as réguas de diagnóstico mensal que corrigem a estratégia à medida que os números orgânicos aparecem.',
    suggestedPrompt: 'Atue como o Agente de Análise 10P. Estruture as diretrizes de auditoria mensal para o cliente, indicando o que analisar se as visualizações caírem (Ajuste de Topo), ou se as vendas caírem (Ajuste de Fundo).',
    fields: [
      { key: 'recentPerformanceMetrics', label: 'Dados de Desempenho Atuais (Se houver)', type: 'textarea', placeholder: 'Ex: Taxa de cliques das stories estagnada em 1%, mas reels costumam bater 10 mil visualizações.' },
      { key: 'recalculationRoute', label: 'Janela de Revisão Desejada (Semanal, Mensal)', type: 'select', options: ['A cada 15 dias (Ciclo rápido)', 'Mensal (Recomendado)', 'Trimestral (Alta escala)'] }
    ]
  }
];

export const INITIAL_BRIEFING: ProjectBriefing = {
  projectName: 'Estratégia Exemplo Lançamento 10P',
  segment: 'Educação / Marketing Digital / Solopreneurs',
  targetAudienceBrief: 'Estrategistas de conteúdo, criadores digitais e profissionais autônomos que gastam mais de 20 horas por semana escrevendo posts rústicos e sem inteligência tática comercial.',
  productDescription: 'Método 10P de Engenharia de Conteúdo no Notion. Um infoproduto gravado + templates inteligentes que reduzem o ciclo de escrita comercial para menos de 180 minutos semanais.',
  additionalDetails: 'Foco no público de língua portuguesa que busca alta performance, sofisticação em design de sistemas e odeia truques de engajamento vazio.'
};

export const DEFAULT_TASKS: BacklogTask[] = [
  // Step 1: Objetivos
  {
    id: 'task-1-1',
    title: 'Rascunho de Modelagem de Objetivos de Negócio',
    stepId: 1,
    status: 'todo',
    priority: 'high',
    description: 'Documentar a correlação das metas de marketing com o crescimento do faturamento líquido anual sob o framework SMART.'
  },
  {
    id: 'task-1-2',
    title: 'Dicionário de Métricas e KPIs (Primários e Secundários)',
    stepId: 1,
    status: 'todo',
    priority: 'medium',
    description: 'Tabela descritiva contendo todas as fontes de traqueamento de cliques na bio, acessos à landing page de vendas e origem de tráfego.'
  },
  // Step 2: DNA e Voz
  {
    id: 'task-2-1',
    title: 'Inventário de Traços de Personalidade do Expert',
    stepId: 2,
    status: 'todo',
    priority: 'high',
    description: 'Mapeamento profundo de credenciais de carreira, histórias de superação e jargões recorrentes do mentor do nicho.'
  },
  {
    id: 'task-2-2',
    title: 'Guia de Limites e Linhas Vermelhas (Red Lines)',
    stepId: 2,
    status: 'todo',
    priority: 'medium',
    description: 'Delineamento rigoroso dos tópicos de polêmica desnecessária, posicionamento político/religioso e frases proibidas na comunicação comercial.'
  },
  {
    id: 'task-2-3',
    title: 'Manifesto da Proposta Única de Valor (PUV)',
    stepId: 2,
    status: 'todo',
    priority: 'high',
    description: 'Texto de manifesto marcante de 200 palavras que sintetiza a tese provocativa e diferencial definitivo do ecossistema.'
  },
  // Step 3: Concorrência
  {
    id: 'task-3-1',
    title: 'Mapeamento Completo de Concorrentes Diretos',
    stepId: 3,
    status: 'todo',
    priority: 'high',
    description: 'Varredura de mercado localizando 3 perfis influentes e documentando suas linhas mais comentadas.'
  },
  {
    id: 'task-3-2',
    title: 'Fórmula de Keywords e Tags dos Maiores Canais',
    stepId: 3,
    status: 'todo',
    priority: 'low',
    description: 'Listagem tática das palavras-chave mais buscadas no YouTube e Instagram que acionam a recomendação de feeds.'
  },
  {
    id: 'task-3-3',
    title: 'Matriz Comparativa de Forças e Fraquezas (SWOT)',
    stepId: 3,
    status: 'todo',
    priority: 'medium',
    description: 'Matriz visual localizando frestas de mercado onde os concorrentes pecam pelo excesso ou escassez.'
  },
  // Step 4: Persona
  {
    id: 'task-4-1',
    title: 'Diferenciação Mapeada: Buyer vs User Persona',
    stepId: 4,
    status: 'todo',
    priority: 'high',
    description: 'Análise estrutural separando o perfil de quem financia a ferramenta do perfil operativo que de fato implementa a bordo.'
  },
  {
    id: 'task-4-2',
    title: 'Tabela de Dores Ocultas (The Silent Pains)',
    stepId: 4,
    status: 'todo',
    priority: 'medium',
    description: 'Dicionário psicológico sobre o que a persona sente medo de confessar em fóruns públicos.'
  },
  {
    id: 'task-4-3',
    title: 'Investigação de Relatos de Campo e Transcrições',
    stepId: 4,
    status: 'todo',
    priority: 'medium',
    description: 'Compilação de prints, comentários frequentes e áudios de suporte reais transcritos para balizar termos reais das pautas.'
  },
  // Step 5: Jornada
  {
    id: 'task-5-1',
    title: 'Aplicação Prática: Jornada Sintoma-Causa-Solução',
    stepId: 5,
    status: 'todo',
    priority: 'high',
    description: 'Esboço tático do fluxo que educa o nível de consciência do usuário do desconhecimento total até a fúria pela compra.'
  },
  {
    id: 'task-5-2',
    title: 'Script do Momento "Ah-ha!" do Cliente',
    stepId: 5,
    status: 'todo',
    priority: 'medium',
    description: 'Detalhamento do pico de iluminação onde a persona compreende que sua tática anterior estava obsoleta.'
  },
  // Step 6: Canais
  {
    id: 'task-6-1',
    title: 'Plano de Frequência Semanal Multiplataforma',
    stepId: 6,
    status: 'todo',
    priority: 'high',
    description: 'Tabela de disparos diários indicando quais pilares editoriais vão para qual canal de distribuição.'
  },
  {
    id: 'task-6-2',
    title: 'Estrutura Base de Distribuição Orgânica de Vídeo',
    stepId: 6,
    status: 'todo',
    priority: 'low',
    description: 'Arquitetura de cortes (short-form) e reaproveitamento do conteúdo central longo de YouTube.'
  },
  // Step 7: Linhas Editoriais
  {
    id: 'task-7-1',
    title: 'Matriz Editorial de 3 Pilares Principais de Atração',
    stepId: 7,
    status: 'todo',
    priority: 'high',
    description: 'Consolidação das 3 vertentes informativas indispensáveis do perfil.'
  },
  {
    id: 'task-7-2',
    title: 'Inventário de 20 Tópicos de Alta Retenção',
    stepId: 7,
    status: 'todo',
    priority: 'medium',
    description: 'Banco de perguntas prontas que retêm mais de 45 segundos de visualização orgânica.'
  },
  // Step 8: Funil
  {
    id: 'task-8-1',
    title: 'Mapeamento do Funil: Consciência do Problema',
    stepId: 8,
    status: 'todo',
    priority: 'high',
    description: 'Relação exata de posts de atração pura (topo), educação refinada (meio) e promoção estrita (fundo).'
  },
  {
    id: 'task-8-2',
    title: 'Scripts Psicológicos de Conteúdo de Fechamento',
    stepId: 8,
    status: 'todo',
    priority: 'high',
    description: 'Templates de fechamento (CTAs) eficientes para gerar vendas direct no Instagram e captação de e-mails.'
  },
  // Step 9: Linguagem
  {
    id: 'task-9-1',
    title: 'Manual de Estética Visual (Diretrizes Gráficas)',
    stepId: 9,
    status: 'todo',
    priority: 'medium',
    description: 'Seleção das paletas Cromáticas, família de tipografias recomendadas e estilo de recortes de foto.'
  },
  {
    id: 'task-9-2',
    title: 'Guia de Ganchos Verbais e Expressões Icônicas',
    stepId: 9,
    status: 'todo',
    priority: 'medium',
    description: 'Manual com as primeiras 3 frases de abertura que evitam que o leitor passe o dedo.'
  },
  // Step 10: Análise
  {
    id: 'task-10-1',
    title: 'Relatório Mensal de Performance e Coleta de Dados',
    stepId: 10,
    status: 'todo',
    priority: 'medium',
    description: 'Estruturação da planilha para receber as métricas de conversão para auditoria.'
  },
  {
    id: 'task-10-2',
    title: 'Restauração de Rota e Ajustes Críticos de Target',
    stepId: 10,
    status: 'todo',
    priority: 'low',
    description: 'Protocolo de decisão indicando quando descartar um tema e quando escalá-lo.'
  },
  // Generics / Outcomes (Step 11)
  {
    id: 'task-11-1',
    title: 'Calendário Tático Trimestral Unificado',
    stepId: 11,
    status: 'todo',
    priority: 'high',
    description: 'Planejador executável para as pautas de 90 dias úteis.'
  },
  {
    id: 'task-11-2',
    title: 'Checklist de Implementação Tática de Timeline',
    stepId: 11,
    status: 'todo',
    priority: 'medium',
    description: 'Fluxograma de atividades detalhando rascunho, gravação, edição e agendamento.'
  },
  {
    id: 'task-11-3',
    title: 'Roteiro Base para Gravação de Vídeos em Lote',
    stepId: 11,
    status: 'todo',
    priority: 'high',
    description: 'Roteiro inteligente de gravação concentrada de 15 Reels em apenas 2 horas.'
  },
  {
    id: 'task-11-4',
    title: 'Roteiro Secundário de Carrosséis para Conversão',
    stepId: 11,
    status: 'todo',
    priority: 'medium',
    description: 'Esqueleto tático de slides com design brutalista para venda direta nos carrosséis.'
  },
  {
    id: 'task-11-5',
    title: 'Guia de Prompt Master para Geração em Lote',
    stepId: 11,
    status: 'todo',
    priority: 'low',
    description: 'Estrutura de prompt encadeado pronto para ser colado em batedores de roteiros.'
  },
  {
    id: 'task-11-6',
    title: 'Aprovação Final da Estratégia de Conteúdo 10P',
    stepId: 11,
    status: 'todo',
    priority: 'high',
    description: 'Reunião de auditoria com a Inteligência Natural (Pilot) para assinar as diretrizes finais da marca.'
  }
];

export const getInitialState = (): ProjectState => {
  const stepsState: Record<number, any> = {};
  STEPS_CONFIG.forEach(s => {
    const defaultInputs: Record<string, string> = {};
    s.fields.forEach(f => {
      defaultInputs[f.key] = f.placeholder ? '' : (f.options ? f.options[0] : '');
    });
    stepsState[s.id] = {
      stepId: s.id,
      inputs: defaultInputs,
      output: '',
      status: 'pending',
      isApproved: false
    };
  });

  return {
    briefing: { ...INITIAL_BRIEFING },
    steps: stepsState,
    tasks: [...DEFAULT_TASKS],
    calendar: null,
    finalRevision: '',
    isBacklogGenerated: false
  };
};
