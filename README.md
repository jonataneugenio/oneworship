# OneWorship 0.6.3 - Etapa B (candidata)
- Ministério ativo selecionado entre vínculos retornados pelo Supabase.
- Perfil e menus recalculados conforme o vínculo selecionado.
- Líder com acesso ao formulário de pré-cadastro na interface; operações dependem das políticas RLS existentes.
- Sem mudanças de banco, sem SQL e sem inclusão do config.js.
- Testes reais de administrador, líder, integrante, troca de ministério e RLS ainda pendentes.
- Substitua os três arquivos juntos apenas em ambiente de teste; mantenha backup da versão aprovada.


## Etapa C (candidata)
- Mensagens de sucesso e erro aparecem como pop-up temporario por 4 segundos.
- Avisos de processamento permanecem ate o fim da operacao.
- Protecao contra duplo clique no login e no envio do formulario.
- Nao altera o banco. A prevencao robusta de duplicidade requer restricoes no banco e sera avaliada separadamente.
- Testes reais de navegador, dispositivo e Supabase pendentes. Preserve config.js.

Correcao C2: toast movido para document.body e posicionado por JS, sem depender de CSS em cache. Avisos sao limpos ao navegar.
