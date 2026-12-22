const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const icons={book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',download:'M12 3V15M7 10L12 15L17 10M3 15V20H21V15',grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',tag:'M3 3H12L22 13L13 22L3 12ZM8 8h.1',reset:'M4 10A8 8 0 1 1 5 17M4 4V10H10',date:'M3 5H21V21H3ZM3 10H21M7 3V7M17 3V7',store:'M4 3L21 12L4 21ZM5 4L16 15M5 20L16 9',chat:'M21 11A9 8 0 1 1 6 5Q12 1 18 5Q21 7 21 11M5 16L3 21L10 19'}
function icon(name){return '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[name]+'"/></svg></i>'}
$$('[data-i]').forEach(x=>x.outerHTML=icon(x.dataset.i))
const cv=$('#wave'),ctx=cv.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
let tick=0
function wave(t=0){
 const w=cv.clientWidth,h=cv.clientHeight
 if(cv.width!==w*2||cv.height!==h*2){cv.width=w*2;cv.height=h*2}
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h)
 for(let j=0;j<71;j++){
  const k=j/70;ctx.beginPath()
  for(let i=0;i<=230;i++){
   const x=i/230,bell=Math.sin(Math.PI*x)**.65
   const y=.51+bell*(.15*Math.sin(6*x+3*k+.22*Math.sin(t/1600))+.34*Math.sin(12*x-4*k+.27*Math.cos(t/1800))*(.45+.65*x)+.07*Math.cos(23*x-7*k))
   ctx.lineTo(x*w,y*h)
  }
  ctx.lineWidth=w<200?.44:.91;ctx.strokeStyle='rgba(255,79,0,'+(.26+.63*k)+')';ctx.stroke()
 }
}
function animate(t){if(!motion.matches&&scrollY<440&&t-tick>80){wave(t);tick=t}requestAnimationFrame(animate)}
wave();requestAnimationFrame(animate)
const brands=['Gojek','Grab','Maxim'],months='Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' '),names=['Positif','Netral','Negatif'],colors=['#1a1a19','#b8b9b8','#ff540e'],fmt=n=>n.toLocaleString('id-ID'),dec=n=>n.toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1}),pct=(n,d)=>d?dec(n/d*100)+'%':'—',sum=a=>a.reduce((x,y)=>x+y,0),dot=i=>'<i class="dot" style="--c:'+colors[i]+'"></i>',label=i=>'<label>'+dot(i)+names[i]+'</label>'
let share=false,expanded=false,selected=-1,monthly=[],period=[],all=[],rows=[],totals=[],total=0
topics.forEach((name,i)=>$('#topic').add(new Option(name,i)))
$$('.legend').forEach(l=>l.innerHTML=names.map((_,i)=>label(i)).join(''))
const count=list=>list.reduce((s,r)=>s+r[5],0),counts=list=>names.map((_,i)=>count(list.filter(r=>r[2]===i)))
function spark(a,color,id){
 const lo=Math.min(...a),hi=Math.max(...a)
 const points=a.map((v,i)=>[i*100/(a.length-1),39-35*(v-lo)/(hi-lo||1)])
 const d='M'+points.join(' L')
 return `<svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="s${id}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".19"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d} L100 50H0Z" fill="url(#s${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
}
function draw(){
 const [a,b]=$('#range').value.split(',').map(Number),brand=+$('#brand').value,topic=+$('#topic').value
 period=months.slice(a,b)
 all=records.filter(r=>r[1]>=a&&r[1]<b&&(topic<0||r[3]===topic))
 rows=all.filter(r=>brand<0||r[0]===brand)
 monthly=period.map((_,i)=>counts(rows.filter(r=>r[1]===a+i)))
 totals=counts(rows);total=sum(totals)
 $('#metrics').innerHTML=[-1,0,1,2].map(i=>`<div class="stat"><strong>${i<0?icon('chat')+'Total ulasan':dot(i)+names[i]}</strong><em>${i<0?fmt(total):pct(totals[i],total)}</em><small>${i<0?period.length+' bulan · 2025':fmt(totals[i])+' ulasan'}</small>${spark(monthly.map(v=>i<0?sum(v):v[i]/(sum(v)||1)),i<0?'#ff540e':colors[i],i)}</div>`).join('')
 let offset=0
 $('#donut').innerHTML='<svg width="220" height="220" viewBox="0 0 220 220" style="max-width:100%">'+totals.map((v,i)=>{
 const part=100*v/(total||1),s=`<circle cx="110" cy="110" r="90" fill="none" stroke="${colors[i]}" stroke-width="31" pathLength="100" stroke-dasharray="${Math.max(0,part-.48)} 100" stroke-dashoffset="${-offset}" transform="rotate(-90 110 110)"><title>${names[i]} · ${pct(v,total)}</title></circle>`;offset+=part;return s}).join('')+'</svg><div><b>'+fmt(total)+'</b>Total ulasan</div>'
 $('#mix').innerHTML=totals.map((v,i)=>`<div class="line">${dot(i)}${names[i]}<small>${fmt(v)}</small><b>${pct(v,total)}</b></div>`).join('')
 let changes=monthly.slice(1).map((v,j)=>({j,x:sum(v)&&sum(monthly[j])?100*(v[2]/sum(v)-monthly[j][2]/sum(monthly[j])):null})).filter(o=>o.x!==null).sort((a,b)=>Math.abs(b.x)-Math.abs(a.x))
 const c=changes[0]
 $('#alert').innerHTML=c?'<b>Perubahan terbesar</b> · Porsi negatif '+(c.x>0?'naik ':'turun ')+dec(Math.abs(c.x))+' poin persentase dari '+period[c.j]+' ke '+period[c.j+1]+'.':'Data belum cukup untuk membandingkan bulan.'
 plot();rank();compare()
}
function plot(){
 const el=$('#plot'),w=el.clientWidth,h=el.clientHeight,l=42,end=w-13,base=h-31
 const values=monthly.map(v=>v.map(n=>share?100*n/(sum(v)||1):n))
 const max=Math.max(1,...values.flat()),step=10**Math.floor(Math.log10(max/4)),ceiling=share?100:Math.ceil(max/4/step)*step*4
 const x=i=>l+(end-l)*i/(values.length-1),y=n=>base-(base-15)*n/ceiling
 let svg=''
 for(let i=0;i<5;i++){
 const v=ceiling*i/4
 svg+=`<path d="M${l} ${y(v)}H${end}" stroke="#dededc" stroke-dasharray="4 4"/><text x="${l-9}" y="${y(v)+4}" text-anchor="end">${v>=1000?fmt(v/1000)+'rb':fmt(v)}${share?'%':''}</text>`
 }
 period.forEach((m,i)=>{if(w>450||period.length<=6||!(i%2))svg+=`<text x="${x(i)}" y="${h-6}" text-anchor="middle">${m}</text>`})
 for(const k of [0,2,1]){
 const d=values.map((a,i)=>(i?'L':'M')+x(i)+' '+y(a[k])).join(' ')
 svg+=`<path d="${d}" stroke="${colors[k]}" stroke-width="2.7" stroke-linejoin="round" fill="none"/>`+values.map((a,i)=>`<circle cx="${x(i)}" cy="${y(a[k])}" r="3.6" fill="${colors[k]}" stroke="white" stroke-width="1.3"/>`).join('')
 }
 el.innerHTML=`<svg width="100%" height="100%" font-size="11" font-weight="600" fill="#676765">${svg}<path id="guide" stroke="#868686" stroke-dasharray="3 4"/></svg><div class="tooltip" hidden></div>`
 el.tabIndex=0;el.setAttribute('aria-label','Tren bulanan. Gunakan tombol panah untuk membaca nilai.')
 let index=0
 function show(i){
 index=Math.min(period.length-1,Math.max(i,0))
 const tip=el.querySelector('.tooltip');tip.hidden=false;tip.setAttribute('aria-live','polite')
 tip.innerHTML='<b>'+period[index]+' 2025</b>'+values[index].map((v,k)=>'<div>'+names[k]+'<b>'+(share?dec(v)+'%':fmt(v))+'</b></div>').join('')
 tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x(index)+(x(index)>w/2?-tip.offsetWidth-8:8)))+'px'
 $('#guide').setAttribute('d','M'+x(index)+' 5V'+base)
 }
 el.onpointermove=el.onpointerdown=e=>show(Math.round((e.clientX-el.getBoundingClientRect().left-l)/(end-l)*(values.length-1)))
 el.onfocus=()=>{if(el.matches(':focus-visible'))show(index)};el.onpointerleave=e=>{if(e.pointerType==='mouse')el.onblur()};el.onblur=()=>{el.querySelector('.tooltip').hidden=true;$('#guide').removeAttribute('d')}
 el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}}
}
function rank(){
 const list=topics.map((name,i)=>({name,i,n:count(rows.filter(r=>r[3]===i))})).filter(o=>o.n).sort((a,b)=>b.n-a.n)
 list.sort((a,b)=>Number(a.i===7)-Number(b.i===7));if(!list.some(x=>x.i===selected))selected=list.find(x=>x.i!==7)?.i??7
 $('#ranking').innerHTML=list.slice(0,expanded?8:5).map(({i,n,name})=>`<button class="rank" data-id="${i}" aria-pressed="${i===selected}">${name}<span class="track"><i style="--c:${i===selected?colors[2]:colors[0]};width:${100*n/Math.max(...list.map(t=>t.n))}%"></i></span><b>${fmt(n)}</b></button>`).join('')
 $('#unclear').textContent=list.some(t=>t.i===7)?fmt(list.find(t=>t.i===7).n)+' ulasan tanpa tema dominan masuk Lainnya.':''
 $('#more').textContent=list.length>5?expanded?'Tampilkan lebih sedikit ↑':'Semua topik ↓':''
 const pairs=topics.map((_,i)=>topics.map((_,j)=>count(rows.filter(r=>r[3]===i&&r[4]===j||r[3]===j&&r[4]===i))))
 const ids=[selected,...pairs[selected].map((n,i)=>({n,i})).filter(o=>o.n).sort((a,b)=>b.n-a.n).slice(0,6).map(o=>o.i)]
 const xy=ids.map((_,i)=>i?[188+123*Math.cos((i-1)*2*Math.PI/(ids.length-1)),125+96*Math.sin((i-1)*2*Math.PI/(ids.length-1))]:[188,125])
 let graph=''
 ids.forEach((i,a)=>ids.slice(a+1).forEach((j,k)=>{
 const b=k+a+1,v=pairs[i][j]
 if(v)graph+=`<path d="M${xy[a]}L${xy[b]}" stroke="${a?'#e4e3df':'#ffad87'}" stroke-width="${Math.min(8,1+6*Math.sqrt(v/pairs[selected][ids[1]]))}"><title>${fmt(v)} ulasan</title></path>`
 }))
 graph+=ids.map((id,i)=>`<g data-id="${id}" transform="translate(${xy[i]})"><circle r="${i?10:19}" fill="${i?'#181818':'#ff540e'}"/><text text-anchor="middle" stroke="white" stroke-width="4" paint-order="stroke" y="${i?24:35}" fill="#181818" font-size="12" font-weight="800">${topics[id]}</text></g>`).join('')
 $('#network').innerHTML=ids.length===1?'<p>Belum ada pasangan topik untuk pilihan ini.</p>':'<svg viewBox="0 0 376 254">'+graph+'</svg>'
 $('#detail').innerHTML='<b>'+topics[selected]+'</b> · '+(keywords[selected].join(', ')||'Tanpa tema dominan')+'<br>'+(ids.length>1?'Termasuk saat menjadi topik kedua, paling sering terkait dengan <b>'+topics[ids[1]]+'</b> dalam '+fmt(pairs[selected][ids[1]])+' ulasan.':'')
 $$('[data-id]').forEach(el=>el.onclick=()=>{selected=+el.dataset.id;rank()})
}
function compare(){
 const results=brands.map((brand,i)=>{const v=counts(all.filter(r=>r[0]===i)),n=sum(v);return {brand,v,n,rate:v[0]/n}})
 $('#comparison').innerHTML=results.map(({brand,v,n})=>`<div class="compare"><div><b>${brand}</b><small>${fmt(n)} ulasan</small></div><div class="track">${v.map((q,i)=>'<i style="--c:'+colors[i]+';width:'+100*q/(n||1)+'%"></i>').join('')}</div><div class="values">${v.map((q,i)=>'<span>'+dot(i)+pct(q,n)+'</span>').join('')}</div></div>`).join('')
 const top=results.sort((a,b)=>b.rate-a.rate)[0]
 $('#summary').innerHTML='<b>'+top.brand+'</b> memiliki porsi positif tertinggi di sampel ini ('+pct(top.v[0],top.n)+'). Jumlah ulasan tiap aplikasi berbeda.'
}
function notes(){
 $('#notes').innerHTML=`<h2>Di balik SUARA</h2><p>168.293 ulasan Google Play bertanggal Januari–Desember 2025. Sampel ini tidak mewakili seluruh pengguna atau penduduk Indonesia. Negara pengulas dan bahasa setiap ulasan tidak diverifikasi satu per satu.</p>
 <h3>Prediksi sentimen</h3><p>Regresi logistik membaca pola kata dan karakter TF-IDF. Data latih berasal dari <a href="https://github.com/IndoNLP/indonlu/tree/master/dataset/smsa_doc-sentiment-prosa" target="_blank" rel="noopener">IndoNLU SmSA</a> dan ulasan sebelum 2025 dengan label perkiraan dari rating (1–2 negatif, 3 netral, 4–5 positif). Rating 2025 tidak menjadi input prediksi.</p><p>Macro-F1 ${dec(macro*100)}% pada validasi SmSA. Akurasi pada ulasan aplikasi 2025 belum diukur dengan label manusia. Model mencapai batas iterasi saat pelatihan. Sarkasme dan singkatan bisa salah dibaca.</p>
 <h3>Topik dan tren</h3><p>Setelah membuang baris duplikat serta teks di bawah dua karakter hasil pembersihan, NMF mengekstrak 12 komponen. Komponen sejenis digabung menjadi 7 tema, satu komponen umum disisihkan. Filter memakai topik utama. Garis menghubungkan tema kedua jika bobotnya minimal 35% dari yang pertama. Ulasan tanpa bobot tema masuk Lainnya.</p><p>Perubahan terbesar membandingkan selisih absolut porsi negatif bulan berurutan. Grafik mini menampilkan volume total atau porsi bulanan per sentimen.</p>
 <h3>Data terbuka</h3><p>Luthfi Abdillah (pandaa12), Kaggle · Apache 2.0. Agregasi dan prediksi oleh SUARA.</p>`+brands.map(n=>'<a target="_blank" rel="noopener" href="https://www.kaggle.com/datasets/pandaa12/'+n.toLowerCase()+'-app-reviews-indonesia-google-play-store">'+n+' ↗</a>').join(' · ')
 $('dialog').showModal()
}
$('#method').setAttribute('aria-label','Metodologi')
$('#method').onclick=$('#source').onclick=notes
$('#more').onclick=()=>{expanded=!expanded;rank()}
$$('select').forEach(s=>s.onchange=()=>{selected=-1;draw()})
$('#reset').onclick=()=>{$$('select').forEach(s=>s.selectedIndex=0);selected=-1;expanded=false;$('#volume').click();draw()}
;[$('#volume'),$('#share')].forEach((b,i)=>b.onclick=()=>{share=!!i;$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));plot()})
$('#download').onclick=()=>{
 const data=['aplikasi,bulan,sentimen,topik,topik_kedua,jumlah',...rows.map(([b,m,s,t,u,n])=>[brands[b],'2025-'+String(m+1).padStart(2,'0'),names[s],topics[t],topics[u]||'',n].join(','))]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+data.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='SUARA-2025.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let oldWidth=innerWidth;addEventListener('resize',()=>{wave();if(innerWidth!==oldWidth){oldWidth=innerWidth;plot()}});document.addEventListener('pointerdown',e=>{if(!e.target.closest('#plot'))document.querySelector('#plot').onblur()})
addEventListener('scroll',()=>{
 const links=$$('nav a'),at=innerHeight+scrollY>=document.body.scrollHeight-3?2:$('#bandingkan').getBoundingClientRect().top<160?2:$('#topik').getBoundingClientRect().top<160?1:0
 links.forEach((x,i)=>x.classList.toggle('on',i===at))
},{passive:true})
draw()


