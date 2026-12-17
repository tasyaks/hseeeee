/* =====================================================================
   Sistem Monitoring & Pengawasan Pekerjaan Berbasis CCTV Online (HCC)
   core.js: helper, data contoh, kamera, dan logika alur BPM
   (sinkronisasi WP, persiapan kerja, deteksi AI -> tiket, validasi,
   teguran radio, Stop Work Authority, piket operator)
   ===================================================================== */
const $=(s,e=document)=>e.querySelector(s);
const $$=(s,e=document)=>[...e.querySelectorAll(s)];
const pad=(n,l=2)=>String(n).padStart(l,'0');
const fd=d=>pad(d.getDate())+'-'+pad(d.getMonth()+1)+'-'+d.getFullYear();
const ymd=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate());
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addD=n=>{const d=new Date();d.setDate(d.getDate()+n);return d};
const NOW=new Date(),TD=fd(NOW),TY=ymd(NOW),TI=isoD(NOW);
const DAY0=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()).getTime();
const hm=ms=>{const d=new Date(ms);return pad(d.getHours())+'.'+pad(d.getMinutes())};
const dtm=ms=>fd(new Date(ms))+' '+hm(ms);
const nowT=()=>hm(Date.now());
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mmss=s=>{s=Math.max(0,Math.round(s));return pad(Math.floor(s/60))+':'+pad(s%60)};
const durTxt=ms=>{const m=Math.max(0,Math.round(ms/60000));return m<60?m+' mnt':Math.floor(m/60)+' j '+(m%60)+' mnt'};
const HARI=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

const IC={
 dash:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
 wp:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
 cctv:'<path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
 map:'<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4z"/><path d="M8 2v16M16 6v16"/>',
 swa:'<path d="M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86z"/><path d="M12 8v4M12 16h.01"/>',
 lap:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
 user:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
 user1:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
 lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 data:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
 search:'<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
 edit:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/>',
 trash:'<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
 alert:'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
 tik:'<path d="M3 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
 cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 radio:'<rect x="6" y="7" width="12" height="15" rx="2"/><path d="M10 7V2M10 12h4M10 16h4"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
 cpu:'<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>'};
const ico=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;

/* ---------- Angka acak berbenih (data contoh selalu sama) ---------- */
let _s=20261208;
function rnd(){_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const pick=a=>a[Math.floor(rnd()*a.length)];
const wpick=a=>{let r=rnd()*a.reduce((s,x)=>s+x[1],0);for(const x of a){if((r-=x[1])<0)return x[0]}return a[0][0]};

/* ---------- Master data ---------- */
const UNIT='UP2DJTG';
const UNITS=[['UP3 Semarang','SMG',['Semarang Selatan','Semarang Timur','Boja']],['UP3 Magelang','MGL',['Magelang Kota','Purworejo','Temanggung']],['UP3 Sukoharjo','SKH',['Jatisrono','Wonogiri']],['UP3 Purwokerto','PWT',['Ajibarang','Banyumas']],['UP3 Tegal','TGL',['Tegal Kota','Brebes']],['UP3 Cilacap','CLP',['Kebumen','Majenang']],['UP3 Klaten','KLT',['Klaten Kota','Delanggu']],['UP3 Kudus','KDS',['Kudus Kota','Jepara']],['UP3 Salatiga','SLT',['Salatiga','Ambarawa']],['UP3 Surakarta','SKA',['Solo Kota','Kartasura']]];
const UPN=UNITS.map(u=>u[0]);
const BIDANG=['Harsus','Yandal','Mitra KHS','PDKB','SCADA'];
const BC={Harsus:'#2563eb',Yandal:'#f59e0b','Mitra KHS':'#16a34a',PDKB:'#8b5cf6',SCADA:'#64748b'};
const VENDOR=['PT Cahaya Mitra Elektrik','CV Sinar Daya Teknik','PT Arunika Jaya Listrik','PT Tirta Daya Instalindo','CV Karya Utama Elektrindo','PT Prima Sejahtera Energi','CV Bumi Teknik Mandiri','PT Nusantara Wira Daya','CV Lintas Arus Persada','PT Garda Teknik Sentosa'];
const WK=['Candra Wijaya','Dedi Kurniawan','Eko Prasetyo','Agus Setiawan','Joko Santoso','Hendra Gunawan','Wahyu Nugroho','Dwi Cahyono','Fajar Ramadhan','Yusuf Maulana','Rudi Hartono','Bayu Saputra','Ilham Nugraha','Teguh Wibowo','Rian Hidayat'];
const JNS={'No Helmet':'Pekerja tidak menggunakan helm safety','No Gloves':'Pekerja tidak menggunakan sarung tangan','No Body Harness':'Bekerja di ketinggian tanpa full body harness','No Vest':'Pekerja tidak menggunakan rompi','Petugas Jatuh':'Petugas jatuh / terbaring di area kerja'};
const JC={'No Helmet':'#f59e0b','No Gloves':'#ef4444','No Body Harness':'#0d9488','No Vest':'#8b5cf6','Petugas Jatuh':'#7f1d1d'};
const JAPD=['No Gloves','No Helmet','No Body Harness','No Vest'];
const SEV={Ringan:{lim:600,c:'o',act:'Teguran radio',ket:'APD kurang sesaat'},Berat:{lim:120,c:'r',act:'Stop Work Authority',ket:'Tanpa helm di ketinggian, tanpa body harness, masuk zona bahaya, atau bandel (≥ 3× dalam satu WP)'},Fatal:{lim:60,c:'r',act:'Tanggap darurat + SWA',ket:'Petugas jatuh / tak sadar'}};
const TOLAK=[['Salah deteksi','Disimpan sebagai data anotasi untuk retraining model AI'],['APD tertutup / tak jelas','Dicatat sebagai catatan mutu kamera'],['Bukan petugas / di luar area kerja','Aturan area deteksi perlu diperbaiki'],['Duplikat','Digabung ke tiket yang sama']];
const WHY=[['Kendala Power',3],['Kendala Jaringan',3],['Kendala Teknis',2],['CCTV tidak diaktifkan',2],['Tidak ada CCTV',1]];
const RULES={
 TM:{ket:1,nm:'Pekerjaan jaringan TM (ketinggian, 20 kV)',apd:['Helm safety','Rompi reflektif','Sarung tangan 20 kV','Sepatu safety','Full body harness'],alat:['Stik grounding & tester tegangan','Tangga / tali kerja layak pakai'],jsa:['Bekerja di ketinggian','Tegangan menengah 20 kV','Benda jatuh dari atas']},
 TR:{ket:1,nm:'Pekerjaan jaringan TR (ketinggian)',apd:['Helm safety','Rompi reflektif','Sarung tangan isolasi TR','Sepatu safety','Full body harness'],alat:['Tester tegangan','Tangga layak pakai'],jsa:['Bekerja di ketinggian','Sengatan listrik TR']},
 GARDU:{ket:0,nm:'Pekerjaan gardu distribusi',apd:['Helm safety','Rompi reflektif','Sarung tangan isolasi','Sepatu safety'],alat:['LOTO & grounding lokal','Alat ukur (tang ampere)'],jsa:['Busur api (arc flash)','Ruang terbatas']},
 'APP SR':{ket:0,nm:'Pekerjaan APP / SR pelanggan',apd:['Helm safety','Rompi reflektif','Sarung tangan','Sepatu safety'],alat:['Tester tegangan','Peralatan kerja tangan'],jsa:['Sengatan listrik TR','Lalu lintas jalan']}};
const BRIEF=['Safety briefing (safety talk) dilaksanakan','Rambu, safety line & pengamanan area terpasang','Grounding lokal / LOTO terpasang','Pengawas hadir di lokasi kerja'];
const aturan=w=>RULES[w.ob]||RULES['APP SR'];
const INS={fatal:0,lti:0,p3k:2,nm:6,last:addD(-127)};

/* ---------- Regu & kamera ---------- */
const REGU=[],CAMS=[];
UNITS.forEach(([up,k,ul],i)=>{
 const kota=up.slice(4);
 REGU.push({id:'H-'+k,nama:'Harsus '+kota+' 1',up,ulp:ul[0],bid:'Harsus',kanal:'Kanal '+(i*3+1)});
 REGU.push({id:'Y-'+k,nama:'Yandal '+ul[1]+' 51',up,ulp:ul[1],bid:'Yandal',kanal:'Kanal '+(i*3+2)});
 REGU.push({id:'K-'+k,nama:VENDOR[i],up,ulp:ul[ul.length-1],bid:'Mitra KHS',kanal:'Kanal '+(i*3+3)})});
REGU.push({id:'P-SMG',nama:'PDKB Semarang',up:'UP3 Semarang',ulp:'Semarang Selatan',bid:'PDKB',kanal:'Kanal 31'});
REGU.push({id:'P-SKA',nama:'PDKB Surakarta',up:'UP3 Surakarta',ulp:'Solo Kota',bid:'PDKB',kanal:'Kanal 32'});
REGU.forEach((r,i)=>{r.tim=[0,1,2,3].map(j=>WK[(i*2+j*4)%WK.length])});
const RG=id=>REGU.find(r=>r.id===id);
RG('H-SMG').tim=['Budi Santoso','Citra Lestari','Candra Wijaya','Dedi Kurniawan'];
RG('Y-SMG').tim=['Budi Santoso','Eko Prasetyo','Agus Setiawan','Joko Santoso'];
const BCODE={Harsus:'H',Yandal:'Y','Mitra KHS':'K',PDKB:'P'};
REGU.forEach((r,i)=>{const k=r.id.split('-')[1];
 CAMS.push({id:i+1,code:'CCTV-'+k+'-'+BCODE[r.bid]+'01',up:r.up,ulp:r.ulp,bid:r.bid,regu:r.id,kind:'mobile',loc:'Kit CCTV regu '+r.nama,
  merek:r.bid==='PDKB'?'Hytera (bodycam)':r.bid==='Yandal'?'Glenz':r.bid==='Harsus'&&i%2?'Glenz':'EZVIZ',reg:'Produksi',fault:null,pub:i%4===0,viol:null})});
UNITS.slice(0,6).forEach(([up,k,ul],i)=>CAMS.push({id:100+i,code:'CCTV-'+k+'-S01',up,ulp:ul[0],bid:'SCADA',regu:null,kind:'fixed',loc:'GI '+ul[0]+' (ruang panel)',merek:'Dahua',reg:'Produksi',fault:null,pub:true,viol:null}));
[['K-KDS','Commissioning'],['K-SLT','Commissioning'],['P-SKA','Draft']].forEach(([r,s])=>{CAMS.find(c=>c.regu===r).reg=s});
CAMS.find(c=>c.regu==='Y-TGL').fault='Kendala Jaringan';
CAMS.find(c=>c.regu==='K-CLP').fault='Kendala Power';
CAMS.find(c=>c.id===104).fault='Kendala Teknis';
const CM=id=>CAMS.find(c=>c.id===+id);
const camOfRegu=r=>CAMS.find(c=>c.regu===r&&c.kind==='mobile');

/* ---------- Pengguna & operator piket ---------- */
let USERS=[
 {nama:'Andi Pratama',user:'andi',pass:'andi123',role:'Operator HCC',akses:'admin',aktif:1},
 {nama:'Sari Wijaya',user:'sari',pass:'sari123',role:'Admin',akses:'admin',aktif:1},
 {nama:'Budi Santoso',user:'budi',pass:'budi123',role:'Pengawas Lapangan',akses:'pekerja',aktif:1,regus:['H-SMG','Y-SMG']},
 {nama:'Citra Lestari',user:'citra',pass:'citra123',role:'Petugas Lapangan',akses:'pekerja',aktif:1,regus:['H-SMG']},
 {nama:'Tamu',user:'tamu',pass:'tamu123',role:'Tamu',akses:'tamu',aktif:1}];
const ROLES=[['Operator HCC','admin'],['Admin','admin'],['Pengawas Lapangan','pekerja'],['Petugas Lapangan','pekerja'],['Tamu','tamu']];
const OPS=['Andi Pratama','Rizal Mahendra','Yoga Saputra','Dimas Prakoso','Lukman Hakim','Fikri Ramadhan','Hana Pertiwi','Wulan Sari'].map((n,i)=>({nama:n,nip:'92'+pad(i+1,2)+'0'+(41+i)+'HCC'}));
const SH={P:['Pagi','07.00 – 15.00','#22c55e'],S:['Siang','15.00 – 23.00','#facc15'],M:['Malam','23.00 – 07.00','#f97316'],L:['Libur','-','#ef4444']};
const CYC=['P','P','S','S','M','M','L','L'];
const PIKET={};
const dayNo=d=>Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5+0.5);
function shiftOf(i,d){const k=isoD(d)+'|'+i;return PIKET[k]||CYC[(dayNo(d)+i)%8]}
function onDuty(){const n=new Date(),h=n.getHours();const c=h>=7&&h<15?'P':h>=15&&h<23?'S':'M';const d=h<7?addD(-1):n;return {c,names:OPS.filter((o,i)=>shiftOf(i,d)===c).map(o=>o.nama)}}

/* ---------- Working Permit (dari Inspekta + event OMS) ---------- */
let wpSeq=1,evSeq=451;
const RISK=['Rendah','Moderat','Tinggi','Sangat Tinggi','Ekstrem'];
function mkWp(o,d=0){const dd=addD(-d),r=RG(o.regu),n=pad(o.n||wpSeq++,3);
 const w=Object.assign({id:'WP-'+ymd(dd)+'-'+n,tgl:fd(dd),dt:isoD(dd),vendor:r.bid==='Mitra KHS'?r.nama:'PT PLN (Persero) '+r.up,jam:'08.00 - 16.00',up:r.up,ulp:r.ulp,bid:r.bid,
  ev:'EV-'+ymd(dd).slice(2)+'-'+(evSeq++),kp:'P53'+ymd(dd).slice(2)+pad(evSeq*7%99999,5),st:'Direncanakan',log:[],prep:null,brief:null,startAt:null,endAt:null,camOk:null,camReq:false,swa:null,tolak:0},o);
 w.log=[['07.30','WP disetujui di Inspekta (No. WP, JSA, HIRARC)'],['07.31','Event pekerjaan OMS '+w.ev+' / Kode P '+w.kp],['07.32','SIAGA HSSE: WP & event OMS digabung jadi data pekerjaan']];
 return w}
const lg=(w,t)=>w.log.push([nowT(),t]);
const WPS=[];
function seedWps(){
 const S=(o,d)=>{const w=mkWp(o,d);WPS.push(w);return w};
 const ago=m=>Date.now()-m*60000;
 const started=(w,m,ok)=>{w.prep={apd:aturan(w).apd,alat:aturan(w).alat,foto:[{cam:camOfRegu(w.regu).id,s:w.id.length*31+7}],by:RG(w.regu).tim[1],t:ago(m+15)};w.brief={by:RG(w.regu).tim[0],t:ago(m)};w.startAt=ago(m);w.camOk=ok;w.st='Berlangsung';
  w.log.push([hm(ago(m+15)),'Regu siap kerja: APD & alat lengkap (SAFELY)'],[hm(ago(m)),'Safety briefing & konfirmasi mulai kerja oleh pengawas lapangan'])};
 S({regu:'H-SMG',lok:'Jl. Pemuda',u:'Pemeliharaan JTM penyulang SMG-05',ob:'TM',jn:'Pemeliharaan',rs:'Tinggi',jam:'09.00 - 15.00'});
 const a=S({regu:'Y-SMG',lok:'Graha Taman Bunga',u:'Perbaikan kabel TR putus',ob:'TR',jn:'Gangguan',rs:'Ekstrem'});started(a,95,true);
 const b=S({regu:'H-MGL',lok:'Mudalrejo',u:'Penggantian isolator tiang JTM',ob:'TM',jn:'Pemeliharaan',rs:'Tinggi'});started(b,70,true);
 const c=S({regu:'Y-TGL',lok:'Jl. Veteran',u:'Gangguan trafo gardu',ob:'GARDU',jn:'Gangguan',rs:'Sangat Tinggi'});started(c,25,null);
 const d=S({regu:'K-SKH',lok:'Jatipuro',u:'Pemasangan APP pelanggan baru',ob:'APP SR',jn:'Perluasan',rs:'Moderat'});started(d,60,true);
 const e=S({regu:'H-PWT',lok:'Pernasidi',u:'Pemangkasan pohon dekat JTM (ROW)',ob:'TM',jn:'Pemeliharaan',rs:'Ekstrem'});started(e,50,true);
 const f=S({regu:'Y-MGL',lok:'Boro',u:'Inspeksi gardu distribusi',ob:'GARDU',jn:'Pemeliharaan',rs:'Moderat'});f.st='Persiapan';f.prep={apd:aturan(f).apd,alat:aturan(f).alat,foto:[{cam:camOfRegu(f.regu).id,s:91}],by:RG(f.regu).tim[1],t:Date.now()-6e5};f.log.push([hm(Date.now()-6e5),'Regu siap kerja: APD & alat lengkap (SAFELY)']);
 const g=S({regu:'K-CLP',lok:'Ds. Tresnorejo',u:'Penarikan kabel SR',ob:'APP SR',jn:'Pemeliharaan',rs:'Rendah',jam:'07.30 - 11.00'});started(g,240,true);g.st='Selesai';g.endAt=Date.now()-36e5;g.log.push([hm(g.endAt),'Pekerjaan selesai (status Inspekta / OMS), CCTV standby']);
 const h=S({regu:'P-SMG',lok:'Jati Raya',u:'Penggantian cut out metode PDKB',ob:'TM',jn:'Pemeliharaan',rs:'Sangat Tinggi'});started(h,40,true);
 S({regu:'H-KLT',lok:'Jl. Pemuda Klaten',u:'Pengukuran beban gardu',ob:'GARDU',jn:'Pemeliharaan',rs:'Moderat',jam:'13.00 - 16.00'});
 const i=S({regu:'Y-SKA',lok:'Kartasura',u:'Gangguan padam 1 rumah',ob:'APP SR',jn:'Gangguan',rs:'Moderat'});started(i,4,null);
 const j=S({regu:'K-SMG',lok:'Semarang Timur',u:'Penggantian kWh meter',ob:'APP SR',jn:'Pemeliharaan',rs:'Rendah'});started(j,30,true);
 const y=S({regu:'H-SMG',lok:'Jl. Kaligawe',u:'Perbaikan sambungan JTM',ob:'TM',jn:'Gangguan',rs:'Tinggi',n:7},1);started(y,0,true);y.startAt=y.prep.t=DAY0-864e5+9*36e5;y.st='Selesai';y.endAt=y.startAt+5*36e5;y.log.push(['14.00','Pekerjaan selesai (status Inspekta / OMS), CCTV standby']);
 return {a,b,c,d,e,i}}

/* ---------- Tiket AI, SWA, notifikasi ---------- */
const TIK=[],SWAS=[],NOTIF=[],KEG=[];
const tkSeq={},swSeq={};
function newTkId(ms){const k=ymd(new Date(ms));tkSeq[k]=(tkSeq[k]||0)+1;return 'TKT-'+k+'-'+pad(tkSeq[k],4)}
function newSwaNo(ms){const d=new Date(ms),k=d.getFullYear()+'/'+pad(d.getMonth()+1);swSeq[k]=(swSeq[k]||0)+1;return 'SWA/'+UNIT+'/'+k+'/'+pad(swSeq[k],3)}
const isConf=t=>!!t.sev&&t.status!=='ditolak';
const TKid=id=>TIK.find(t=>t.id===id);
const SWAno=no=>SWAS.find(s=>s.no===no);
const WPid=id=>WPS.find(w=>w.id===id);
const tlog=(x,t)=>x.log.push([Date.now(),t]);
function notify(to,msg){NOTIF.unshift({t:Date.now(),to,msg})}

/* Riwayat 60 hari (data contoh untuk laporan, rekap temuan, realisasi CCTV) */
function seedHistory(){
 const P={Harsus:.7,Yandal:.8,'Mitra KHS':.55,PDKB:.45},ON={Harsus:.965,Yandal:.85,'Mitra KHS':.62,PDKB:.9},LAM={Harsus:.26,Yandal:.32,'Mitra KHS':.6,PDKB:.2};
 const hist=[];
 for(let d=60;d>=1;d--){const day=addD(-d),base=new Date(day.getFullYear(),day.getMonth(),day.getDate()).getTime();
  REGU.forEach(r=>{if(rnd()>P[r.bid])return;const c=camOfRegu(r.id),noCam=c.reg!=='Produksi';
   const on=!noCam&&rnd()<ON[r.bid],k={key:'K'+KEG.length,d:isoD(day),ms:base+(8+Math.floor(rnd()*3))*36e5,regu:r.id,up:r.up,bid:r.bid,cam:c.id,on,why:on?null:noCam?'CCTV tidak diaktifkan':wpick(WHY)};
   KEG.push(k);if(!on)return;
   let lam=LAM[r.bid]*(0.65+0.75*(d/60));let n=0;while(rnd()<lam&&n<5){n++;lam*=0.55}
   for(let q=0;q<n;q++){const ms=base+wpick([[8,2],[9,4],[10,5],[11,4],[12,1],[13,3],[14,4],[15,3],[16,1]])*36e5+Math.floor(rnd()*3600)*1000;
    const jenis=wpick([['No Gloves',45],['No Helmet',30],['No Body Harness',15],['No Vest',10]]);
    const t={id:'',t:ms,cam:c.id,regu:r.id,up:r.up,bid:r.bid,kg:k.key,wp:null,jenis,conf:+(0.6+rnd()*0.36).toFixed(2),seed:Math.floor(rnd()*99991),log:[],hist:1};
    if(rnd()<0.13){t.status='ditolak';t.reason=wpick([['Salah deteksi',5],['APD tertutup / tak jelas',3],['Bukan petugas / di luar area kerja',2],['Duplikat',2]]);t.sev=null}
    else{t.sev=jenis==='No Body Harness'?(rnd()<.6?'Berat':'Ringan'):(rnd()<.18?'Berat':'Ringan');t.status='ditutup'}
    t.resp=Math.round(t.sev==='Berat'?25+rnd()*140:40+rnd()*620);t.by=pick(OPS).nama;hist.push(t)}})}
 hist.sort((a,b)=>a.t-b.t);
 hist.forEach(t=>{t.id=newTkId(t.t);if(t.sev==='Berat'){const stop=t.t+(1+rnd()*2)*60000,lift=stop+(12+rnd()*70)*60000;
  const s={no:newSwaNo(t.t+60000),t:t.t+60000,tk:t.id,cam:t.cam,wp:null,regu:t.regu,up:t.up,bid:t.bid,jenis:t.jenis,sev:'Berat',alasan:JNS[t.jenis],inst:'Hentikan pekerjaan, lengkapi APD, kirim foto perbaikan',penerbit:t.by,step:'dicabut',ackAt:stop,stopAt:stop,liftAt:lift,esk:rnd()<.08,seed:t.seed,log:[],hist:1};
  SWAS.push(s);t.swa=s.no;t.status='swa'}});
 TIK.push(...hist.reverse());SWAS.reverse()}

function mkTk(o){const ms=o.t||Date.now();const c=CM(o.cam),w=o.wp?WPid(o.wp):camWp(c);
 const t=Object.assign({id:newTkId(ms),t:ms,cam:c.id,regu:c.regu,up:c.up,bid:c.bid,wp:w?w.id:null,kg:w?w.id:null,conf:+(0.66+Math.random()*0.3).toFixed(2),status:'baru',sev:null,seed:Math.floor(ms%99991),log:[[ms,'Sistem AI: '+o.jenis+' terdeteksi, tiket terbit dengan foto & klip bukti']]},o,{t:ms,cam:c.id});
 TIK.unshift(t);return t}
function issueSwa(o){const ms=o.t||Date.now(),w=WPid(o.wp),c=CM(o.cam);
 const s=Object.assign({no:newSwaNo(ms),t:ms,regu:c.regu,up:c.up,bid:c.bid,inst:'Hentikan pekerjaan, perbaiki kondisi & APD, kirim foto bukti perbaikan',penerbit:me?me.nama:'Operator piket',step:'terbit',ackAt:null,stopAt:null,liftAt:null,esk:false,seed:Math.floor(ms%99991),bukti:null,log:[[ms,'SWA diterbitkan operator piket']]},o,{t:ms});
 SWAS.unshift(s);
 if(w){w.swa=s.no;w.st='SWA Aktif';w.log.push([hm(ms),'STOP WORK AUTHORITY '+s.no+' ('+s.sev+'): '+s.jenis])}
 notify('Grup WA HCC '+s.up+' & pengawas lapangan','🛑 STOP WORK AUTHORITY '+s.no+' · '+(w?w.lok:c.loc)+' · '+s.jenis+' · Instruksi: '+s.inst);
 return s}

function seedToday(W){
 const ago=s=>Date.now()-s*1000;
 // Y-SMG: SWA berat, kerja sudah dihentikan, menunggu bukti perbaikan dari pengawas
 const c1=camOfRegu('Y-SMG');const t1=mkTk({cam:c1.id,jenis:'No Helmet',t:ago(1500),wp:W.a.id});
 t1.sev='Berat';t1.status='swa';t1.resp=48;t1.by='Andi Pratama';tlog(t1,'Dikonfirmasi Andi Pratama · severity Berat (tanpa helm di ketinggian)');
 const s1=issueSwa({t:ago(1450),tk:t1.id,cam:c1.id,wp:W.a.id,jenis:'No Helmet',sev:'Berat',alasan:'Pekerja di atas tangga tanpa helm safety',penerbit:'Andi Pratama'});
 t1.swa=s1.no;s1.ackAt=s1.stopAt=ago(1380);s1.step='dihentikan';tlog(s1,'Diakui lapangan lewat radio, pekerjaan dihentikan');W.a.log.push([hm(s1.stopAt),'SWA diakui regu, pekerjaan dihentikan']);c1.viol='No Helmet';
 // H-PWT: SWA baru terbit, belum diakui (hitung mundur 120 dtk)
 const c2=camOfRegu('H-PWT');const t2=mkTk({cam:c2.id,jenis:'No Body Harness',t:ago(70),wp:W.e.id});
 t2.sev='Berat';t2.status='swa';t2.resp=22;t2.by='Andi Pratama';
 const s2=issueSwa({t:ago(45),tk:t2.id,cam:c2.id,wp:W.e.id,jenis:'No Body Harness',sev:'Berat',alasan:'Pemangkasan di dahan dekat JTM tanpa full body harness',penerbit:'Andi Pratama'});t2.swa=s2.no;c2.viol='No Body Harness';
 // H-MGL: tiket baru menunggu validasi
 const c3=camOfRegu('H-MGL');mkTk({cam:c3.id,jenis:'No Body Harness',t:ago(40),wp:W.b.id});c3.viol='No Body Harness';W.b.log.push([hm(ago(40)),'Deteksi AI: No Body Harness, tiket menunggu validasi']);
 // K-SKH: tiket ringan, teguran radio belum disampaikan
 const c4=camOfRegu('K-SKH');const t4=mkTk({cam:c4.id,jenis:'No Gloves',t:ago(260),wp:W.d.id});
 t4.sev='Ringan';t4.status='teguran';t4.r=0;t4.resp=95;t4.by='Andi Pratama';tlog(t4,'Dikonfirmasi Andi Pratama · severity Ringan (APD kurang sesaat)');c4.viol='No Gloves';
 // SCADA: tiket baru
 mkTk({cam:100,jenis:'No Helmet',t:ago(15)});CM(100).viol='No Helmet';
 // tiket hari ini yang sudah selesai
 const c5=camOfRegu('P-SMG');const t5=mkTk({cam:c5.id,jenis:'No Gloves',t:ago(1800),wp:null});t5.wp=null;t5.kg=WPS.find(w=>w.regu==='P-SMG').id;t5.sev='Ringan';t5.status='ditutup';t5.resp=130;t5.by='Andi Pratama';t5.r=2;tlog(t5,'Teguran radio dijawab, regu patuh. Tiket ditutup');
 const t6=mkTk({cam:camOfRegu('K-SMG').id,jenis:'No Vest',t:ago(1200)});t6.status='ditolak';t6.reason='Salah deteksi';t6.resp=60;t6.by='Andi Pratama';tlog(t6,'Ditolak: Salah deteksi, masuk data anotasi');
 notify('Grup WA HCC UP3 Semarang','Teguran K3: tiket '+t1.id+' (No Helmet) dikonfirmasi severity Berat');
 // nomor tiket hari ini diurutkan sesuai waktu terbit
 const today=TIK.filter(t=>!t.hist).sort((a,b)=>a.t-b.t),map={};tkSeq[TY]=0;
 today.forEach(t=>{map[t.id]=newTkId(t.t)});today.forEach(t=>{t.id=map[t.id]});SWAS.forEach(s=>{if(map[s.tk])s.tk=map[s.tk]});
 TIK.sort((a,b)=>b.t-a.t);SWAS.sort((a,b)=>b.t-a.t);
}

/* ---------- Status kamera ---------- */
function camWp(c){if(!c||!c.regu)return null;const L=WPS.filter(w=>w.regu===c.regu&&w.dt===TI);return L.find(w=>w.st==='Berlangsung'||w.st==='SWA Aktif')||L.find(w=>w.st==='Persiapan')||L.find(w=>w.st==='Direncanakan')||L[0]||null}
function camOn(c){if(c.reg!=='Produksi'||c.fault)return false;if(c.kind==='fixed')return true;const w=camWp(c);return !!w&&(w.st==='Berlangsung'||w.st==='SWA Aktif')}
function camState(c){if(c.reg!=='Produksi')return 'belum';if(camOn(c))return 'live';if(c.fault)return 'offline';const w=camWp(c);return w&&w.st==='Selesai'?'selesai':'standby'}
const CST={live:['Live','g'],standby:['Standby','n'],offline:['Offline','r'],selesai:['Selesai','n'],belum:['Belum produksi','o']};
const camPill=c=>{const s=CST[camState(c)];return pl(c.reg!=='Produksi'?c.reg:s[0],s[1])};

/* ---------- Pil & label ---------- */
const STC={'Direncanakan':'n','Persiapan':'o','Berlangsung':'b','SWA Aktif':'r','Selesai':'g'};
const pl=(t,c)=>`<span class="pl ${c}">${t}</span>`;
const stp=w=>pl(w.st,STC[w.st]);
const TKS={baru:['Menunggu validasi','b'],teguran:['Teguran radio','o'],swa:['SWA','r'],darurat:['Tanggap darurat','r'],ditutup:['Ditutup','g'],ditolak:['Ditolak','n']};
const tkPill=t=>pl(TKS[t.status][0],TKS[t.status][1]);
const SWS={terbit:['Menunggu diakui lapangan','r'],dihentikan:['Kerja dihentikan · perbaikan','o'],verifikasi:['Menunggu verifikasi CCTV','b'],dicabut:['SWA dicabut','g']};
const swPill=s=>pl(SWS[s.step][0]+(s.esk&&s.step!=='dicabut'?' · eskalasi':''),SWS[s.step][1]);
const sevPill=s=>s?pl(s,SEV[s].c):'';
const jPill=j=>`<span class="pl" style="background:${JC[j]}22;color:${JC[j]}">${esc(j)}</span>`;
const cd=(until,txt)=>`<span class="cd" data-u="${until}" data-x="${esc(txt||'')}"></span>`;

/* ---------- Kamera (animasi canvas dummy) ---------- */
let cv=[],camPaused=false,showBox=true;
function drawScene(ctx,w,h,t,c,viol,box){
 const s=c.id*7+3,indoor=c.kind==='fixed'||c.bid==='SCADA'||c.code.endsWith('Y01')&&c.id%2,g=ctx.createLinearGradient(0,0,0,h);
 if(indoor){g.addColorStop(0,'#7d8790');g.addColorStop(.72,'#b9c1c6');g.addColorStop(.72,'#6b7378');g.addColorStop(1,'#454c51')}
 else{g.addColorStop(0,'#64788a');g.addColorStop(.62,'#9db0a3');g.addColorStop(.62,'#4d5a49');g.addColorStop(1,'#2c372d')}
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 if(indoor){for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#cfd6db':'#e2e7ea';ctx.fillRect(w*(.05+i*.1),h*.14,w*.09,h*.6);ctx.fillStyle='#2f6fb3';ctx.fillRect(w*(.065+i*.1),h*.2,w*.06,h*.05);ctx.fillStyle='#16a34a';ctx.fillRect(w*(.07+i*.1),h*.32,w*.012,h*.02)}}
 else{const px=w*(.12+((s*13)%5)/20);ctx.fillStyle='#3b3f45';ctx.fillRect(px,h*.08,w*.022,h*.76);ctx.fillRect(px-w*.07,h*.16,w*.16,h*.02);
  ctx.strokeStyle='#222';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,h*.2+Math.sin(t/1500)*2);ctx.lineTo(w,h*.24);ctx.stroke()}
 for(let i=0;i<3;i++){
  const bad=!!viol&&i===0,x=w*(.47+.15*i)+Math.sin(t/900+i*2+s)*w*.025,y=h*.88+Math.sin(t/260+i)*h*.008,u=h/9;
  let bx,by,bw,bh;
  if(bad&&viol==='Petugas Jatuh'){ctx.fillStyle='#f97316';ctx.fillRect(x-u*1.5,y-u*.75,u*2.2,u*.7);ctx.fillStyle='#1e293b';ctx.fillRect(x-u*2.6,y-u*.7,u*1.2,u*.6);ctx.fillStyle='#e0b48f';ctx.beginPath();ctx.arc(x+u*1.05,y-u*.42,u*.4,0,7);ctx.fill();ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(x+u*1.45,y-u*.42,u*.42,Math.PI/2,Math.PI*1.5,true);ctx.fill();bx=x-u*2.8;by=y-u*1.2;bw=u*4.5;bh=u*1.2}
  else{const vest=!(bad&&viol==='No Vest'),helm=!(bad&&viol==='No Helmet'),glove=!(bad&&viol==='No Gloves'),harn=!(bad&&viol==='No Body Harness');
   ctx.fillStyle=vest?'#f97316':'#1d4ed8';ctx.fillRect(x-u*.45,y-u*3,u*.9,u*1.7);
   if(vest){ctx.fillStyle='#fde047';ctx.fillRect(x-u*.45,y-u*2.25,u*.9,u*.14)}
   if(harn&&!indoor){ctx.strokeStyle='#111';ctx.lineWidth=Math.max(1.5,u*.12);ctx.beginPath();ctx.moveTo(x-u*.38,y-u*2.95);ctx.lineTo(x+u*.38,y-u*1.4);ctx.moveTo(x+u*.38,y-u*2.95);ctx.lineTo(x-u*.38,y-u*1.4);ctx.stroke()}
   ctx.fillStyle='#1e293b';ctx.fillRect(x-u*.4,y-u*1.3,u*.8,u*1.3);
   ctx.fillStyle=glove?'#111827':'#e0b48f';ctx.fillRect(x-u*.72,y-u*2.05,u*.24,u*.32);ctx.fillRect(x+u*.48,y-u*2.05,u*.24,u*.32);
   ctx.fillStyle='#e0b48f';ctx.beginPath();ctx.arc(x,y-u*3.4,u*.42,0,7);ctx.fill();
   ctx.fillStyle=helm?'#facc15':'#3a2a20';ctx.beginPath();ctx.arc(x,y-u*3.5,u*.46,Math.PI,0);ctx.fill();
   bx=x-u*.85;by=y-u*4.05;bw=u*1.7;bh=u*4.05}
  if(box){ctx.strokeStyle=bad?'#ef4444':'#22c55e';ctx.lineWidth=2;ctx.strokeRect(bx,by,bw,bh);
   const lab=bad?(viol==='Petugas Jatuh'?'Person-Down':viol.replace(/ /g,'-'))+' '+(0.72+((s+i)%22)/100).toFixed(2):'Person '+(0.8+((s+i*3)%18)/100).toFixed(2);
   const fs=Math.max(8,h/24);ctx.font=`bold ${fs}px sans-serif`;ctx.textAlign='left';const tw=ctx.measureText(lab).width+6;
   ctx.fillStyle=bad?'#ef4444':'#22c55e';ctx.fillRect(bx,by-fs-4,tw,fs+4);ctx.fillStyle='#fff';ctx.fillText(lab,bx+3,by-4)}}
 ctx.fillStyle='rgba(0,0,0,.1)';for(let y=0;y<h;y+=3)ctx.fillRect(0,y,w,1);
 ctx.fillStyle='#fff';ctx.font=`600 ${Math.max(8,h/22)}px monospace`;ctx.textAlign='left';ctx.fillText(c.merek.split(' ')[0].toUpperCase(),8,h-8)}
function drawCam(ctx,w,h,t,c){const st=camState(c);
 if(st!=='live'){const im=ctx.createImageData(w/4,h/4);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*80;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
  const o=document.createElement('canvas');o.width=w/4;o.height=h/4;o.getContext('2d').putImageData(im,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(o,0,0,w,h);
  ctx.fillStyle='#fff';ctx.font=`bold ${h/12}px sans-serif`;ctx.textAlign='center';
  ctx.fillText(st==='selesai'?'PEKERJAAN SELESAI':st==='offline'?'OFFLINE':st==='belum'?c.reg.toUpperCase():'STANDBY',w/2,h/2);
  ctx.font=`${h/20}px sans-serif`;ctx.fillStyle='#cbd5e1';ctx.fillText(st==='offline'?c.fault:st==='standby'?'Menunggu pekerjaan dimulai':st==='belum'?'Kamera belum masuk produksi':'',w/2,h/2+h/11);return}
 drawScene(ctx,w,h,t,c,c.viol,showBox)}
function camTile(c,mode){
 const el=document.createElement('div');el.className='cam';
 const big=mode==='big',th=mode==='th',cn=document.createElement('canvas');
 cn.width=big?800:th?160:360;cn.height=big?450:th?90:203;el.appendChild(cn);
 if(!th){const st=camState(c);el.insertAdjacentHTML('beforeend',`<span class="bd ${st==='live'?'':'s'}">${st==='live'?'● LIVE':CST[st][0].toUpperCase()}</span>${big?'<span class="tsb ts"></span>':''}`)}
 cv.push({e:cn,c,big});return el}
function mountCams(root){if(!root||root===document){cv=[];root=document}$$('.camslot',root).forEach(s=>{const c=CM(s.dataset.cam);if(!c)return;s.replaceWith(camTile(c,s.dataset.mode||'card'))});mountSnaps(root)}
function snapHtml(cam,viol,seed,cls){return `<canvas class="snap ${cls||''}" width="320" height="180" data-c="${cam}" data-v="${esc(viol||'')}" data-s="${seed||0}"></canvas>`}
function mountSnaps(root){$$('canvas.snap:not([data-ok])',root||document).forEach(cn=>{cn.dataset.ok=1;const c=CM(cn.dataset.c),ctx=cn.getContext&&cn.getContext('2d');if(!c||!ctx)return;
 drawScene(ctx,cn.width,cn.height,(+cn.dataset.s)*37,c,cn.dataset.v||null,true)})}
const fotoHtml=f=>typeof f==='string'?`<img src="${f}" alt="Foto bukti">`:snapHtml(f.cam,f.v,f.s,'fimg');
function loop(t){cv=cv.filter(x=>x.e.isConnected);cv.forEach(x=>{if(x.big&&camPaused)return;const ctx=x.e.getContext('2d');if(ctx)drawCam(ctx,x.e.width,x.e.height,t,x.c)});requestAnimationFrame(loop)}
requestAnimationFrame(loop);

/* ---------- Seed ---------- */
seedHistory();
const W0=seedWps();
let me=null;
seedToday(W0);
