import sharp from 'sharp';
import {AppError} from './errors';

export async function validateEvidence(file:File) {
  const max=5*1024*1024;
  if(file.size<1||file.size>max)throw new AppError('VALIDATION','Gambar harus berukuran 1 byte sampai 5 MiB.');
  const ext=file.name.split('.').at(-1)?.toLowerCase();
  const expected=ext==='jpg'||ext==='jpeg'?'jpeg':ext==='png'?'png':ext==='webp'?'webp':null;
  const bytes=Buffer.from(await file.arrayBuffer());
  const signature=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'png':
    bytes[0]===255&&bytes[1]===216&&bytes[2]===255?'jpeg':
    bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP'?'webp':null;
  if(!expected||signature!==expected||file.type!==`image/${expected}`)throw new AppError('VALIDATION','Ekstensi, tipe, dan isi gambar harus sesuai (JPEG, PNG, WebP).');
  try {
    const image=sharp(bytes,{limitInputPixels:25000000,failOn:'warning'});
    const meta=await image.metadata();
    if(meta.format!==expected||!meta.width||!meta.height||meta.width*meta.height>25000000||(meta.pages||1)>1)throw new Error('INVALID_IMAGE');
    // Re-encoding forces full decoding, drops metadata and removes trailing payloads.
    const cleaned=await image.toFormat(expected).toBuffer();
    if(cleaned.length>max)throw new Error('IMAGE_TOO_LARGE');
    return {bytes:cleaned,mime:`image/${expected}`,width:meta.width,height:meta.height};
  }catch {throw new AppError('VALIDATION','Gambar rusak, animasi, atau dimensi melebihi 25 megapiksel.');}
}
