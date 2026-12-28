function required(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  if (!value) {
    throw new Error(`Переменная окружения ${name} не задана. Скопируй .env.example в .env.local`);
  }
  return value;
}

export const env = {
  API_URL: required('VITE_API_URL'),
  HUB_URL: required('VITE_HUB_URL'),
  IS_DEV: import.meta.env.DEV,
} as const;
