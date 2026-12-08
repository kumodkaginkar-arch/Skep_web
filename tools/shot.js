const puppeteer=require('puppeteer-core');
(async()=>{
 const [w,h,tag,...fr]=process.argv.slice(2);
 const path=require('path');const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--allow-file-access-from-files']});
 const p=await b.newPage();if(process.env.THEME)await p.evaluateOnNewDocument(t=>localStorage.setItem('skep-theme',t),process.env.THEME);await p.setViewport({width:+w,height:+h});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file:///'+path.resolve(__dirname,'..','index.html').split(path.sep).join('/'),{waitUntil:'networkidle0'});
 const H=await p.evaluate(()=>document.documentElement.scrollHeight);
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth);
 console.log('height',H,'scrollWidth',sw,'errors',errs);
 for(const f of fr){
   const y=f.startsWith('@')?await p.evaluate(s=>{const [sel,off]=s.split(':');return document.querySelector(sel).getBoundingClientRect().top+scrollY+(+off||0)},f.slice(1)):f.endsWith('%')?Math.round(parseFloat(f)/100*(H-+h)):(+f);
   await p.evaluate(y=>{window.scrollTo(0,y)},y);
   if(process.env.HOVER){const [hx,hy]=process.env.HOVER.split(',').map(Number);await p.mouse.move(hx-60,hy,{steps:4});await p.mouse.move(hx,hy,{steps:8})}
   await new Promise(r=>setTimeout(r,1400));
   await p.screenshot({path:`${process.env.OUT||'frames'}/${tag}_${f.replace(/[^a-z0-9]/gi,'_')}.png`});
 }
 await b.close();
})();
