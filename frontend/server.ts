/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing
app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
  console.log("Initializing Gemini client with provided API Key.");
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
} else {
  console.log("No GEMINI_API_KEY found or it has a placeholder value. Falling back to structured templates if API is called.");
}

// 1. Endpoint tool: Generate Step Output (Chaining Context)
app.post("/api/generate-step", async (req: Request, res: Response): Promise<void> => {
  try {
    const { briefing, stepId, stepInputs, previousStepsData } = req.body;

    if (!briefing || !stepId) {
      res.status(400).json({ error: "Parâmetros briefing e stepId são obrigatórios." });
      return;
    }

    // Build the system context integrating the Chaining design
    let previousContextText = "";
    if (previousStepsData && previousStepsData.length > 0) {
      previousContextText = previousStepsData
        .map((p: any) => `### PASSO ${p.id}: ${p.name} (APROVADO E ANCORADO)\n${p.output}`)
        .join("\n\n---\n\n");
    }

    const currentStepConfig = {
      1: {
        agent: "Agente de Objetivos",
        goal: "Conduzir a definição dos objetivos de um projeto digital de forma estruturada, seguindo a metodologia Estratégia de Conteúdo 10P. Você deve consolidar as informações fornecidas em um Objetivo Principal, Objetivos Secundários e Ações Estratégicas do Projeto. Todo objetivo deve ter: 1. Resultado específico, 2. Meta numérica, 3. Prazo temporal (Verbo de Ação + Meta Quantitativa + Prazo + Justificativa Estratégica).",
        fieldsPrompt: `Foque no seguinte cenário e diagnóstico fornecido pelo estrategista:
- Meta de Negócio: ${stepInputs.businessGoal || 'Não preenchido'}
- KPIs Primários: ${stepInputs.primaryKPIs || 'Não preenchido'}
- KPIs Secundários: ${stepInputs.secondaryKPIs || 'Não preenchido'}

Regras específicas baseadas na Metodologia 10P:
- Diferencie e registre claramente Objetivo Principal e Objetivos Secundários.
- Métricas intermediárias (seguidores, likes) só importam se vinculadas a resultado de negócio.
- Exemplo estruturado: "Aumentar em 30% as solicitações de orçamento via site no prazo de 90 dias, a fim de melhorar a conversão e gerar mais oportunidades."`
      },
      2: {
        agent: "Agente de DNA e Tom de Voz",
        goal: "Definir com precisão o DNA do Especialista, o DNA da Empresa e o DNA do Conteúdo (com a Big Idea e Elementos Exponenciais). Além disso, diagnosticar as amostras de comunicação fornecidas preenchendo o Template de Tom de Voz estruturado.",
        fieldsPrompt: `Foque no seguinte cenário fornecido pelo estrategista:
- Dados do Especialista: ${stepInputs.expertData || 'Não preenchido'}
- Dados da Empresa: ${stepInputs.companyData || 'Não preenchido'}
- Posicionamento e Ideias de Conteúdo: ${stepInputs.contentIdeaData || 'Não preenchido'}
- Amostras de Comunicação: ${stepInputs.voiceTranscripts || 'Não preenchido'}

Regras específicas baseadas na Metodologia 10P:
1. Estruture a resposta sequencialmente: DNA do Especialista, DNA da Empresa, DNA do Conteúdo, e Manual de Tom de Voz.
2. O DNA do Conteúdo deve conter: Posicionamento Único, PUV, Maior Transformação, e Big Idea (Ideia Central + Elementos Exponenciais).
3. O Manual de Tom de Voz deve vir como um checklist avaliando: (Acolhedor x Crítico), (Formal x Casual), (Emocional x Racional), etc., extraindo exemplos da amostra fornecida.`
      },
      3: {
        agent: "Agente de Inteligência Competitiva e Análise Estratégica",
        goal: "Mapear concorrentes relevantes dividindo-os em Diretos, Indiretos e Por Atenção. Em seguida, elaborar uma Matriz SWOT focada exclusivamente na estratégia de conteúdo digital e no posicionamento.",
        fieldsPrompt: `Foque nos seguintes dados fornecidos pelo estrategista:
- Concorrentes Conhecidos: ${stepInputs.competitorsKnown || 'Não preenchido'}
- Palavras-chave e Termos do Projeto: ${stepInputs.projectKeywords || 'Não preenchido'}
- Critérios de Concorrência: ${stepInputs.competitiveCriteria || 'Não preenchido'}

Regras específicas baseadas na Metodologia 10P:
1. Estruture a primeira parte listando concorrentes qualificados (reais ou simulados baseados no cenário), dividindo-os nas categorias: Diretos, Indiretos e Por Atenção, com justificativa estratégica para cada um.
2. Em seguida, elabore a Matriz SWOT (Forças, Fraquezas, Oportunidades, Ameaças). Os fatores internos (Forças/Fraquezas) devem vir dos DNAs anteriores e os externos (Oportunidades/Ameaças) devem vir das brechas identificadas nos concorrentes.`
      },
      4: {
        agent: "Agente de Persona",
        goal: "Mapeamento psicológico profundo com distinção profissional inequívoca entre Buyer Persona (quem compra) e User Persona (quem implementa), incluindo dores ocultas e falas reais de campo.",
        fieldsPrompt: `Foque nos dados de campo:\n- Dores e Desejos Profundos: ${stepInputs.painsAndDesires || 'Não preenchido'}\n- Frase Típica (Falas reais): ${stepInputs.typicalClientQuote || 'Não preenchido'}\n- Perfil Demográfico: ${stepInputs.demographics || 'Não preenchido'}`
      },
      5: {
        agent: "Agente de Análise de Jornada (Lógica Micose de Unha)",
        goal: "Mapear o fluxo tático de conscientização usando o framework 'Micose de Unha'. Mostre como ativar o Sintoma aparente (o incômodo gritante) -> Expor a Causa raiz (o erro oculto estrutural) -> Oferecer o produto como Solução definitiva.",
        fieldsPrompt: `Foque nos componentes da Jornada:\n- Sintoma Aparente: ${stepInputs.symptomDescription || 'Não preenchido'}\n- Causa Oculta Estrutural: ${stepInputs.causeDescription || 'Não preenchido'}\n- Solução Definitiva: ${stepInputs.solutionDescription || 'Não preenchido'}`
      },
      6: {
        agent: "Agente de Canais Digitais",
        goal: "Determinar a presença ideal de canais digitais de alta probabilidade, definindo metas por canal e frequência programada semana a semana.",
        fieldsPrompt: `Foque nas mídias preferidas:\n- Canais Selecionados: ${stepInputs.mainChannels || 'Não preenchido'}\n- Frequência de Publicação: ${stepInputs.postFrequencies || 'Não preenchido'}`
      },
      7: {
        agent: "Agente de Linhas Editoriais",
        goal: "Dividir o ecossistema do cliente em Pilares Editoriais específicos para o nicho, desdobrando-os em Temas específicos e Tópicos claros aplicáveis a roteiros práticos.",
        fieldsPrompt: `Foque nos pilares:\n- Macro Pilares Editoriais: ${stepInputs.corePillars || 'Não preenchido'}`
      },
      8: {
        agent: "Agente de Funil de Conteúdo",
        goal: "Estruturar pautas táticas organizadas pelo nível de consciência do consumidor: ideias e ganchos em lote de Topo (atração), Meio (profundidade de autoridade) e Fundo (CTAs e ofertas diretas com superação de barreiras de compra).",
        fieldsPrompt: `Foque no funil fornecido:\n- Topo de Funil: ${stepInputs.topoFocus || 'Não preenchido'}\n- Meio de Funil: ${stepInputs.meioFocus || 'Não preenchido'}\n- Fundo de Funil: ${stepInputs.fundoFocus || 'Não preenchido'}`
      },
      9: {
        agent: "Agente de Linguagem Visual e Verbal",
        goal: "Sintetizar o guia definitivo de estilo de acordo com a vibe visual selecionada, determinando paleta estilística, famílias tipográficas, ganchos dramáticos de abertura e jargões recorrentes.",
        fieldsPrompt: `Foque nas preferências visuais:\n- Estética e Vibe de Layout: ${stepInputs.visualAesthetics || 'Não preenchido'}\n- Ganchos Verbais e Expressões: ${stepInputs.verbalHooks || 'Não preenchido'}`
      },
      10: {
        agent: "Agente de Análise e Recálculo de Rota (Feedback Loop)",
        goal: "Estruturar o protocolo descritivo de auditoria contínua, desenhando testes e regras táticas de modificações quando kpis de performance caírem.",
        fieldsPrompt: `Foque nos dados históricos:\n- Dados e Métricas Atuais: ${stepInputs.recentPerformanceMetrics || 'Não preenchido'}\n- Ciclo de Revisão: ${stepInputs.recalculationRoute || 'Não preenchido'}`
      }
    }[stepId as 1|2|3|4|5|6|7|8|9|10];

    if (!currentStepConfig) {
      res.status(400).json({ error: "Passo inválido. Deve ser entre 1 e 10." });
      return;
    }

    const systemPrompt = `Você é o ${currentStepConfig.agent}, especialista sênior em design de estratégias de conteúdo utilizando o consagrado Método 10P com Inteligência Híbrida.
Sua tarefa é elaborar um relatório estratégico profissional extremamente detalhado, estruturado em markdown, com linguagem sofisticada, pragmática, sem adjetivações excessivas ou 'clichês de marketing digital' vazios.

INFORMAÇÕES GERAIS DO PROJETO (BRIEFING):
- Nome do Projeto: ${briefing.projectName}
- Segmento de Negócio: ${briefing.segment}
- Público-Alvo: ${briefing.targetAudienceBrief}
- Produto / Serviço Ofertado: ${briefing.productDescription}
- Detalhes Adicionais: ${briefing.additionalDetails || 'Não fornecido'}

---
CONTEXTO ANCORADO HISTÓRICO (CHAINING DOS PASSOS ANTERIORES):
Esse sistema opera sob o Método 10P, onde dados anteriores moldam os passos futuros para evitar alucinações. Use o contexto abaixo para moldar a resposta, garantindo continuidade dramática e de conteúdo:
${previousContextText || "Nenhum passo anterior aprovado de forma duradoura ainda. Este é o marco inicial."}

---
OBJETIVO DESTE PASSO (MÓDULO ${stepId}):
Sua missão específica deste passo é: ${currentStepConfig.goal}

${currentStepConfig.fieldsPrompt}

---
REGRAS DE FORMATAÇÃO E CONTEÚDO:
- Insira seções elegantes com subtítulos claros usando tags markdown (##, ###).
- Use tabelas de comparação, tópicos detalhados (bullet-points) e marque termos técnicos em negrito.
- Apresente ideias de ativos concretos que o cliente possa ler e filmar amanhã.
- Nunca crie informações fictícias desconexas com a história do expert ou produto oferecido no Briefing.
- Escreva integralmente em Português do Brasil.
- No topo do seu texto, adicione uma marca d'água estrutural discreta indicando: "[ENGINE DE PROCESSAMENTO IA EXECUTADA - AGENTE DE PASSO ${stepId}]".`;

    if (aiClient) {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: systemPrompt,
      });

      const generatedText = response.text || "Erro ao coletar resposta da inteligência artificial.";
      res.json({ output: generatedText });
    } else {
      // Return beautiful fallback simulation so user can still test the platform visual feel
      const fallbackTemplates: Record<number, string> = {
        1: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE OBJETIVOS]

## 🎯 Definição de Objetivos do Projeto - ${briefing.projectName}

### Objetivo Principal
Aumentar a tração orgânica e captação de leads qualificados para o produto *${briefing.productDescription}* em 30% no prazo de 3 meses, visando consolidar a autoridade da marca no segmento de *${briefing.segment}* e estabilizar as vendas recorrentes.

### Objetivos Secundários
- **Objetivo 1:** Aumentar em 20% a taxa de cliques (CTR) nos links da bio e stories no prazo de 30 dias, direcionando o fluxo de forma eficiente para a landing page de vendas.
- **Objetivo 2:** Manter uma taxa de retenção média superior a 45% nos vídeos (Reels) orgânicos publicados durante os próximos 2 meses, para otimizar o tempo de tela da audiência e o alcance através do algoritmo.

### Ações Estratégicas do Projeto
- Desenvolver e distribuir pautas focadas nas dores invisíveis dos *${briefing.targetAudienceBrief}*.
- Ajustar os CTAs de final de funil focando estritamente na venda do ecossistema inteligente, minimizando posts de entretenimento não convertíveis.`,
        2: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE DNA E TOM DE VOZ]

## 🧬 Identidade e Arquitetura Estratégica: ${briefing.projectName}

### 1. DNA do Especialista
* **Quem é e Trajetória:** Expert com mais de 10 anos de experiência em *${briefing.segment}*, focado em sistemas pragmáticos em vez de motivação vazia.
* **Propósito no Digital:** Elevar a régua do mercado, substituindo o amadorismo por engenharia de dados.
* **Personalidade:** Analítico, Intenso, Pragmático e Sofisticado.

### 2. DNA da Empresa
* **Cultura e Valores:** Orientação por Sistemas (tudo é processo), Profundidade Pragmática e Eficiência Temporal.
* **Diferenciais Competitivos:** Único ecossistema que funde arquitetura de Notion com fluxos de Inteligência Artificial para ganho de escala.

### 3. DNA do Conteúdo
* **Proposta Única de Valor (PUV):** O único ecossistema do Brasil que constrói rotas de conteúdo de 20 horas em 180 minutos.
* **Big Idea (Ideia Central):** "Inteligência Híbrida: Onde o humano pilota e a máquina traciona."
* **Elementos Exponenciais:** Linguagem estética brutalista, uso de termos técnicos ("Chaining", "Sintoma Oculto") e vídeos gravados sempre com fundo escuro e tipografia amarela.

### 4. Manual de Tom de Voz (Diagnóstico)
*( ✔️ ) ACOLHEDOR ou ( ) CRÍTICO*  
**Exemplo:** "A gente constrói o sistema passo a passo, no seu tempo."

*( ) ENGRAÇADO ou ( ✔️ ) SÉRIO*  
**Exemplo:** "Esse mercado não aceita mais achismos, apenas números consolidados."

*( ✔️ ) FORMAL ou ( ) CASUAL*  
**Exemplo:** "A implementação do método 10P exige atenção rigorosa ao diagnóstico."

*( ✔️ ) RÁPIDO ou ( ) LENTO*  
**Exemplo:** "Direto ao ponto: isso é o que você precisa saber hoje."

**Emoção Predominante:** (✔️) Confiança (✔️) Envolvimento
**Termos Proibidos:** "Guru", "Dinheiro fácil", "Hacks mágicos".`,
        3: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE INTELIGÊNCIA COMPETITIVA E SWOT]

## ⚔️ Análise de Concorrência e Diagnóstico SWOT - ${briefing.projectName}

### 1. Mapeamento Estratégico de Concorrentes

| Nome do Concorrente | Categoria | Justificativa Estratégica |
| :--- | :--- | :--- |
| **Agência Métrica Plus** | Concorrente Direto | Atende o mesmo nicho de ${briefing.segment}, mas foca em serviços manuais de postagem, cobrando valores exorbitantes sem processo inteligente. |
| **Canal Filosofia Digital** | Concorrente Indireto | Oferece cursos de mentalidade para solopreneurs, retendo parte do orçamento do cliente, mas não entrega sistema prático de conteúdo. |
| **Páginas de Memes Corporativos** | Concorrente Por Atenção | Retêm o tempo de tela do usuário alvo com humor sobre exaustão de trabalho, competindo pela atenção no feed do Instagram. |

### 2. Matriz SWOT Focada no Posicionamento Digital

#### 💪 Forças (Internal)
* **Engenharia de Processos:** O uso da matriz do Método 10P no Notion traz uma robustez técnica que os concorrentes tratam de forma puramente amadora.
* **Autenticidade Brutalista:** O tom de voz adotado não força simpatia desnecessária, atraindo o cliente sênior exausto do padrão de mercado.

#### 📉 Fraquezas (Internal)
* **Complexidade Inicial:** A promessa de "Inteligência Híbrida" exige um pouco mais de tempo de tela (retenção) para ser compreendida pelo público topo de funil.
* **Frequência Orgânica:** Por focar em densidade, a marca gera menos volume diário de Stories irrelevantes do que os concorrentes puramente de entretenimento.

#### 🔭 Oportunidades (External)
* **Saturação de Prompts Genéricos:** Solopreneurs estão decepcionados com textos robóticos gerados por IA sem contexto (Chaining), criando demanda massiva por um sistema real de estruturação.
* **Brecha na Educação:** A concorrência direta (Agências) se recusa a ensinar os clientes a operarem a própria inteligência artificial, preferindo mantê-los reféns do serviço manual.

#### ⚠️ Ameaças (External)
* **Nivelamento por Baixo:** Outros "gurus" começarem a vender planilhas simples chamando de "Sistema de IA", confundindo o consumidor com falsas promessas de automatização.
* **Mudança de Algoritmo:** Redes sociais penalizarem conteúdos excessivamente longos e técnicos, obrigando o projeto a adaptar a linguagem para manter o alcance.`,
        4: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE PERSONA]\n\n## 👥 Comportamento e Dores Ocultas da Persona\n\n### 1. Buyer Persona vs. User Persona\n* **Buyer Persona (Quem decide a compra):** Solopreneurs de autoexigência e Criadores de Conteúdo estabelecidos em *${briefing.segment}*. Buscam economizar tempo de intelecto sem comprometer a autoridade técnica.\n* **User Persona (Quem consome/aplica):** O próprio expert ou sua equipe direta de social media, que necessitam de prompts limpos e cronogramas fáceis de implantar.\n\n### 2. Cartografia Psicológica e Pains Silenciosos\n* **Dor Social:** Sentimento de fraude por ter um visual ou texto simplista e infantil que destoa de sua vasta bagagem em consultorias.\n* **Desejo Secreto:** Ganhar destaque como referência máxima, ser convidado para palestras técnicas corporativas devido à sobriedade e refinamento do conteúdo.\n* **Citação Típica:** *"Eu tenho competência técnica de sobra no que faço, mas na hora de traduzir em carrosséis de feed, pareço um criador iniciante e genérico."*`,
        5: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE JORNADA]\n\n## 🛣️ Jornada Sistêmica: Framework Micose de Unha\n\n### 1. Fase do Sintoma (O Incômodo Visível)\n* **O que a persona sente:** Exaustão extrema tentando preencher planilhas tradicionais de posts todos os domingos sem gerar engajamento qualificado.\n* **O Sintoma Gritante:** Perfil frio, zero respostas reais na caixa de perguntas, stories estáticos.\n\n### 2. Fase da Causa (O Diagnóstico Oculto de Engenharia)\n* **Qual é o erro estrutural invisível:** Falta de coerência narrativa e cadeia de prompts amarrados (Chaining). A persona usa prompts soltos de IA e recebe textos genéricos e sem alma.\n* **A Revelação:** Sem um reservatório de contexto pré-configurado, a IA só entregará lixo contextual.\n\n### 3. Fase da Solução (O Veículo de Transformação)\n* **Apresentação:** O ecossistema *${briefing.productDescription}* que une Notion e processamento sequencial em 11 blocos ágeis, reduzindo a criação diária de posts para 180 minutos semanais.`,
        6: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE CANAIS]\n\n## 📡 Presença em Canais de Alta Densidade\n\n### 1. Distribuição de Frequência e Pontos de Contato\n* **Instagram (Reels & Stories):** Atração ampla. Foco em expor os sintomas e causas ocultas da persona.\n* **LinkedIn (Postagem Longa):** Artigos em texto puro de autoridade técnica. Explicação cirúrgica dos pilares do Método.\n* **Newsletter Semanal:** Canal sagrado de fechamento de vendas. Envio de links diretos de compra.\n\n### 2. Cronograma de Disparos Propostos\n* **Segunda-feira:** Postagem curta de impacto e sintoma no Instagram.\n* **Quarta-feira:** Exposição de caso prático no LinkedIn (Causa real).\n* **Sexta-feira:** Oferta clara e quebra de objeções por e-mail semanal e Stories.`,
        7: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE LINHAS EDITORIAIS]\n\n## 📚 Linhas Editoriais e Colunas de Autoridade\n\n### Pilar Editorial Alpha: Engenharia de Negócios e IA\n* **Temas Centrais:** Automatização de fluxos, design de prompts inteligentes sem alucinação, e redução de sobrecarga cognitiva.\n* **Tópico Prático 1:** Como ancorar histórico de cliente no Notion para criar copys de fechamento em lote.\n* **Tópico Prático 2:** Análise crítica de por que as diretrizes padrão de marketing estagnam os negócios.\n\n### Pilar Editorial Beta: Produtividade e Bastidores Técnicos\n* **Temas Centrais:** Rotina prática do estrategista, montagem de relatórios sem complexidade, e operação de Inteligência Híbrida.\n* **Tópico Prático:** Demonstração sem maquiagem de um processo de roteirização real em menos de 10 minutos.`,
        8: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE FUNIL]\n\n## ⏳ Dinâmica de Funil de Consciência: Ganchos em Lote\n\n### 1. Topo de Funil (Atração por Desconforto)\n* **Gancho de Vídeo:** *"Se você gasta mais de 3 horas escrevendo duas linhas de legenda no Instagram, seu marketing tem um erro de engenharia silencioso..."*\n* **Roteiro Curto:** Mostrar a exaustão física do modelo tradicional versus a elegância do portal automatizado.\n\n### 2. Meio de Funil (Nutrição por Método)\n* **Título do Carrossel:** Os 3 gates obrigatórios de revisão para que seu texto feito por IA não pareça gerado por robôs.\n* **Conteúdo:** Mostrar a Inteligência Natural regulando a "alucinação de IA" no Método 10P.\n\n### 3. Fundo de Funil (Oferta Cirúrgica)\n* **CTA Direto:** *"O link para baixar o ecossistema 10P completo no Notion está liberado. Acesse agora e mude o ciclo do seu negócio hoje."*`,
        9: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE LINGUAGEM]\n\n## 🎨 Guia de Linguagem Visual e Atributos Verbais\n\n### 1. Vibe Visual Recomendada\n* **Conceito:** Estética limpa, elegante e contemporânea. Evitar ornamentos desnecessários, cores chamativas de carnaval ou emojis infantis excessivos.\n* **Tipografia Ideal:** Inter / Roboto para textos gerais de leitura; Space Grotesk ou Fira Code Mono para ressaltar termos técnicos e números.\n\n### 2. Glossário Verbal e Ganchos Marcantes\n* **Termos de Retenção:** "Inteligência Híbrida", "Reservatório de Contexto", "Mitigação de Alucinação", "Chaining Tático".\n* **Gancho de Entrada:** *"Isto não é marketing de dancinha. Isto é engenharia de posicionamento... Veja por que funciona:"*`,
        10: `[ENGINE DE PROCESSAMENTO IA SIMULADA - AGENTE DE ANÁLISE]\n\n## 📊 Protocolo de Auditoria e Recálculo Mensal\n\n### 1. Mapeamento de Sintoma de Desempenho e Ação\n* **Estagnação de Cliques na Bio:** Sinal claro de que o Fundo de Funil está sem ganchos fortes ou o link está quebrado. Ação: Modificar o script de fechamento dos Stories.\n* **Queda Crítica de Visualizações de Reels:** Sinal de que a abertura do vídeo (os primeiros 3 segundos) está tediosa. Ação: Alterar os ganchos verbais de atração usando as fórmulas do Passo 9.\n\n### 2. Agendamento do Loop de Feedback\n* **Loop quinzenal:** Coleta de dados brutos e preenchimento da aba de performance.\n* **Reconfiguração operacional:** Recalcular as palavras-chave do Passo 3 para acompanhar tendências atuais do Google e YouTube.`
      };

      // Set timeout to simulate network latency beautifully
      await new Promise((resolve) => setTimeout(resolve, 1500));
      res.json({ output: fallbackTemplates[stepId] || "Template correspondente ao Passo " + stepId });
    }
  } catch (error: any) {
    console.error("Erro no processamento da IA: ", error);
    res.status(500).json({ error: error.message || "Erro desconhecido ao processar com IA." });
  }
});

// 2. Endpoint tool: Generate Dynamic Customized Backlog
app.post("/api/generate-backlog", async (req: Request, res: Response): Promise<void> => {
  try {
    const { briefing } = req.body;
    if (!briefing) {
      res.status(400).json({ error: "Falta o painel de briefing." });
      return;
    }

    res.json({ success: true, message: "Tarefas geradas com contexto do projeto." });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Endpoint tool: Consolidate Strategy (Calendar & Revision)
app.post("/api/consolidate-strategy", async (req: Request, res: Response): Promise<void> => {
  try {
    const { briefing, approvedSteps } = req.body;

    if (!briefing || !approvedSteps) {
      res.status(400).json({ error: "Parâmetros briefing e approvedSteps são requeridos." });
      return;
    }

    const stepsSummary = approvedSteps
      .map((s: any) => `* Passo ${s.stepId}: ${s.name}\n${s.output}`)
      .join("\n\n---\n\n");

    const systemPrompt = `Você é o Agente de Revisão Final e Estrategista Master do Método 10P. Siga estritamente as regras de consolidação.
Gere um plano de conteúdo trimestral executável completo (Calendário Tático) estruturado estritamente em formato JSON para que possa ser renderizado em cards dinâmicos na interface do app.

Seu retorno DEVE ser um objeto JSON válido, sem qualquer elemento markdown excedente como '\`\`\`json' fora das tags de escape ou textos explicativos antes ou depois. Responda APENAS o JSON que obedece exatamente à seguinte especificação de tipo TypeScript:

interface ContentPiece {
  id: string;
  title: string;
  type: 'topo' | 'meio' | 'fundo';
  channel: string;
  pillar: string;
  briefing: string;
  headline: string;
  copyIdea: string;
}

interface ResponseBody {
  calendar: {
    month1: ContentPiece[];
    month2: ContentPiece[];
    month3: ContentPiece[];
  };
  finalRevision: string; // Um relatório robusto em MARKDOWN avaliando o tom de voz e regras táticas gerais.
}

Garanta que as ideias de postagens sejam perfeitamente alinhadas com o nicho de: ${briefing.segment} e o produto ${briefing.productDescription}.
Para a revisão final, detalhe pontos de coerência narrativa sob o Método 10P.

DICA DE CONTEÚDO:
- mês 1 foca em conscientizar do sintoma (Topo de funil).
- mês 2 foca em demonstrar o método prático e autoridade (Meio de funil).
- mês 3 foca na conversão agressiva quebrando objeções do produto (Fundo de funil).`;

    if (aiClient) {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: systemPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              calendar: {
                type: Type.OBJECT,
                properties: {
                  month1: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        type: { type: Type.STRING },
                        channel: { type: Type.STRING },
                        pillar: { type: Type.STRING },
                        briefing: { type: Type.STRING },
                        headline: { type: Type.STRING },
                        copyIdea: { type: Type.STRING }
                      },
                      required: ["id", "title", "type", "channel", "pillar", "briefing", "headline", "copyIdea"]
                    }
                  },
                  month2: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        type: { type: Type.STRING },
                        channel: { type: Type.STRING },
                        pillar: { type: Type.STRING },
                        briefing: { type: Type.STRING },
                        headline: { type: Type.STRING },
                        copyIdea: { type: Type.STRING }
                      },
                      required: ["id", "title", "type", "channel", "pillar", "briefing", "headline", "copyIdea"]
                    }
                  },
                  month3: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        type: { type: Type.STRING },
                        channel: { type: Type.STRING },
                        pillar: { type: Type.STRING },
                        briefing: { type: Type.STRING },
                        headline: { type: Type.STRING },
                        copyIdea: { type: Type.STRING }
                      },
                      required: ["id", "title", "type", "channel", "pillar", "briefing", "headline", "copyIdea"]
                    }
                  }
                },
                required: ["month1", "month2", "month3"]
              },
              finalRevision: { type: Type.STRING }
            },
            required: ["calendar", "finalRevision"]
          }
        }
      });

      const jsonStr = (response.text || "").trim();
      res.json(JSON.parse(jsonStr));
    } else {
      // Simulate highly comprehensive content ideas custom to client's briefing!
      await new Promise((resolve) => setTimeout(resolve, 1800));

      const mockCalendar = {
        month1: [
          {
            id: "m1-p1",
            title: "O Sintoma Invisível",
            type: "topo",
            channel: "Instagram (Reels)",
            pillar: "Dor e Descoberta",
            briefing: "Ativar o incômodo óbvio do expert gastar fins de semana inteiros redigindo copys triviais e posts rasos.",
            headline: "Cansado de passar o domingo inteiro pensando no que postar?",
            copyIdea: "Inicie o vídeo com o expert na frente do computador com cara de exaustão absoluta. Diga: 'Criar conteúdo de valor não é escrever parágrafos bonitinhos de autoajuda. É preencher um motor de inteligência.' Mostre no Notion!"
          },
          {
            id: "m1-p2",
            title: "A farsa dos posts de ostentação",
            type: "topo",
            channel: "LinkedIn (Post de Texto)",
            pillar: "Crítica de Mercado",
            briefing: "Desmistificar o marketing raso focado apenas em aparências vazias contra resultados estratégicos.",
            headline: "Seu perfil gera likes ou gera faturamento real?",
            copyIdea: "Texto sóbrio detalhando que as marcas com maior volume de tráfego sênior não realizam dancinhas, mas investem em linhas editoriais com forte teor cientifíco e sistemas práticos."
          }
        ],
        month2: [
          {
            id: "m2-p1",
            title: "Diagnóstico: Erro estrutural",
            type: "meio",
            channel: "Instagram (Carrossel)",
            pillar: "Método 10P Técnico",
            briefing: "Explicar como funciona o encadeamento de prompts (Context-Chaining) de verdade e como o lixo na entrada gera lixo na saída.",
            headline: "Por que os textos do ChatGPT que você tenta usar soam robóticos?",
            copyIdea: "Destaque técnico em 5 slides do Notion mostrando o conceito de 'Garbage In, Garbage Out'. Ensine que fornecer o briefing consolidado em etapas evita que a IA invente dores fictícias."
          },
          {
            id: "m2-p2",
            title: "A Lógica Micose de Unha",
            type: "meio",
            channel: "Newsletter",
            pillar: "Demonstração de Autoridade",
            briefing: "Ensinar a mecânica psicológica de atração por analogia à micose, despertando o real problema.",
            headline: "O erro silencioso que custa 20 horas do seu tempo semanal.",
            copyIdea: "Descreva de forma didática o conceito de Sintoma vs. Causa Célula. Mostre como resolver de imediato o erro de funil de canais do expert."
          }
        ],
        month3: [
          {
            id: "m3-p1",
            title: "A Oferta do Portal 10P",
            type: "fundo",
            channel: "Instagram (Stories / Direct)",
            pillar: "Conversão Direta",
            briefing: "Fechamento de vendas demonstrando o produto final por dentro de forma minimalista.",
            headline: "Como herdar este ecossistema funcionando na sua empresa amanhã.",
            copyIdea: "Sequência de 4 stories mostrando gravação real e entregáveis prontos. Ofereça um CTA direto para enviar a palavra '10P' pelo direct."
          },
          {
            id: "m3-p2",
            title: "Do Output ao Outcome Real",
            type: "fundo",
            channel: "LinkedIn / E-mail de Lançamento",
            pillar: "Depoimento e Prova de Conceito",
            briefing: "Apresentar a economia real de 20 horas semanais para apenas 180 minutos na prática.",
            headline: "Chega de palpites. Economize 17 horas do seu intelecto imediatamente.",
            copyIdea: "E-mail de fechamento detalhando as contas da sobrecarga cognitiva. Destaque que a Inteligência Híbrida mantém o estrategista no controle (Pilot) enquanto o assistente escreve o conteúdo em lote (Engine)."
          }
        ]
      };

      const mockRevision = `## 🔍 Diagnóstico Final e Controle de Alucinação - Método 10P

### 1. Coerência Narrativa (Chaining Check)
Analisamos a integração das diretrizes estratégicas. Houve excelente consistência funcional ao usar os **Objetivos Primários** como âncoras para determinar as pautas de funil de vendas. O tom de voz foi mantido sóbrio e voltado para a eficiência tática.

* **Fator de Risco Mitigado:** Não foram criadas personas fictícias desconexas com a proposta prática do Notion.
* **Consistência de Voz:** O estilo de comunicação no plano trimestral evitou chavões desgastados de "fórmula mágica de crescimento", priorizando termos sofisticados como *Inteligência Híbrida* e *Reservatório de Contexto*.

### 2. Lógica "Micose de Unha" Aplicada
A transição dramática da jornada está perfeita. O mês 1 pressiona o incômodo óbvio (sobrecarga de tempo), o mês 2 reitera que a causa é a falta de encadeamento estrutural, e o mês 3 posiciona o infoproduto como a única saída pragmática e imediata do mercado.

### 3. Recomendações Críticas do Piloto (Inteligência Natural)
* **Revisão de Mídia:** Recomendamos focar fortemente no Instagram e LinkedIn nos primeiros 60 dias devido ao perfil intelectualizado da persona.
* **Testes de Copy:** Utilize rigorosamente os ganchos verbais desenvolvidos no **Passo 9** nos primeiros 4 segundos de gravação de cada Reel para aumentar a taxa de retenção média.`;

      res.json({
        calendar: mockCalendar,
        finalRevision: mockRevision
      });
    }
  } catch (error: any) {
    console.error("Erro na consolidação: ", error);
    res.status(500).json({ error: error.message || "Erro desconhecido na consolidação." });
  }
});


// 4. Vite Dev server and Static fallback configuration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Integrate Vite development server middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    app.use(vite.middlewares);
    console.log("Vite middleware attached in Development mode.");
  } else {
    // Serve build artifacts in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files server attached.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server actively running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
