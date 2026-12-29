# OneWorship: roteiro

1. Fundação e hospedagem.
2. Login e permissões.
3. Cadastro de integrantes e funções.
4. Cultos e calendário.
5. Disponibilidade.
6. Escalas e confirmações.
7. Hinos e versões.
8. Editor de cifras.
9. Sugestões e repertórios.
10. Modo Culto e ensaios.
11. Notificações e WhatsApp.
12. Relatórios, segurança e lançamento.

Plano de desenvolvimento | Versão 1.0 | Documento de continuidade entre chats

Objetivo: transformar o protótipo HTML aprovado em um sistema real, seguro, responsivo e evolutivo. Este documento é a referência principal para executar uma etapa de cada vez, sem perder requisitos ou decisões.

## 1. Como usar este documento em novos chats

1. Anexe este arquivo Markdown e, de preferência, o arquivo index.html atual e os arquivos do projeto ou link do repositório.

1. Peça: “Leia o plano mestre ADVEC Music e execute somente a ETAPA N. Preserve o design aprovado, gere os arquivos e apresente testes e checklist.”

1. No fim de cada etapa, peça o registro do que foi feito: arquivos alterados, migrações, testes, decisões, pendências e próximo passo.

1. Atualize este documento ou mantenha um CHANGELOG.md no repositório; use a versão mais recente na conversa seguinte.

Regra: não presumir que outro chat terá acesso a este histórico, ao HTML ou às credenciais. Sempre anexar os arquivos necessários. Nunca compartilhar senhas, tokens secretos ou chave service_role no chat ou GitHub.

## 2. Escopo e decisões já aprovadas

- Nome e identidade: ADVEC Music Cataguases; visual mobile-first, azul-marinho, branco/off-white, cartões suaves e ícones lineares modernos.

- Usuários com login individual: administrador geral, líder de louvor e integrante; permissões aplicadas no banco, não apenas na interface.

- Integrantes: nome, WhatsApp, e-mail, status e múltiplas funções personalizáveis.

- Cultos e ensaios: data, horário, local, funções necessárias, escalas e confirmação/recusa com justificativa.

- Disponibilidade mensal por culto: disponível, indisponível ou não informado; prazo e lembretes.

- Hinos: música-base com várias versões por ministro, tom, arranjo, vídeo, link externo e cifra própria.

- Editor de cifras: edição, acordes posicionados, transposição, prévia, impressão e modo culto com rolagem automática e velocidade ajustável.

- Repertório por culto: ordem, versão/tom, sugestões dos escalados, estados rascunho/em análise/aprovado/publicado; só perfis autorizados aprovam.

- Notificações internas; lembretes manuais aos escalados pelo WhatsApp, com futura automação opcional.

- Calendário integrado, histórico/auditoria, relatórios futuros, backup e acessibilidade.

## 3. Arquitetura recomendada

| Camada | Escolha proposta | Observação |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript | Componentes reutilizáveis; migrar gradualmente o protótipo HTML. |
| Estilo | CSS responsivo + ícones SVG/Lucide | Preservar telas de referência e navegação mobile. |
| Autenticação | Supabase Auth | Login individual e recuperação de senha. |
| Banco | Supabase PostgreSQL | Migrações SQL versionadas e RLS por tabela. |
| Hospedagem | GitHub Pages + GitHub Actions | Frontend estático; dados não ficam no repositório. |
| Mensagens | WhatsApp manual inicialmente | Envio automático requer integração e regras próprias. |

Fontes técnicas oficiais: [Documentação oficial](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) ; [Documentação oficial](https://supabase.com/docs/guides/auth) ; [Documentação oficial](https://supabase.com/docs/guides/database/postgres/row-level-security) ; [Documentação oficial]([Documentação oficial](https://supabase.com/docs/guides/auth)/managing-user-data)

Decisões a confirmar na Etapa 1: repositório e endereço, quem será o primeiro administrador, domínio, política de convite de usuários, nomenclatura de funções e se o login inicial será por e-mail/senha. Padrão sugerido: convite pelo administrador, sem cadastro público.

## 4. Princípios obrigatórios

- Não substituir o design aprovado por telas genéricas; usar o HTML e imagens de referência como guia visual.

- Cada etapa deve produzir código funcional, migração de banco quando necessária, testes e instruções de publicação.

- Nunca publicar dados pessoais reais, chaves privadas ou arquivos .env; manter .env.example sem segredos.

- RLS habilitada e testada antes de liberar CRUD; usuário comum não pode elevar seu próprio perfil.

- Separar entidades por ID estável, não por nome ou índice de array.

- Datas e horários em fuso America/Sao_Paulo; exibir formatos pt-BR.

- Acessibilidade: controles com rótulos, contraste, navegação por teclado, estados de carregamento/erro e telas 320 px+.

- A cada etapa validar desktop e celular; não avançar se a etapa anterior falhar nos critérios de aceite.

## 5. Roteiro por prioridades

| Etapa | Prioridade | Entrega principal |
| --- | --- | --- |
| 1 | P0 | Base do projeto, GitHub, ambiente, layout, Supabase e publicação. |
| 2 | P0 | Login, logout, recuperação, perfis e permissões reais. |
| 3 | P0 | Cadastro de integrantes, funções múltiplas e CRUD protegido. |
| 4 | P0 | Cultos, horários, requisitos de funções e calendário. |
| 5 | P0 | Disponibilidade mensal e notificações de pendência. |
| 6 | P0 | Escalas, conflitos e confirmação de participação. |
| 7 | P1 | Catálogo de músicas, versões e referências. |
| 8 | P1 | Editor de cifras, transposição e impressão. |
| 9 | P1 | Repertórios, sugestões, aprovação e publicação. |
| 10 | P1 | Modo Culto, rolagem automática e ensaios. |
| 11 | P1 | Notificações e lembretes WhatsApp manuais. |
| 12 | P2 | Auditoria, relatórios, backup, testes finais e lançamento. |

### ETAPA 1 | Fundação e publicação

Tarefas:

1. Criar projeto React/Vite/TypeScript e estrutura src/components, pages, routes, services, styles.

1. Portar cabeçalho, navegação desktop/mobile e tokens visuais do protótipo sem perder a identidade.

1. Criar repositório, README, .gitignore, .env.example e pipeline de build/deploy no GitHub Pages.

1. Criar projeto Supabase e configurar URL/chave pública por variáveis de ambiente; não usar service_role no navegador.

Critérios de aceite:

- Build local passa; deploy abre no celular e desktop; navegação não quebra; nenhuma credencial secreta no repositório.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 2 | Acesso e autorização

Tarefas:

1. Criar login, logout, redefinição de senha e rotas protegidas.

1. Modelar profiles e roles: administrador_geral, lider, integrante; vincular a auth.users.

1. Criar primeiro administrador por procedimento seguro; convites administrados, sem promoção pelo cliente.

1. Criar políticas RLS e testar acesso permitido e negado para cada perfil.

Critérios de aceite:

- Usuário não autenticado não vê dados; integrante não edita papéis; admin gerencia convites; recuperação funciona.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 3 | Integrantes e funções

Tarefas:

1. Tabelas members, functions, member_functions; permitir várias funções por pessoa.

1. Formulário de nome, contato, e-mail, status, funções; busca, edição, desativação e exclusão controlada.

1. Associar integrante à conta autenticada; permitir edição restrita do próprio perfil.

1. Validar contato e duplicidade de conta; evitar exclusão de registros referenciados sem regra explícita.

Critérios de aceite:

- CRUD persiste em outro aparelho; permissões são respeitadas; funções múltiplas aparecem corretamente.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 4 | Cultos e calendário

Tarefas:

1. Tabelas services e service_required_functions; CRUD de culto, data, hora, local e necessidades.

1. Calendário mensal com filtros e detalhe do culto; suportar ensaios posteriormente.

1. Bloquear datas inválidas e tratar fusos.

Critérios de aceite:

- Admin cria/edita culto; integrante visualiza; calendário mostra dados reais.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 5 | Disponibilidade

Tarefas:

1. Tabela availabilities por membro + culto com status disponível/indisponível/não informado.

1. Definir prazo mensal; tela de calendário com resposta individual e resumo administrativo.

1. Gerar notificação interna de disponibilidade pendente, sem duplicatas.

Critérios de aceite:

- Cada integrante altera apenas sua resposta; admin consulta todos; pendências corretas.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 6 | Escalas e confirmações

Tarefas:

1. Tabelas service_assignments com membro, função, status e histórico de confirmação.

1. Selecionar apenas membros elegíveis; alertar indisponibilidade, sobreposição e função não preenchida.

1. Integrante confirma ou recusa; admin recebe aviso e pode substituir.

Critérios de aceite:

- Escalas persistem; conflitos são alertados; confirmação muda estado e registra autor/data.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 7 | Hinos e versões

Tarefas:

1. Tabelas songs e song_versions: título base, ministro, tom, arranjo, YouTube, cifra externa e observações.

1. Catálogo com busca e agrupamento por música; permitir múltiplas versões do mesmo hino.

1. Criar campos preparados para cifra interna e histórico.

Critérios de aceite:

- Mesmo título pode ter vários ministros e tons; vínculos usam IDs estáveis.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 8 | Editor de cifras

Tarefas:

1. Persistir conteúdo por versão ou arranjo; escolher formato estruturado para acordes/linhas.

1. Editor e prévia mobile com abas; transposição robusta para sustenidos, bemóis, inversões e extensões.

1. Salvar original sem sobrescrever ao transpor; impressão e ajustes de fonte.

1. Usar somente letras/cifras autorizadas ou inseridas legitimamente; não copiar conteúdo de terceiros sem permissão.

Critérios de aceite:

- Transposição testada com G/B, D/F#, Bb, F#m7 e acordes complexos; versão original preservada.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 9 | Sugestões e repertórios

Tarefas:

1. Tabelas repertoire_items e song_suggestions com posição, versão, tom, autor e estado.

1. Somente escalados sugerem para seus cultos; somente líder/admin aprova e publica.

1. Fluxo rascunho → em análise → aprovado → publicado; registrar alterações e avisar escalados.

Critérios de aceite:

- Integrante não publica; ordem e tom corretos; repertório publicado visível aos escalados.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 10 | Modo Culto e ensaios

Tarefas:

1. Modo Culto em tela cheia, letras/cifras grandes, tema escuro, navegação entre músicas.

1. Cronômetro de rolagem, velocidade por música, pausar/reiniciar e preferência local.

1. Tabelas rehearsals e rehearsal_participants; vincular repertório e convocados.

Critérios de aceite:

- Rolagem suave em celular; pausa funciona; ensaios vinculados aos cultos.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 11 | Mensagens e notificações

Tarefas:

1. Notificações por usuário, lidas/não lidas, geradas por eventos reais.

1. Botão de lembrete por culto com prévia dos escalados e mensagens individuais WhatsApp, sem prometer disparo em massa automático.

1. Registrar tentativa de preparação/abertura; distinguir mensagem preparada de mensagem efetivamente enviada.

1. Automação opcional posterior com consentimento, serviço apropriado, agendamento e controle de duplicação.

Critérios de aceite:

- Não inclui não escalados; não declara enviado sem confirmação; notificações atualizam corretamente.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

### ETAPA 12 | Qualidade, relatórios e lançamento

Tarefas:

1. Auditoria de alterações, relatórios de participação e frequência de músicas, exportação.

1. Revisão de RLS, acessibilidade, testes mobile, erros, estados vazios e backups.

1. Plano de recuperação, documentação do administrador, teste com pequeno grupo e publicação estável.

Critérios de aceite:

- Checklist de segurança aprovado; restauração ensaiada; usuários reais testam fluxo completo.

Entregáveis: código-fonte atualizado, SQL/migrações (se aplicável), README de execução, testes, capturas de desktop/mobile e resumo de mudanças.

## 6. Modelo de dados alvo (referência)

auth.users → profiles → members; roles e permissions; functions ↔ member_functions; services ↔ service_required_functions; availabilities; service_assignments; rehearsals; songs → song_versions → chord_sheets; repertoire_items; song_suggestions; notifications; audit_logs. Detalhar colunas, índices, constraints e RLS na etapa que introduzir cada tabela. Não criar tudo sem testes de autorização.

## 7. Regras de permissão resumidas

| Ação | Integrante | Líder | Admin geral |
| --- | --- | --- | --- |
| Ver seus cultos / repertórios publicados | Sim | Sim | Sim |
| Editar própria disponibilidade | Sim | Sim | Sim |
| Sugerir hino se escalado | Sim | Sim | Sim |
| Criar cultos e escalas | Não | Sim | Sim |
| Aprovar e publicar repertório | Não | Sim | Sim |
| Gerenciar integrantes e funções | Próprio perfil limitado | Conforme delegação | Sim |
| Gerenciar usuários e papéis | Não | Não | Sim |

## 8. Checklist de conclusão por etapa

- [ ] Objetivo da etapa atendido e demonstrável.

- [ ] Alterações no banco versionadas e RLS testada.

- [ ] Fluxos felizes, erros e estados vazios testados.

- [ ] Desktop e celular verificados, inclusive menu Mais e notificações.

- [ ] Código entregue sem segredos e build/deploy funcionando.

- [ ] CHANGELOG atualizado e próximo passo identificado.

## 9. Registro de progresso (preencher após cada etapa)

| Etapa | Estado | Data / commit / observações |
| --- | --- | --- |
| 1 | Pendente |  |
| 2 | Pendente |  |
| 3 | Pendente |  |
| 4 | Pendente |  |
| 5 | Pendente |  |
| 6 | Pendente |  |
| 7 | Pendente |  |
| 8 | Pendente |  |
| 9 | Pendente |  |
| 10 | Pendente |  |
| 11 | Pendente |  |
| 12 | Pendente |  |

## 10. Prompt pronto para o próximo chat

“Estou desenvolvendo o ADVEC Music Cataguases. Leia integralmente o arquivo Plano_Mestre_ADVEC_Music.md anexado e examine o código atual do repositório/arquivos anexos. Execute SOMENTE a ETAPA [N], respeitando os critérios de aceite, a identidade visual do protótipo e as regras de segurança. Entregue os arquivos prontos para subir no GitHub, instruções claras de configuração, migrações SQL e testes. Não avance à próxima etapa sem meu pedido. Ao terminar, forneça um resumo para atualizar o CHANGELOG.”

Nota: este plano é um roteiro de implementação, não a confirmação de que qualquer etapa já esteja concluída. O protótipo atual permanece demonstrativo e usa localStorage.

