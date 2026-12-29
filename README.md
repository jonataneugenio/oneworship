# OneWorship — versão 0.4.0

## O que muda nesta versão
- Antes do login: somente o cartão de acesso, centralizado. Sidebar, painel e navegação ficam ocultos.
- Após login: navegação lateral azul-marinho e ícones SVG lineares reutilizados do protótipo HTML, barra inferior responsiva e cartões.
- Fonte **Inter** carregada via Google Fonts, com fontes locais de fallback.
- **Versão fixa no rodapé: `OneWorship · v0.4.0`**. Se não aparecer `v0.4.0`, você está vendo a versão antiga.
- Referências a `style.css?v=0.4.0` e `app.js?v=0.4.0` para reduzir cache antigo.

## Atualização no GitHub Pages
1. Não altere o `config.js` atual, que já contém Project URL e Publishable key. Não compartilhe segredos.
2. Envie e substitua `index.html`, `style.css`, `app.js` e `README.md` na raiz do repositório.
3. Confirme o commit na branch `main` e aguarde o GitHub Pages publicar.
4. Abra o site em uma janela anônima, confira **v0.4.0** no rodapé e a tela de login sem menu.
5. Faça login e confira ADVEC Music, permissão de administrador e um pré-cadastro fictício.
6. Se o rodapé ainda mostrar uma versão anterior ou não existir, tente uma atualização forçada (Ctrl+F5) e confira o deploy em GitHub Actions/Pages.

## Limitações
- Somente Início e Integrantes são funcionais nesta versão. Outras abas aparecem desabilitadas, com ícones de referência.
- Pré-cadastro de integrantes não cria usuário em Supabase Auth e não integra múltiplas funções.
- Não execute novamente o SQL já aplicado. Não use dados pessoais reais antes dos testes de segurança com usuários de diferentes ministérios.
