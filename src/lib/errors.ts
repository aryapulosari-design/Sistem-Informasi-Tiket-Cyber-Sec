export type ActionResult = { ok: boolean; message: string; fields?: Record<string, string>; redirectTo?: string };
export class AppError extends Error {
  constructor(public code: 'VALIDATION' | 'FORBIDDEN' | 'CONFLICT' | 'SERVICE', message: string) { super(message); }
}
export async function publicError(error: unknown): Promise<ActionResult> {
  if (error instanceof AppError && error.code!=='SERVICE') return { ok: false, message: error.message };
  let id=crypto.randomUUID();
  try{const {headers}=await import('next/headers');const value=(await headers()).get('x-correlation-id');if(value&&/^[a-f0-9-]{36}$/i.test(value))id=value as typeof id;}catch{/* CLI or unavailable request context. */}
  console.error('Operasi gagal', { correlationId: id, type: error instanceof Error ? error.name : 'unknown' });
  return { ok: false, message: `${error instanceof AppError?error.message:'Operasi gagal. Coba lagi atau hubungi pengelola.'} Referensi: ${id}` };
}
