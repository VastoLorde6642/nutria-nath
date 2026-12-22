import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from './config';

const url = SUPABASE_URL.trim();
const key = SUPABASE_KEY.trim();

// Evita publicar por error una clave secreta.
function isSecret(k: string) {
  if (k.startsWith('sb_secret_')) return true;
  try { return JSON.parse(atob(k.split('.')[1])).role === 'service_role'; } catch { return false; }
}
export const secretKey = isSecret(key);
export const supabase = url && key && !secretKey ? createClient(url, key) : null;

export type Table = 'nn_patients' | 'nn_menus' | 'nn_exercises' | 'nn_foods';

export async function list<T>(table: Table): Promise<T[]> {
  const rows: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase!.from(table).select('id,data').order('created_at').order('id').range(from, from + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows.map(r => ({ ...r.data, id: r.id }));
}
export async function save(table: Table, items: { id: string }[]) {
  if (!items.length) return;
  const { error } = await supabase!.from(table).upsert(items.map(i => ({ id: i.id, data: i })));
  if (error) throw error;
}
export async function remove(table: Table, id: string) {
  const { error } = await supabase!.from(table).delete().eq('id', id);
  if (error) throw error;
}
