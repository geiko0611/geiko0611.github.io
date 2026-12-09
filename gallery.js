const camNum=i=>String(i+1).padStart(3,'0');
const camFile=(i,small=false)=>'img/cam/'+camNum(i)+(small?'-s':'')+'.webp';
function mountGallery(host){
 const box=document.createElement('section');box.className='archive';
 box.innerHTML=`<div class="eyebrow">CAM #001–014　 /　 AI-GENERATED IMAGES</div><h3>14のリミナルスペース</h3>
 <p>行ったことがないのに、なぜか覚えている。そんな懐かしさと不安が同居する無人の風景を、生成AIで制作しました。奥行きや光、物の大きさをどう指示したか、各シーンの制作意図と実際のプロンプトを紹介します。</p>
 <div class="picks"><button data-pick="11">偶然を演出にした #012</button><button data-pick="12">実寸に近づけた #013</button></div>
 <div class="feeds" aria-label="14の空間から選択"></div>
 <div class="viewer" tabindex="-1"><div class="bar"><strong aria-live="polite"></strong><button class="back" aria-label="前の空間">Prev</button><button class="forward" aria-label="次の空間">Next</button></div>
 <button class="screen" aria-label="画像を拡大"><img alt=""><span>拡大 ＋</span></button>
 <h3></h3><p></p><details><summary>生成プロンプトを見る <small></small></summary><ol lang="en"></ol></details></div>`;
 
 host.append(box);
 const v=box.querySelector('.viewer'),feeds=box.querySelector('.feeds'),img=v.querySelector('img'),zoom=document.createElement('dialog');
 zoom.className='zoom';zoom.setAttribute('aria-label','画像を拡大表示');zoom.innerHTML='<button aria-label="拡大表示を閉じる">×</button><img alt=""><div class="bar"><button>Prev</button><strong></strong><button>Next</button></div>';box.append(zoom);
 let active=0;
 function focusPanel(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'})}

 spaces.forEach((s,i)=>{let b=document.createElement('button');b.innerHTML='<img loading="lazy" alt="" src="'+camFile(i,true)+'"><span>'+camNum(i)+'</span>';b.setAttribute('aria-label','CAM #'+camNum(i)+' '+s.title);b.onclick=()=>select(i,true);feeds.append(b)});
 function select(i,jump=false){
 active=(i+spaces.length)%spaces.length;const s=spaces[active],id='CAM #'+camNum(active);
 Array.from(feeds.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===active));
 v.querySelector('strong').textContent=id;zoom.querySelector('strong').textContent=id+'　'+s.title;
 for(let image of [img,zoom.querySelector('img')]){image.src=camFile(active);image.alt=s.title}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.42,filter:'grayscale(1)'},{opacity:1,filter:'none'}],{duration:290});
 v.querySelector('h3').textContent=s.title;v.querySelector('p').textContent=s.body;
 v.querySelector('small').textContent=s.prompts.length+'件';
 v.querySelector('ol').replaceChildren(...s.prompts.map(t=>{let li=document.createElement('li');li.textContent=t;return li}));
 if(jump)focusPanel(v)
 }
 box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>select(+b.dataset.pick,true));
 v.querySelector('.back').onclick=zoom.querySelector('.bar button').onclick=()=>select(active-1);
 v.querySelector('.forward').onclick=zoom.querySelector('.bar button:last-child').onclick=()=>select(active+1);
 v.querySelector('.screen').onclick=()=>zoom.showModal();
 zoom.onclick=e=>{if(e.target===zoom||e.target===zoom.firstElementChild)zoom.close()};
 box.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();e.stopPropagation();select(active+(e.key==='ArrowRight'?1:-1),!zoom.open&&feeds.contains(e.target))}};
 for(let target of [img,zoom.querySelector('img')]){let x,y;target.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};target.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)){e.preventDefault();select(active+(dx<0?1:-1))}},{passive:false})}
 select(0);
}
function openArchive(){let m=location.hash.match(/^#cam-(00[1-9]|01[0-4])$/);if(!m)return;show(0, false, true);requestAnimationFrame(()=>{const b=document.querySelectorAll('.feeds button')[Number(m[1])-1];if(b)b.click()})}
addEventListener('load',openArchive);addEventListener('hashchange',openArchive)
