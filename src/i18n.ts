import type { Language } from '../shared/types';

export const translations = {
  en: {
    brandSubtitle: 'Offline launcher',
    nav: {
      home: 'Home',
      instances: 'Instances',
      mods: 'Mods',
      resourcepacks: 'Resource Packs',
      shaders: 'Shaders',
      servers: 'Servers',
      friends: 'Friends',
      settings: 'Settings',
    },
    play: 'Play',
    stop: 'Stop Game',
    playing: 'Running',
    ready: 'Ready',
    offlineMode: 'Offline Mode • No Microsoft Account',
    resources: 'Resources',
    prepare: 'Prepare',
    preparing: 'Preparing...',
    prepared: 'Prepared',
    chooseJar: 'Choose jar…',
    scanLaunchers: 'Auto-detect',
    console: 'Console',
    account: 'Account',
    username: 'Offline Username',
    save: 'Save',
    cancel: 'Cancel',
    createInstance: 'New Instance',
    noAccountNotice:
      'Plays completely offline under your own name. No Microsoft sign-in required.',
  },
  ru: {
    brandSubtitle: 'Офлайн-лаунчер',
    nav: {
      home: 'Главная',
      instances: 'Сборки',
      mods: 'Моды',
      resourcepacks: 'Ресурспаки',
      shaders: 'Шейдеры',
      servers: 'Серверы',
      friends: 'Друзья',
      settings: 'Настройки',
    },
    play: 'Играть',
    stop: 'Остановить',
    playing: 'Запущено',
    ready: 'Готово',
    offlineMode: 'Офлайн-режим • Без аккаунта Microsoft',
    resources: 'Ресурсы',
    prepare: 'Подготовить',
    preparing: 'Подготовка...',
    prepared: 'Подготовлено',
    chooseJar: 'Выбрать jar…',
    scanLaunchers: 'Автопоиск',
    console: 'Консоль',
    account: 'Аккаунт',
    username: 'Офлайн-никнейм',
    save: 'Сохранить',
    cancel: 'Отмена',
    createInstance: 'Новая сборка',
    noAccountNotice:
      'Играет полностью офлайн под вашим именем. Вход в Microsoft не требуется.',
  },
} as const;

export function t(lang: Language) {
  return translations[lang] ?? translations.en;
}
