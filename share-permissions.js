(()=>{
  'use strict';
  const policies=['同单位可查看','所有人可查看','同单位可申请权限查看','所有人可申请权限查看'];
  const people=['李明','陈晨','王静','周雅'];
  let fileId=1, step='settings', state, draft=[], query='', context='history', anchor=null;
  const key=()=>`fy-demo-share-v1-${fileId}`;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const layer=document.createElement('div');layer.id='share-permissions-layer';document.body.append(layer);
  function persist(){localStorage.setItem(key(),JSON.stringify(state))}
  function open(id,trigger){fileId=id;context=trigger.dataset.action==='forward'?'history':'detail';anchor=context==='detail'?trigger:null;try{state={selected:[],link:true,policy:policies[0],...JSON.parse(localStorage.getItem(key())||'{}')}}catch{state={selected:[],link:true,policy:policies[0]}};draft=[...state.selected];step='settings';render()}
  function close(){layer.innerHTML='';step='settings'}
  function render(){
    const selected=state.selected||[];
    let body='';
    if(step==='settings')body=`<div class="sp-body"><div class="sp-card"><div class="sp-label">指定用户查看</div><div class="sp-owner">仅本人${selected.length?`、已指定 ${selected.length} 人`:''}</div><button data-sp="picker" class="sp-add">＋ 选择用户</button>${selected.length?`<div class="sp-chips">${selected.map(n=>`<span>${esc(n)}<button data-sp="remove" data-name="${esc(n)}" aria-label="移除${esc(n)}">×</button></span>`).join('')}</div>`:''}<hr><div class="sp-link"><span>通过链接查看</span><button data-sp="toggle" class="sp-toggle ${state.link?'on':''}" role="switch" aria-checked="${state.link}" aria-label="通过链接查看"><i></i></button></div>${state.link?`<label class="sp-policy">其他人访问权限<select data-sp-input="policy" aria-label="其他人访问权限">${policies.map(p=>`<option ${p===state.policy?'selected':''}>${p}</option>`).join('')}</select></label>`:''}</div></div><div class="sp-footer"><button data-sp="copy" ${state.link?'':'disabled'}>↗ 复制链接</button><button data-sp="forward" class="sp-primary">转发</button></div>`;
    if(step==='picker')body=`<div class="sp-body"><p class="sp-hint">选择可直接查看这段录音的用户</p><input class="sp-search" data-sp-input="find" placeholder="搜索姓名" value="${esc(query)}" aria-label="搜索姓名"><div class="sp-people">${people.filter(n=>n.includes(query)).map(n=>`<label><input type="checkbox" value="${n}" ${draft.includes(n)?'checked':''}><span class="sp-avatar">${n.slice(0,1)}</span>${n}</label>`).join('')}</div></div><div class="sp-footer"><button data-sp="back">返回</button><button data-sp="save-people" class="sp-primary">确定</button></div>`;
    if(step==='forward')body=`<div class="sp-body"><p class="sp-hint">选择转发对象。接收者仍需符合当前录音的查看权限。</p><div class="sp-targets">${['消息','小组','通讯录','笔记'].map(n=>`<button data-sp="target" data-name="${n}"><span>↗</span>${n}</button>`).join('')}</div></div><div class="sp-footer"><button data-sp="back">返回权限设置</button></div>`;
    layer.innerHTML=`<div class="sp-mask ${context==='detail'?'sp-mask-clear':''}" data-sp="close"></div><section class="sp-dialog ${context==='detail'?'sp-popover':'sp-centered'}" role="dialog" aria-modal="${context==='history'}" aria-label="分享录音文件"><header class="sp-head"><strong>分享录音文件</strong><button data-sp="close" aria-label="关闭">×</button></header>${body}</section>`;
    positionPopover();
  }
  function positionPopover(){if(context!=='detail'||!anchor?.isConnected)return;const panel=layer.querySelector('.sp-popover');if(!panel)return;const rect=anchor.getBoundingClientRect();const width=Math.min(420,innerWidth-24);const left=Math.max(12,Math.min(innerWidth-width-12,rect.right-width));panel.style.left=`${left}px`;panel.style.top=`${Math.min(rect.bottom+12,innerHeight-80)}px`;panel.style.setProperty('--sp-arrow-x',`${Math.max(20,Math.min(width-20,rect.left+rect.width/2-left))}px`)}
  function currentFileId(trigger){const card=trigger.closest('[data-id]');if(card)return Number(card.dataset.id);const title=(document.querySelector('.pc-detail-head h1')||document.querySelector('.filetext strong'))?.textContent?.trim();try{const files=JSON.parse(localStorage.getItem('fy-demo-files-v10')||'[]');const found=files.find(f=>f.name===title);if(found)return found.id}catch{}return Number(new URLSearchParams(location.search).get('file'))||1}
  document.addEventListener('click',e=>{const trigger=e.target.closest('[data-action="share"],[data-action="forward"]');if(!trigger)return;e.preventDefault();e.stopImmediatePropagation();open(currentFileId(trigger),trigger)},true);
  window.addEventListener('resize',positionPopover);
  window.addEventListener('scroll',positionPopover,true);
  layer.addEventListener('click',async e=>{const b=e.target.closest('[data-sp]');if(!b)return;const a=b.dataset.sp;
    if(a==='close'){close();return}
    if(a==='picker'){draft=[...state.selected];query='';step='picker';render();layer.querySelector('.sp-search')?.focus();return}
    if(a==='back'){step='settings';render();return}
    if(a==='save-people'){state.selected=[...draft];persist();step='settings';render();return}
    if(a==='remove'){state.selected=state.selected.filter(n=>n!==b.dataset.name);persist();render();return}
    if(a==='toggle'){state.link=!state.link;persist();render();return}
    if(a==='forward'){step='forward';render();return}
    if(a==='target'){close();toast(`已选择${b.dataset.name}，将按当前权限转发录音`);return}
    if(a==='copy'){if(!state.link)return;const u=new URL(location.href);u.searchParams.set('state','detail-transcript');u.searchParams.set('file',fileId);try{await navigator.clipboard.writeText(u.href);toast('录音链接已复制')}catch{toast('复制失败，请检查剪贴板权限')}return}
  });
  layer.addEventListener('input',e=>{if(e.target.dataset.spInput==='find'){query=e.target.value;const checks=layer.querySelectorAll('.sp-people input:checked');checks.forEach(c=>{if(!draft.includes(c.value))draft.push(c.value)});render();layer.querySelector('.sp-search')?.focus()}else if(e.target.matches('.sp-people input')){draft=e.target.checked?[...new Set([...draft,e.target.value])]:draft.filter(n=>n!==e.target.value)}});
  layer.addEventListener('change',e=>{if(e.target.dataset.spInput==='policy'){state.policy=e.target.value;persist();render()}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&layer.innerHTML){e.stopImmediatePropagation();close()}},true);
  function toast(message){const n=document.createElement('div');n.className='sp-toast';n.textContent=message;document.body.append(n);setTimeout(()=>n.remove(),2300)}
})();
