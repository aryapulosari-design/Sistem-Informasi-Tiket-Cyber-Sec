/** Preserve credentials except Gmail's presentation spaces in 16-letter App Passwords. */
export function smtpOptions(env) {
  let password=env.EMAIL_PASS;
  if(env.EMAIL_HOST==='smtp.gmail.com' && /^[a-z]{16}$/i.test((password||'').replace(/\s/g,''))) password=password.replace(/\s/g,'');
  return {host:env.EMAIL_HOST,port:Number(env.EMAIL_PORT),secure:Number(env.EMAIL_PORT)===465,
    auth:{user:env.EMAIL_USER,pass:password},connectionTimeout:15000,greetingTimeout:15000,socketTimeout:15000};
}
