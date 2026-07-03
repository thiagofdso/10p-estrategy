# Product Requirements Document (PRD): Plataforma Estratégia 10P

## 1. Visão do Produto
A Plataforma 10P é um ecossistema de *Agentic Workflow* criado para conduzir estrategistas e empreendedores na estruturação de suas campanhas e negócios digitais utilizando a Metodologia 10P (Propósito, Perfil, Público, etc.).
Diferente de sistemas tradicionais de preenchimento de formulários frios, o produto atua como um **Copiloto Estratégico**, utilizando o modelo de condução socrática (*Issue Driven Path*) para investigar as dores reais do usuário via bate-papo, extrair respostas táticas, e estruturá-las em um formato de dados rigoroso sem que o usuário perceba o esforço de formatação.

## 2. Proposta de Valor Central
Reduzir a fricção de criação estratégica substituindo o "esforço de digitação" pelo "diálogo investigativo". O sistema pensa *com* o usuário, coleta os dados orgânicos e entrega as saídas formatadas com precisão metodológica, prontas para serem utilizadas no próximo módulo de conteúdo.

---

## 3. Experiência do Usuário (UX) e Core Features

### 3.1. Interface "Chat-to-Form" (Copiloto)
A jornada em cada módulo (Passo) não começa em formulários, mas em uma janela de Chat Focada.
- **O Agente Consultor:** A IA assume uma persona (ex: Agente de Objetivos, Agente de Persona) e faz perguntas estratégicas, uma por vez. Ela não aceita respostas superficiais; o modelo questiona métricas rasas (ex: "quero mais engajamento") buscando chegar no objetivo de negócio (ex: "captação de leads").
- **Upload de Contexto (Documentos):** O usuário pode, logo de início, arrastar um PDF de diagnóstico. O agente lerá o documento silenciosamente, fará um resumo contextual para si mesmo e começará a entrevista apenas cobrindo os buracos de informação (lacunas).

### 3.2. Controle Humano sobre a Extração
- O agente **não gera a saída final automaticamente** no meio do chat.
- A interface conta com um botão (Call to Action) claro: **"Compilar Informações"**.
- Essa ação devolve o poder ao usuário: apenas quando o cliente sentir que já deu contexto suficiente para o agente no chat, ele aperta o botão.
- Por trás dos panos, o agente muda de modo (do nó Consultor para o nó Compilador), estrutura todos os insights colhidos em um formato de dados rígido (JSON) e devolve para a aplicação.

### 3.3. Edição Direta e Rollback (Agentic UI)
- Ao compilar, o JSON é renderizado em tela através de blocos e cards visuais editáveis (a interface final do passo).
- **Validação:** O usuário lê. Se concordar, clica em "Aprovar Passo", selando a etapa.
- **Revisão Inteligente:** Se algo ficou estranho (ex: o Tom de Voz sugerido ficou muito genérico), o usuário pode clicar em "Solicitar Ajuste". O sistema reabre o chat, informando a IA silenciosamente: *"O usuário solicitou um ajuste na compilação. Entenda o que ele quer mudar"*, e a conversa é retomada pontualmente de onde parou.

### 3.4. Memória Sequencial Perfeita
- Como a Metodologia 10P depende dos pilares anteriores para sustentar os futuros, a transição entre módulos é cega para o usuário, mas conectada para a IA.
- Ao iniciar o Módulo 3, o agente já "nasce" sabendo as conclusões (JSON validado) dos Módulos 1 e 2. O usuário jamais precisa repetir quem ele é ou qual é seu objetivo.

---

## 4. Requisitos Funcionais

1. **Gestão de Sessão (Threads):** Os chats e as gerações precisam ser persistentes. Se a aba for fechada, a conversa não pode ser reiniciada do zero (Persistência via Checkpointer).
2. **Processamento Multimodal (MarkItDown):** O sistema deve extrair textos de PDFs robustos antes de passar para a IA, otimizando o contexto e os custos de processamento.
3. **Fallback Dinâmico de Arquivos:** Se o processador textual suprimir gráficos cruciais de um diagnóstico, o arquivo original bruto deve ser mantido à disposição do modelo para leitura por visão computacional, acionado sob demanda (Tool Calling).
4. **Resumo Automático de Long-Context:** O histórico do chat deve possuir uma política de sumarização caso a entrevista ultrapasse dezenas de iterações, garantindo que o agente jamais esqueça a "Instrução Inicial (Prompt)" de como ele deve se comportar.

---

*(Nota: Este é um documento base para alinhamento inicial. As regras específicas de negócios, limites de uso, faturamento e integração detalhada de terceiros serão incluídas conforme detalhamento futuro do Product Owner.)*
