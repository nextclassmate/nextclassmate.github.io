// Neue Lernzettel in wissen/*.md einsetzen: im passenden Bereich vor dem ersten mit höherer Einstiegsklasse
const fs=require('fs'),R='/home/user/nextclassmate.github.io/',N='/home/user/neu/';
const VOR={ 'Frühgeschichte':'athenische-demokratie','Tiere und Pflanzen':'zelle','Deutschland und Europa':'klimazonen-vegetation','Kultur':'aci','Sportarten':'energiebereitstellung'};
const HINTER={ 'geschichte/kreuzzuege':'mittelalter-gesellschaft','geschichte/entdeckungen':'mittelalter-gesellschaft','geschichte/amerikanische-revolution':'absolutismus-aufklaerung'};
const teile=t=>{const o=[];let f=false;for(const l of t.replace(/\s+$/,'').split('\n')){if(/^```/.test(l))f=!f;if(!f&&/^# /.test(l))o.push([]);o[o.length-1].push(l)}return o.map(x=>x.join('\n').trim())};
const g=(t,k)=>(t.match(new RegExp('^'+k+': *(.*)$','m'))||[])[1];
let n=0;
for(const f of fs.readdirSync(N)){const fach=f.slice(0,-3),alt=teile(fs.readFileSync(R+'wissen/'+f,'utf8'));
 for(const t of teile(fs.readFileSync(N+f,'utf8'))){const id=g(t,'id'),b=g(t,'bereich'),v=parseInt(g(t,'stufe'));
  if(alt.some(x=>g(x,'id')===id)){console.log('schon da',fach,id);continue}
  let i;const h=HINTER[fach+'/'+id];
  if(h){i=alt.findIndex(x=>g(x,'id')===h)+1}
  else{const im=alt.map((x,k)=>[x,k]).filter(([x])=>g(x,'bereich')===b);
   if(im.length){const hö=im.find(([x])=>parseInt(g(x,'stufe'))>v);i=hö?hö[1]:im[im.length-1][1]+1}
   else if(VOR[b])i=alt.findIndex(x=>g(x,'id')===VOR[b]);else i=alt.length}
  if(i<0)i=alt.length;alt.splice(i,0,t);n++}
 fs.writeFileSync(R+'wissen/'+f,alt.join('\n\n')+'\n')}
console.log(n,'eingesetzt');
