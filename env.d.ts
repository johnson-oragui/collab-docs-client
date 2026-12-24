declare namespace NodeJS {
  interface ProcessEnv {
    NEXT_PUBLIC_APP_URL: string;
    NEXT_PUBLIC_WS_URL: string;

    API_URL: string;

    AUTH_TOKEN_NAME: string;
    AUTH_REFRESH_TOEN_NAME: string;

    JWT_ISSUER: string;
    JWT_AUDIENCE: string;
  }
}
