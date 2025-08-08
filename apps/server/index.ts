import 'tsconfig-paths/register';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { getApp } from './src/server';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});
dotenv.config();

const app = getApp();

const PORT = process.env.VITE_SERVER_PORT;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
