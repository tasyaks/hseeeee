/* =====================================================================
   pages.js: shell, grafik, dan semua halaman
   ===================================================================== */
let page='dash',prm=null,tmpFoto=[];
const isA=()=>me.k==='admin',isP=()=>me.k==='pekerja',isT=()=>me.k==='tamu';
const isPg=()=>me.role==='Pengawas Lapangan';
const myRegu=()=>me.regus||[];
const scope=()=>isP()?WPS.filter(w=>myRegu().includes(w.regu)):WPS;
const camAll=()=>CAMS.filter(c=>isA()||(isP()&&myRegu().includes(c.regu))||(isT()&&c.pub));
const rName=x=>x.regu&&RG(x.regu)?RG(x.regu).nama:(CM(x.cam)?CM(x.cam).loc:'-');

/* ---------- UI kecil ---------- */
function toast(m,label,fn){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>`+(label?`<button id="tb1">${esc(label)}</button>`:'');t.className='show';if(label)$('#tb1').onclick=()=>{t.className='';fn()};clearTimeout(toast.t);toast.t=setTimeout(()=>{t.className=''},6500)}
function ask(m,yes){const d=$('#dlg');d.className='';d.dataset.tk='';d.innerHTML=`<p>${esc(m)}</p><div class="rt"><button class="btn" onclick="$('#dlg').close()">Batal</button><button class="btn p" id="yy">Ya</button></div>`;$('#yy').onclick=()=>{d.close();yes()};if(!d.open)d.showModal()}
function pager(cur,pages,v,fn){if(pages<=1)return '';let b=`<button onclick="${v}=Math.max(1,${cur}-1);${fn}">‹</button>`;for(let i=1;i<=pages;i++)b+=`<button class="${i===cur?'on':''}" onclick="${v}=${i};${fn}">${i}</button>`;return `<div class="pg">${b}<button onclick="${v}=Math.min(${pages},${cur}+1);${fn}">›</button></div>`}
const steps=(L,c)=>`<ol class="stp">${L.map((x,i)=>`<li class="${i<c?'done':i===c?'on':''}">${i+1}. ${x}</li>`).join('')}</ol>`;
const kpi=(l,v,sub,c,ic)=>`<div class="card sc"><div><small>${l}</small><b style="color:${c||'inherit'}">${v}</b>${sub?`<small>${sub}</small>`:''}</div>${ic?`<div class="ib" style="background:${c}1f;color:${c}">${ico(ic,21)}</div>`:''}</div>`;
const pills=(cur,opts,fn)=>`<div class="seg">${opts.map(([k,l])=>`<button class="${cur===k?'on':''}" onclick="${fn}('${k}')">${l}</button>`).join('')}</div>`;
function fotoPick(inp,box){[...inp.files].forEach(f=>{const r=new FileReader();r.onload=()=>{tmpFoto.push(r.result);drawFoto(box)};r.readAsDataURL(f)});inp.value=''}
function fotoCam(cam,box){tmpFoto.push({cam,s:Date.now()%99991,v:null});drawFoto(box)}
function drawFoto(box){const b=$('#'+box);if(b){b.innerHTML=tmpFoto.map(fotoHtml).join('');mountSnaps(b)}}
function dlCsv(name,rows){const s=rows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(';')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+s],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}

/* ---------- Grafik (SVG sederhana) ---------- */
function niceMax(v){if(v<=4)return 4;const p=Math.pow(10,Math.floor(Math.log10(v)));return [1,2,2.5,5,10].find(x=>x*p>=v)*p}
const legend=L=>`<div class="lgd2">${L.map(([n,c])=>`<span><em style="background:${c}"></em>${esc(n)}</span>`).join('')}</div>`;
function grid(W,pl,pt,ih,nm){let g='';for(let k=0;k<=4;k++){const y=pt+ih-ih*k/4;g+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--bd)" ${k?'stroke-dasharray="3 3"':''}/><text x="${pl-5}" y="${y+3}" text-anchor="end" class="ax">${+(nm*k/4).toFixed(1)}</text>`}return g}
function vbars(labels,series,o={}){const W=o.w||640,H=o.h||210,pl=30,pb=22,pt=12,n=labels.length,ih=H-pb-pt;
 const tot=labels.map((_,i)=>series.reduce((a,s)=>a+(s.v[i]||0),0)),nm=niceMax(Math.max(1,...tot)),bw=(W-pl-6)/Math.max(1,n),ev=Math.ceil(n/(o.lab||12));let g=grid(W,pl,pt,ih,nm);
 labels.forEach((l,i)=>{let y=pt+ih;series.forEach(s=>{const v=s.v[i]||0,hh=ih*v/nm;if(hh>0){g+=`<rect x="${(pl+i*bw+bw*.16).toFixed(1)}" y="${(y-hh).toFixed(1)}" width="${(bw*.68).toFixed(1)}" height="${hh.toFixed(1)}" fill="${o.cols?o.cols[i]:s.c}" rx="2"><title>${esc(l)} · ${esc(s.n)}: ${v}</title></rect>`;y-=hh}});
  if(o.val&&tot[i])g+=`<text x="${(pl+i*bw+bw/2).toFixed(1)}" y="${(y-4).toFixed(1)}" text-anchor="middle" class="ax b">${tot[i]}</text>`;
  if(i%ev===0)g+=`<text x="${(pl+i*bw+bw/2).toFixed(1)}" y="${H-6}" text-anchor="middle" class="ax">${esc(l)}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>${series.length>1?legend(series.map(s=>[s.n,s.c])):''}`}
function lineCh(labels,vals,o={}){const W=o.w||640,H=o.h||210,pl=30,pb=22,pt=14,ih=H-pb-pt,n=labels.length,nm=niceMax(Math.max(1,...vals)),c=o.c||'#2563eb';
 const P=vals.map((v,i)=>[pl+14+(W-pl-28)*(n>1?i/(n-1):.5),pt+ih-ih*v/nm]);let g=grid(W,pl,pt,ih,nm);
 const d=P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
 g+=`<path d="M${d} L${P[n-1][0].toFixed(1)} ${pt+ih} L${P[0][0].toFixed(1)} ${pt+ih}Z" fill="${c}" opacity=".1"/><path d="M${d}" fill="none" stroke="${c}" stroke-width="2.5"/>`;
 P.forEach((p,i)=>{g+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="${c}"><title>${esc(labels[i])}: ${vals[i]}</title></circle><text x="${p[0].toFixed(1)}" y="${H-6}" text-anchor="middle" class="ax">${esc(labels[i])}</text><text x="${p[0].toFixed(1)}" y="${(p[1]-8).toFixed(1)}" text-anchor="middle" class="ax b">${vals[i]}</text>`});
 return `<svg viewBox="0 0 ${W} ${H}" class="chart">${g}</svg>`}
function hbars(items,o={}){const mx=o.max||Math.max(1,...items.map(i=>i[1]));return `<div class="hb">${items.map(([l,v,c,sub])=>`<div class="hbr"><span title="${esc(l)}">${esc(l)}${sub?`<small>${esc(sub)}</small>`:''}</span><div class="hbt"><i style="width:${(v/mx*100).toFixed(1)}%;background:${c||'var(--pri)'}"></i></div><b>${o.fmt?o.fmt(v):v}</b></div>`).join('')||'<p class="note">Belum ada data.</p>'}</div>`}
function donutSvg(items,label,size){const tot=items.reduce((a,b)=>a+b[1],0);let off=25;size=size||150;
 const seg=items.map(([l,v,c])=>{const p=tot?v/tot*100:0;const r=`<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${off}"><title>${esc(l)}: ${v}</title></circle>`;off-=p;return r}).join('');
 return `<svg viewBox="0 0 42 42" width="${size}" height="${size}"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--bd)" stroke-width="5"/>${seg}<text x="21" y="21.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor">${tot}</text><text x="21" y="26" text-anchor="middle" font-size="2.8" fill="var(--mut)">${label}</text></svg>`}
const donutRow=(items,label)=>`<div class="dnrow">${donutSvg(items,label)}<div class="lgd">${items.map(i=>`<span><em style="background:${i[2]}"></em>${esc(i[0])}<b>${i[1]}</b></span>`).join('')}</div></div>`;
function heatmap(rl,cl,val){let mx=1;rl.forEach((_,r)=>cl.forEach((_,c)=>{mx=Math.max(mx,val(r,c))}));
 return `<div class="hm" style="grid-template-columns:30px repeat(${cl.length},1fr)"><span></span>${cl.map(c=>`<small>${c}</small>`).join('')}${rl.map((x,r)=>`<small>${x}</small>${cl.map((y,c)=>{const v=val(r,c);return `<i title="${x} ${y}.00 · ${v} pelanggaran" style="background:${v?`rgba(239,68,68,${(.15+v/mx*.85).toFixed(2)})`:'var(--hd)'}"></i>`}).join('')}`).join('')}</div>`}
const pyramid=L=>`<div class="pyr">${L.map(([n,v,c],i)=>`<div style="width:${36+i*16}%;background:${c}"><b>${v}</b></div><small>${n}</small>`).join('')}</div>`;

/* ---------- Periode & agregasi ---------- */
function rangeOf(p){const d=new Date(DAY0);
 if(p==='hari')return [DAY0,DAY0+864e5];
 if(p==='minggu'){const dw=(d.getDay()+6)%7;return [DAY0-dw*864e5,DAY0+864e5]}
 if(p==='bulan')return [new Date(d.getFullYear(),d.getMonth(),1).getTime(),DAY0+864e5];
 if(p==='lalu')return [new Date(d.getFullYear(),d.getMonth()-1,1).getTime(),new Date(d.getFullYear(),d.getMonth(),1).getTime()];
 const n=+p||30;return [DAY0-(n-1)*864e5,DAY0+864e5]}
const PLBL={hari:'Hari ini',minggu:'Minggu ini',bulan:'Bulan ini',lalu:'Bulan lalu','30':'30 hari','60':'60 hari'};
const inR=(ms,r)=>ms>=r[0]&&ms<r[1];
function kegAll(){return KEG.concat(WPS.filter(w=>w.dt===TI&&w.startAt).map(w=>{const c=camOfRegu(w.regu);return {key:w.id,d:TI,ms:w.startAt,regu:w.regu,up:w.up,bid:w.bid,cam:c.id,on:c.reg==='Produksi'&&!c.fault,why:c.fault||(c.reg!=='Produksi'?'CCTV tidak diaktifkan':null)}}))}
function rapor(r){const K=kegAll().filter(k=>inR(k.ms,r)),T=TIK.filter(t=>isConf(t)&&inR(t.t,r));
 return REGU.map(g=>{const kk=K.filter(k=>k.regu===g.id),tt=T.filter(t=>t.regu===g.id),vk=new Set(tt.map(t=>t.kg).filter(Boolean)).size;
  const on=kk.filter(k=>k.on).length;return {g,keg:kk.length,on,pel:tt.length,kep:on?Math.max(0,Math.round((on-Math.min(vk,on))/on*100)):null}})}
function troubles(){return WPS.filter(w=>w.dt===TI&&(w.st==='Berlangsung'||w.st==='SWA Aktif')).map(w=>{const c=camOfRegu(w.regu);if(camOn(c))return null;const age=(Date.now()-w.startAt)/1000;return {w,c,age,late:age>600,why:c.fault||(c.reg!=='Produksi'?'Kamera belum produksi':'Kamera belum menyala')}}).filter(Boolean)}
function sugSev(t){if(t.jenis==='Petugas Jatuh')return ['Fatal','petugas jatuh / tak sadar'];const w=t.wp?WPid(t.wp):null;
 const prev=t.wp?TIK.filter(x=>x.wp===t.wp&&x!==t&&isConf(x)).length:0;
 if(prev>=2)return ['Berat','bandel: ≥ 3× pelanggaran dalam satu WP'];
 if(t.jenis==='No Body Harness')return ['Berat','bekerja di ketinggian tanpa body harness'];
 if(t.jenis==='No Helmet'&&w&&aturan(w).ket)return ['Berat','tanpa helm saat bekerja di ketinggian'];
 return ['Ringan','APD kurang sesaat']}
function clearViol(id){const c=CM(id);if(!c)return;const sw=SWAS.find(s=>s.cam===c.id&&(s.step==='terbit'||s.step==='dihentikan'));const o=TIK.find(t=>t.cam===c.id&&!t.hist&&(t.status==='baru'||(t.status==='teguran'&&t.r!==2)));c.viol=sw?sw.jenis:o?o.jenis:null}

/* ---------- Login & shell ---------- */
const MENU={
 admin:['Monitoring',['dash','Dashboard','dash'],['cctv','Monitoring CCTV','cctv'],['peta','Peta Intensitas','map'],'Operasional',['wp','Pekerjaan (WP)','wp'],['tik','Tiket Deteksi AI','tik'],['swa','Stop Work Authority','swa'],['piket','Jadwal Piket','cal'],['reg','Register CCTV','list'],'Laporan',['lap','Laporan & Rekap','lap'],'Pengaturan',['usr','User','user'],['md','Master Data','data']],
 pekerja:[['dash','Dashboard','dash'],['wp','Pekerjaan (WP)','wp'],['swa','Stop Work Authority','swa'],['cctv','Monitoring CCTV','cctv'],['peta','Peta Intensitas','map']],
 tamu:[['dash','Dashboard','dash'],['cctv','Monitoring CCTV','cctv'],['peta','Peta Intensitas','map']]};
const PARENT={wpd:'wp',swaf:'swa'};
const TITLES={dash:'Dashboard',cctv:'Monitoring CCTV',peta:'Peta Intensitas Pekerjaan',wp:'Pekerjaan (Working Permit)',wpd:'Detail Pekerjaan',tik:'Tiket Deteksi AI',swa:'Stop Work Authority (SWA)',swaf:'Terbitkan SWA',piket:'Jadwal Piket HCC',reg:'Register CCTV',lap:'Laporan & Rekap',usr:'Manajemen User',md:'Master Data'};
const allowed=p=>MENU[me.k].some(m=>Array.isArray(m)&&m[0]===(PARENT[p]||p))&&!(p==='swaf'&&!isA());
function loginPage(){
 $('#root').innerHTML=`<div class="lg"><div class="lgl"><img class="plnlogo" src="img/logo-pln.png" alt="PLN" style="height:96px"><div><h2>Sistem Monitoring dan<br>Pengawasan Pekerjaan<br>Berbasis CCTV Online</h2><p>HSSE Control Center · terintegrasi Inspekta & OMS · deteksi AI</p></div>
 <div class="lgs">${[['cctv','CCTV & bodycam','Multi-merek dalam satu layar'],['cpu','Tiket AI','Pelanggaran APD jadi tiket berbukti'],['radio','Teguran radio','Operator langsung bicara ke regu'],['swa','Stop Work Authority','Severity & batas respons']].map(x=>`<div>${ico(x[0],18)}<b>${x[1]}</b><small>${x[2]}</small></div>`).join('')}</div>
 <div class="lgf">${ico('shield',24)}<span>Keselamatan Kerja<br><b>Prioritas Kita</b></span></div></div>
 <div class="lgr"><div class="lbox"><h2>Selamat Datang</h2><p class="note">Silakan masuk untuk melanjutkan</p>
 <div class="fi">${ico('user1',16)}<input id="lu" placeholder="Username" autocomplete="username" onkeydown="if(event.key==='Enter')doLogin()"></div>
 <div class="fi">${ico('lock',16)}<input id="lp" type="password" placeholder="Password" autocomplete="current-password" onkeydown="if(event.key==='Enter')doLogin()"></div>
 <label class="rem"><input type="checkbox" checked> Ingat saya</label><div id="le" class="err"></div>
 <button class="btn p wide" onclick="doLogin()">Login</button>
 <p style="text-align:center"><a class="lnk" onclick="toast('Hubungi Admin untuk mereset password.')">Lupa password?</a></p>
 <div class="demo"><small>Akun demo, klik untuk mengisi:</small>${USERS.filter(u=>u.aktif).map((u,i)=>`<button class="chip" onclick="quick(${USERS.indexOf(u)})">${esc(u.role)}</button>`).join('')}</div></div></div></div>`}
function quick(i){const x=USERS[i];$('#lu').value=x.user;$('#lp').value=x.pass}
function doLogin(){const u=$('#lu').value.trim(),p=$('#lp').value;const x=USERS.find(a=>a.user===u&&a.pass===p&&a.aktif);
 if(!x){$('#le').textContent='Username atau password salah, atau akun nonaktif.';return}
 me=Object.assign({k:x.akses},x);page='dash';prm=null;shell()}
function logout(){me=null;cv=[];loginPage()}
function go(p,a){page=p;prm=a===undefined?null:a;tmpFoto=[];if(p==='cctv'&&typeof a==='number'){selCam=a;cMode='list';prm=null}const d=$('#dlg');if(d.open)d.close();window.scrollTo(0,0);shell()}
function actCount(){if(isT())return 0;let n=scope().filter(needMe).length;if(isA())n+=TIK.filter(t=>!t.hist&&(t.status==='baru'||(t.status==='teguran'&&t.r!==1))).length+troubles().filter(x=>x.late).length;return n}
function updBell(){const b=$('#bellc');if(!b||!me)return;const n=actCount();b.textContent=n;b.style.display=n?'':'none'}
function shell(){
 const items=MENU[me.k].map(m=>typeof m==='string'?`<h6>${m}</h6>`:`<button class="${(PARENT[page]||page)===m[0]?'on':''}" onclick="go('${m[0]}')">${ico(m[2],17)}${m[1]}</button>`).join('');
 const od=onDuty();
 $('#root').innerHTML=`<div id="app"><aside class="sb"><div class="lgo"><img class="plnlogo" src="img/logo-pln.png" alt="PLN" style="height:64px"><span>HSSE Control Center<br><small>Monitoring CCTV Online</small></span></div><nav class="nv">${items}</nav><div class="sf"><div class="av">${esc(me.nama[0])}</div><div><b>${esc(me.nama)}</b><small>${esc(me.role)}</small></div></div></aside>
 <div class="mn"><div class="tb"><h1 id="ttl"></h1>${isA()?`<div class="pk" title="Operator piket saat ini">${ico('radio',14)}<div><small>Piket ${SH[od.c][0]} · ${SH[od.c][1]} WIB</small><b>${esc(od.names.join(', ')||'-')}</b></div></div>`:''}<div class="clk"><b id="clk"></b><small>${HARI[NOW.getDay()]}, ${NOW.getDate()} ${BULAN[NOW.getMonth()]} ${NOW.getFullYear()}</small></div><button class="ib0" title="Perlu aksi" onclick="go(isA()?'tik':'wp')">${ico('bell',20)}<em id="bellc"></em></button><div class="av">${esc(me.nama[0])}</div><button class="ib0" title="Keluar" onclick="logout()">${ico('logout',19)}</button></div><div class="ct" id="view"></div></div></div>`;
 rv()}
const VIEWS={},AFTER={};
function rv(){if(!allowed(page))page='dash';$('#ttl').textContent=TITLES[page];$('#view').innerHTML=VIEWS[page]();mountCams();if(AFTER[page])AFTER[page]();updBell();tick()}
function refresh(){if(!me)return;const d=$('#dlg'),tk=d.open&&d.dataset.tk;rv();if(tk)tkOpen(tk)}
$('#dlg').addEventListener('close',()=>{const d=$('#dlg');d.dataset.tk='';d.className=''});
window.addEventListener('afterprint',()=>document.body.classList.remove('pr'));

/* ---------- Perlu aksi ---------- */
function needMe(w){if(w.dt!==TI)return false;const s=w.swa?SWAno(w.swa):null;
 if(isP()){if(w.st==='Direncanakan')return true;if(w.st==='Persiapan')return isPg();if(w.camReq)return true;if(s&&s.step==='terbit')return true;if(s&&s.step==='dihentikan')return isPg();return TIK.some(t=>t.wp===w.id&&t.status==='teguran'&&t.r===1)}
 if(isA())return (w.st==='Berlangsung'&&w.camOk==null&&camOn(camOfRegu(w.regu)))||(!!s&&(s.step==='verifikasi'||s.step==='terbit'));return false}

/* ---------- Dashboard ---------- */
const feedItem=t=>`<button class="feed" onclick="tkOpen('${t.id}')">${snapHtml(t.cam,t.jenis,t.seed,'th')}<div><b>${esc(t.jenis)}</b> ${tkPill(t)}<small>${esc(CM(t.cam).code)} · ${esc(rName(t))}</small><small>${esc(JNS[t.jenis])}</small></div><span class="tm">${hm(t.t)}</span></button>`;
function wall(cams,n){const L=cams.slice().sort((a,b)=>camOn(b)-camOn(a)).slice(0,n);return `<div class="camgrid">${L.map(c=>`<div><div class="camslot" data-cam="${c.id}"></div><div class="cap"><div><b>${c.code}</b><small>${esc(c.regu?RG(c.regu).nama:c.loc)} · ${c.up.slice(4)}</small></div>${camPill(c)}</div></div>`).join('')||'<p class="note">Belum ada kamera.</p>'}</div>`}
VIEWS.dash=function(){
 if(isT())return dashTamu();if(isP())return dashP();
 const act=WPS.filter(w=>w.dt===TI&&(w.st==='Berlangsung'||w.st==='SWA Aktif')),camsP=CAMS.filter(c=>c.reg==='Produksi'),on=CAMS.filter(camOn),actOn=act.filter(w=>camOn(camOfRegu(w.regu)));
 const T=TIK.filter(t=>t.t>=DAY0),wait=T.filter(t=>t.status==='baru'),R=T.filter(t=>t.resp!=null),sla=R.length?Math.round(R.filter(t=>t.resp<=SEV[t.sev||'Ringan'].lim).length/R.length*100):100;
 const rg=new Set(WPS.filter(w=>w.dt===TI&&w.startAt).map(w=>w.regu)),bad=new Set(T.filter(isConf).map(t=>t.regu)),kep=rg.size?Math.round([...rg].filter(r=>!bad.has(r)).length/rg.size*100):100;
 const SA=SWAS.filter(s=>s.step!=='dicabut'),mr=rangeOf('bulan'),TM=TIK.filter(t=>isConf(t)&&inR(t.t,mr));
 const r28=rangeOf('28'),T28=TIK.filter(t=>isConf(t)&&inR(t.t,r28)),HR=[8,9,10,11,12,13,14,15,16],DW=[1,2,3,4,5,6,0];
 const hd=Math.floor((Date.now()-INS.last)/864e5);
 const upR=UPN.map(u=>{const x=rapor(mr).filter(y=>y.g.up===u&&y.on);const k=x.reduce((a,y)=>a+y.on,0),v=x.reduce((a,y)=>a+(y.on*y.kep/100),0);return [u.slice(4),k?Math.round(v/k*100):0]}).sort((a,b)=>b[1]-a[1]);
 return `<div class="stats s6">${kpi('Pekerjaan berlangsung',act.length,`<b class="${actOn.length===act.length?'okc':'bdc'}">${actOn.length} dengan CCTV ON</b> · SOP: pekerjaan = CCTV ON`,'#2563eb','wp')}${kpi('Coverage CCTV',(camsP.length?Math.round(on.length/camsP.length*100):0)+'%',on.length+' / '+camsP.length+' kamera produksi online','#7c3aed','cctv')}${kpi('Kepatuhan tim',kep+'%','tim tanpa pelanggaran hari ini','#16a34a','shield')}${kpi('SLA respons',sla+'%','tiket direspons dalam batas severity','#0891b2','alert')}${kpi('Tiket AI hari ini',T.length,`<b class="${wait.length?'bdc':''}">${wait.length} menunggu validasi</b>`,'#ea580c','tik')}${kpi('SWA aktif',SA.length,SA.filter(s=>s.esk).length+' eskalasi','#dc2626','swa')}</div>
 <div class="g2" style="margin-top:14px"><div class="card"><div class="ch"><h3>Wall CCTV · real time</h3><a onclick="go('cctv')">Buka Monitoring</a></div>${wall(CAMS.filter(c=>c.reg==='Produksi'),6)}</div>
 <div class="card"><div class="ch"><h3>Deteksi AI & notifikasi</h3><a onclick="go('tik')">Lihat semua</a></div><div class="feedl">${T.slice(0,7).map(feedItem).join('')||'<p class="note">Belum ada deteksi hari ini.</p>'}</div></div></div>
 <div class="g3" style="margin-top:14px"><div class="card"><div class="ch"><h3>Piramida keselamatan</h3><small>bulan ini</small></div>${pyramid([['Fatality',INS.fatal,'#b91c1c'],['Kecelakaan (LTI)',INS.lti,'#ea580c'],['P3K / minor',INS.p3k,'#f59e0b'],['Near miss',INS.nm,'#facc15'],['Unsafe act / condition (AI)',TM.length,'#22c55e']])}<p class="note" style="text-align:center">Hari tanpa kecelakaan: <b>${hd}</b> · rasio Heinrich 1 : 29 : 300</p></div>
 <div class="card"><div class="ch"><h3>Distribusi severity</h3><small>bulan ini</small></div>${donutRow([['Ringan',TM.filter(t=>t.sev==='Ringan').length,'#f59e0b'],['Berat',TM.filter(t=>t.sev==='Berat').length,'#ef4444'],['Fatal',TM.filter(t=>t.sev==='Fatal').length,'#7f1d1d']],'Pelanggaran')}</div>
 <div class="card"><div class="ch"><h3>Heatmap jam rawan</h3><small>28 hari</small></div>${heatmap(DW.map(d=>HARI[d]),HR.map(h=>pad(h)),(r,c)=>T28.filter(t=>{const d=new Date(t.t);return d.getDay()===DW[r]&&d.getHours()===HR[c]}).length)}</div></div>
 <div class="g3" style="margin-top:14px"><div class="card"><div class="ch"><h3>Pelanggaran APD hari ini</h3></div>${hbars(JAPD.map(j=>[j,T.filter(t=>isConf(t)&&t.jenis===j).length,JC[j]]))}<p class="note">Total deteksi hari ini ${T.length} · ditolak ${T.filter(t=>t.status==='ditolak').length}</p></div>
 <div class="card"><div class="ch"><h3>Kepatuhan per UP3</h3><small>bulan ini</small></div>${hbars(upR.map(x=>[x[0],x[1],x[1]>=90?'#16a34a':x[1]>=80?'#f59e0b':'#ef4444']),{max:100,fmt:v=>v+'%'})}</div>
 <div class="card"><div class="ch"><h3>Notifikasi WA</h3><small>grup HCC & manajemen</small></div><div class="wal">${NOTIF.slice(0,5).map(n=>`<div><small>${hm(n.t)} · ${esc(n.to)}</small>${esc(n.msg)}</div>`).join('')||'<p class="note">Belum ada notifikasi.</p>'}</div></div></div>`};
function dashP(){const S=scope().filter(w=>w.dt===TI),need=S.filter(needMe),T=TIK.filter(t=>t.t>=DAY0&&myRegu().includes(t.regu)),SA=SWAS.filter(s=>myRegu().includes(s.regu)&&s.step!=='dicabut');
 return `<div class="stats">${kpi('Pekerjaan hari ini',S.length,S.filter(w=>w.st==='Berlangsung').length+' berlangsung','#2563eb','wp')}${kpi('Perlu aksi Anda',need.length,'persiapan, briefing, SWA, teguran','#ea580c','bell')}${kpi('Temuan AI hari ini',T.filter(isConf).length,'pada regu Anda','#f59e0b','tik')}${kpi('SWA aktif',SA.length,'regu Anda','#dc2626','swa')}</div>
 <div class="g2" style="margin-top:14px"><div class="card"><div class="ch"><h3>CCTV regu Anda</h3><a onclick="go('cctv')">Lihat semua</a></div>${wall(camAll(),2)}</div>
 <div class="card"><div class="ch"><h3>Temuan AI pada regu Anda</h3></div><div class="feedl">${T.slice(0,6).map(feedItem).join('')||'<p class="note">Tidak ada temuan hari ini. Pertahankan!</p>'}</div></div></div>
 <div class="card" style="margin-top:14px"><div class="ch"><h3>Pekerjaan regu Anda hari ini</h3><a onclick="go('wp')">Lihat semua</a></div><div class="tw"><table><thead><tr><th>No. WP</th><th>Regu</th><th>Lokasi</th><th>Pekerjaan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${S.map(w=>`<tr><td><b>${w.id}</b>${needMe(w)?'<small class="act">Perlu aksi Anda</small>':''}</td><td>${esc(RG(w.regu).nama)}</td><td>${w.up}<small>${esc(w.lok)}</small></td><td>${esc(w.u)}</td><td>${stp(w)}</td><td><button class="btn p sm" onclick="go('wpd','${w.id}')">Buka</button></td></tr>`).join('')||'<tr><td colspan="6">Tidak ada pekerjaan hari ini.</td></tr>'}</tbody></table></div></div>`}
function dashTamu(){const act=WPS.filter(w=>w.dt===TI&&(w.st==='Berlangsung'||w.st==='SWA Aktif'));
 return `<div class="stats">${kpi('Pekerjaan berlangsung',act.length,'seluruh UP3','#2563eb','wp')}${kpi('CCTV online',CAMS.filter(camOn).length,'dari '+CAMS.filter(c=>c.reg==='Produksi').length+' kamera produksi','#16a34a','cctv')}${kpi('Hari tanpa kecelakaan',Math.floor((Date.now()-INS.last)/864e5),'rekor berjalan','#7c3aed','shield')}${kpi('Deteksi AI hari ini',TIK.filter(t=>t.t>=DAY0).length,'pelanggaran APD terpantau','#ea580c','cpu')}</div>
 <div class="card" style="margin-top:14px"><div class="ch"><h3>CCTV publik</h3><a onclick="go('cctv')">Lihat semua</a></div>${wall(camAll(),4)}</div><p class="note" style="margin-top:14px">Anda masuk sebagai tamu. Detail pekerjaan, tiket, dan SWA hanya untuk pengguna terdaftar.</p>`}

/* ---------- Pekerjaan (WP) ---------- */
let wpq='',wps='',wpu='',wpb='',wpdt='today',wpPg=1;
function wpRows(){const q=wpq.toLowerCase();return scope().filter(w=>(wpdt==='all'||w.dt===TI)&&(!wps||w.st===wps)&&(!wpu||w.up===wpu)&&(!wpb||w.bid===wpb)&&[w.id,w.lok,w.u,w.up,RG(w.regu).nama,w.ev,w.kp].join(' ').toLowerCase().includes(q))}
function wpTable(){const R=wpRows(),pages=Math.max(1,Math.ceil(R.length/8));wpPg=Math.min(wpPg,pages);const rows=R.slice((wpPg-1)*8,wpPg*8);
 return `<div class="tw"><table><thead><tr><th>No. WP / Event</th><th>Regu</th><th>Lokasi</th><th>Pekerjaan</th><th>Risiko</th><th>Status</th><th>CCTV</th><th>Aksi</th></tr></thead><tbody>${rows.map(w=>{const c=camOfRegu(w.regu);return `<tr><td><b>${w.id}</b><small>${w.ev} · ${w.kp}</small>${needMe(w)?'<small class="act">Perlu aksi Anda</small>':''}</td><td>${esc(RG(w.regu).nama)}<small>${w.bid}</small></td><td>${w.up}<small>${esc(w.lok)}</small></td><td>${esc(w.u)}<small>${w.tgl} · ${w.jam}</small></td><td>${w.rs}</td><td>${stp(w)}</td><td>${w.dt===TI?camPill(c):'-'}</td><td><button class="btn p sm" onclick="go('wpd','${w.id}')">Detail</button></td></tr>`}).join('')||'<tr><td colspan="8">Tidak ada pekerjaan yang cocok.</td></tr>'}</tbody></table></div>${pager(wpPg,pages,'wpPg','redrawWp()')}`}
function redrawWp(){$('#wpt').innerHTML=wpTable()}
VIEWS.wp=function(){const ups=[...new Set(scope().map(w=>w.up))],T=scope().filter(w=>w.dt===TI),cnt=k=>T.filter(w=>w.st===k).length;
 return `<div class="stats s5">${Object.keys(STC).map(k=>kpi(k,cnt(k),'',{n:'#64748b',o:'#d97706',b:'#2563eb',r:'#dc2626',g:'#16a34a'}[STC[k]])).join('')}</div>
 <div class="card" style="margin-top:14px"><div class="tool"><div class="sr">${ico('search',15)}<input value="${esc(wpq)}" placeholder="Cari No. WP, Event ID, Kode P, lokasi, regu..." oninput="wpq=this.value;wpPg=1;redrawWp()"></div>
 <select onchange="wpdt=this.value;wpPg=1;redrawWp()"><option value="today">Hari ini</option><option value="all" ${wpdt==='all'?'selected':''}>Semua tanggal</option></select>
 <select onchange="wpu=this.value;wpPg=1;redrawWp()"><option value="">Semua UP3</option>${ups.map(u=>`<option ${u===wpu?'selected':''}>${u}</option>`).join('')}</select>
 <select onchange="wpb=this.value;wpPg=1;redrawWp()"><option value="">Semua bidang</option>${['Harsus','Yandal','Mitra KHS','PDKB'].map(b=>`<option ${b===wpb?'selected':''}>${b}</option>`).join('')}</select>
 <select onchange="wps=this.value;wpPg=1;redrawWp()"><option value="">Semua status</option>${Object.keys(STC).map(s=>`<option ${s===wps?'selected':''}>${s}</option>`).join('')}</select>
 ${isA()?'<button class="btn p" onclick="addWp()">⟳ Tarik data Inspekta & OMS</button>':''}</div><div id="wpt">${wpTable()}</div>
 <p class="note">Satu pekerjaan = WP Inspekta (No. WP, JSA, HIRARC) + event OMS (Event ID, Kode P), digabung otomatis oleh sistem (BPM-02).</p></div>`};
const WT=[{lok:'Jl. Pandanaran',u:'Penggantian kabel TR',ob:'TR',jn:'Pemeliharaan',rs:'Tinggi'},{lok:'Ds. Karanganyar',u:'Pemasangan APP baru',ob:'APP SR',jn:'Perluasan',rs:'Moderat'},{lok:'Jl. Diponegoro',u:'Gangguan trafo gardu',ob:'GARDU',jn:'Gangguan',rs:'Ekstrem'},{lok:'Ds. Sumberrejo',u:'Pemeliharaan JTM (ROW)',ob:'TM',jn:'Pemeliharaan',rs:'Tinggi'}];
let wi=0;
function addWp(){const busy=new Set(WPS.filter(w=>w.dt===TI&&w.st!=='Selesai').map(w=>w.regu));const free=REGU.filter(r=>!busy.has(r.id)&&camOfRegu(r.id).reg==='Produksi');
 if(!free.length){toast('Semua regu sudah punya pekerjaan aktif hari ini.');return}
 const r=free[wi%free.length],w=mkWp(Object.assign({regu:r.id},WT[wi++%WT.length]));w.log=w.log.map(l=>[nowT(),l[1]]);WPS.unshift(w);
 toast('WP '+w.id+' + event OMS '+w.ev+' ditarik dari Inspekta & OMS ('+r.nama+').');rv()}

/* Detail WP + aksi alur BPM */
function actBlock(w){const s=w.swa?SWAno(w.swa):null,id=w.id,c=camOfRegu(w.regu);
 const M=['Sinkronisasi Inspekta & OMS','Persiapan kerja (SAFELY)','Safety briefing & mulai','Pemantauan CCTV & AI','Penindakan','Selesai & laporan'];
 const mc={Direncanakan:1,Persiapan:2,Berlangsung:3,'SWA Aktif':4,Selesai:6}[w.st];
 let h=`<b>Alur pekerjaan (BPM-01)</b>${steps(M,mc)}`,act='',hint='';
 if(s&&s.step!=='dicabut')h+=swaBox(s);
 TIK.filter(t=>t.wp===id&&t.status==='teguran').forEach(t=>{h+=tegBox(t)});
 const open=TIK.filter(t=>t.wp===id&&t.status==='baru');
 if(open.length)h+=`<div class="box warn"><b>${ico('cpu',16)} ${open.length} tiket AI menunggu validasi operator</b>${open.map(t=>`<div class="ln">${jPill(t.jenis)} <span>${esc(t.id)} · ${hm(t.t)}</span>${isA()?`<button class="btn sm p" onclick="tkOpen('${t.id}')">Validasi</button>`:''}</div>`).join('')}</div>`;
 if(w.dt!==TI&&w.st!=='Selesai')hint='WP tanggal lain.';
 else if(w.st==='Direncanakan'){if(isP())act=prepForm(w);else hint='Menunggu regu melakukan persiapan kerja di SAFELY: cek APD & alat kerja, foto diri dengan APD lengkap.'+(w.tolak?` Tercatat ${w.tolak}× tolak mulai kerja.`:'')}
 else if(w.st==='Persiapan'){if(isPg())act=briefForm(w);else hint='Regu siap kerja. Menunggu pengawas lapangan memimpin safety briefing dan mengonfirmasi mulai kerja.'}
 else if(w.st==='Berlangsung'){
  if(isA()){
   if(!camOn(c))act=`<div class="box warn"><b>${ico('cctv',16)} CCTV belum tampil</b><small>${esc(c.code)} · ${esc(c.fault||(c.reg!=='Produksi'?'kamera belum produksi':'kamera belum menyala'))} · mulai kerja ${hm(w.startAt)} · SOP: CCTV wajib tampil ≤ 10 menit (${cd(w.startAt+6e5,'lewat batas, tiket trouble')})</small><div class="rt l">${w.camReq?'<span class="note">Regu sudah diminta mengaktifkan kamera.</span>':`<button class="btn" onclick="camReq('${id}')">Minta regu aktifkan kamera / bodycam</button>`}${c.fault?`<button class="btn" onclick="camFault(${c.id},'')">Tandai kamera pulih</button>`:''}</div></div>`;
   else if(w.camOk==null)act=`<div class="box"><b>${ico('cctv',16)} Cek tampilan CCTV lokasi (BPM-03)</b><small>Apakah kamera ${esc(c.code)} menayangkan lokasi kerja ${esc(w.lok)}?</small><div class="rt l"><button class="btn p" onclick="camCheck('${id}',1)">Ya, pemantauan berjalan</button><button class="btn" onclick="camCheck('${id}',0)">Tidak, minta arahkan kamera</button></div></div>`;
   else if(w.camOk===false)act=`<p class="note">Menunggu regu mengarahkan kamera / mengaktifkan bodycam.</p>`;
   if(camOn(c))act+=`<div class="rt l"><button class="btn" onclick="simAi(${c.id})">${ico('cpu',15)} Simulasi deteksi AI</button><button class="btn d" onclick="go('swaf','wp:${id}')">Terbitkan SWA langsung</button></div>`}
  else if(isP()){if(w.camReq)act=`<div class="box warn"><b>HCC meminta kamera diarahkan ke lokasi kerja / bodycam diaktifkan</b><div class="rt l"><button class="btn p" onclick="camFix('${id}')">Kamera sudah diarahkan</button></div></div>`;
   if(isPg())act+=`<div class="rt l"><button class="btn p" onclick="selesaiWp('${id}')">Pekerjaan selesai</button></div>`;else hint='Pekerjaan berlangsung dan dipantau HCC. Pengawas lapangan yang menandai pekerjaan selesai.'}}
 else if(w.st==='Selesai'){const T=TIK.filter(t=>t.kg===id||t.wp===id),S=SWAS.filter(x=>x.wp===id);hint=`Pekerjaan selesai${w.endAt?' pukul '+hm(w.endAt):''}. Laporan otomatis: ${T.filter(isConf).length} pelanggaran terkonfirmasi, ${S.length} SWA, ${w.tolak} kali tolak mulai kerja.`}
 return h+(hint?`<p class="note">${hint}</p>`:'')+act}
function prepForm(w){const A=aturan(w),c=camOfRegu(w.regu);setTimeout(()=>drawFoto('fb'));
 return `<div class="box"><b>${ico('shield',16)} Persiapan kerja di SAFELY (BPM-03)</b><small>${esc(A.nm)} · aturan K3 dari JSA & HIRARC: ${A.jsa.map(esc).join(', ')}</small>
 <div class="g2c"><div><b class="sm">APD wajib</b>${A.apd.map((x,i)=>`<label class="chk"><input type="checkbox" id="pa${i}"> ${esc(x)}</label>`).join('')}</div><div><b class="sm">Alat kerja & alat ukur</b>${A.alat.map((x,i)=>`<label class="chk"><input type="checkbox" id="pb${i}"> ${esc(x)}</label>`).join('')}</div></div>
 <div class="fg"><label>Foto diri dengan APD lengkap</label><div class="fotos"><span id="fb" class="fotos"></span><button class="up" onclick="fotoCam(${c.id},'fb')">📷 Foto kamera</button><label class="up">+ Upload<input type="file" accept="image/*" multiple hidden onchange="fotoPick(this,'fb')"></label></div></div>
 <button class="btn p" onclick="prepSave('${w.id}')">Catat regu siap kerja</button>${w.tolak?` <small class="act" style="display:inline">Tercatat ${w.tolak}× tolak mulai kerja (masuk laporan kepatuhan)</small>`:''}</div>`}
function prepSave(id){const w=WPid(id),A=aturan(w);const miss=A.apd.filter((x,i)=>!$('#pa'+i).checked).concat(A.alat.filter((x,i)=>!$('#pb'+i).checked));if(!tmpFoto.length)miss.push('foto diri dengan APD');
 if(miss.length){w.tolak++;lg(w,'Tolak mulai kerja (SAFELY): belum lengkap '+miss.join(', '));toast('Tolak mulai kerja. Lengkapi dulu: '+miss.join(', ')+'.');return}
 w.prep={apd:A.apd,alat:A.alat,foto:[...tmpFoto],by:me.nama,t:Date.now()};tmpFoto=[];w.st='Persiapan';lg(w,'Regu siap kerja: APD & alat lengkap, foto diri diunggah ('+me.nama+')');rv();toast('Regu tercatat siap kerja. Menunggu safety briefing pengawas.')}
function briefForm(w){return `<div class="box"><b>${ico('user',16)} Safety briefing & konfirmasi mulai kerja</b><small>Risk contain sebelum kerja dimulai</small>${BRIEF.map((x,i)=>`<label class="chk"><input type="checkbox" id="bf${i}"> ${esc(x)}</label>`).join('')}<button class="btn p" onclick="briefSave('${w.id}')">Konfirmasi regu & mulai kerja</button></div>`}
function briefSave(id){const w=WPid(id);if(BRIEF.some((x,i)=>!$('#bf'+i).checked)){toast('Centang semua butir safety briefing terlebih dahulu.');return}
 w.brief={by:me.nama,t:Date.now()};w.startAt=Date.now();w.camOk=null;w.st='Berlangsung';lg(w,'Safety briefing selesai, pengawas '+me.nama+' konfirmasi mulai kerja. CCTV regu menyala');rv();toast('Pekerjaan dimulai. HCC memantau lewat CCTV.')}
function camCheck(id,ok){const w=WPid(id);w.camOk=!!ok;if(ok)lg(w,'Operator '+me.nama+': kamera menayangkan lokasi kerja, pemantauan berjalan (BPM-04)');else{w.camReq=true;lg(w,'Operator '+me.nama+': kamera belum menayangkan lokasi, regu diminta mengarahkan kamera / mengaktifkan bodycam')}rv()}
function camReq(id){const w=WPid(id);w.camReq=true;lg(w,'Operator meminta regu mengaktifkan kamera / bodycam');notify('Pengawas '+RG(w.regu).nama,'📷 HCC: mohon aktifkan / arahkan CCTV ke lokasi kerja '+w.lok);rv()}
function camFix(id){const w=WPid(id);w.camReq=false;w.camOk=null;lg(w,me.nama+': kamera sudah diarahkan / bodycam aktif, menunggu cek ulang HCC');rv();toast('Terkirim. Operator HCC akan mengecek ulang tampilan CCTV.')}
function camFault(id,v){const c=CM(id);c.fault=v||null;const w=camWp(c);if(w)lg(w,v?'Kamera '+c.code+' bermasalah: '+v:'Kamera '+c.code+' pulih dan tampil di HCC');rv()}
function selesaiWp(id){const w=WPid(id);ask('Tandai pekerjaan '+w.id+' selesai? CCTV regu akan kembali standby.',()=>{w.st='Selesai';w.endAt=Date.now();lg(w,'Pekerjaan selesai ('+me.nama+'), status dikirim ke Inspekta / OMS, CCTV standby');TIK.filter(t=>t.wp===id&&t.status==='baru').forEach(t=>tlog(t,'Pekerjaan sudah selesai saat tiket belum divalidasi'));rv()})}
VIEWS.wpd=function(){const w=WPid(prm);if(!w||!scope().includes(w))return '<p>Pekerjaan tidak ditemukan.</p>';
 const c=camOfRegu(w.regu),r=RG(w.regu),A=aturan(w),T=TIK.filter(t=>t.wp===w.id||t.kg===w.id);
 return `<a class="back" onclick="go('wp')">‹ Kembali</a>
 <div class="card"><div class="ch"><h3>${w.id} <small style="display:inline">· ${w.ev} · Kode P ${w.kp}</small></h3>${stp(w)}</div>${actBlock(w)}</div>
 <div class="two2" style="margin-top:14px"><div>
 <div class="card" style="margin-bottom:12px"><div class="ch"><h3>Informasi pekerjaan</h3>${pl(w.ob,'b')} ${pl(w.jn,w.jn==='Gangguan'?'r':'b')}</div><div class="kv"><span>Pekerjaan</span><b>${esc(w.u)}</b><span>Lokasi</span><b>${w.up} · ULP ${esc(w.ulp)} · ${esc(w.lok)}</b><span>Regu / bidang</span><b>${esc(r.nama)} · ${w.bid}</b><span>Vendor / mitra</span><b>${esc(w.vendor)}</b><span>Waktu</span><b>${w.tgl} · ${w.jam}</b><span>Tingkat risiko</span><b>${w.rs}</b><span>Radio regu</span><b>${esc(r.kanal)}</b></div></div>
 <div class="card" style="margin-bottom:12px"><div class="ch"><h3>Aturan K3 (JSA & HIRARC)</h3><small>sumber: Inspekta</small></div><div class="kv"><span>Bahaya</span><b>${A.jsa.map(esc).join(', ')}</b><span>APD wajib</span><b>${A.apd.map(esc).join(', ')}</b><span>Alat kerja</span><b>${A.alat.map(esc).join(', ')}</b></div>
 ${w.prep?`<div class="ln" style="margin-top:10px"><small>Persiapan oleh ${esc(w.prep.by)} · ${hm(w.prep.t)}</small><div class="fotos">${w.prep.foto.map(fotoHtml).join('')}</div></div>`:''}</div>
 <div class="card" style="margin-bottom:12px"><div class="ch"><h3>Tim pekerja</h3></div><div class="tw"><table class="mini"><thead><tr><th>No</th><th>Nama</th><th>Jabatan</th></tr></thead><tbody>${r.tim.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t)}</td><td>${i===0?'Pengawas lapangan':'Petugas lapangan'}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="card"><div class="ch"><h3>Tiket AI pada pekerjaan ini</h3></div>${T.length?`<div class="feedl">${T.map(feedItem).join('')}</div>`:'<p class="note">Belum ada temuan.</p>'}</div></div>
 <div><div class="card" style="margin-bottom:12px"><div class="ch"><h3>CCTV terkait</h3>${w.dt===TI?camPill(c):''}</div><div class="camslot" data-cam="${c.id}"></div><div class="cap"><div><b>${c.code}</b><small>${esc(c.merek)} · ${esc(c.loc)}</small></div><a class="lnk" onclick="go('cctv',${c.id})">Buka</a></div></div>
 <div class="card"><div class="ch"><h3>Riwayat status</h3></div><ul class="tl">${w.log.map((l,i)=>`<li class="${i===w.log.length-1&&w.st!=='Selesai'?'on':''}"><b>${esc(l[1])}</b><small>${w.tgl} ${l[0]}</small></li>`).join('')}${w.st!=='Selesai'?'<li class="p"><b>Selesai</b><small>-</small></li>':''}</ul></div></div></div>`};

/* ---------- SWA (box di detail WP) ---------- */
function swaBox(s){const SS=['SWA terbit','Diakui & kerja dihentikan','Perbaikan & bukti foto','Verifikasi via CCTV','SWA dicabut'],sc={terbit:1,dihentikan:2,verifikasi:3,dicabut:5}[s.step],no=s.no;let a='';
 if(s.step==='terbit'){a=`<p class="note">Batas diakui lapangan (${s.sev}, ${SEV[s.sev].lim} dtk): ${cd(s.t+SEV[s.sev].lim*1000,'eskalasi, lewat')}</p>`;
  if(isP())a+=`<button class="btn d" onclick="swaAck('${no}')">${ico('radio',15)} Jawab radio: akui SWA & hentikan pekerjaan</button>`;
  else if(isA())a+=`<button class="btn" onclick="swaAck('${no}')">Tandai: diakui lapangan & kerja dihentikan</button>`}
 else if(s.step==='dihentikan'){a=`<p class="note">Kerja berhenti sejak ${hm(s.stopAt)} (<span class="cu" data-f="${s.stopAt}"></span>).</p>`;if(isPg()||isA())a+=buktiForm(s);else a+='<p class="note">Menunggu pengawas lapangan memperbaiki kondisi & APD lalu mengirim foto bukti.</p>'}
 else if(s.step==='verifikasi'){a=`<div class="ln"><small>Bukti dari ${esc(s.bukti.by)}: ${esc(s.bukti.teks)}</small><div class="fotos">${s.bukti.foto.map(fotoHtml).join('')}</div></div>`;
  if(isA())a+=`<p class="note">Verifikasi lewat CCTV: kondisi sudah aman?</p><div class="rt l"><button class="btn p" onclick="swaVerif('${no}',1)">Aman: cabut SWA</button><button class="btn" onclick="swaVerif('${no}',0)">Belum aman</button></div>`;else a+='<p class="note">Menunggu operator HCC memverifikasi lewat CCTV.</p>'}
 else a=`<p class="note">SWA dicabut ${hm(s.liftAt)} · durasi berhenti ${durTxt(s.liftAt-s.stopAt)}. Kerja boleh dilanjutkan.</p>`;
 return `<div class="box sw"><div class="ch"><b>${ico('swa',16)} ${esc(no)}</b><span>${sevPill(s.sev)} ${swPill(s)}</span></div><small>${esc(s.jenis)} · ${esc(s.alasan)}<br>Instruksi: ${esc(s.inst)} · Penerbit: ${esc(s.penerbit)} · ${hm(s.t)}</small>${steps(SS,sc)}${a}</div>`}
function buktiForm(s){setTimeout(()=>drawFoto('fb'));return `<div class="fg"><label>${isA()?'Input bukti dari pengawas (diterima lewat WA)':'Bukti perbaikan kondisi & APD'}</label><input id="bk" placeholder="Contoh: helm dipakai seluruh regu, briefing ulang"></div><div class="fg"><label>Foto bukti perbaikan</label><div class="fotos"><span id="fb" class="fotos"></span><button class="up" onclick="fotoCam(${s.cam},'fb')">📷 Foto kamera</button><label class="up">+ Upload<input type="file" accept="image/*" multiple hidden onchange="fotoPick(this,'fb')"></label></div></div><button class="btn p" onclick="swaBukti('${s.no}')">Kirim bukti perbaikan</button>`}
function swaAck(no){const s=SWAno(no),w=WPid(s.wp);s.ackAt=s.stopAt=Date.now();s.step='dihentikan';tlog(s,(isA()?'Operator menandai: ':'')+'diakui lapangan, pekerjaan dihentikan');if(w)lg(w,'SWA '+no+' diakui ('+me.nama+'), pekerjaan dihentikan');clearViol(s.cam);refresh();toast('Pekerjaan dihentikan. Perbaiki kondisi & APD lalu kirim bukti.')}
function swaBukti(no){const s=SWAno(no),w=WPid(s.wp),t=$('#bk').value.trim();if(!t||!tmpFoto.length){toast('Isi keterangan dan lampirkan minimal satu foto bukti.');return}
 s.bukti={teks:t,foto:[...tmpFoto],by:me.nama,t:Date.now()};tmpFoto=[];s.step='verifikasi';tlog(s,'Bukti perbaikan dikirim '+me.nama);if(w)lg(w,'Bukti perbaikan SWA dikirim: '+t);
 const c=CM(s.cam);c.viol=null;notify('Operator HCC piket','📸 Bukti perbaikan '+no+' masuk: '+t);refresh();toast('Bukti terkirim. Menunggu verifikasi CCTV oleh HCC.')}
function swaVerif(no,ok){const s=SWAno(no),w=WPid(s.wp);
 if(ok){s.step='dicabut';s.liftAt=Date.now();tlog(s,'Verifikasi CCTV aman, SWA dicabut ('+me.nama+')');const t=TKid(s.tk);if(t){tlog(t,'SWA dicabut, tiket ditutup');t.closeAt=Date.now()}
  if(w){w.st='Berlangsung';lg(w,'Verifikasi CCTV aman: SWA '+no+' dicabut, kerja boleh dilanjutkan (berhenti '+durTxt(s.liftAt-s.stopAt)+')')}
  clearViol(s.cam);notify('Grup WA HCC '+s.up+' & manajemen','✅ '+no+' dicabut. Kerja boleh dilanjutkan. Durasi berhenti '+durTxt(s.liftAt-s.stopAt));toast(no+' dicabut.')}
 else{s.step='dihentikan';tlog(s,'Verifikasi CCTV: belum aman, perbaikan diulang');if(w)lg(w,'Verifikasi CCTV belum aman: pengawas diminta memperbaiki ulang');CM(s.cam).viol=s.jenis}
 refresh()}

/* ---------- Tiket AI ---------- */
function simAi(camId,jenis){const c=CM(camId);if(!camOn(c)){toast('Kamera '+c.code+' tidak live, AI tidak bisa mendeteksi.');return}
 jenis=jenis||JAPD[Math.floor(Math.random()*JAPD.length)];const t=mkTk({cam:c.id,jenis});c.viol=jenis;const w=WPid(t.wp);if(w)lg(w,'Deteksi AI: '+jenis+' ('+t.id+'), menunggu validasi operator');
 refresh();toast('AI: '+jenis+' di '+c.code+'. Tiket '+t.id+' terbit.','Validasi',()=>tkOpen(t.id))}
function tegBox(t){const r=RG(t.regu);let a='';const kan=r?r.kanal:'Kanal SCADA';
 if(isA())a=t.r===0?`<button class="btn p" onclick="ptt('${t.id}')">${ico('radio',15)} Tekan PTT: sampaikan teguran (${esc(kan)})</button>`
  :t.r===1?`<p class="note">Teguran disampaikan ${hm(t.callAt)} · menunggu jawaban ${cd(t.callAt+60000,'tak dijawab')}</p><div class="rt l"><button class="btn" onclick="tegJawab('${t.id}')">Petugas menjawab</button><button class="btn" onclick="callAlert('${t.id}')">Kirim Call Alert / panggil ulang</button></div>`
  :`<p class="note">Petugas sudah menjawab. Pantau ulang lewat CCTV: sudah patuh?</p><div class="rt l"><button class="btn p" onclick="tegPatuh('${t.id}',1)">Sudah patuh: tutup tiket</button><button class="btn d" onclick="tegPatuh('${t.id}',0)">Tidak patuh / mengulang: SWA</button></div>`;
 else if(isP())a=t.r===1?`<button class="btn p" onclick="tegJawab('${t.id}')">${ico('radio',15)} Jawab radio & perbaiki pelanggaran</button>`:t.r===0?'<p class="note">Operator HCC akan menghubungi lewat radio.</p>':'<p class="note">Teguran sudah dijawab. HCC memantau ulang lewat CCTV.</p>';
 return `<div class="box warn"><div class="ch"><b>${ico('radio',16)} Teguran radio (BPM-06) · ${esc(t.id)}</b>${jPill(t.jenis)}</div><small>${esc(JNS[t.jenis])} · ${esc(CM(t.cam).code)} · terdeteksi ${hm(t.t)}</small>${a}</div>`}
function ptt(id){const t=TKid(id),w=WPid(t.wp),r=RG(t.regu);t.r=1;t.callAt=Date.now();tlog(t,'Teguran disampaikan lewat radio PTT ('+(r?r.kanal:'Kanal SCADA')+'), rekaman radio tersimpan');if(w)lg(w,'Teguran radio dari HCC: '+t.jenis);refresh()}
function callAlert(id){const t=TKid(id);t.callAt=Date.now();tlog(t,'Tak dijawab: Call Alert dikirim, eskalasi ke pengawas (BPM-09)');notify('Pengawas '+rName(t),'📻 Call Alert HCC: mohon jawab radio terkait '+t.jenis);refresh()}
function tegJawab(id){const t=TKid(id),w=WPid(t.wp);t.r=2;tlog(t,(isA()?'Operator mencatat: ':'')+'petugas menjawab teguran & memperbaiki pelanggaran ('+me.nama+')');if(w)lg(w,'Teguran radio dijawab, pelanggaran diperbaiki');clearViol(t.cam);refresh();if(isP())toast('Jawaban tercatat. HCC memantau ulang lewat CCTV.')}
function tegPatuh(id,ok){const t=TKid(id),w=WPid(t.wp);
 if(ok){t.status='ditutup';t.closeAt=Date.now();tlog(t,'Pantau ulang via CCTV: patuh. Tiket ditutup, teguran dicatat');if(w)lg(w,'Tiket '+t.id+' ditutup: regu patuh setelah teguran');clearViol(t.cam);toast('Tiket '+t.id+' ditutup.')}
 else{t.sev='Berat';t.status='swa';tlog(t,'Tidak patuh / mengulang setelah ditegur: bandel, naik ke SWA');CM(t.cam).viol=t.jenis;const s=issueSwa({tk:t.id,cam:t.cam,wp:t.wp,jenis:t.jenis,sev:'Berat',alasan:'Bandel: mengulang '+t.jenis+' setelah ditegur'});t.swa=s.no;toast(s.no+' diterbitkan.')}
 refresh()}
function tkConfirm(id){const t=TKid(id),sev=(document.querySelector('input[name=sv]:checked')||{}).value;if(!sev){toast('Pilih severity.');return}
 const w=WPid(t.wp),note=$('#al').value.trim();t.sev=sev;t.resp=Math.round((Date.now()-t.t)/1000);t.by=me.nama;tlog(t,'Pelanggaran nyata, dikonfirmasi '+me.nama+' · severity '+sev+(note?' · '+note:''));
 notify('Grup WA HCC '+t.up,'⚠️ Pelanggaran '+t.jenis+' · '+CM(t.cam).code+' · '+rName(t)+' · severity '+sev);
 if(sev==='Ringan'){t.status='teguran';t.r=0;if(w)lg(w,'Tiket '+t.id+' dikonfirmasi Ringan: teguran radio');toast('Dikonfirmasi Ringan. Sampaikan teguran lewat radio.')}
 else{const s=issueSwa({tk:t.id,cam:t.cam,wp:t.wp,jenis:t.jenis,sev,alasan:note||JNS[t.jenis]});t.swa=s.no;t.status=sev==='Fatal'?'darurat':'swa';
  if(sev==='Fatal'){tlog(t,'Tanggap darurat (BPM-08): layanan darurat & manajemen dihubungi');notify('Layanan darurat & manajemen '+t.up,'🚨 TANGGAP DARURAT: '+JNS[t.jenis]+' · '+(w?w.lok:CM(t.cam).loc));if(w)lg(w,'Tanggap darurat: layanan darurat & manajemen dihubungi')}
  toast(s.no+' diterbitkan.','Buka',()=>w?go('wpd',w.id):go('swa'))}
 refresh()}
function tkReject(id){const t=TKid(id),why=$('#rj').value;t.status='ditolak';t.reason=why;t.resp=Math.round((Date.now()-t.t)/1000);t.by=me.nama;tlog(t,'Ditolak '+me.nama+': '+why+' → '+TOLAK.find(x=>x[0]===why)[1]);
 const w=WPid(t.wp);if(w)lg(w,'Tiket '+t.id+' ditolak operator ('+why+')');clearViol(t.cam);refresh();toast('Tiket ditolak: '+why+'.')}
function tkOpen(id){const t=TKid(id);if(!t)return;const c=CM(t.cam),w=t.wp?WPid(t.wp):null,sg=sugSev(t),d=$('#dlg');
 let act='';
 if(t.status==='baru'&&isA())act=`<div class="box"><b>Pelanggaran nyata? Ya → konfirmasi & tentukan severity</b><div class="rad">${['Ringan','Berat','Fatal'].map(s=>`<label><input type="radio" name="sv" value="${s}" ${s===sg[0]?'checked':''}> ${s}</label>`).join('')}</div>
  <small>Saran sistem: <b>${sg[0]}</b> (${esc(sg[1])}).<br>Ringan → teguran radio · Berat / bandel → SWA (respons 120 dtk) · Fatal → tanggap darurat + SWA (60 dtk)</small>
  <div class="fg" style="margin-top:8px"><input id="al" placeholder="Catatan / alasan (opsional)"></div><button class="btn p" onclick="tkConfirm('${id}')">Konfirmasi tiket</button></div>
  <div class="box"><b>Tidak nyata → tolak tiket</b><div class="fg" style="margin-top:6px"><select id="rj" onchange="$('#rjk').textContent=TOLAK.find(x=>x[0]===this.value)[1]">${TOLAK.map(x=>`<option>${x[0]}</option>`).join('')}</select></div><small id="rjk">${TOLAK[0][1]}</small><div style="margin-top:8px"><button class="btn" onclick="tkReject('${id}')">Tolak tiket</button></div></div>`;
 else if(t.status==='baru')act='<p class="note">Menunggu validasi operator HCC.</p>';
 else if(t.status==='teguran')act=tegBox(t);
 else if(t.swa){const s=SWAno(t.swa);act=`<div class="box sw"><b>${esc(t.swa)}</b> ${s?swPill(s):''}<div style="margin-top:8px">${w&&scope().includes(w)?`<button class="btn sm" onclick="go('wpd','${w.id}')">Buka pekerjaan</button>`:`<button class="btn sm" onclick="go('swa')">Buka daftar SWA</button>`}</div></div>`}
 else if(t.status==='ditolak')act=`<p class="note">Ditolak ${esc(t.by||'')}: ${esc(t.reason)} → ${esc((TOLAK.find(x=>x[0]===t.reason)||['',''])[1])}</p>`;
 else if(t.status==='ditutup')act='<p class="note">Tiket ditutup: regu patuh setelah teguran.</p>';
 d.dataset.tk=id;d.className='wide';
 d.innerHTML=`<div class="ch"><h3 style="margin:0">${esc(t.id)} ${tkPill(t)}</h3><button class="x" onclick="$('#dlg').close()" title="Tutup">✕</button></div>
 <div class="tkg"><div>${snapHtml(t.cam,t.jenis,t.seed,'bigsnap')}<small>Foto & klip bukti · ${dtm(t.t)}${t.conf?' · confidence '+t.conf:''}${t.src?' · diterbitkan operator':''}</small>
 <div class="kv" style="margin-top:10px"><span>Deteksi</span><b>${jPill(t.jenis)} ${esc(JNS[t.jenis])}</b><span>Kamera</span><b>${esc(c.code)} · ${esc(c.merek)}</b><span>Lokasi</span><b>${esc(t.up)} · ${esc(w?w.lok:c.loc)}</b><span>No. WP</span><b>${w?w.id:'-'}</b><span>Regu</span><b>${esc(rName(t))}</b>${w?`<span>Aturan K3</span><b>${aturan(w).apd.map(esc).join(', ')}</b>`:''}${t.sev?`<span>Severity</span><b>${sevPill(t.sev)}</b><span>Validator</span><b>${esc(t.by||'-')} · respons ${t.resp} dtk</b>`:''}</div></div>
 <div>${t.status==='baru'?`<p class="note">Batas validasi (saran ${sg[0]}): ${cd(t.t+SEV[sg[0]].lim*1000,'lewat')}</p>`:''}${act}<b class="sm">Riwayat tiket</b><ul class="tl">${t.log.map(l=>`<li><b>${esc(l[1])}</b><small>${hm(l[0])}</small></li>`).join('')||'<li><b>Data riwayat</b><small>-</small></li>'}</ul></div></div>`;
 if(!d.open)d.showModal();mountSnaps(d);tick()}
let tkTab='baru';
function tkRow(t){const lim=SEV[t.sev||sugSev(t)[0]].lim;return `<tr class="${t.status==='baru'?'hl':''}"><td>${snapHtml(t.cam,t.jenis,t.seed,'th')}</td><td><b>${esc(t.id)}</b><small>${dtm(t.t)}</small></td><td>${jPill(t.jenis)}<small>${t.conf?'confidence '+t.conf:'operator'}</small></td><td>${esc(CM(t.cam).code)}<small>${esc(t.up)}</small></td><td>${esc(rName(t))}<small>${t.wp||'-'}</small></td><td>${sevPill(t.sev)||'<small>saran '+sugSev(t)[0]+'</small>'}</td><td>${t.status==='baru'?cd(t.t+lim*1000,'lewat'):t.resp!=null?`<small class="${t.resp<=lim?'okc':'bdc'}">${t.resp<=lim?'✓':'✗'} ${t.resp} dtk</small>`:'-'}</td><td>${tkPill(t)}</td><td><button class="btn sm ${t.status==='baru'?'p':''}" onclick="tkOpen('${t.id}')">${t.status==='baru'?'Validasi':'Lihat'}</button></td></tr>`}
VIEWS.tik=function(){const T=TIK.filter(t=>t.t>=DAY0),TR=troubles(),AN=TIK.filter(t=>t.reason==='Salah deteksi');
 const TL=T.filter(t=>t.status==='teguran'||(t.swa&&SWAno(t.swa)&&SWAno(t.swa).step!=='dicabut'));
 const tabs=[['baru','Menunggu validasi',T.filter(t=>t.status==='baru')],['tl','Tindak lanjut',TL],['all','Semua hari ini',T],['tr','Trouble CCTV',TR],['an','Data anotasi AI',AN]];
 const cur=tabs.find(x=>x[0]===tkTab)||tabs[0],live=CAMS.filter(camOn);
 let body;
 if(tkTab==='tr')body=`<div class="tw"><table><thead><tr><th>Pekerjaan</th><th>Regu</th><th>Kamera</th><th>Kendala</th><th>Sejak mulai kerja</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${TR.map(x=>`<tr><td><b>${x.w.id}</b><small>${esc(x.w.lok)}</small></td><td>${esc(RG(x.w.regu).nama)}<small>${x.w.up}</small></td><td>${x.c.code}<small>${x.c.merek}</small></td><td>${esc(x.why)}</td><td><span class="cu" data-f="${x.w.startAt}"></span></td><td>${x.late?pl('Tiket trouble (> 10 mnt)','r'):pl('Menunggu ≤ 10 mnt','o')}</td><td>${x.w.camReq?'<small>Regu sudah diminta</small>':`<button class="btn sm" onclick="camReq('${x.w.id}')">Minta aktifkan</button>`} ${x.c.fault?`<button class="btn sm p" onclick="camFault(${x.c.id},'')">Kamera pulih</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7">Semua pekerjaan berlangsung sudah tampil di CCTV.</td></tr>'}</tbody></table></div><p class="note">SOP: CCTV wajib tampil ≤ 10 menit sejak pekerjaan dimulai. Lewat dari itu, tiket trouble terbit dan ditindaklanjuti tim HSSE.</p>`;
 else if(tkTab==='an')body=`<p class="note">Tiket yang ditolak karena salah deteksi disimpan sebagai data anotasi untuk retraining model AI (BPM-14).</p><div class="tw"><table><thead><tr><th>Bukti</th><th>Tiket</th><th>Label AI</th><th>Kamera</th><th>Status</th></tr></thead><tbody>${AN.slice(0,40).map(t=>`<tr><td>${snapHtml(t.cam,t.jenis,t.seed,'th')}</td><td><b>${t.id}</b><small>${dtm(t.t)}</small></td><td>${jPill(t.jenis)}<small>confidence ${t.conf}</small></td><td>${CM(t.cam).code}</td><td>${t.anot?pl('Terkirim ke Tim AI','g'):pl('Siap anotasi','b')}</td></tr>`).join('')}</tbody></table></div><div class="rt"><button class="btn p" onclick="TIK.forEach(t=>{if(t.reason==='Salah deteksi')t.anot=1});rv();toast('Data anotasi dikirim ke Tim AI untuk retraining model.')">Kirim ke Tim AI untuk retraining</button></div>`;
 else body=`<div class="tw"><table><thead><tr><th>Bukti</th><th>Tiket</th><th>Deteksi</th><th>Kamera</th><th>Regu / WP</th><th>Severity</th><th>Batas / respons</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${cur[2].map(tkRow).join('')||'<tr><td colspan="9">Tidak ada tiket.</td></tr>'}</tbody></table></div>`;
 return `<div class="stats s5">${kpi('Deteksi hari ini',T.length,'seluruh kamera AI','#2563eb','cpu')}${kpi('Menunggu validasi',tabs[0][2].length,'segera periksa bukti','#ea580c','tik')}${kpi('Teguran radio',T.filter(t=>t.status==='teguran').length,'belum ditutup','#d97706','radio')}${kpi('Ditolak',T.filter(t=>t.status==='ditolak').length,'salah deteksi, duplikat, dll.','#64748b','alert')}${kpi('Trouble CCTV',TR.filter(x=>x.late).length,'lewat 10 menit','#dc2626','cctv')}</div>
 <div class="card" style="margin-top:14px"><div class="tool"><div class="tabs" style="margin:0;flex:1">${tabs.map(x=>`<button class="${tkTab===x[0]?'on':''}" onclick="tkTab='${x[0]}';rv()">${x[1]} <em class="cnt">${x[2].length}</em></button>`).join('')}</div>
 <select id="sj"><option value="">Jenis acak</option>${Object.keys(JNS).map(j=>`<option>${j}</option>`).join('')}</select><select id="sc"><option value="">Kamera live acak</option>${live.map(c=>`<option value="${c.id}">${c.code}</option>`).join('')}</select><button class="btn p" onclick="simTik()">${ico('cpu',15)} Simulasi deteksi AI</button></div>${body}</div>`};
function simTik(){const L=CAMS.filter(camOn);if(!L.length){toast('Tidak ada kamera live.');return}const c=$('#sc').value?CM($('#sc').value):L[Math.floor(Math.random()*L.length)];tkTab='baru';simAi(c.id,$('#sj').value||null)}

/* ---------- Daftar SWA ---------- */
let swQ='',swS='',swP='bulan';
const swaScope=()=>isP()?SWAS.filter(s=>myRegu().includes(s.regu)):SWAS;
function swRows(){const r=rangeOf(swP),q=swQ.toLowerCase();return swaScope().filter(s=>(swS==='aktif'?s.step!=='dicabut':swS==='dicabut'?s.step==='dicabut':true)&&(inR(s.t,r)||s.step!=='dicabut')&&[s.no,CM(s.cam).code,rName(s),s.jenis,s.up].join(' ').toLowerCase().includes(q))}
function swTable(){const R=swRows();return `<div class="tw"><table><thead><tr><th>No</th><th>Waktu</th><th>Kamera</th><th>Regu / grup</th><th>Pelanggaran</th><th>Severity</th><th>No. SWA</th><th>Status</th><th>Berhenti</th><th>Tinjau</th></tr></thead><tbody>${R.slice(0,60).map((s,i)=>{const w=s.wp?WPid(s.wp):null;return `<tr><td>${i+1}</td><td class="nw">${dtm(s.t)}</td><td class="nw">${CM(s.cam).code}</td><td>${esc(rName(s))}<small>${s.bid}</small></td><td>${jPill(s.jenis)}</td><td>${sevPill(s.sev)}</td><td><b>${s.no}</b></td><td>${swPill(s)}</td><td>${s.liftAt?durTxt(s.liftAt-s.stopAt):s.stopAt?'<span class="cu" data-f="'+s.stopAt+'"></span>':'-'}</td><td style="white-space:nowrap">${w&&scope().includes(w)?`<button class="btn sm p" onclick="go('wpd','${w.id}')">Detail</button> `:''}<button class="btn sm" onclick="swaPrint('${s.no}')">PDF</button></td></tr>`}).join('')||'<tr><td colspan="10">Belum ada SWA.</td></tr>'}</tbody></table></div>${R.length>60?`<p class="note">Menampilkan 60 dari ${R.length} SWA.</p>`:''}`}
VIEWS.swa=function(){const r=rangeOf(swP),S=swaScope().filter(s=>inR(s.t,r)),done=S.filter(s=>s.liftAt),avg=done.length?done.reduce((a,s)=>a+(s.liftAt-s.stopAt),0)/done.length:0;
 const per={};S.forEach(s=>{const k=CM(s.cam).code;per[k]=(per[k]||0)+1});const top=Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,8);
 return `<div class="tool">${pills(swP,[['minggu','Minggu ini'],['bulan','Bulan ini'],['lalu','Bulan lalu'],['60','60 hari']],'setSwP')}<span style="flex:1"></span>${isA()?`<button class="btn p" onclick="go('swaf')">+ Terbitkan SWA</button>`:''}</div>
 <div class="stats s6">${kpi('Total SWA',S.length,new Set(S.map(s=>s.cam)).size+' kamera','#dc2626','swa')}${JAPD.map(j=>kpi(j,S.filter(s=>s.jenis===j).length,'',JC[j])).join('')}${kpi('Aktif sekarang',swaScope().filter(s=>s.step!=='dicabut').length,'rata-rata berhenti '+durTxt(avg),'#ea580c','alert')}</div>
 <div class="${isA()?'g2e':''}" style="margin-top:14px"><div class="card"><div class="ch"><h3>SWA per kamera</h3><small>${PLBL[swP].toLowerCase()}</small></div>${hbars(top.map(x=>[x[0],x[1],'#ef4444']))}</div>${isA()?`<div class="card"><div class="ch"><h3>Notifikasi WA</h3><small>grup HCC, pengawas & manajemen</small></div><div class="wal" style="max-height:230px">${NOTIF.slice(0,6).map(n=>`<div><small>${hm(n.t)} · ${esc(n.to)}</small>${esc(n.msg)}</div>`).join('')}</div></div>`:''}</div>
 <div class="card" style="margin-top:14px"><div class="tool"><div class="sr">${ico('search',15)}<input value="${esc(swQ)}" placeholder="Cari kamera, grup, pelanggaran, no. SWA..." oninput="swQ=this.value;$('#swt').innerHTML=swTable();tick()"></div><select onchange="swS=this.value;$('#swt').innerHTML=swTable();tick()"><option value="">Semua status</option><option value="aktif" ${swS==='aktif'?'selected':''}>Aktif</option><option value="dicabut" ${swS==='dicabut'?'selected':''}>Dicabut</option></select></div><div id="swt">${swTable()}</div></div>`};
function setSwP(p){swP=p;rv()}
function swaPrint(no){const s=SWAno(no),w=s.wp?WPid(s.wp):null,c=CM(s.cam);
 $('#pa').innerHTML=`<div class="swf"><div class="swh"><img src="img/logo-pln.png" alt="PLN"><div><b>STOP WORK AUTHORITY (SWA)</b><small>HSSE Control Center · PT PLN (Persero) UP2D Jawa Tengah</small></div></div>
 <table class="ft"><tr><td>Nomor</td><td><b>${s.no}</b></td></tr><tr><td>Tanggal / waktu</td><td>${dtm(s.t)}</td></tr><tr><td>Unit</td><td>${s.up}</td></tr><tr><td>Lokasi</td><td>${esc(w?w.lok+' · ULP '+w.ulp:c.loc)}</td></tr><tr><td>No. WP</td><td>${w?w.id:'-'}</td></tr><tr><td>Regu / pelaksana</td><td>${esc(rName(s))} (${s.bid})</td></tr><tr><td>Kamera</td><td>${c.code} · ${c.merek}</td></tr><tr><td>Jenis pelanggaran</td><td>${esc(s.jenis)}: ${esc(JNS[s.jenis])}</td></tr><tr><td>Severity</td><td>${s.sev}</td></tr><tr><td>Uraian temuan</td><td>${esc(s.alasan)}</td></tr><tr><td>Foto bukti</td><td>${snapHtml(s.cam,s.jenis,s.seed,'psnap')}</td></tr><tr><td>Tindakan di tempat</td><td>${esc(s.inst)}</td></tr><tr><td>Status</td><td>${SWS[s.step][0]}${s.liftAt?' · durasi berhenti '+durTxt(s.liftAt-s.stopAt):''}</td></tr><tr><td>Rekomendasi</td><td>Lengkapi APD sesuai JSA & HIRARC sebelum melanjutkan pekerjaan, lakukan safety briefing ulang.</td></tr></table>
 <div class="sig"><div>Dibuat oleh,<br><br><br><br><b>${esc(s.penerbit)}</b><small>Operator HSSE piket</small></div><div>Diketahui oleh,<br><br><br><br><b>.................................</b><small>Pengawas lapangan</small></div></div></div>`;
 mountSnaps($('#pa'));document.body.classList.add('pr');setTimeout(()=>window.print(),60)}
VIEWS.swaf=function(){const pre=prm||'';let wpid='',cam=0;if(pre.startsWith('wp:'))wpid=pre.slice(3);if(pre.startsWith('cam:')){cam=+pre.slice(4);const w=camWp(CM(cam));if(w&&w.st==='Berlangsung')wpid=w.id}
 const cand=WPS.filter(w=>w.dt===TI&&w.st==='Berlangsung'),fx=CAMS.filter(c=>c.kind==='fixed'&&camOn(c));setTimeout(()=>drawFoto('fb'));
 return `<a class="back" onclick="go('swa')">‹ Kembali</a><div class="two"><div class="card"><div class="ch"><h3>Terbitkan Stop Work Authority (BPM-07)</h3>${pl('Penerbit: '+esc(me.nama),'b')}</div>
 <div class="fg"><label>Pekerjaan / kamera</label><select id="ss"><option value="">Pilih pekerjaan berlangsung atau kamera GI</option>${cand.map(w=>`<option value="wp:${w.id}" ${w.id===wpid?'selected':''}>${w.id} · ${esc(RG(w.regu).nama)} · ${esc(w.lok)}</option>`).join('')}${fx.map(c=>`<option value="cam:${c.id}" ${c.id===cam&&!wpid?'selected':''}>${c.code} · ${esc(c.loc)}</option>`).join('')}</select></div>
 <div class="two" style="gap:12px"><div class="fg"><label>Severity</label><select id="ssv"><option>Berat</option><option>Fatal</option></select></div><div class="fg"><label>Jenis pelanggaran</label><select id="sjn">${Object.keys(JNS).map(j=>`<option>${j}</option>`).join('')}</select></div></div>
 <div class="fg"><label>Uraian temuan / alasan</label><textarea id="sal" placeholder="Contoh: pekerja di atas tiang tanpa full body harness"></textarea></div>
 <div class="fg"><label>Instruksi penghentian & perbaikan</label><textarea id="sin">Hentikan pekerjaan, perbaiki kondisi & APD, kirim foto bukti perbaikan</textarea></div>
 <div class="fg"><label>Foto / dokumentasi tambahan</label><div class="fotos"><span id="fb" class="fotos"></span><label class="up">+ Upload<input type="file" accept="image/*" multiple hidden onchange="fotoPick(this,'fb')"></label></div></div>
 <div class="rt"><button class="btn" onclick="go('swa')">Batal</button><button class="btn p d2" onclick="swafSave()">Terbitkan SWA</button></div></div>
 <div class="card"><div class="ch"><h3>Tingkat severity</h3></div><div class="kv"><span>Fatal</span><b>Respons 60 dtk · SWA langsung + tanggap darurat</b><span>Berat</span><b>Respons 120 dtk · SWA</b><span>Ringan</span><b>Respons 10 mnt · teguran radio (bukan SWA)</b><span>Bandel</span><b>Mengulang setelah ditegur, atau ≥ 3× dalam satu WP</b></div>
 <p class="note">Snapshot kamera diambil otomatis sebagai bukti. Notifikasi SWA terkirim ke grup WA HCC UP3 dan pengawas lapangan.</p></div></div>`};
function swafSave(){const v=$('#ss').value;if(!v){toast('Pilih pekerjaan atau kamera.');return}let w=null,c;if(v.startsWith('wp:')){w=WPid(v.slice(3));c=camOfRegu(w.regu)}else c=CM(v.slice(4));
 const jenis=$('#sjn').value,sev=$('#ssv').value,al=$('#sal').value.trim(),inst=$('#sin').value.trim();if(!al){toast('Isi uraian temuan / alasan.');return}
 const t=mkTk({cam:c.id,jenis,wp:w?w.id:null});t.src='Operator';t.sev=sev;t.status=sev==='Fatal'?'darurat':'swa';t.resp=0;t.by=me.nama;t.conf=null;t.log=[[Date.now(),'Diterbitkan langsung oleh operator '+me.nama+' dari pemantauan CCTV']];
 c.viol=jenis;const o={tk:t.id,cam:c.id,wp:w?w.id:null,jenis,sev,alasan:al,foto:[...tmpFoto]};if(inst)o.inst=inst;const s=issueSwa(o);t.swa=s.no;tmpFoto=[];
 if(sev==='Fatal')notify('Layanan darurat & manajemen '+c.up,'🚨 TANGGAP DARURAT: '+JNS[jenis]+' · '+(w?w.lok:c.loc));
 if(w)go('wpd',w.id);else go('swa');toast(s.no+' diterbitkan dan dikirim ke grup WA.')}

/* ---------- Monitoring CCTV ---------- */
let selCam=null,cSt='',cUp='',cBid='',cQ='',cTab='info',cMode='list';
function camList(){const q=cQ.toLowerCase();return camAll().filter(c=>(!cSt||camState(c)===cSt)&&(!cUp||c.up===cUp)&&(!cBid||c.bid===cBid)&&(c.code+' '+c.loc+' '+c.up+' '+(c.regu?RG(c.regu).nama:'')).toLowerCase().includes(q)).sort((a,b)=>camOn(b)-camOn(a)||(!!b.viol)-(!!a.viol))}
function aiPanel(c){const on=camOn(c),v=c.viol,obj=on?[['person',3,'87–93%'],['helmet',v==='No Helmet'?2:3,'72–89%'],['vest',v==='No Vest'?2:3,'67–91%']].concat(v?[[v==='Petugas Jatuh'?'Person-Down':v.replace(/ /g,'-'),1,'74–83%']]:[]):[];
 return `<div class="aip"><h6>Status deteksi ${on?pl('AI live · 0.4 dtk','g'):''}</h6><div class="kv2"><span>FPS</span><b>${on?15:'–'}</b><span>Objek terdeteksi</span><b>${obj.reduce((a,x)=>a+x[1],0)}</b><span>Petugas (person)</span><b>${on?3:0}</b></div>
 <label class="chk"><input type="checkbox" ${showBox?'checked':''} onchange="showBox=this.checked"> Tampilkan kotak deteksi</label>
 <h6>Info kualitas CCTV</h6><div class="kv2"><span>Merek</span><b>${c.merek}</b><span>Resolusi</span><b>${c.merek==='Glenz'?'2304×1296':c.merek==='Dahua'?'2560×1440':'1920×1080'}</b><span>Codec</span><b>${c.merek==='Glenz'?'HEVC':'H.264'}</b></div>
 <h6>Objek</h6>${obj.map(o=>`<div class="ob ${/^No|Down/.test(o[0])?'bad':''}"><i></i>${o[0]}<span>${o[2]} ×${o[1]}</span></div>`).join('')||'<p class="note">Kamera tidak live.</p>'}
 ${isA()?`<h6>Radio petugas (PTT)</h6><small>${c.regu?esc(RG(c.regu).nama+' · '+RG(c.regu).kanal):'Petugas GI · Kanal SCADA'}</small>
 <div class="aib"><select id="aj">${Object.keys(JNS).map(j=>`<option>${j}</option>`).join('')}</select><button class="btn sm" onclick="simAi(${c.id},$('#aj').value)">${ico('cpu',14)} Simulasi deteksi AI</button><button class="btn sm" onclick="callRadio(${c.id})">${ico('radio',14)} Call Alert</button><button class="btn sm d" onclick="go('swaf','cam:${c.id}')">Terbitkan SWA</button></div>`:''}</div>`}
function callRadio(id){const c=CM(id),t=TIK.find(x=>x.cam===c.id&&x.status==='teguran'&&x.r===0);if(t){ptt(t.id);toast('Teguran untuk '+t.id+' disampaikan lewat radio.');return}
 const w=camWp(c);if(w)lg(w,'Call Alert radio dari HCC ke '+RG(w.regu).nama);toast('Call Alert dikirim ke '+(c.regu?RG(c.regu).nama+' ('+RG(c.regu).kanal+')':'petugas GI')+'.')}
function cctvBody(){const list=camList();if(!list.find(c=>c.id===selCam))selCam=list.length?list[0].id:null;
 if(cMode==='wall')return `<div class="card"><div class="ch"><h3>Wall CCTV (${list.length} kamera)</h3><small>klik kamera untuk membuka</small></div><div class="camgrid wallg">${list.slice(0,24).map(c=>`<div class="wt" onclick="selCam=${c.id};cMode='list';redrawCctv()"><div class="camslot" data-cam="${c.id}"></div><div class="cap"><div><b>${c.code}</b><small>${esc(c.regu?RG(c.regu).nama:c.loc)}</small></div>${camPill(c)}</div></div>`).join('')||'<p class="note">Tidak ada kamera yang cocok.</p>'}</div>${list.length>24?'<p class="note">Menampilkan 24 kamera pertama, saring untuk melihat lainnya.</p>':''}</div>`;
 const c=CM(selCam),w=c&&camWp(c);
 const left=`<div class="card cl"><div class="ch"><h3>Daftar CCTV (${list.length})</h3></div><div class="cil">${list.map(x=>`<div class="ci ${x.id===selCam?'on':''}" onclick="selCam=${x.id};camPaused=false;redrawCctv()"><div class="camslot th" data-cam="${x.id}" data-mode="th"></div><div><b>${x.code}</b><small>${esc(x.regu?RG(x.regu).nama:x.loc)}</small>${x.viol&&camOn(x)?`<small class="act">${esc(x.viol)}</small>`:''}</div>${camPill(x)}</div>`).join('')||'<p class="note">Tidak ada kamera yang cocok.</p>'}</div></div>`;
 if(!c)return `<div class="two">${left}<div class="card"><p class="note">Pilih kamera dari daftar.</p></div></div>`;
 const T=TIK.filter(t=>t.cam===c.id&&t.t>=DAY0);
 const info=isT()?'<p class="note">Informasi pekerjaan hanya untuk pengguna terdaftar.</p>':cTab==='info'?(w?`<div class="kv"><span>No. WP</span><b>${w.id} · ${w.ev}</b><span>Pekerjaan</span><b>${esc(w.u)}</b><span>Regu</span><b>${esc(RG(w.regu).nama)} (${w.bid})</b><span>Status</span><b>${stp(w)}</b><span>Lokasi</span><b>${w.up} · ${esc(w.lok)}</b><span>Aksi</span><b><a class="lnk" onclick="go('wpd','${w.id}')">Buka detail pekerjaan</a></b></div>`:`<div class="kv"><span>Lokasi</span><b>${esc(c.loc)}</b><span>UP3</span><b>${c.up}</b><span>Bidang</span><b>${c.bid}</b></div>`)
  :cTab==='tik'?(T.length?`<div class="feedl">${T.map(feedItem).join('')}</div>`:'<p class="note">Belum ada tiket dari kamera ini hari ini.</p>'):(w?`<ul class="tl">${w.log.map(l=>`<li><b>${esc(l[1])}</b><small>${l[0]}</small></li>`).join('')}</ul>`:'<p class="note">Belum ada log.</p>');
 const right=`<div class="card"><div class="ch"><h3>${c.code} · ${esc(c.regu?RG(c.regu).nama:c.loc)}</h3>${camPill(c)}</div><div class="bigv"><div id="bigwrap"><div class="camslot" data-cam="${c.id}" data-mode="big"></div><div class="ctl"><button onclick="camPaused=!camPaused;this.textContent=camPaused?'▶':'⏸'">${camPaused?'▶':'⏸'}</button><span style="flex:1"></span><button onclick="const b=$('#bigwrap');b.requestFullscreen&&b.requestFullscreen()">⛶</button></div></div>${isT()?'':aiPanel(c)}</div>
 ${isT()?'':`<div class="tabs"><button class="${cTab==='info'?'on':''}" onclick="cTab='info';redrawCctv()">Informasi pekerjaan</button><button class="${cTab==='tik'?'on':''}" onclick="cTab='tik';redrawCctv()">Tiket AI (${T.length})</button><button class="${cTab==='log'?'on':''}" onclick="cTab='log';redrawCctv()">Log aktivitas</button></div>`}${info}</div>`;
 return `<div class="two cc">${left}${right}</div>`}
function redrawCctv(){$('#cm').innerHTML=cctvBody();mountCams($('#cm'));tick()}
VIEWS.cctv=function(){const A=camAll(),ups=[...new Set(A.map(c=>c.up))],bids=[...new Set(A.map(c=>c.bid))];
 return `<div class="tool">${pills(cMode,[['list','Daftar'],['wall','Wall']],'setCMode')}<select onchange="cSt=this.value;redrawCctv()"><option value="">Semua status</option>${Object.keys(CST).map(k=>`<option value="${k}" ${cSt===k?'selected':''}>${CST[k][0]}</option>`).join('')}</select>
 <select onchange="cBid=this.value;redrawCctv()"><option value="">Semua bidang</option>${bids.map(b=>`<option ${b===cBid?'selected':''}>${b}</option>`).join('')}</select>
 <select onchange="cUp=this.value;redrawCctv()"><option value="">Semua UP3</option>${ups.map(l=>`<option ${l===cUp?'selected':''}>${l}</option>`).join('')}</select>
 <div class="sr">${ico('search',15)}<input value="${esc(cQ)}" placeholder="Cari kode CCTV, regu, lokasi..." oninput="cQ=this.value;redrawCctv()"></div></div><div id="cm">${cctvBody()}</div>`};
function setCMode(m){cMode=m;rv()}

/* ---------- Jadwal piket ---------- */
let pkMonth=TI.slice(0,7);
VIEWS.piket=function(){const [Y,M]=pkMonth.split('-').map(Number),nd=new Date(Y,M,0).getDate(),days=[...Array(nd)].map((_,i)=>new Date(Y,M-1,i+1)),od=onDuty();
 const short=days.filter(d=>['P','S','M'].some(c=>OPS.filter((o,i)=>shiftOf(i,d)===c).length<2));
 return `<div class="g2"><div class="card"><div class="ch"><h3>Piket sekarang</h3>${pl(SH[od.c][0]+' · '+SH[od.c][1],'b')}</div><div class="pkn">${od.names.map(n=>`<div><div class="av">${esc(n[0])}</div><b>${esc(n)}</b><small>Operator HSSE piket</small></div>`).join('')}</div>
 <p class="note">3 shift · 24/7 · 2 operator per shift · ${OPS.length} operator. Datang maksimal 15 menit sebelum jam masuk.</p></div>
 <div class="card"><div class="ch"><h3>Hari ini</h3></div><div class="kv">${['P','S','M'].map(c=>`<span><em class="sq" style="background:${SH[c][2]}"></em>${SH[c][0]} ${SH[c][1]}</span><b>${OPS.filter((o,i)=>shiftOf(i,NOW)===c).map(o=>esc(o.nama)).join(', ')}</b>`).join('')}</div></div></div>
 <div class="card" style="margin-top:14px"><div class="tool"><h3 style="margin:0;flex:1">Jadwal piket HSSE Control Center · ${BULAN[M-1]} ${Y}</h3><input type="month" value="${pkMonth}" onchange="pkMonth=this.value||pkMonth;rv()">${isA()?'<small>Klik sel untuk mengganti shift</small>':''}</div>
 <div class="tw"><table class="pkt"><thead><tr><th>No</th><th>Nama</th><th>NIP</th>${days.map(d=>`<th class="${d.getDay()===0?'sun':''} ${isoD(d)===TI?'today':''}">${d.getDate()}</th>`).join('')}</tr></thead><tbody>${OPS.map((o,i)=>`<tr><td>${i+1}</td><td><b>${esc(o.nama)}</b></td><td><small>${o.nip}</small></td>${days.map(d=>{const c=shiftOf(i,d);return `<td class="sh ${isoD(d)===TI?'today':''}" style="background:${SH[c][2]}" ${isA()?`onclick="pkCycle(${i},'${isoD(d)}')"`:''} title="${SH[c][0]} ${SH[c][1]}">${c}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>
 <div class="pkl">${Object.keys(SH).map(k=>`<span><em class="sq" style="background:${SH[k][2]}"></em><b>${k}</b> ${SH[k][0]} ${SH[k][1]!=='-'?'· '+SH[k][1]:''}</span>`).join('')}</div>
 ${short.length?`<p class="act">Kurang personel (&lt; 2 operator) pada tanggal ${short.map(d=>d.getDate()).join(', ')}.</p>`:'<p class="note">Semua shift terisi minimal 2 operator.</p>'}
 <div class="sig3"><div>Dibuat,<b>Koordinator Command Center</b></div><div>Mengetahui,<b>Team Leader Operasi</b></div><div>Menyetujui,<b>Asisten Manajer Operasi Sistem Distribusi</b></div></div></div>`};
function pkCycle(i,iso){const d=new Date(iso+'T00:00:00'),O=['P','S','M','L'];PIKET[iso+'|'+i]=O[(O.indexOf(shiftOf(i,d))+1)%4];rv()}

/* ---------- Register CCTV ---------- */
let rgQ='',rgU='',rgB='',rgS='',rgPg=1;
function rgRows(){const q=rgQ.toLowerCase();return CAMS.filter(c=>(!rgU||c.up===rgU)&&(!rgB||c.bid===rgB)&&(!rgS||(rgS==='on'?camOn(c):rgS==='off'?!!c.fault:c.reg===rgS))&&(c.code+' '+c.loc+' '+c.merek).toLowerCase().includes(q))}
function rgTable(){const R=rgRows(),pages=Math.max(1,Math.ceil(R.length/10));rgPg=Math.min(rgPg,pages);
 return `<div class="tw"><table><thead><tr><th>Kode</th><th>Lokasi / regu</th><th>UP3</th><th>Bidang</th><th>Merek</th><th>Register</th><th>Kesehatan</th>${isA()?'<th>Kendala</th>':''}</tr></thead><tbody>${R.slice((rgPg-1)*10,rgPg*10).map(c=>`<tr><td><b>${c.code}</b></td><td>${esc(c.regu?RG(c.regu).nama:c.loc)}<small>${c.kind==='fixed'?'Kamera tetap':'Kit CCTV mobile'}</small></td><td>${c.up}</td><td>${pl(c.bid,'b')}</td><td>${c.merek}</td><td>${pl(c.reg,c.reg==='Produksi'?'g':c.reg==='Commissioning'?'o':'n')}</td><td>${camPill(c)}${c.fault?`<small>${esc(c.fault)}</small>`:''}</td>${isA()?`<td><select onchange="camFault(${c.id},this.value)"><option value="">Normal</option>${['Kendala Power','Kendala Jaringan','Kendala Teknis'].map(k=>`<option ${c.fault===k?'selected':''}>${k}</option>`).join('')}</select></td>`:''}</tr>`).join('')||'<tr><td colspan="8">Tidak ada kamera.</td></tr>'}</tbody></table></div>${pager(rgPg,pages,'rgPg','redrawRg()')}`}
function redrawRg(){$('#rgt').innerHTML=rgTable()}
VIEWS.reg=function(){const P=CAMS.filter(c=>c.reg==='Produksi'),MR=[...new Set(CAMS.map(c=>c.merek))],BD=['Harsus','Yandal','Mitra KHS','PDKB','SCADA'];
 const cell=(u,b)=>{const L=CAMS.filter(c=>c.up===u&&c.bid===b),a=L.filter(c=>c.reg==='Produksi').length;return L.length?`<td class="hc" style="background:rgba(37,99,235,${(.08+a*.22).toFixed(2)})"><b>${a}</b><small>/${L.length}</small></td>`:'<td class="hc">·</td>'};
 return `<div class="stats s6">${kpi('Terdaftar',CAMS.length,'100% kamera','#0f172a','list')}${kpi('Aktif (produksi)',P.length,Math.round(P.length/CAMS.length*100)+'% dari terdaftar','#2563eb','cctv')}${kpi('Online sekarang',CAMS.filter(camOn).length,Math.round(CAMS.filter(camOn).length/P.length*100)+'% dari aktif','#16a34a','shield')}${kpi('Commissioning',CAMS.filter(c=>c.reg==='Commissioning').length,'uji coba','#d97706','cpu')}${kpi('Draft',CAMS.filter(c=>c.reg==='Draft').length,'belum dipasang','#64748b','edit')}${kpi('Offline (kendala)',CAMS.filter(c=>c.fault).length,'power, jaringan, teknis','#dc2626','alert')}</div>
 <div class="two3r" style="margin-top:14px"><div class="card"><div class="ch"><h3>Sebaran CCTV per UP3 × bidang</h3><small>angka besar = aktif, kecil = terdaftar</small></div><div class="tw"><table class="mini"><thead><tr><th>UP3</th>${BD.map(b=>`<th>${b}</th>`).join('')}<th>Total</th></tr></thead><tbody>${UPN.map(u=>`<tr><td><b>${u}</b></td>${BD.map(b=>cell(u,b)).join('')}<td><b>${CAMS.filter(c=>c.up===u&&c.reg==='Produksi').length}</b><small style="display:inline">/${CAMS.filter(c=>c.up===u).length}</small></td></tr>`).join('')}<tr class="tot"><td>Total</td>${BD.map(b=>`<td><b>${CAMS.filter(c=>c.bid===b&&c.reg==='Produksi').length}</b><small style="display:inline">/${CAMS.filter(c=>c.bid===b).length}</small></td>`).join('')}<td><b>${P.length}</b><small style="display:inline">/${CAMS.length}</small></td></tr></tbody></table></div><p class="note">UP3 tercakup: ${new Set(P.map(c=>c.up)).size} dari ${UPN.length}.</p></div>
 <div class="card"><div class="ch"><h3>Per merek</h3></div>${MR.map(m=>{const L=CAMS.filter(c=>c.merek===m),a=L.filter(c=>c.reg==='Produksi').length;return `<div class="mrk"><div><b>${m}</b><span><b>${a}</b> / ${L.length}</span></div><div class="hbt"><i style="width:${a/L.length*100}%;background:var(--pri)"></i></div><small>${Math.round(a/P.length*100)}% dari seluruh kamera aktif</small></div>`}).join('')}<p class="note">Streaming berbagai merek (EZVIZ, Glenz, Dahua, bodycam Hytera) diseragamkan di hub streaming sebelum tampil di Wall dan masuk AI.</p></div></div>
 <div class="card" style="margin-top:14px"><div class="tool"><div class="sr">${ico('search',15)}<input value="${esc(rgQ)}" placeholder="Cari kode, lokasi, merek..." oninput="rgQ=this.value;rgPg=1;redrawRg()"></div>
 <select onchange="rgU=this.value;rgPg=1;redrawRg()"><option value="">Semua UP3</option>${UPN.map(u=>`<option ${u===rgU?'selected':''}>${u}</option>`).join('')}</select>
 <select onchange="rgB=this.value;rgPg=1;redrawRg()"><option value="">Semua bidang</option>${BD.map(b=>`<option ${b===rgB?'selected':''}>${b}</option>`).join('')}</select>
 <select onchange="rgS=this.value;rgPg=1;redrawRg()"><option value="">Semua status</option>${[['Produksi','Produksi'],['Commissioning','Commissioning'],['Draft','Draft'],['on','Online sekarang'],['off','Ada kendala']].map(x=>`<option value="${x[0]}" ${rgS===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div><div id="rgt">${rgTable()}</div></div>`};

/* ---------- Laporan & rekap ---------- */
let lapTab='man',lapP='bulan',rkP='30',rlP='bulan',rkDate=TI;
const setLap=p=>{lapP=p;rv()},setRk=p=>{rkP=p;rv()},setRl=p=>{rlP=p;rv()};
VIEWS.lap=function(){const tabs=[['man','Laporan manajemen'],['rek','Rekap temuan'],['real','Realisasi CCTV']];
 return `<div class="tabs noprint" style="margin-top:0">${tabs.map(t=>`<button class="${lapTab===t[0]?'on':''}" onclick="lapTab='${t[0]}';rv()">${t[1]}</button>`).join('')}</div>${lapTab==='man'?lapMan():lapTab==='rek'?lapRek():lapReal()}`};
function lapMan(){const r=rangeOf(lapP),len=r[1]-r[0],pr=lapP==='bulan'?rangeOf('lalu'):[r[0]-len,r[0]];
 const T=TIK.filter(t=>isConf(t)&&inR(t.t,r)),S=SWAS.filter(s=>inR(s.t,r)),R=rapor(r).filter(x=>x.keg),PR=rapor(pr);
 const RK=R.filter(x=>x.kep!=null),avg=RK.length?Math.round(RK.reduce((a,x)=>a+x.kep,0)/RK.length):0,hd=Math.floor((Date.now()-INS.last)/864e5);
 const up=UPN.map(u=>[u.slice(4),T.filter(t=>t.up===u).length]).sort((a,b)=>b[1]-a[1]);
 const wk=[...Array(8)].map((_,i)=>{const e=rangeOf('minggu')[0]-(8-i)*7*864e5;return [i===7?'Mg lalu':'M-'+(8-i),TIK.filter(t=>isConf(t)&&t.t>=e&&t.t<e+7*864e5).length]});
 const ok=RK.filter(x=>x.on>=3).sort((a,b)=>b.kep-a.kep||a.pel-b.pel)[0],bad=RK.slice().sort((a,b)=>b.pel-a.pel||a.kep-b.kep)[0];
 const rows=R.slice().sort((a,b)=>(b.kep==null?-1:b.kep)-(a.kep==null?-1:a.kep)||b.keg-a.keg);
 window._rap=rows;
 return `<div class="tool noprint">${pills(lapP,[['minggu','Minggu ini'],['bulan','Bulan ini'],['lalu','Bulan lalu']],'setLap')}<span style="flex:1"></span><button class="btn" onclick="window.print()">Export PDF</button><button class="btn" onclick="expRapor()">Export Excel (CSV)</button></div>
 <div class="ph">Laporan manajemen HSSE Control Center · ${PLBL[lapP]} (${fd(new Date(r[0]))} s.d. ${fd(new Date(r[1]-1))})</div>
 <div class="stats">${kpi('Total pelanggaran',T.length,'terkonfirmasi operator','#dc2626','alert')}${kpi('Kepatuhan rata-rata',avg+'%','seluruh tim','#16a34a','shield')}${kpi('SWA terbit',S.length,'Stop Work Authority','#d97706','swa')}${kpi('Hari tanpa kecelakaan',hd,'rekor berjalan','#2563eb','cal')}</div>
 <div class="g2e" style="margin-top:14px"><div class="card"><div class="ch"><h3>Pelanggaran per UP3</h3></div>${vbars(up.map(x=>x[0]),[{n:'Pelanggaran',c:'#60a5fa',v:up.map(x=>x[1])}],{val:1,cols:up.map((x,i)=>i<2?'#f87171':i<5?'#fbbf24':'#60a5fa')})}</div>
 <div class="card"><div class="ch"><h3>Tren pelanggaran 8 minggu</h3></div>${lineCh(wk.map(x=>x[0]),wk.map(x=>x[1]))}</div></div>
 <div class="g2e" style="margin-top:14px">${ok?`<div class="card hero"><div class="hi g">★</div><div><small>TIM TERAMAN</small><b>${esc(ok.g.nama)}</b><small>${ok.g.up} · ${ok.g.bid}</small></div><div class="hv"><b style="color:#16a34a">${ok.kep}%</b><small>${ok.pel} pelanggaran · ${ok.keg} kegiatan</small></div></div>`:''}${bad?`<div class="card hero"><div class="hi r">!</div><div><small>PALING SERING MELANGGAR</small><b>${esc(bad.g.nama)}</b><small>${bad.g.up} · ${bad.g.bid}</small></div><div class="hv"><b style="color:#dc2626">${bad.kep}%</b><small>${bad.pel} pelanggaran · ${bad.keg} kegiatan</small></div></div>`:''}</div>
 <div class="card" style="margin-top:14px"><div class="ch"><h3>Rapor kepatuhan per tim</h3><small>kepatuhan = kegiatan terpantau CCTV tanpa pelanggaran terkonfirmasi</small></div><div class="tw"><table><thead><tr><th>No</th><th>Tim</th><th>UP3</th><th>Bidang</th><th>Kegiatan</th><th>CCTV online</th><th>Pelanggaran</th><th>Kepatuhan</th><th>Tren</th></tr></thead><tbody>${rows.map((x,i)=>{const p=PR.find(y=>y.g.id===x.g.id),tr=p&&p.kep!=null&&x.kep!=null?x.kep-p.kep:0;return `<tr><td>${i+1}</td><td><b>${esc(x.g.nama)}</b></td><td>${x.g.up}</td><td>${x.g.bid}</td><td>${x.keg}</td><td>${Math.round(x.on/x.keg*100)}%</td><td>${x.pel}</td><td>${x.kep==null?'<small>tidak terpantau</small>':`<b style="color:${x.kep>=90?'#16a34a':x.kep>=75?'#d97706':'#dc2626'}">${x.kep}%</b>`}</td><td>${x.kep==null?'<small>–</small>':tr>0?'<span class="okc">▲ '+tr+'</span>':tr<0?'<span class="bdc">▼ '+(-tr)+'</span>':'<small>–</small>'}</td></tr>`}).join('')||'<tr><td colspan="9">Belum ada kegiatan pada periode ini.</td></tr>'}</tbody></table></div></div>`}
function expRapor(){const R=window._rap||[];dlCsv('rapor-kepatuhan-'+lapP+'-'+TI+'.csv',[['Tim','UP3','Bidang','Kegiatan','CCTV online (%)','Pelanggaran','Kepatuhan (%)']].concat(R.map(x=>[x.g.nama,x.g.up,x.g.bid,x.keg,Math.round(x.on/x.keg*100),x.pel,x.kep])))}
function lapRek(){const r=rangeOf(rkP),len=r[1]-r[0],pr=[r[0]-len,r[0]],A=TIK.filter(t=>inR(t.t,r)),PA=TIK.filter(t=>inR(t.t,pr)),V=A.filter(t=>t.status!=='ditolak'),C=A.filter(isConf);
 const nd=Math.round(len/864e5),days=[...Array(nd)].map((_,i)=>r[0]+i*864e5);
 const ser=JAPD.map(j=>({n:j,c:JC[j],v:days.map(d=>V.filter(t=>t.jenis===j&&t.t>=d&&t.t<d+864e5).length)}));
 const ch=PA.length?Math.round((A.length-PA.length)/PA.length*100):0;
 const perCam={};C.forEach(t=>{const k=CM(t.cam).code+' · '+rName(t);perCam[k]=(perCam[k]||0)+1});const top=Object.entries(perCam).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const dd=new Date(rkDate+'T00:00:00').getTime(),D=TIK.filter(t=>t.t>=dd&&t.t<dd+864e5&&t.status!=='ditolak').sort((a,b)=>b.t-a.t);
 return `<div class="tool noprint">${pills(rkP,[['30','30 hari'],['60','60 hari'],['bulan','Bulan ini']],'setRk')}<span style="flex:1"></span><button class="btn" onclick="window.print()">Export PDF</button></div>
 <div class="ph">Rekapitulasi temuan · hasil monitoring CCTV HSSE Control Center · ${PLBL[rkP]}</div>
 <div class="g2e w"><div class="card"><div class="ch"><h3>Tren pelanggaran APD</h3><small>deteksi AI per hari (tidak termasuk yang ditolak)</small></div>${vbars(days.map(d=>{const x=new Date(d);return pad(x.getDate())+'/'+pad(x.getMonth()+1)}),ser,{lab:10,h:220,w:720})}</div>
 <div class="stats1">${kpi('Total deteksi',A.length,`<span class="${ch>0?'bdc':'okc'}">${ch>0?'▲':'▼'} ${Math.abs(ch)}%</span> dibanding periode sebelumnya`,'#2563eb','cpu')}${kpi('Rata-rata harian',(A.length/nd).toFixed(1),'kasus per hari','#7c3aed','cal')}${kpi('Total CCTV',CAMS.filter(c=>c.reg==='Produksi').length,'kamera produksi','#16a34a','cctv')}</div></div>
 <div class="g3" style="margin-top:14px"><div class="card"><div class="ch"><h3>Jenis pelanggaran</h3><small>terkonfirmasi</small></div>${donutRow(JAPD.map(j=>[j,C.filter(t=>t.jenis===j).length,JC[j]]),'Kasus')}</div>
 <div class="card"><div class="ch"><h3>Bidang dengan pelanggaran terbanyak</h3></div>${hbars(['Harsus','Mitra KHS','Yandal','PDKB','SCADA'].map(b=>[b,C.filter(t=>t.bid===b).length,BC[b]]).sort((a,b)=>b[1]-a[1]))}</div>
 <div class="card"><div class="ch"><h3>Pelanggaran per CCTV (top 5)</h3></div>${hbars(top.map(x=>[x[0],x[1],'#2563eb']))}</div></div>
 <div class="g2e w" style="margin-top:14px"><div class="card"><div class="ch"><h3>Dokumentasi temuan</h3><input type="date" class="noprint" value="${rkDate}" onchange="rkDate=this.value||rkDate;rv()"></div><div class="tw"><table><thead><tr><th>Waktu</th><th>Device / lokasi</th><th>Pesan deteksi</th><th>Aset</th><th>Severity</th><th>Gambar</th></tr></thead><tbody>${D.slice(0,12).map(t=>`<tr><td class="nw">${hm(t.t)}</td><td><b>${CM(t.cam).code}</b><small>${esc(rName(t))} · ${t.up.slice(4)}</small></td><td>${jPill(t.jenis)}</td><td>${pl(t.bid,'b')}</td><td>${sevPill(t.sev)||'<small>belum divalidasi</small>'}</td><td>${snapHtml(t.cam,t.jenis,t.seed,'th')}</td></tr>`).join('')||'<tr><td colspan="6">Tidak ada temuan pada tanggal ini.</td></tr>'}</tbody></table></div>
 <div class="dsum"><span>Total temuan <b>${D.length}</b></span>${JAPD.map(j=>`<span style="color:${JC[j]}">${j} <b>${D.filter(t=>t.jenis===j).length}</b></span>`).join('')}</div></div>
 <div class="card"><div class="ch"><h3>Riwayat pelanggaran terbaru</h3></div><div class="feedl">${C.slice(0,7).map(feedItem).join('')}</div></div></div>`}
function lapReal(){const r=rangeOf(rlP),K=kegAll().filter(k=>inR(k.ms,r));
 const tb=(b)=>UPN.map(u=>{const L=K.filter(k=>k.bid===b&&k.up===u);return {u,n:L.length,on:L.filter(k=>k.on).length}}).filter(x=>x.n).map(x=>Object.assign(x,{p:x.on/x.n*100})).sort((a,b)=>b.p-a.p);
 const H=tb('Harsus'),Y=tb('Yandal'),KH=REGU.filter(g=>g.bid==='Mitra KHS').map(g=>{const L=K.filter(k=>k.regu===g.id);return {g,n:L.length,on:L.filter(k=>k.on).length}}).sort((a,b)=>b.on/(b.n||1)-a.on/(a.n||1));
 const HK=K.filter(k=>k.bid==='Harsus'),hon=HK.filter(k=>k.on).length,YT=Y.reduce((a,x)=>[a[0]+x.on,a[1]+x.n-x.on],[0,0]);
 const why={};K.filter(k=>!k.on).forEach(k=>{why[k.why]=(why[k.why]||0)+1});
 const kl=b=>REGU.filter(g=>g.bid===b).map(g=>{const L=K.filter(k=>k.regu===g.id),on=L.filter(k=>k.on).length;return {g,on,off:L.length-on,sk:on-(L.length-on)}}).filter(x=>x.on+x.off).sort((a,b)=>b.sk-a.sk);
 const pc=p=>`<b style="color:${p>=95?'#16a34a':p>=85?'#d97706':'#dc2626'}">${p.toFixed(1)}%</b>`,rc=p=>p>=95?'r-g':p>=80?'r-y':'r-r';
 const klas=(b,c)=>{const L=kl(b);return `<div class="card"><div class="ch"><h3 style="color:${c}">${b}</h3><small>skor = online − offline</small></div><table class="mini"><thead><tr><th>Pelaksana</th><th>Online</th><th>Offline</th><th>Skor</th></tr></thead><tbody>${L.slice(0,6).map((x,i)=>`<tr><td>${i+1}. ${esc(x.g.nama)}</td><td>${x.on}</td><td>${x.off}</td><td><b>${x.sk}</b></td></tr>`).join('')}</tbody></table>${L[0]?`<div class="juara">🏅 Klasemen ${PLBL[rlP].toLowerCase()}: <b>${esc(L[0].g.nama)}</b></div>`:''}</div>`};
 return `<div class="tool noprint">${pills(rlP,[['bulan','Bulan ini'],['lalu','Bulan lalu'],['60','60 hari']],'setRl')}<span style="flex:1"></span><button class="btn" onclick="window.print()">Export PDF</button></div>
 <div class="ph">Realisasi CCTV HSSE Control Center · ${PLBL[rlP]}</div>
 <div class="g2e"><div class="card"><div class="ch"><h3>Aktivitas Harsus</h3><small>${HK.length} kegiatan</small></div><div class="dnr2">${donutSvg([['Online',hon,'#16a34a'],['Offline',HK.length-hon,'#ef4444']],'% online '+(HK.length?Math.round(hon/HK.length*100):0),130)}<table class="mini"><thead><tr><th>Area</th><th>Jml WO</th><th>Online</th><th>% Online</th></tr></thead><tbody>${H.map(x=>`<tr><td>${x.u.slice(4)}</td><td>${x.n}</td><td>${x.on}</td><td>${pc(x.p)}</td></tr>`).join('')}</tbody></table></div></div>
 <div class="card"><div class="ch"><h3>Tim Yandal</h3><small>${YT[0]+YT[1]} kegiatan</small></div><div class="dnr2">${donutSvg([['Online',YT[0],'#f59e0b'],['Offline',YT[1],'#2563eb']],'% online '+(YT[0]+YT[1]?Math.round(YT[0]/(YT[0]+YT[1])*100):0),130)}<table class="mini"><thead><tr><th>Unit</th><th>Online</th><th>Offline</th><th>% Online</th></tr></thead><tbody>${Y.map(x=>`<tr class="${rc(x.p)}"><td>${x.u.slice(4)}</td><td>${x.on}</td><td>${x.n-x.on}</td><td>${x.p.toFixed(1)}%</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${YT[0]}</td><td>${YT[1]}</td><td>${YT[0]+YT[1]?(YT[0]/(YT[0]+YT[1])*100).toFixed(1):0}%</td></tr></tbody></table></div></div></div>
 <div class="g2e" style="margin-top:14px"><div class="card"><div class="ch"><h3>Mitra KHS</h3><small>kegiatan vs CCTV online</small></div><table class="mini"><thead><tr><th>Pelaksana</th><th>Jml kegiatan</th><th>Jml online</th><th>% Online</th></tr></thead><tbody>${KH.map(x=>`<tr><td>${esc(x.g.nama)}<small>${x.g.up}</small></td><td>${x.n}</td><td>${x.on}</td><td>${x.n?pc(x.on/x.n*100):'-'}</td></tr>`).join('')}</tbody></table></div>
 <div class="card"><div class="ch"><h3>Top alasan offline</h3></div>${hbars(Object.entries(why).sort((a,b)=>b[1]-a[1]).map(x=>[x[0],x[1],'#2563eb']))}<p class="note">Sumber: catatan offline per kegiatan. Kegiatan tanpa CCTV online tidak bisa dipantau AI.</p></div></div>
 <div class="g3" style="margin-top:14px">${klas('Harsus','#2563eb')}${klas('Yandal','#d97706')}${klas('Mitra KHS','#16a34a')}</div>`}

/* ---------- User & master data ---------- */
let usq='',usPg=1,mdTab='up3';
function usTable(){const q=usq.toLowerCase(),R=USERS.map((u,i)=>[u,i]).filter(([u])=>(u.nama+u.user+u.role).toLowerCase().includes(q)),pages=Math.max(1,Math.ceil(R.length/6));usPg=Math.min(usPg,pages);
 return `<div class="tw"><table><thead><tr><th>No</th><th>Nama</th><th>Username</th><th>Role</th><th>Regu</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${R.slice((usPg-1)*6,usPg*6).map(([u,i],n)=>`<tr><td>${(usPg-1)*6+n+1}</td><td>${esc(u.nama)}</td><td>${esc(u.user)}</td><td>${esc(u.role)}</td><td>${(u.regus||[]).map(r=>esc(RG(r)?RG(r).nama:r)).join(', ')||'-'}</td><td>${pl(u.aktif?'Aktif':'Nonaktif',u.aktif?'g':'n')}</td><td><button class="ibtn" title="Edit" onclick="usForm(${i})">${ico('edit',16)}</button><button class="ibtn d" title="Hapus" onclick="usDel(${i})">${ico('trash',16)}</button></td></tr>`).join('')}</tbody></table></div>${pager(usPg,pages,'usPg','redrawUs()')}`}
function redrawUs(){$('#ust').innerHTML=usTable()}
VIEWS.usr=function(){return `<div class="card"><div class="tool"><div class="sr">${ico('search',15)}<input value="${esc(usq)}" placeholder="Cari nama atau username..." oninput="usq=this.value;usPg=1;redrawUs()"></div><button class="btn p" onclick="usForm(-1)">+ Tambah User</button></div><div id="ust">${usTable()}</div>
 <p class="note">Pengawas lapangan: safety briefing, konfirmasi mulai/selesai kerja, kirim bukti perbaikan SWA. Petugas lapangan: persiapan kerja (APD & alat), jawab teguran radio, akui SWA.</p></div>`};
function usForm(i){const u=i>=0?USERS[i]:{nama:'',user:'',pass:'',role:'Petugas Lapangan',aktif:1,regus:[]},d=$('#dlg');d.className='';d.dataset.tk='';
 d.innerHTML=`<h3 style="margin-top:0">${i>=0?'Edit':'Tambah'} User</h3><div class="fg"><label>Nama</label><input id="un" value="${esc(u.nama)}"></div><div class="fg"><label>Username</label><input id="uu" value="${esc(u.user)}"></div><div class="fg"><label>Password ${i>=0?'(kosongkan jika tidak diubah)':''}</label><input id="up" type="password"></div><div class="fg"><label>Role</label><select id="ur">${ROLES.map(r=>`<option ${r[0]===u.role?'selected':''}>${r[0]}</option>`).join('')}</select></div>
 <div class="fg"><label>Regu (untuk pengawas / petugas lapangan, bisa lebih dari satu)</label><select id="urg" multiple size="5">${REGU.map(r=>`<option value="${r.id}" ${(u.regus||[]).includes(r.id)?'selected':''}>${esc(r.nama)} · ${r.up}</option>`).join('')}</select></div>
 <label class="chk"><input type="checkbox" id="ua" ${u.aktif?'checked':''}> Akun aktif</label><div class="rt"><button class="btn" onclick="$('#dlg').close()">Batal</button><button class="btn p" onclick="usSave(${i})">Simpan</button></div>`;if(!d.open)d.showModal()}
function usSave(i){const nama=$('#un').value.trim(),user=$('#uu').value.trim(),pw=$('#up').value,role=$('#ur').value,regus=[...$('#urg').selectedOptions].map(o=>o.value);
 if(!nama||!user){toast('Nama dan username wajib diisi.');return}if(i<0&&!pw){toast('Password wajib diisi untuk user baru.');return}
 if(USERS.some((x,j)=>x.user===user&&j!==i)){toast('Username sudah dipakai.');return}
 const akses=ROLES.find(r=>r[0]===role)[1];if(akses==='pekerja'&&!regus.length){toast('Pilih minimal satu regu untuk pengawas / petugas lapangan.');return}
 const o={nama,user,role,akses,aktif:$('#ua').checked?1:0,regus:akses==='pekerja'?regus:[]};
 if(i>=0){Object.assign(USERS[i],o);if(pw)USERS[i].pass=pw}else USERS.push(Object.assign(o,{pass:pw}));
 $('#dlg').close();redrawUs();toast('User disimpan.')}
function usDel(i){if(USERS[i].user===me.user){toast('Anda tidak dapat menghapus akun yang sedang dipakai.');return}if(USERS[i].akses==='admin'&&USERS.filter(u=>u.akses==='admin'&&u.aktif).length<=1){toast('Minimal harus ada satu akun admin aktif.');return}ask('Hapus user '+USERS[i].nama+'?',()=>{USERS.splice(i,1);redrawUs()})}
VIEWS.md=function(){const tabs=[['up3','UP3 / ULP'],['regu','Regu & petugas'],['k3','Aturan K3 (JSA/HIRARC)'],['sev','Severity & SOP']];let body='';
 if(mdTab==='up3')body=`<table><thead><tr><th>UP3</th><th>ULP</th><th>Regu</th><th>CCTV terdaftar</th></tr></thead><tbody>${UNITS.map(([u,k,ul])=>`<tr><td><b>${u}</b><small>${k}</small></td><td>${ul.join(', ')}</td><td>${REGU.filter(r=>r.up===u).length}</td><td>${CAMS.filter(c=>c.up===u).length}</td></tr>`).join('')}</tbody></table>`;
 else if(mdTab==='regu')body=`<table><thead><tr><th>Regu</th><th>Bidang</th><th>UP3 / ULP</th><th>Radio</th><th>Anggota</th><th>Kamera</th></tr></thead><tbody>${REGU.map(r=>`<tr><td><b>${esc(r.nama)}</b><small>${r.id}</small></td><td>${r.bid}</td><td>${r.up}<small>${r.ulp}</small></td><td>${r.kanal}</td><td>${r.tim.map(esc).join(', ')}</td><td>${camOfRegu(r.id).code}<small>${camOfRegu(r.id).merek}</small></td></tr>`).join('')}</tbody></table>`;
 else if(mdTab==='k3')body=`<table><thead><tr><th>Objek</th><th>Jenis pekerjaan</th><th>Bahaya (JSA/HIRARC)</th><th>APD wajib</th><th>Alat kerja</th></tr></thead><tbody>${Object.entries(RULES).map(([k,x])=>`<tr><td><b>${k}</b></td><td>${x.nm}</td><td>${x.jsa.join(', ')}</td><td>${x.apd.join(', ')}</td><td>${x.alat.join(', ')}</td></tr>`).join('')}</tbody></table><p class="note">Aturan ini dipakai AI untuk mengecek kepatuhan per pekerjaan dan menjadi checklist persiapan kerja di SAFELY.</p>`;
 else body=`<table><thead><tr><th>Severity</th><th>Batas respons</th><th>Tindakan</th><th>Kriteria</th></tr></thead><tbody>${Object.entries(SEV).map(([k,x])=>`<tr><td>${sevPill(k)}</td><td>${x.lim>=600?x.lim/60+' menit':x.lim+' detik'}</td><td>${x.act}</td><td>${x.ket}</td></tr>`).join('')}</tbody></table>
 <h4>Alasan tolak tiket</h4><table><tbody>${TOLAK.map(x=>`<tr><td><b>${x[0]}</b></td><td>${x[1]}</td></tr>`).join('')}</tbody></table>
 <h4>SOP HCC</h4><ul class="sop"><li>Jumlah pekerjaan berlangsung harus sama dengan jumlah CCTV ON.</li><li>CCTV wajib tampil ≤ 10 menit sejak pekerjaan dimulai; lewat dari itu terbit tiket trouble.</li><li>Teguran radio tidak dijawab dalam 60 detik: Call Alert lalu eskalasi ke pengawas.</li><li>SWA tidak diakui dalam batas severity: eskalasi ke UP3/ULP & manajemen.</li><li>Setiap temuan ditindaklanjuti dengan teguran atau SWA dan dicatat sebagai laporan.</li></ul>`;
 return `<div class="card"><div class="tabs" style="margin-top:0">${tabs.map(t=>`<button class="${mdTab===t[0]?'on':''}" onclick="mdTab='${t[0]}';rv()">${t[1]}</button>`).join('')}</div><div class="tw">${body}</div><p class="note">Master data bersifat tampilan saja pada prototype ini.</p></div>`};

/* ---------- Peta intensitas ---------- */
const PT=[['UP3 Semarang',110.42,-7.0,32],['UP3 Magelang',110.22,-7.47,28],['UP3 Sukoharjo',110.84,-7.68,23],['UP3 Purwokerto',109.24,-7.42,9],['UP3 Tegal',109.14,-6.87,9],['UP3 Grobogan',110.92,-7.08,7],['UP3 Cilacap',109.01,-7.72,6],['UP3 Salatiga',110.5,-7.33,6],['UP3 Kudus',110.84,-6.8,5],['UP3 Klaten',110.6,-7.7,4],['UP3 Surakarta',110.82,-7.57,4],['UP2D Jateng',110.3,-6.93,2],['UP3 Pekalongan',109.68,-6.89,1],['UP3 Yogyawono',110.37,-7.78,1],['UP3 Sedayu',110.2,-7.9,0]];
const LAND=[[108.5,-6.75],[109,-6.85],[109.3,-6.88],[109.7,-6.88],[110,-6.9],[110.4,-6.93],[110.55,-6.95],[110.62,-6.78],[110.8,-6.6],[110.95,-6.45],[111.1,-6.65],[111.2,-6.9],[111.4,-6.85],[111.4,-7.9],[111,-8.15],[110.5,-8.02],[110,-7.95],[109.6,-7.75],[109.2,-7.68],[108.9,-7.7],[108.5,-7.62]];
const pj=(lo,la)=>[((lo-108.5)*310).toFixed(1),((-6.4-la)*311).toFixed(1)];
const kat=v=>v>100?['Sangat tinggi','#ef4444']:v>50?['Tinggi','#fb923c']:v>20?['Sedang','#f59e0b']:['Rendah','#16a34a'];
let ptDate=TI,ptSel=null,ptMap=null,ptLayer=null,ptFallback=false,ptTimer=null,ptMarkers={};
function ptData(){if(ptDate===TI)return PT.map(x=>x.slice());let h=0;for(const ch of ptDate)h=(h*31+ch.charCodeAt(0))%97;return PT.map((x,i)=>{const y=x.slice();y[3]=Math.round(x[3]*(0.5+((h+i*7)%10)/10));return y})}
function camOf(n){const l=camAll().filter(c=>c.up===n);return [l.filter(camOn).length,l.length]}
function svgMap(D){const land=LAND.map(([a,b])=>pj(a,b).join(',')).join(' ');
 const mk=D.map(x=>{const [px,py]=pj(x[1],x[2]),r=13+Math.sqrt(x[3])*2.6,k=kat(x[3]);
  return `<g class="mk" onclick="ptPick('${x[0]}')"><circle cx="${px}" cy="${py}" r="${r}" fill="${k[1]}" stroke="${ptSel===x[0]?'#0c1f4a':'#fff'}" stroke-width="${ptSel===x[0]?4:3}"/><text x="${px}" y="${+py+5}" text-anchor="middle" fill="#fff" font-weight="700" font-size="14">${x[3]}</text><text x="${px}" y="${+py+r+13}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a" stroke="#fff" stroke-width="3" paint-order="stroke">${x[0]}</text></g>`}).join('');
 return `<svg viewBox="0 0 900 560"><rect width="900" height="560" fill="#a9d3df"/><polygon points="${land}" fill="#e8e4d4" stroke="#8fb5a0" stroke-width="2"/><text x="380" y="90" font-style="italic" fill="#5b8fa3" font-size="14">Laut Jawa</text><text x="420" y="520" font-style="italic" fill="#5b8fa3" font-size="14">Samudra Hindia</text>${mk}</svg><p class="note" style="margin:6px 10px">${ptNote}</p>`}
function ppWp(n){wpu=n;wps='';wpq='';wpb='';wpdt='today';wpPg=1;go('wp')}
function ppCctv(n){cUp=n;cSt='';cQ='';cBid='';cMode='list';go('cctv')}
function popHtml(x){const n=x[0],k=kat(x[3]),cm=camOf(n),ws=scope().filter(w=>w.up===n&&w.dt===TI),det=!isT(),tk=TIK.filter(t=>t.up===n&&t.t>=DAY0&&t.status!=='ditolak').length;
 return `<div class="pp"><div class="pph"><b>${esc(n)}</b><span class="pl" style="background:${k[1]}22;color:${k[1]}">${k[0]}</span></div>
 <div class="ppg"><div><small>Pekerjaan</small><b>${x[3]}</b></div><div><small>CCTV live</small><b>${cm[1]?cm[0]+'/'+cm[1]:'-'}</b></div><div><small>Temuan AI</small><b>${det?tk:'-'}</b></div></div>
 ${det&&ws.length?`<div class="ppl">${ws.slice(0,3).map(w=>`<div><span><b>${w.id.replace(/^WP-\d+-/,'WP-')}</b> ${esc(w.lok)}</span>${stp(w)}</div>`).join('')}${ws.length>3?`<small>+${ws.length-3} WP lainnya</small>`:''}</div>`:''}
 ${cm[1]===0?'<small>Belum ada kamera CCTV di unit ini.</small>':''}
 <div class="ppb">${det&&ws.length?`<button class="btn p sm" onclick="ppWp('${n}')">Lihat WP</button>`:''}${cm[1]?`<button class="btn sm" onclick="ppCctv('${n}')">Lihat CCTV</button>`:''}</div></div>`}
function ptMark(n){ptSel=n;drawPanels();Object.keys(ptMarkers).forEach(k=>{const el=ptMarkers[k].getElement();if(el&&el.firstChild)el.firstChild.classList.toggle('sel',k===n)})}
function ptPick(n){const x=PT.find(q=>q[0]===n);
 if(ptFallback||!ptMap){ptSel=n;drawPanels();drawMarkers();return}
 ptMark(n);const m=ptMarkers[n];if(!m||!x)return;
 ptMap.flyTo([x[2],x[1]],Math.max(ptMap.getZoom(),9),{duration:.5});
 let opened=false;const open=()=>{if(opened)return;opened=true;if(ptMarkers[n])ptMarkers[n].openPopup()};ptMap.once('moveend',open);setTimeout(open,900)}
function fallbackMap(msg){if(msg)ptNote=msg;if(ptFallback)return;ptFallback=true;if(ptMap){try{ptMap.remove()}catch(e){}ptMap=null;ptLayer=null}
 const m=$('#ptmap'),sv=$('#ptsvg');if(m)m.style.display='none';if(sv)sv.style.display='block';drawMarkers();if($('#ptdet'))drawPanels()}
const OSM_URL='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_OPT={maxZoom:19,referrerPolicy:'origin',attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'};
let ptNote='Tile peta online tidak dapat dimuat (periksa koneksi internet), jadi memakai peta sederhana.';
function initMap(){const el=$('#ptmap');if(!el)return;
 if(ptMap){try{ptMap.remove()}catch(e){}ptMap=null}
 clearTimeout(ptTimer);ptFallback=false;
 if(typeof L==='undefined'){fallbackMap();return}
 if(location.protocol==='file:'){fallbackMap('Peta OpenStreetMap hanya tampil jika web dibuka lewat http/https (hosting atau localhost), bukan klik dua kali file.');return}
 ptMap=L.map(el,{scrollWheelZoom:false}).setView([-7.3,110.2],8);
 let ok=0,bad=0;const tl=L.tileLayer(OSM_URL,OSM_OPT).addTo(ptMap);
 tl.on('tileload',()=>{ok++});tl.on('tileerror',()=>{bad++;if(!ok&&bad>=6)fallbackMap()});
 ptMap.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
 ptTimer=setTimeout(()=>{if(!ok&&$('#ptmap'))fallbackMap()},8000);
 ptLayer=L.layerGroup().addTo(ptMap);drawMarkers();
 setTimeout(()=>{if(ptMap){ptMap.invalidateSize();ptMap.fitBounds(PT.map(x=>[x[2],x[1]]),{padding:[30,30]})}},80)}
function drawMarkers(){const D=ptData();
 if(ptFallback){const sv=$('#ptsvg');if(sv)sv.innerHTML=svgMap(D);return}
 if(!ptMap||!ptLayer)return;ptLayer.clearLayers();ptMarkers={};
 D.forEach(x=>{const k=kat(x[3]),z=Math.round(30+Math.sqrt(x[3])*5);
  const ic=L.divIcon({className:'',iconSize:[z,z],iconAnchor:[z/2,z/2],html:`<div class="lm ${ptSel===x[0]?'sel':''}" style="background:${k[1]}">${x[3]}</div><span class="ll">${x[0]}</span>`});
  ptMarkers[x[0]]=L.marker([x[2],x[1]],{icon:ic,title:x[0]}).bindPopup(()=>popHtml(x),{minWidth:250,maxWidth:300}).on('click',()=>ptMark(x[0])).addTo(ptLayer)})}
VIEWS.peta=function(){return `<div class="pt-h"><div class="pt-b"><img class="plnlogo" src="img/logo-pln.png" alt="PLN" style="height:52px"><div><b>HSSE</b><small>UP2D JATENG</small></div></div><div><h1>PETA INTENSITAS PEKERJAAN PER UP3</h1><p>Dengan pantauan CCTV online</p></div><div class="pt-d"><span style="color:#64748b">Periode data (harian)</span><input type="date" id="ptd" value="${ptDate}" onchange="ptDate=this.value||ptDate;ptSel=null;drawPanels();drawMarkers()"></div></div>
 <div class="pt-w"><div class="card" id="ptl"></div><div><div class="pt-m"><div id="ptmap"></div><div id="ptsvg" style="display:none"></div></div><div id="ptdet"></div></div><div class="card" id="ptr"></div></div>`};
AFTER.peta=function(){drawPanels();initMap()};
function drawPanels(){if(!$('#ptdet'))return;const D=ptData(),tot=D.reduce((a,x)=>a+x[3],0),act=D.filter(x=>x[3]>0).length,rk=[...D].sort((a,b)=>b[3]-a[3]);
 const sel=ptSel&&D.find(x=>x[0]===ptSel),cm=sel?camOf(sel[0]):null;
 const hrs={};TIK.filter(t=>t.t>=DAY0-27*864e5&&isConf(t)).forEach(t=>{const h=new Date(t.t).getHours();hrs[h]=(hrs[h]||0)+1});const busy=Object.entries(hrs).sort((a,b)=>b[1]-a[1])[0];
 $('#ptdet').innerHTML=ptFallback?(sel?`<div class="card" style="margin-top:12px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><div><h3 style="margin:0">${sel[0]}</h3><small>${sel[3]} pekerjaan · intensitas ${kat(sel[3])[0].toLowerCase()} · CCTV live ${cm[0]} dari ${cm[1]} kamera</small></div><button class="btn p" onclick="ppCctv('${sel[0]}')">Lihat CCTV</button></div>`:`<p class="note">Klik lingkaran atau peringkat unit untuk melihat detail dan status CCTV-nya.</p>`):'<p class="note">Klik lingkaran atau peringkat unit untuk membuka data lokasi.</p>';
 $('#ptl').innerHTML=`<div style="margin-bottom:10px"><small>Total pekerjaan</small><div style="font-size:28px;font-weight:700">${tot}</div></div><div style="margin-bottom:10px"><small>Unit pelaksana aktif</small><div style="font-size:24px;font-weight:700">${act}</div><small>UP3 dengan ≥ 1 laporan</small></div><div style="margin-bottom:10px"><small>Jam rawan pelanggaran</small><div style="font-size:24px;font-weight:700">${busy?pad(busy[0])+'.00':'-'}</div><small>dari temuan AI 28 hari</small></div><div style="margin-bottom:14px"><small>Rata-rata pekerjaan/jam</small><div style="font-size:24px;font-weight:700">${(tot/10).toFixed(1)}</div><small>Per 10 jam kerja</small></div><b>Kategori intensitas</b>${[['Rendah','#16a34a','≤ 20'],['Sedang','#f59e0b','21 – 50'],['Tinggi','#fb923c','51 – 100'],['Sangat tinggi','#ef4444','> 100']].map(k=>`<div class="ks"><em style="background:${k[1]}"></em><span style="flex:1">${k[0]}</span><small style="display:inline">${k[2]}</small></div>`).join('')}`;
 $('#ptr').innerHTML=`<small style="font-weight:700">PERINGKAT UNIT PELAKSANA</small><div style="margin-top:8px">${rk.map((x,i)=>`<button class="rk" onclick="ptPick('${x[0]}')"><i style="background:${kat(x[3])[1]}">${i+1}</i><b>${x[0]}</b><b style="color:${kat(x[3])[1]}">${x[3]}</b></button>`).join('')}</div>`}

/* ---------- Detak 1 detik: hitung mundur, jam, eskalasi SWA ---------- */
function tick(){const n=Date.now();
 $$('.cd').forEach(e=>{const r=(+e.dataset.u-n)/1000;e.textContent=r>0?mmss(r)+' tersisa':(e.dataset.x||'lewat')+' '+mmss(-r);e.classList.toggle('late',r<=0)});
 $$('.cu').forEach(e=>{e.textContent=mmss((n-+e.dataset.f)/1000)});
 const d=new Date(),tt=pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
 $$('.ts').forEach(e=>{e.textContent=fd(d)+' '+tt});const ck=$('#clk');if(ck)ck.textContent=tt.replace(/:/g,'.')}
setInterval(()=>{tick();const n=Date.now();
 SWAS.forEach(s=>{if(s.step==='terbit'&&!s.esk&&n>s.t+SEV[s.sev].lim*1000){s.esk=true;tlog(s,'Tidak diakui dalam '+SEV[s.sev].lim+' dtk: eskalasi ke UP3/ULP & manajemen (BPM-09)');const w=WPid(s.wp);if(w)lg(w,'Eskalasi SWA '+s.no+' ke UP3/ULP & manajemen');
  notify('Manajemen '+s.up+' & K3 UID','⏱️ Eskalasi: '+s.no+' belum diakui lapangan lebih dari '+SEV[s.sev].lim+' dtk');if(me&&isA())toast('Eskalasi: '+s.no+' belum diakui lapangan.');updBell()}})},1000);

loginPage();
