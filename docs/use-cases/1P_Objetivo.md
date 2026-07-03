# Use Case: 1P Objetivo

Este documento detalha o fluxo de usuário, regras de negócio e estrutura arquitetural (LangGraph) para o primeiro módulo da plataforma: **1P Objetivo**.

## 1. Regras de Interface e Navegação
- **Abordagem Sequencial:** A interface é dividida em guias (Tabs) que representam cada módulo da Estratégia 10P.
- **Bloqueio de Avanço:** A guia seguinte (Ex: `2.1 DNA`) só é desbloqueada após a confirmação final e salvamento dos dados da guia atual (`1P Objetivo`).
- **Navegação Retroativa:** O usuário tem a liberdade de clicar nas guias já concluídas para visualizar os dados consolidados, sem perder o progresso atual.

## 2. O Fluxo de Uso (Happy Path)

O processo para a definição dos Objetivos acontece nas seguintes etapas sequenciais:

1. **Upload de Diagnóstico (Opcional):** 
   - A tela inicial do Módulo 1 apresenta uma área de upload e um botão "Pular / Iniciar Chat".
   - O usuário pode enviar um arquivo de diagnóstico (PDF ou DOCX).
   - *Ação Sistêmica:* O arquivo é convertido para texto puro (.txt).

2. **Entrevista Estratégica (Chat Mode):**
   - A interface transiciona para a janela de chat do **Agente de Objetivos**.
   - O agente interage iterativamente com o usuário com base no framework *Issue Driven Path*.
   - Caso o arquivo não tenha sido enviado no passo 1, o agente se adapta para extrair os dados básicos de negócio diretamente pelo chat.

3. **Gatilho de Extração:**
   - Quando o usuário sentir que a conversa está madura e o agente já tem os insumos para os objetivos, ele clica no botão visível na UI: **"Extrair Dados"**.

4. **Prévia de Resultados (Review Phase):**
   - O agente **não gera o JSON imediatamente**.
   - O agente responde dentro do próprio chat com uma prévia visual (em texto/Markdown estruturado) de como ficarão o *Objetivo Principal, Objetivos Secundários e Ações Estratégicas*.
   - A UI exibe duas opções para o usuário abaixo da resposta: **"Confirmar"** ou o usuário pode simplesmente digitar no chat pedindo ajustes (ex: *"Mude o prazo do Objetivo Principal para 6 meses"*).

5. **Aprovação e Geração de Dados:**
   - Estando satisfeito com a prévia, o usuário clica em **"Confirmar"**.
   - O agente gera silenciosamente o arquivo JSON padronizado e invoca a *Tool* nativa para salvar o estado no Banco de Dados.

6. **Atualização do Frontend e Desbloqueio:**
   - O Frontend detecta a atualização do banco via API, limpa a tela de chat principal (ou a colapsa) e exibe os dados salvos em blocos dinâmicos na tela.
   - O sistema altera o status do passo para concluído e **desbloqueia a guia 2.1 DNA**.

---

## 3. Orquestração no LangGraph (Nós e Estados)

Para suportar este caso de uso, o fluxo no LangGraph para o **Agente de Objetivos** será estruturado da seguinte forma:

### Nó 1: Processamento de Anexo (`Analyze_File_Node`)
- **Condição:** Só é ativado se um arquivo foi enviado na inicialização da Thread.
- **Comportamento:** Lê o TXT convertido, gera um relatório sumarizado do diagnóstico, e salva esse resumo na variável `state.diagnostic_summary`. Em seguida, roteia silenciosamente para o Nó 2.

### Nó 2: Consultor de Chat (`Chat_Node`)
- **Condição:** Ponto de entrada padrão.
- **Comportamento:** Conduz a conversa. Seu `System Prompt` é adaptado a partir do arquivo oficial (`prompts/1 Objetivo.md`).
- **Instrução Adaptável:** O prompt checa se a variável `state.diagnostic_summary` está preenchida. Se estiver vazia, o agente sabe que não houve upload e passa a fazer as perguntas de diagnóstico inicial ao usuário de forma reativa.

### Nó 3: Gerador de Prévia (`Preview_Node`)
- **Condição:** Ativado apenas quando o Frontend enviar a intenção de "Extrair Dados".
- **Comportamento:** Lê todo o histórico do chat (`state.messages`), consolida as ideias em um texto Markdown legível ao usuário, e devolve a resposta no chat aguardando validação. Retorna o grafo para o estado de espera de input.

### Nó 4: Compilador Final (`Extraction_Node`)
- **Condição:** Ativado apenas quando o Frontend enviar o sinal de "Confirmar".
- **Comportamento:** Usa o último contexto para forçar a geração de um JSON (ex: via *Structured Outputs* da OpenAI). Ao obter o JSON, chama a Tool interna `salvar_objetivos_db(json_data)`. Ao finalizar, encerra o fluxo do Grafo e emite status `success`.
