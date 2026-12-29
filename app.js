(() => {
  'use strict';
  const APP_VERSION = '0.4.0';
  const $ = (id) => document.getElementById(id);
  const config = window.ONEWORSHIP_CONFIG || {};
  const status = (message) => { $('status').textContent = message; $('status').classList.toggle('has-message', !!message); };
  if (!config.url?.startsWith('https://') || !config.publishableKey?.startsWith('sb_publishable_') || !window.supabase) {
    $('setup').hidden = false;
    $('login-section').hidden = true;
    status('Conexão ainda não configurada.');
    return;
  }
  const client = window.supabase.createClient(config.url, config.publishableKey);
  let activeMinistry = null;
  const showLoggedOut = () => { document.body.classList.add('auth-mode'); activeMinistry = null; $('members-area').hidden = true; $('login-section').hidden = false; $('dashboard').hidden = true; $('logout').hidden = true; $('access-pill').textContent = 'Acesso protegido'; $('password').value = ''; setView('inicio'); };
  async function showLoggedIn(user) {
    document.body.classList.remove('auth-mode');
    $('login-section').hidden = true;
    $('dashboard').hidden = false; $('logout').hidden = false; $('access-pill').textContent = 'Usuário autenticado';
    $('greeting').textContent = 'Conta: ' + (user.email || 'Usuário autenticado');
    $('ministry').textContent = 'Consultando ministérios...';
    const [profile, memberships] = await Promise.all([
      client.from('perfis').select('nome').eq('id', user.id).maybeSingle(),
      client.from('ministerio_integrantes').select('ministerio_id, permissao, ativo').eq('perfil_id', user.id).eq('ativo', true)
    ]);
    if (profile.error || memberships.error) { status('Login realizado, mas não foi possível consultar o perfil ou os vínculos.'); return; }
    $('greeting').textContent = 'Olá, ' + (profile.data?.nome || user.email || 'integrante') + '!';
    const rows = memberships.data || [];
    if (!rows.length) { $('ministry').textContent = 'Nenhum ministério ativo vinculado a esta conta.'; status('Login realizado.'); return; }
    const ids = rows.map((row) => row.ministerio_id);
    const ministries = await client.from('ministerios').select('id,nome').in('id', ids);
    if (ministries.error) { $('ministry').textContent = 'Não foi possível consultar os ministérios.'; status('Login realizado.'); return; }
    const names = new Map((ministries.data || []).map((m) => [m.id, m.nome]));
    activeMinistry = rows.find((row) => row.permissao === 'administrador')?.ministerio_id || null;
    $('members-area').hidden = !activeMinistry; $('no-member-access').hidden = !!activeMinistry;
    if (activeMinistry) await loadMembers();
    $('ministry').textContent = rows.map((row) => `${names.get(row.ministerio_id) || 'Ministério'} · ${row.permissao}`).join(' | ');
    status('Login realizado.');
  }
  async function loadMembers() {
    if (!activeMinistry) return;
    const result = await client.from('integrantes_cadastro').select('id,nome,email,telefone,funcao').eq('ministerio_id', activeMinistry).order('nome');
    const list = $('member-list'); list.replaceChildren();
    if (result.error) { status('Não foi possível carregar os integrantes. Verifique se executou o SQL de cadastro.'); return; }
    $('member-count').textContent = String((result.data || []).length);
    if (!result.data?.length) { const li = document.createElement('li'); li.textContent = 'Nenhum integrante cadastrado.'; list.append(li); return; }
    for (const member of result.data) {
      const li = document.createElement('li');
      li.textContent = [member.nome, member.funcao, member.email, member.telefone].filter(Boolean).join(' · ');
      list.append(li);
    }
  }
  $('member-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeMinistry) { status('Você não possui permissão de cadastro.'); return; }
    const button = $('member-save'); button.disabled = true;
    const nome = $('member-name').value.trim();
    if (!nome) { status('Informe o nome do integrante.'); button.disabled = false; return; }
    const record = {
      ministerio_id: activeMinistry,
      nome,
      email: $('member-email').value.trim() || null,
      telefone: $('member-phone').value.trim() || null,
      funcao: $('member-role').value.trim() || null
    };
    const result = await client.from('integrantes_cadastro').insert(record);
    if (result.error) status('Não foi possível salvar. Verifique as permissões e os campos.');
    else { $('member-form').reset(); status('Integrante salvo com sucesso.'); await loadMembers(); }
    button.disabled = false;
  });
  function setView(view) {
    $('view-inicio').hidden = view !== 'inicio';
    $('view-integrantes').hidden = view !== 'integrantes';
    $('title').textContent = view === 'integrantes' ? 'Integrantes' : 'Painel';
    document.querySelectorAll('[data-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === view);
    });
  }
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
    if ($('dashboard').hidden) return;
    setView(b.dataset.view);
  }));
  setView('inicio');
  $('login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('login-form').querySelector('button'); button.disabled = true;
    status('Entrando...');
    try {
      const { data, error } = await client.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
      if (error) { status('Não foi possível entrar. Confira e-mail, senha e confirmação da conta.'); return; }
      await showLoggedIn(data.user);
    } catch (_) { status('Falha de conexão. Tente novamente.'); }
    finally { button.disabled = false; }
  });
  $('logout').addEventListener('click', async () => {
    const { error } = await client.auth.signOut();
    if (error) { status('Não foi possível sair. Tente novamente.'); return; }
    showLoggedOut(); status('');
  });
  client.auth.getUser().then(({ data, error }) => {
    if (!error && data.user) showLoggedIn(data.user);
    else { showLoggedOut(); status(''); }
  }).catch(() => { showLoggedOut(); status('Não foi possível verificar a sessão.'); });
})();
