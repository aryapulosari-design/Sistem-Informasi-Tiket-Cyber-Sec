'use client';
export default function GlobalError({retry}:{error:unknown;retry:()=>void}) {
  return <html lang="id"><body style={{fontFamily:'sans-serif',margin:'3rem auto',padding:'1rem',maxWidth:'40rem'}}><h1>Layanan belum dapat dimuat</h1><p>Periksa koneksi dan coba kembali setelah beberapa saat.</p><button onClick={()=>retry()}>Coba lagi</button></body></html>;
}
