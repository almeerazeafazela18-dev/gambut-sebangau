// Logika aplikasi: imputasi, evaluasi, proyeksi, klasifikasi, tampilan (tanpa pustaka eksternal)
const N=D.WT.length,NM={WT:'Muka air tanah (m)',SM:'Kelembapan tanah (%)',Rf:'Curah hujan',T:'Suhu (°C)'};
const CL=[{n:'Rendah',a:'Pertahankan tinggi muka air; pantau rutin mingguan.'},{n:'Sedang',a:'Tingkatkan patroli dan periksa sekat kanal; siapkan peralatan pemadam.'},{n:'Tinggi',a:'Patroli harian, basahi lahan dengan pembasahan kanal, siaga regu pemadam, larang pembakaran.'},{n:'Ekstrem',a:'Status siaga: kerahkan regu pemadam, pembasahan darurat, koordinasi dengan BPBD, larang semua aktivitas api.'}];
const fx=(v,d=2)=>v===null||v===undefined?'–':v.toFixed(d).replace('.',',');
const nxt=(a,i,s)=>{for(let j=i+s;j>=0&&j<a.length;j+=s)if(a[j]!==null)return j;return -1};
function lin(a){return a.map((v,i)=>{if(v!==null)return v;const p=nxt(a,i,-1),n=nxt(a,i,1);return p<0?a[n]:n<0?a[p]:a[p]+(a[n]-a[p])*(i-p)/(n-p)})}
function ma(a){return a.map((v,i)=>{if(v!==null)return v;for(let k=3;k<=a.length;k+=2){let s=0,c=0;for(let j=Math.max(0,i-k);j<=Math.min(a.length-1,i+k);j++)if(a[j]!==null){s+=a[j];c++}if(c>=2)return s/c}return null})}
const M={lin:{n:'Interpolasi linier',f:lin},ma:{n:'Rata-rata bergerak',f:ma}};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function classify(wt,sm,rf){let c=wt>=-0.4?0:wt>=-0.6?1:wt>=-0.9?2:3,why=['muka air '+fx(wt)+' m → dasar '+CL[c].n];if(sm<40&&c<3){c++;why.push('kelembapan &lt; 40% → naik satu kelas')}if(rf>=0.05&&c>0){c--;why.push('hujan ≥ 0,05 → turun satu kelas')}return{c,why}}
function chart(el,S,o){const W=600,H=210,L=40,R=8,T=8,B=20;let all=S.flatMap(s=>s.y).filter(v=>v!==null);if(o.ref!==undefined)all.push(o.ref);let mn=Math.min(...all),mx=Math.max(...all);const p=(mx-mn)*.08||1;mn-=p;mx+=p;
const x=i=>L+(W-L-R)*i/(o.n-1),y=v=>T+(H-T-B)*(1-(v-mn)/(mx-mn));let s=`<svg viewBox="0 0 ${W} ${H}" role="img">`;
for(let k=0;k<=4;k++){const v=mn+(mx-mn)*k/4;s+=`<line class="g" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-4}" y="${y(v)+3}" text-anchor="end">${fx(v,o.d??2)}</text>`}
for(let i=0;i<o.n;i+=32)s+=`<text x="${x(i)}" y="${H-5}" text-anchor="middle">h${i+1+(o.off||0)}</text>`;
(o.bands||[]).forEach(i=>s+=`<rect class="band" x="${x(i)-1.5}" y="${T}" width="3" height="${H-T-B}"/>`);
if(o.ref!==undefined)s+=`<line class="ref" x1="${L}" x2="${W-R}" y1="${y(o.ref)}" y2="${y(o.ref)}"/>`;
S.forEach(se=>{let d='',pen=0;se.y.forEach((v,i)=>{if(v===null){pen=0;return}d+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pen=1});s+=`<path d="${d}" fill="none" style="stroke:${se.c}" stroke-width="${se.w||1.6}" ${se.dash?'stroke-dasharray="4 3"':''}/>`;(se.dots||[]).forEach(i=>{if(se.y[i]!==null)s+=`<circle cx="${x(i)}" cy="${y(se.y[i])}" r="3" style="fill:${se.c}"/>`})});
el.innerHTML=s+'</svg>'}
const $=id=>document.getElementById(id);
const last=k=>lin(D[k])[N-1];
const P={now:()=>[last('WT'),last('SM'),0.0],rain:()=>[-0.35,60,0.12],dry:()=>[-1.1,25,0],ok:()=>[-0.2,65,0.05]};
function preset(k){const[a,b,c]=P[k]();$('sWT').value=a;$('sSM').value=b;$('sRf').value=c;sim()}
function sim(){const wt=+$('sWT').value,sm=+$('sSM').value,rf=+$('sRf').value;$('vWT').textContent=fx(wt)+' m';$('vSM').textContent=sm.toFixed(0)+'%';$('vRf').textContent=fx(rf,3);
const r=classify(wt,sm,rf);$('simOut').innerHTML=`<div class="badge r${r.c}">Risiko ${CL[r.c].n}</div><p><b>Mengapa:</b> ${r.why.join('; ')}.</p><p><b>Tindakan:</b> ${CL[r.c].a}</p>`;$('pin').style.left=((wt+1.2)/1.3*100)+'%'}
['sWT','sSM','sRf'].forEach(i=>$(i).oninput=sim);
const sel=$('var');Object.keys(NM).forEach(k=>sel.innerHTML+=`<option value="${k}">${NM[k]}</option>`);sel.value='WT';sel.onchange=draw;
function draw(){const k=sel.value,a=D[k],miss=a.map((v,i)=>v===null?i:-1).filter(i=>i>=0);
$('miss').textContent=miss.length+' hari hilang: hari '+miss.map(i=>i+1).join(', ');
chart($('c1'),[{y:a,c:'var(--tx)'}],{n:N,bands:miss,ref:k==='WT'?-0.4:undefined,d:k==='Rf'?3:2});
const L=lin(a),m=ma(a);chart($('c2'),[{y:a,c:'var(--tx)',w:1.2},{y:L,c:'var(--c1)',w:1,dash:1,dots:miss},{y:m,c:'var(--c2)',w:1,dash:1,dots:miss}],{n:N,bands:miss,d:k==='Rf'?3:2});
$('tbl').innerHTML='<tr><th>Hari</th><th>Suhu</th><th>WT</th><th>SM</th><th>Rf</th></tr>'+D.WT.map((_,i)=>`<tr><td>${i+1}</td>`+['T','WT','SM','Rf'].map(q=>D[q][i]===null?'<td class="na">hilang</td>':`<td>${fx(D[q][i],q==='Rf'?3:2)}</td>`).join('')+'</tr>').join('');evalRun();proj()}
let seed=7;
function evalOnce(a,sd){const r=rng(sd),ki=a.map((v,i)=>v!==null?i:-1).filter(i=>i>=0);for(let i=ki.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ki[i],ki[j]]=[ki[j],ki[i]]}
const h=ki.slice(0,Math.round(ki.length*.1)),b=a.slice();h.forEach(i=>b[i]=null);const out={};
for(const q in M){const f=M[q].f(b);let se=0,ap=0,na=0;h.forEach(i=>{const e=f[i]-a[i];se+=e*e;if(a[i]!==0){ap+=Math.abs(e/a[i]);na++}});out[q]={rmse:Math.sqrt(se/h.length),mape:na?ap/na*100:null}}return{out,n:h.length}}
function evalRun(){const k=sel.value,a=D[k],{out,n}=evalOnce(a,seed);$('evInfo').textContent=`${n} nilai disembunyikan (seed ${seed})`;
const row=(o)=>Object.keys(M).map(q=>`<tr><td>${M[q].n}</td><td>${fx(o[q].rmse,4)}</td><td>${o[q].mape===null?'–':fx(o[q].mape,1)+'%'}</td></tr>`).join('');
$('evT').innerHTML='<tr><th>Metode</th><th>RMSE</th><th>MAPE</th></tr>'+row(out);
const avg={};for(const q in M)avg[q]={rmse:0,mape:0};for(let s=0;s<200;s++){const o=evalOnce(a,1000+s).out;for(const q in M){avg[q].rmse+=o[q].rmse/200;avg[q].mape+=(o[q].mape||0)/200}}
$('evA').innerHTML='<tr><th>Metode</th><th>RMSE</th><th>MAPE</th></tr>'+row(avg);
const bq=Object.keys(M).sort((x,y)=>avg[x].rmse-avg[y].rmse)[0];$('best').innerHTML=`<b>Rekomendasi otomatis untuk ${NM[k]}:</b> ${M[bq].n} (RMSE rata-rata terendah ${fx(avg[bq].rmse,4)}).`}
function ols(y){const n=y.length,xs=y.map((_,i)=>i),mx=(n-1)/2,my=y.reduce((s,v)=>s+v,0)/n;let sxy=0,sxx=0;y.forEach((v,i)=>{sxy+=(i-mx)*(v-my);sxx+=(i-mx)**2});const b=sxy/sxx;return h=>my+b*(n-1+h-mx)}
function proj(){const n=+$('nN').value;$('nv').textContent=n;const wt=lin(D.WT),sm=lin(D.SM),rf=lin(D.Rf),tail=a=>a.slice(-n);
const fw=ols(tail(wt)),fs=ols(tail(sm)),rm=rf.slice(-7).reduce((s,v)=>s+v,0)/7,F=[1,2,3,4].map(h=>({wt:Math.min(fw(h),0.1),sm:Math.max(0,Math.min(100,fs(h))),rf:rm}));
const y=wt.concat([null,null,null,null]),f=Array(N-1).fill(null).concat([wt[N-1],...F.map(q=>q.wt)]);
chart($('c3'),[{y:y.slice(N-40),c:'var(--tx)'},{y:f.slice(N-40),c:'var(--c3)',dash:1,w:2,dots:[39,40,41,42,43]}],{n:44,ref:-0.4,off:N-40});
$('pj').innerHTML='<div class="days">'+F.map((q,i)=>{const r=classify(q.wt,q.sm,q.rf).c;return`<div class="r${r}"><b>H+${i+1}</b><br>${fx(q.wt)} m<br>${CL[r].n}</div>`}).join('')+'</div>'}
$('nN').oninput=proj;
$('rules').innerHTML='<tr><th>Kelas</th><th>Tindakan yang disarankan</th></tr>'+CL.map(c=>`<tr><td>${c.n}</td><td style="text-align:left">${c.a}</td></tr>`).join('');
preset('now');draw();
