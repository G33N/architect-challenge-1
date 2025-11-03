/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly REACT_APP_AUTH_SERVICE_URL?: string;
  readonly REACT_APP_TASKS_SERVICE_URL?: string;
  readonly REACT_APP_API_GATEWAY_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

