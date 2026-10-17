export function applicationOrigin(env: Record<string,string|undefined>) {
  const url=new URL(env.APP_URL || 'http://localhost:3000');
  const local=['localhost','127.0.0.1'].includes(url.hostname);
  if(url.username || url.password || (url.protocol!=='https:' && !(local && url.protocol==='http:'))) throw new Error('APP_URL harus origin aplikasi HTTPS atau localhost.');
  if(env.NODE_ENV==='production' && !local && url.protocol!=='https:') throw new Error('APP_URL produksi wajib HTTPS.');
  return url.origin;
}
export function roleHome(role: string) {
  return role==='admin'?'/admin/dashboard':role==='tim_it'?'/it/dashboard':'/lapor/dashboard';
}
export function safeAuthNext(value: string | null) {
  return value==='/auth/set-password'?value:'/lapor/dashboard';
}
