'use client';
export default function GlobalError({reset}:{error:Error&{digest?:string};reset:()=>void}) {
  return <html lang="id"><body style={{fontFamily:'sans-serif',margin:'3rem auto',padding:'1rem',maxWidth:'40rem'}}><h1>Layanan belum dapat dimuat</h1><p>Periksa koneksi dan coba kembali setelah beberapa saat.</p><button onClick={reset}>Coba lagi</button></body></html>;
}
