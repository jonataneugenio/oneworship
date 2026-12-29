# OneWorship | Plano mestre de desenvolvimento

**Versão:** 2.0  
**Frase:** Uma plataforma, um ministério, um propósito.  
**Situação:** Etapa 1 em andamento; partes das etapas 2 e 3 antecipadas, ainda não homologadas.  
**Uso:** referência principal para continuar em novos chats, sem presumir acesso ao histórico.

## 1. Visão e decisões aprovadas

O **OneWorship** é uma plataforma de gestão de **ministérios e departamentos**, inicialmente voltada ao ministério de louvor, com possibilidade de expansão para infantil, família, mídia e outros.

Hierarquia: **organização → ministérios/departamentos → integrantes**.

- Uma organização pode ter vários ministérios.
- Um usuário pode participar de vários ministérios, com papéis diferentes.
- Papéis inicialmente previstos: `administrador`, `lider`, `integrante` por ministério.
- Separação de dados por ministério, validada no banco e não apenas na interface.
- Cadastro de contato: usar **Telefone** (`telefone`), não “WhatsApp” como nome da coluna. Integrações de mensagem pelo WhatsApp poderão existir futuramente.
- Nome e identidade da plataforma: **OneWorship**. **ADVEC Music** é o primeiro ministério, não o nome do produto.
- Organização inicial: **ADVEC Cataguases**.
- Design: preservar a identidade aprovada (azul-marinho, off-white, detalhes dourados, mobile-first); a página publicada atualmente é apenas uma versão simplificada.

## 2. Endereços e tecnologia

- Repositório: https://github.com/jonataneugenio/oneworship
- Site: https://jonataneugenio.github.io/oneworship/
- Conta GitHub: Free; repositório público para GitHub Pages.
- Hospedagem atual: **GitHub Pages**, publicação da branch `main`, pasta `/ (root)`.
- Banco e autenticação: **Supabase PostgreSQL + Supabase Auth** (projeto `OneWorship`, plano Free).
- Frontend **atual**: HTML, CSS e JavaScript estáticos, com biblioteca Supabase JS carregada por CDN. **Não** é React no momento.
- Arquitetura **futura opcional**: React + Vite + TypeScript, após estabilizar login e cadastro; migração deve preservar a interface aprovada.
- Conexão no frontend: `Project URL` e chave `sb_publishable_...` no `config.js`. **Nunca** colocar senha do banco, `sb_secret_...` ou `service_role` no GitHub.
- O `config.js` enviado ao GitHub Pages é público, mesmo que contenha somente valores publicáveis.

## 3. Estado real do projeto

### Confirmado pelo usuário no Supabase

1. Projeto Supabase `OneWorship` criado.
2. Opção de concessão automática de acesso API a novas tabelas deixada desabilitada.
3. Tabelas criadas: `organizacoes`, `ministerios`, `perfis`, `ministerio_integrantes`, `funcoes`, `integrante_funcoes`.
4. Consulta confirmou **RLS ATIVADO** nas seis tabelas.
5. Consulta de privilégios confirmou `FALSE` para leitura de `anon` e `authenticated` nas seis tabelas **naquele momento**; depois foram concedidos `SELECT` específicos para `perfis`, `ministerio_integrantes` e `ministerios`.
6. Restrição de integridade criada em `integrante_funcoes` para impedir associação entre função e integrante de ministérios diferentes.
7. Políticas de leitura criadas: próprio perfil, próprios vínculos e ministérios de que o usuário participa.
8. Primeiro usuário cadastrado em Supabase Auth e registro correspondente em `perfis`.
9. Organização `ADVEC Cataguases` e ministério `ADVEC Music` cadastrados.
10. Primeiro usuário vinculado ao ADVEC Music com `permissao = administrador` e `ativo = TRUE`.
11. SQL de pré-cadastro de integrantes **executado com sucesso**, segundo o usuário; a migração cria `integrantes_cadastro` e regras RLS para leitura/inserção por administrador ativo do ministério.
12. Usuário localizou Project URL e Publishable key e **configurou o `config.js`**.

### Arquivos preparados, ainda não homologados

- `index.html`, `style.css`, `app.js`, `config.js`, `README.md`.
- `01_integrantes_cadastro.sql` executado no Supabase.
- Pacote mais recente: `OneWorship_Login_Cadastro_Integrantes_Telefone.zip`.
- O código implementa tela de login/logout, consulta de perfil/vínculos e pré-cadastro com nome, e-mail, **telefone** e função em texto.
- **Não há confirmação de que os arquivos novos foram enviados ao GitHub ou de que o login e o cadastro funcionaram no site publicado.** A publicação anterior era uma página demonstrativa.
- Verificação realizada no pacote: integridade ZIP e sintaxe do JavaScript. **Ainda faltam testes de integração, autorização e usabilidade.**

### Diferença importante entre pré-cadastro e conta de acesso

A tabela `integrantes_cadastro` armazena um **pré-cadastro administrativo**. Ela **não** cria usuário no Supabase Auth, **não** vincula automaticamente a `perfis`/`ministerio_integrantes` e **não** envia convite. O campo `funcao` é texto simples, ainda **não** integrado às tabelas `funcoes` e `integrante_funcoes`.

## 4. Regras obrigatórias de segurança e qualidade

- Manter RLS e privilégios mínimos em todas as tabelas expostas.
- Testar acesso com administrador, integrante comum e usuário de outro ministério; um usuário nunca pode elevar seu próprio papel.
- Verificar política de **escrita**, não apenas de leitura; não usar chave secreta no navegador.
- Validar confirmação de e-mail e fluxo de login; cadastro público permanece bloqueado enquanto não houver convites seguros.
- Não cadastrar dados pessoais reais antes dos testes de acesso, privacidade e backups.
- Guardar SQL de migrações no repositório, sem executar novamente uma migração já aplicada.
- Evitar IDs vinculados por nome em novos cadastros; usar UUIDs.
- Interface acessível e responsiva; testar celular e desktop.
- Registrar cada alteração em `CHANGELOG.md` e atualizar este plano ao fim de cada sessão.

## 5. Roteiro por prioridade e estado

| Etapa | Prioridade | Escopo | Estado |
|---|---|---|---|
| 1 | P0 | Fundação, GitHub Pages, Supabase, estrutura e publicação | **Em andamento**: base publicada, integração nova não testada |
| 2 | P0 | Login, logout, recuperação, convites e autorização | **Parcial**: Auth e políticas básicas criadas; login não testado |
| 3 | P0 | Cadastro de integrantes e funções múltiplas | **Parcial**: pré-cadastro SQL/tela preparados; integração e CRUD completos pendentes |
| 4 | P0 | Cultos, eventos e calendário | Pendente |
| 5 | P0 | Disponibilidade mensal | Pendente |
| 6 | P0 | Escalas e confirmações | Pendente |
| 7 | P1 | Hinos, versões e referências | Pendente |
| 8 | P1 | Editor de cifras, transposição e impressão | Pendente |
| 9 | P1 | Sugestões, aprovação e repertórios | Pendente |
| 10 | P1 | Modo Culto, rolagem e ensaios | Pendente |
| 11 | P1 | Notificações e lembretes por WhatsApp | Pendente |
| 12 | P2 | Auditoria, relatórios, backups e lançamento | Pendente |

## 6. Entregas e critérios de cada etapa

### Etapa 1: Fundação e publicação
- Manter GitHub Pages funcional, documentação e versão do código.
- Confirmar `config.js` com URL e chave publicável corretas, sem segredo.
- Publicar arquivos atualizados, verificar login e acesso pelo celular/desktop.
- **Aceite:** site atualizado acessível, sem erros básicos, conexão confirmada e credenciais protegidas.

### Etapa 2: Login e autorização
- Login/logout, recuperação de senha, confirmação de e-mail e convites administrados.
- Papéis por ministério, bloqueio de acesso indevido, políticas RLS para leitura e escrita.
- **Aceite:** usuário não autenticado não vê dados; integrante não se promove; administrador só atua no próprio escopo; testes positivos e negativos.

### Etapa 3: Integrantes e funções
- Evoluir `integrantes_cadastro` para fluxo de conta/convite, com estratégia de migração sem duplicar pessoas.
- Nome, e-mail, **telefone**, status, funções múltiplas, busca, edição, desativação e exclusão controlada.
- Integrar `funcoes`/`integrante_funcoes` e verificar isolamento entre ministérios.
- **Aceite:** dados persistem, CRUD funciona com RLS, duplicidade tratada, usuários convidados conseguem acessar conforme papel.

### Etapa 4: Cultos e calendário
- Cadastro de cultos/ensaios, data, hora, local, funções necessárias, calendário mensal e validações de fuso `America/Sao_Paulo`.
- **Aceite:** administrador cria/edita, integrante visualiza eventos autorizados.

### Etapa 5: Disponibilidade
- Respostas disponível/indisponível/não informado por culto; prazo mensal, pendências e lembretes internos.
- **Aceite:** cada integrante altera apenas sua própria disponibilidade.

### Etapa 6: Escalas e confirmações
- Escalas por culto/função, conflitos, confirmação/recusa com justificativa e histórico.
- **Aceite:** elegibilidade validada, conflitos alertados e mudanças persistidas.

### Etapa 7: Hinos e versões
- Catálogo por música-base, versões por ministro, tom, arranjo, vídeo, link externo e cifra autorizada.
- **Aceite:** múltiplas versões sem sobrescrever a música-base.

### Etapa 8: Editor de cifras
- Edição, prévia, transposição (inclusive acordes com inversões), impressão e preservação do original.
- **Aceite:** acordes complexos testados; conteúdo usado legitimamente.

### Etapa 9: Repertórios e aprovação
- Sugestões de escalados, estados rascunho/em análise/aprovado/publicado, ordem e tom por culto.
- **Aceite:** só líder/admin autorizado aprova e publica.

### Etapa 10: Modo Culto e ensaios
- Letras/cifras grandes, tema escuro, rolagem automática ajustável, pausa e repertório vinculado.
- **Aceite:** experiência móvel estável e controles funcionais.

### Etapa 11: Mensagens e notificações
- Avisos internos, lembretes individuais pelo WhatsApp inicialmente manuais, sem declarar envio automático.
- **Aceite:** destinatários corretos, distinção entre mensagem preparada e enviada.

### Etapa 12: Qualidade e lançamento
- Auditoria, relatórios, acessibilidade, testes de segurança, backups, recuperação e piloto com pequeno grupo.
- **Aceite:** testes de autorização e restauração documentados; lançamento controlado.

## 7. Próximas ações exatas (não pular)

1. **Confirmar** que os arquivos `index.html`, `style.css`, `app.js`, `config.js` e `README.md` da versão com Telefone foram enviados ao GitHub, substituindo os anteriores. **Ainda não confirmado**.
2. Abrir https://jonataneugenio.github.io/oneworship/ e testar login/logout com a conta criada; confirmar e-mail caso necessário.
3. Confirmar que o painel mostra nome, `ADVEC Music` e `administrador`.
4. Com dados **fictícios**, testar pré-cadastro e listagem em `integrantes_cadastro`.
5. Testar acesso negado a usuário comum e de outro ministério; corrigir políticas antes de dados reais.
6. Implementar recuperação de senha, convite e vínculo entre pré-cadastro e conta; depois funções múltiplas.
7. Atualizar este documento e o `CHANGELOG.md` com resultados e arquivos efetivamente publicados.

## 8. Checklist de sessão

- [ ] Código publicado no GitHub corresponde à versão mais recente.
- [ ] Login e logout testados no site publicado.
- [ ] Consulta de perfil e ministério testada.
- [ ] Pré-cadastro e listagem testados com dados fictícios.
- [ ] RLS testado com pelo menos dois papéis e dois ministérios.
- [ ] Nenhum segredo ou dado pessoal publicado.
- [ ] Desktop e celular verificados.
- [ ] Próximo passo e erros anotados.

## 9. Comando para continuar em outro chat

> Estou desenvolvendo o **OneWorship**. Leia o arquivo `PLANO_ETAPAS.md` e os arquivos atuais do repositório. Confira o progresso confirmado e **não presuma que recursos apenas preparados já foram publicados ou testados**. Execute somente o próximo passo pendente, explique como se eu fosse iniciante, entregue arquivos prontos e valide segurança. Atualize o plano e o changelog ao final. Não solicite senhas ou chaves secretas.

---

**Histórico desta revisão:** nome alterado para OneWorship; escopo expandido para organizações/ministérios/departamentos; contato padronizado como Telefone; arquitetura atual distinguida da proposta React; SQL, RLS, administrador e pré-cadastro registrados; progresso e pendências de publicação/teste corrigidos.
