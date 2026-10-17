export type ActionResult = { ok: boolean; message: string; fields?: Record<string, string>; redirectTo?: string };
export class AppError extends Error {
  constructor(public code: 'VALIDATION' | 'FORBIDDEN' | 'CONFLICT' | 'SERVICE', message: string) { super(message); }
}
export function publicError(error: unknown): ActionResult {
  if (error instanceof AppError) return { ok: false, message: error.message };
  const id = crypto.randomUUID();
  console.error('Operasi gagal', { correlationId: id, type: error instanceof Error ? error.name : 'unknown' });
  return { ok: false, message: `Operasi gagal. Coba lagi atau hubungi pengelola. Referensi: ${id}` };
}
