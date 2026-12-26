/* Item Repair Hub v2.17.0 — the guide in the side menu: a speech bubble and an animated character (guide-anim-v2.17.0.js).
   The pictures are the player's own game files, asked for while the game runs; without them the drawn assistant stands in. */
(() => {
  const make=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;};
  const card=make('section','repair-guide');card.setAttribute('aria-label','Repair assistant');
  const bubble=make('div','guide-bubble'),title=make('strong'),text=make('p');
  text.setAttribute('role','status');text.setAttribute('aria-live','polite');bubble.append(title,text);card.append(bubble);
  const save='\nWhen finished, click Save & apply live.';
  const tips={Classes:'Choose which class families may equip this item. Job tiers controls access across job stages.'+save,Transfer:'Allow or block trading and storage here. Keep original keeps the existing rules.'+save,Skills:'Give the item a skill to use, or an autocast on attack.'+save,
    'Add items':'Type an item ID, name or Divine Pride link, then click Add item.','Included repairs':'These repairs bring back what iRO promises. Search a name to see what changed.','Live changes':'Scan your equipment to see which pieces are repaired and which refine tiers you have reached.',
    'Cast & Grade':'Faster casting and Grade bonuses. You can switch them off or on in game.',Preview:'Your character with everything you wear. Turn it, sit, or take pieces off.'};
  let context='Add items',skillReminder='',actor=null;
  function message(value,kind='tip'){text.textContent=value;card.dataset.kind=kind;if(kind==='success')actor?.greet();}
  function showTip(){message(tips[context]||tips['Add items']);}
  // The game's folder 유저인터페이스, as the client's file server wants it (its CP949 bytes as Latin-1 characters).
  const UI='/data/texture/'+encodeURIComponent('\xc0\xaf\xc0\xfa\xc0\xce\xc5\xcd\xc6\xe4\xc0\xcc\xbd\xba')+'/illust/';
  const picture=name=>fetch(UI+name).then(r=>r.ok?r.blob():null).then(b=>b&&createImageBitmap(b)).then(i=>{if(!i)return null;const c=make('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c;}).catch(()=>null);
  async function character(key){
    const all=window.GuideAnim.characters,use=Object.hasOwn(all,key)?key:'maura';title.textContent=all[use].name;
    if(actor?.key===use)return;
    actor?.dispose();for(const n of card.querySelectorAll('canvas,.guide-still'))n.remove();
    const mine=actor={...window.GuideAnim.create(use,picture),key:use};card.append(mine.canvas);
    await mine.load(0.92);
    if(actor===mine&&mine.canvas.hidden){const still=make('img','guide-still');still.src='guide-character-v2.17.0.png';still.alt='';title.textContent='Your repair assistant';card.append(still);}
    else if(actor===mine)mine.greet();
  }
  window.HubGuide={card,character,characters:()=>Object.entries(window.GuideAnim.characters).map(([key,c])=>[key,c.name]),wake:()=>actor?.start(),
    context(name){if(document.querySelector('.workspace')?.hidden)return;context=name;skillReminder='';showTip();},skill(value){skillReminder=value;message(value);},message};
  const tabs=document.querySelector('nav[aria-label="Repair collections"]');
  const place=()=>{context=tabs.querySelector('[aria-pressed="true"]')?.textContent.trim()||'Add items';skillReminder='';showTip();};
  if(tabs)new MutationObserver(place).observe(tabs,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
  const status=document.getElementById('status');
  new MutationObserver(()=>{if(/unsaved/i.test(status.textContent))message((skillReminder?skillReminder+'\n':'')+'You have changes to keep. Finish editing, then click Save & apply live.','reminder');}).observe(status,{childList:true,subtree:true,characterData:true});
  document.addEventListener('visibilitychange',()=>actor?.start());new IntersectionObserver(seen=>{if(seen.some(s=>s.isIntersecting))actor?.start();}).observe(card);
  place();

  // Four small monsters on the title: the first picture of each sprite file (one byte per pixel, 0 = how many see-through pixels follow).
  const MON='/data/sprite/'+encodeURIComponent('\xb8\xf3\xbd\xba\xc5\xcd')+'/';
  window.HubMonsters=box=>Promise.all(['drops','poring','poporing','lunatic'].map(async(name,i)=>{try{
    const r=await fetch(MON+name+'.spr');if(!r.ok)return;const b=await r.arrayBuffer(),v=new DataView(b);if(v.getUint16(0)!==0x5350||v.getUint8(3)!==2||v.getUint8(2)!==1)return;
    const w=v.getUint16(8,true),h=v.getUint16(10,true),pal=new Uint8Array(b,b.byteLength-1024),c=make('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),img=g.createImageData(w,h);
    for(let o=14,end=14+v.getUint16(12,true),p=0;o<end;){const n=v.getUint8(o++);if(!n){p+=v.getUint8(o++)||1;continue;}img.data.set([pal[n*4],pal[n*4+1],pal[n*4+2],255],4*p++);}
    g.putImageData(img,0,0);c.style.order=i;c.style.animationDelay=-i*0.37+'s';box.append(c);}catch{}}));
})();
