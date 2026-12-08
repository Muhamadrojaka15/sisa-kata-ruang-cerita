const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MOODS={bahagia:'😊',tenang:'😌',sedih:'😢',lelah:'🥱',semangat:'🔥',cemas:'😰',bersyukur:'🙏'};
const CATS={
stories:['Kehidupan','Persahabatan','Keluarga','Pendidikan','Percintaan','Pengembangan Diri','Pengalaman','Lainnya'],
words:['Motivasi','Kehidupan','Pendidikan','Persahabatan','Self Growth','Ketenangan','Semangat']
};
const BAWAAN=[
['Capek itu wajar. Yang gak wajar kalau kamu maksa terus tanpa pernah istirahat.','Tim SisaKata'],
['Pelan-pelan juga jalan, yang penting gak berhenti.','Tim SisaKata'],
['Gak semua hari harus produktif. Kadang bertahan sampai malam aja udah menang.','Tim SisaKata'],
['Kamu gak telat, kamu cuma lagi di jalur yang beda sama temen-temenmu.','Tim SisaKata'],
['Tulis dulu aja, rapiin belakangan. Kepala yang penuh butuh tempat buat numpahin isinya.','Tim SisaKata'],
['Kamu gak harus kuat sepanjang waktu. Boleh banget istirahat sebentar.','Tim SisaKata'],
['Satu halaman hari ini lebih berharga daripada seribu rencana yang gak pernah dimulai.','Tim SisaKata'],
['Perasaan yang dikasih nama biasanya jadi lebih ringan buat dibawa.','Tim SisaKata'],
['Habis gelap terbitlah terang.','R.A. Kartini'],
['Kamu berkuasa atas pikiranmu, bukan atas kejadian di luar sana. Sadari ini dan kamu nemu kekuatan.','Marcus Aurelius (parafrase)'],
['Rahasia untuk maju adalah mulai.','Mark Twain (dikaitkan)'],
['Yang kecil tapi rutin sering ngalahin yang besar tapi cuma sekali.','Tim SisaKata']
];

const hariIni=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const tgl=d=>new Date(d+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
const potong=(t,n=140)=>t.length>n?t.slice(0,n)+'…':t;

const db={
get(k){try{const v=JSON.parse(localStorage.getItem('sisakata_'+k));return Array.isArray(v)?v:[]}catch{return[]}},
set(k,v){try{localStorage.setItem('sisakata_'+k,JSON.stringify(v))}catch{toast('Gagal nyimpen, penyimpanan browser lagi diblokir atau penuh',1)}},
add(k,o){o.id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);this.set(k,[o,...this.get(k)]);return o},
upd(k,id,o){this.set(k,this.get(k).map(x=>x.id===id?{...x,...o}:x))},
del(k,id){this.set(k,this.get(k).filter(x=>x.id!==id))},
kosong(k){return !this.get(k).length}
};

let tt;
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',2200)}
function lihat(judul,isi,info){$('#dlg h3').textContent=judul||'';$('#dlg p').textContent=isi;$('#dlg small').textContent=info||'';$('#dlg').showModal()}
function salin(t){
const cadangan=()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();toast('Udah disalin!')};
navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast('Udah disalin!')).catch(cadangan):cadangan();
}
const isFav=id=>db.get('favorites').some(f=>f.id===id);
function toggleFav(item){
if(isFav(item.id)){db.del('favorites',item.id);toast('Dilepas dari favorit')}
else{db.set('favorites',[item,...db.get('favorites')]);toast('Masuk favorit ♥')}
}

$$('select[data-opt]').forEach(s=>{
const t=s.dataset.opt;
const arr=t==='mood'?Object.keys(MOODS).map(m=>[m,MOODS[m]+' '+m]):CATS[t].map(c=>[c,c]);
if(s.hasAttribute('data-all'))arr.unshift(['','Semua kategori']);
s.innerHTML=arr.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
});

function crud(key,o){
const form=$('#f-'+key),list=$('#l-'+key),q=$('#q-'+key),cf=$('#c-'+key),batal=$('[data-batal]',form),tombol=$('button.btn',form);
const favItem=x=>({id:key+':'+x.id,type:key,title:x.title||'',text:x.body,by:x.by||''});
const render=()=>{
const k=q.value.trim().toLowerCase(),c=cf?cf.value:'';
const data=db.get(key).filter(x=>(!c||x.cat===c)&&o.cari(x).toLowerCase().includes(k));
list.innerHTML='';
if(!data.length){list.innerHTML=`<p class="kosong">${db.kosong(key)?o.kosong:'Gak nemu yang cocok, coba kata kunci atau kategori lain.'}</p>`;return}
data.forEach(x=>{
const el=document.createElement('article');
el.className='card '+o.kelas;
el.innerHTML=o.kartu(x)+`<div class="aksi" data-id="${x.id}"><button data-a="lihat">Buka</button><button data-a="edit">Edit</button>${o.fav?`<button data-a="fav" class="${isFav(key+':'+x.id)?'on':''}">♥</button>`:''}${o.salin?'<button data-a="salin">Salin</button>':''}<button data-a="hapus">Hapus</button></div>`;
list.append(el);
});
};
const reset=()=>{form.reset();form.elements.rid.value='';batal.hidden=true;tombol.textContent=o.simpan};
list.addEventListener('click',e=>{
const b=e.target.closest('button[data-a]');if(!b)return;
const id=b.parentNode.dataset.id,x=db.get(key).find(i=>i.id===id);if(!x)return;
const a=b.dataset.a;
if(a==='lihat')lihat(x.title||('— '+(x.by||'tanpa nama')),x.body,o.info(x));
if(a==='edit'){
[...form.elements].forEach(f=>{if(f.name&&x[f.name]!==undefined)f.value=x[f.name]});
form.elements.rid.value=x.id;batal.hidden=false;tombol.textContent='Update';
form.scrollIntoView({behavior:'smooth'});
}
if(a==='fav'){toggleFav(favItem(x));render()}
if(a==='salin')salin(x.body+(x.by?' — '+x.by:''));
if(a==='hapus'&&confirm('Yakin mau dihapus? Gak bisa dibalikin lho.')){
db.del(key,id);db.del('favorites',key+':'+id);toast('Udah kehapus');render();
}
});
form.addEventListener('submit',e=>{
e.preventDefault();
const d=Object.fromEntries(new FormData(form));
const rid=d.rid;delete d.rid;
for(const f of o.wajib){
if(!String(d[f]||'').trim()){toast(o.pesan,1);form.elements[f].focus();return}
}
Object.keys(d).forEach(k=>d[k]=d[k].trim());
if(rid){
db.upd(key,rid,d);
db.upd('favorites',key+':'+rid,{title:d.title||'',text:d.body,by:d.by||''});
toast('Perubahannya udah masuk');
}else{
if(!d.date)d.date=hariIni();
db.add(key,d);toast(o.sukses);
}
reset();render();
});
batal.addEventListener('click',reset);
q.addEventListener('input',render);
if(cf)cf.addEventListener('change',render);
return render;
}

const renderStories=crud('stories',{
simpan:'Simpan',fav:true,kelas:'',
wajib:['title','body'],pesan:'Judul sama isi ceritanya diisi dulu ya',sukses:'Ceritamu udah kesimpen',
kosong:'Belum ada cerita nih. Yuk tulis yang pertama di atas.',
cari:x=>x.title+' '+x.body,
kartu:x=>`<span class="chip">${esc(x.cat)}</span><h3>${esc(x.title)}</h3><p>${esc(potong(x.body))}</p><small>${MOODS[x.mood]||''} ${tgl(x.date)}</small>`,
info:x=>`${x.cat} · ${MOODS[x.mood]||''} ${x.mood} · ${tgl(x.date)}`
});
const renderWords=crud('words',{
simpan:'Simpan Kutipan',fav:true,salin:true,kelas:'kata',
wajib:['body'],pesan:'Isi kutipannya jangan kosong dong',sukses:'Kutipanmu udah kesimpen',
kosong:'Belum ada kutipan. Tulis satu kalimat favoritmu di atas.',
cari:x=>x.body+' '+(x.by||''),
kartu:x=>`<span class="chip">${esc(x.cat)}</span><p>“${esc(potong(x.body,200))}”</p><small>— ${esc(x.by||'tanpa nama')}</small>`,
info:x=>`${x.cat} · ${x.by||'tanpa nama'}`
});
const renderDiary=crud('diary',{
simpan:'Simpan Catatan',fav:false,kelas:'diary',
wajib:['title','body','date'],pesan:'Judul, isi, sama tanggalnya wajib diisi ya',sukses:'Catatan diary udah kesimpen',
kosong:'Halaman diary-mu masih kosong. Mulai dari cerita hari ini aja.',
cari:x=>x.title+' '+x.body,
kartu:x=>`<small>${tgl(x.date)} ${MOODS[x.mood]||''}</small><h3>${esc(x.title)}</h3><p>${esc(potong(x.body,120))}</p>`,
info:x=>`${tgl(x.date)} · ${MOODS[x.mood]||''} ${x.mood}`
});

let kutipHome=BAWAAN[Math.floor(Math.random()*BAWAAN.length)];
function berandaRender(){
const n=k=>db.get(k).length;
$('#ringkas').innerHTML=[['Cerita',n('stories')],['Kutipan',n('words')],['Diary',n('diary')],['Mood',n('moods')]].map(([a,b])=>`<div><b>${b}</b>${a}</div>`).join('');
$('#pilihan').innerHTML=`“${esc(kutipHome[0])}”<small>— ${esc(kutipHome[1])}</small>`;
const baru=db.get('stories').slice(0,3);
$('#terbaru').innerHTML=baru.length?baru.map(x=>`<article class="card"><span class="chip">${esc(x.cat)}</span><h3>${esc(x.title)}</h3><p>${esc(potong(x.body,110))}</p><small>${tgl(x.date)}</small></article>`).join(''):'<p class="kosong">Belum ada tulisan. Klik Mulai Menulis buat bikin yang pertama.</p>';
}

let moodPilih='';
function moodRender(){
$('#pilihMood').innerHTML=Object.entries(MOODS).map(([k,e])=>`<button type="button" data-m="${k}" class="${k===moodPilih?'on':''}"><span>${e}</span>${k}</button>`).join('');
const data=db.get('moods'),hitung={};
data.forEach(x=>hitung[x.mood]=(hitung[x.mood]||0)+1);
$('#statMood').innerHTML=Object.entries(hitung).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="bar"><span>${MOODS[k]} ${k}</span><i style="width:${v/data.length*100}%"></i><b>${v}</b></div>`).join('');
$('#l-moods').innerHTML=data.length?data.map(x=>`<article class="card"><small>${tgl(x.date)}</small><h3>${MOODS[x.mood]} ${x.mood}</h3><p>${esc(x.note||'(tanpa catatan)')}</p><div class="aksi" data-id="${x.id}"><button>Hapus</button></div></article>`).join(''):'<p class="kosong">Riwayat mood masih kosong. Pilih satu emoji di atas.</p>';
}
$('#pilihMood').addEventListener('click',e=>{
const b=e.target.closest('button[data-m]');if(!b)return;
moodPilih=b.dataset.m;moodRender();
});
$('#f-moods').addEventListener('submit',e=>{
e.preventDefault();
if(!moodPilih)return toast('Pilih mood-nya dulu dong',1);
db.add('moods',{mood:moodPilih,note:e.target.note.value.trim(),date:hariIni()});
e.target.reset();moodPilih='';toast('Mood hari ini kesimpen');moodRender();
});
$('#l-moods').addEventListener('click',e=>{
const b=e.target.closest('button');if(!b)return;
if(confirm('Hapus catatan mood ini?')){db.del('moods',b.parentNode.dataset.id);toast('Udah kehapus');moodRender()}
});

let idx=-1;
function inspRender(){
if(idx<0){
$('#inspBox').innerHTML='<p>Pencet tombol di bawah, nanti kita cariin kata yang pas buat hari ini.</p>';
$('#favInsp').classList.remove('on');return;
}
const q=BAWAAN[idx];
$('#inspBox').innerHTML=`<p>“${esc(q[0])}”</p><small>— ${esc(q[1])}</small>`;
$('#favInsp').classList.toggle('on',isFav('insp:'+idx));
}
$('#btnInsp').onclick=()=>{let n;do n=Math.floor(Math.random()*BAWAAN.length);while(n===idx);idx=n;inspRender()};
$('#salinInsp').onclick=()=>idx<0?toast('Cari inspirasinya dulu ya',1):salin(BAWAAN[idx][0]+' — '+BAWAAN[idx][1]);
$('#favInsp').onclick=()=>{
if(idx<0)return toast('Cari inspirasinya dulu ya',1);
const q=BAWAAN[idx];
toggleFav({id:'insp:'+idx,type:'inspirasi',title:'',text:q[0],by:q[1]});inspRender();
};

function qmUpdate(){
const p=$('#qPrev');
p.style.background=$('#qBg').value;p.style.color=$('#qFg').value;p.style.fontFamily=$('#qFont').value;
$('#qPrev p').textContent=$('#qTeks').value||'Kutipanmu muncul di sini...';
$('#qPrev small').textContent=$('#qBy').value?'— '+$('#qBy').value:'';
}
$$('#f-quote input,#f-quote select,#f-quote textarea').forEach(el=>el.addEventListener('input',qmUpdate));
$('#f-quote').addEventListener('reset',()=>setTimeout(qmUpdate));
$('#qUnduh').onclick=()=>{
const teks=$('#qTeks').value.trim();
if(!teks)return toast('Isi kutipannya dulu ya',1);
const c=document.createElement('canvas');c.width=c.height=1080;
const g=c.getContext('2d'),font=$('#qFont').value;
g.fillStyle=$('#qBg').value;g.fillRect(0,0,1080,1080);
g.fillStyle=$('#qFg').value;g.textAlign='center';g.font=`italic 56px ${font}`;
const baris=[];let cur='';
teks.split(/\s+/).forEach(w=>{
const t=cur?cur+' '+w:w;
if(g.measureText(t).width>880&&cur){baris.push(cur);cur=w}else cur=t;
});
baris.push(cur);
const lh=76,y0=540-baris.length*lh/2+40;
baris.forEach((b,i)=>g.fillText(b,540,y0+i*lh));
const by=$('#qBy').value.trim();
if(by){g.font=`34px ${font}`;g.fillText('— '+by,540,y0+baris.length*lh+30)}
g.globalAlpha=.5;g.font='26px sans-serif';g.fillText('SisaKata',540,1030);
const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='sisakata-quote.png';a.click();
toast('Gambarnya lagi diunduh');
};

function favRender(){
const f=db.get('favorites');
const mk=(arr,teks)=>arr.length?arr.map(x=>`<article class="card ${x.type==='stories'?'':'kata'}">${x.title?`<h3>${esc(x.title)}</h3>`:''}<p>${esc(potong(x.text))}</p><small>${esc(x.by)}</small><div class="aksi" data-id="${esc(x.id)}"><button data-a="lihat">Buka</button><button data-a="lepas">Lepas</button></div></article>`).join(''):`<p class="kosong">${teks}</p>`;
$('#favCerita').innerHTML=mk(f.filter(x=>x.type==='stories'),'Belum ada cerita favorit. Tap ♥ di Ruang Cerita.');
$('#favKata').innerHTML=mk(f.filter(x=>x.type!=='stories'),'Belum ada kutipan favorit. Tap ♥ di Ruang Kata atau Inspirasi.');
}
$('#favorit').addEventListener('click',e=>{
const b=e.target.closest('button[data-a]');if(!b)return;
const id=b.parentNode.dataset.id,x=db.get('favorites').find(i=>i.id===id);if(!x)return;
if(b.dataset.a==='lihat')lihat(x.title||'Kutipan',x.text,x.by?'— '+x.by:'');
else{db.del('favorites',id);toast('Dilepas dari favorit');favRender()}
});

const HALAMAN={beranda:berandaRender,cerita:renderStories,kata:renderWords,diary:renderDiary,mood:moodRender,inspirasi:inspRender,quote:qmUpdate,favorit:favRender,tentang:()=>{}};
function pindah(){
let p=location.hash.slice(1);
if(!HALAMAN[p])p='beranda';
$$('main > section').forEach(s=>s.hidden=s.id!==p);
$$('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+p));
$('#menu').classList.remove('buka');
HALAMAN[p]();
scrollTo(0,0);
}
addEventListener('hashchange',pindah);
$('#burger').onclick=()=>$('#menu').classList.toggle('buka');
$('#tutup').onclick=()=>$('#dlg').close();
$('#dlg').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
$('#mulai').addEventListener('click',()=>setTimeout(()=>$('#f-stories [name=title]').focus(),60));
$('#f-diary [name=date]').value=hariIni();
pindah();
$('#f-diary').addEventListener('reset',()=>setTimeout(()=>{$('#f-diary [name=date]').value=hariIni()}));
