import { resolve } from 'path';

export const config = {
  port: Number(process.env.PORT) || 3334,
  defaultEnvFile: '.env',
  getEnvFilePath(filename = '.env') {
    return resolve(process.cwd(), filename);
  },
};
