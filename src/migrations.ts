import type { FitnessData } from './storage';
export const CURRENT_SCHEMA_VERSION = 1;
/** Migração não destrutiva: preserva todas as propriedades legadas e seus valores. */
export function migrateData<T extends FitnessData>(input: T): T & { schemaVersion: number } {
  const version = input.schemaVersion ?? 0;
  if (version > CURRENT_SCHEMA_VERSION) throw new Error('Dados criados por uma versão mais recente do aplicativo');
  if (version < 0 || !Number.isInteger(version)) throw new Error('Versão de dados inválida');
  return { ...input, schemaVersion: CURRENT_SCHEMA_VERSION };
}
