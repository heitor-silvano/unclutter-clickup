(() => {
  const FEATURES = [
    {
      key: 'hideAi',
      className: 'cu-unclutter-hide-ai',
      label: 'Esconder AI / Brain²',
      description: 'Oculta botões e prompts do ClickUp Brain²',
      defaultValue: true,
    },
    {
      key: 'cleanSidebar',
      className: 'cu-unclutter-clean-sidebar',
      label: 'Limpar Sidebar',
      description: 'Oculta itens extras, upsells e badges laterais',
      defaultValue: true,
    },
    {
      key: 'cleanTopbar',
      className: 'cu-unclutter-clean-topbar',
      label: 'Limpar Topbar',
      description: 'Oculta botões pouco usados do cabeçalho',
      defaultValue: true,
    },
    {
      key: 'cleanTaskView',
      className: 'cu-unclutter-clean-task',
      label: 'Limpar Task View',
      description: 'Simplifica o modal/página de tarefa',
      defaultValue: true,
    },
    {
      key: 'disableTaskEsc',
      className: 'cu-unclutter-disable-task-esc',
      label: 'Bloquear Esc na Tarefa',
      description: 'Impede que a tecla Esc feche a tela de tarefa',
      defaultValue: true,
    },
    {
      key: 'cleanViews',
      className: 'cu-unclutter-clean-views',
      label: 'Limpar List / Board',
      description: 'Limpa botões extras nas visualizações',
      defaultValue: true,
    },
    {
      key: 'compactLayout',
      className: 'cu-unclutter-compact',
      label: 'Layout Compacto',
      description: 'Ajusta espaçamentos e oculta widgets flutuantes',
      defaultValue: true,
    },
  ];

  const DEFAULT_SETTINGS = {
    masterEnabled: true,
    shortcutEnabled: true,
    language: 'pt',
  };

  for (const feature of FEATURES) {
    DEFAULT_SETTINGS[feature.key] = feature.defaultValue;
  }

  globalThis.CU_UNCLUTTER_CONFIG = {
    MASTER_CLASS: 'cu-unclutter-enabled',
    HIDDEN_ATTR: 'data-cu-unclutter-hidden',
    FEATURES,
    DEFAULT_SETTINGS,
  };
})();
