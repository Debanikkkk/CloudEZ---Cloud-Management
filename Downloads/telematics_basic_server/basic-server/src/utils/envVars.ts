
import * as dotenv from 'dotenv';
// import * as doten
// import { env } from 'process';
import process from 'process';
interface EnvVars {
  PORT: number;
  HOST: string
}

const pathExt: string = process.env.NODE_ENV ? '.' + process.env.NODE_ENV : '';
dotenv.config({ path: `.env${pathExt}` });


export const envs: EnvVars={
    HOST:process.env.HOST || 'localhost',
    PORT: parseInt(process.env.PORT || '3000') 
}