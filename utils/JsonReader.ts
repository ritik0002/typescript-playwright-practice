import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function readJson(relativePath: string): Promise<unknown> {
  const filePath = resolve(__dirname, '..', relativePath);
  const contents = await readFile(filePath, 'utf8');
  return JSON.parse(contents);
}
