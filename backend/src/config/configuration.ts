export interface AppConfig {
  port: number;
  nodeEnv: string;
  corsOrigin: string;
  jwt: {
    secret: string;
    expiresIn: number;
  };
  database: {
    url: string;
  };
}

export default (): AppConfig => ({
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret-please-change',
    expiresIn: parseInt(process.env.JWT_EXPIRES_IN || '3600', 10),
  },
  database: {
    url: process.env.DATABASE_URL || '',
  },
});
