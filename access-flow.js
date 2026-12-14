(()=>{
'use strict';
const root=document.getElementById('access-root');
const params=new URLSearchParams(location.search);
const mode=params.get('mode')==='mobile'?'mobile':'pc';
const fileId=Number(params.get('file'))||1;
let state=params.get('state')||'login',viewer=params.get('viewer')||'other',reason='需要回看录音内容，用于整理学习资料。';
const key=`fy-recorder-file-share-v2-${fileId}`;
const policies=['同单位可查看','所有人可查看','同单位可申请权限查看','所有人可申请权限查看'];
const title=(()=>{try{return JSON.parse(localStorage.getItem('fy-demo-files-v10')||'[]').find(f=>f.id===fileId)?.name||'课程理论与案例应用'}catch{return '课程理论与案例应用'}})();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function permission(){try{const p=JSON.parse(localStorage.getItem(key)||'{}');return {scope:p.scope||'仅自己',users:Array.isArray(p.users)?p.users:[],link:!!p.link,policy:policies.includes(p.policy)?p.policy:policies[0]}}catch{return {scope:'仅自己',users:[],link:false,policy:policies[0]}}}
let demo=permission(),approval='none';
if(state==='denied-org'){demo.link=true;demo.policy=policies[0]}else if(state==='apply'||state==='pending'||state==='owner-msg'){demo.link=true;demo.policy=policies[3]}else if(state==='allowed'){demo.link=true;demo.policy=policies[1]}
const states=[['login','登录核验'],['allowed','可查看'],['denied','未开放'],['denied-org','单位限制'],['apply','申请权限'],['pending','待审批'],['owner-msg','录制人验证消息']];
function go(next){state=next;const u=new URL(location.href);u.searchParams.set('state',state);u.searchParams.set('mode',mode);u.searchParams.set('file',fileId);history.replaceState(null,'',u);render()}
function decide(){if(viewer==='owner'||viewer==='assigned'||approval==='approved')return 'allowed';if(!demo.link)return 'denied';if(demo.policy.startsWith('同单位')&&viewer==='other')return 'denied-org';return demo.policy.includes('申请')?'apply':'allowed'}
function toast(message){const el=document.createElement('div');el.className='access-toast';el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),2200)}
function button(action,label,primary=false){return `<button data-act="${action}" class="${primary?'primary':''}">${label}</button>`}
function card(symbol,heading,copy,actions='',extra=''){return `<div class="access-card"><span class="access-symbol">${symbol}</span><h1>${heading}</h1><p>${copy}</p>${extra}${actions?`<div class="access-actions">${actions}</div>`:''}</div>`}
function message(kind){const owner=kind==='owner-msg'||kind==='owner-approved'||kind==='owner-rejected';const result=kind==='owner-approved'||kind==='applicant-approved'?'approved':kind==='owner-rejected'||kind==='applicant-rejected'?'rejected':'pending';const content=owner?`<div class="message-person"><span class="message-avatar">示</span><span><b>示例用户</b><small>2026-12-14 10:42</small></span></div><h3>录音文件查看申请</h3><p>示例用户申请查看你录制的 <button class="file-link" data-act="file-link">「${esc(title)}」</button></p><p>申请理由：${esc(reason||'未填写')}</p>${result==='pending'?`<div class="message-actions">${button('reject','拒绝')}${button('approve','同意',true)}</div>`:`<div class="message-status">${result==='approved'?'已同意':'已拒绝'}</div><div class="message-actions">${button('show-applicant','查看申请人消息',true)}</div>`}`:`<div class="message-person"><span class="message-avatar">我</span><span><b>演示用户</b><small>2026-12-14 11:05</small></span></div><p>您对 <button class="file-link" data-act="file-link">「${esc(title)}」</button> 录音文件的查看申请${result==='approved'?'已通过':'未通过'}。</p><div class="message-status">${result==='approved'?'已同意':'已拒绝'}</div><div class="message-actions">${button(result==='approved'?'open-detail':'reapply',result==='approved'?'查看录音':'重新申请',true)}</div>`;return `<div class="message-layout"><aside class="message-nav"><h2>消息</h2><div>课堂交流小组</div><div class="active">验证消息</div><div>教务处</div></aside><main class="message-main"><h2>验证消息</h2><div class="message-card">${content}</div></main></div>`}
function content(){switch(state){
 case 'login':return card('◉','请先登录','登录后核验你的录音文件查看权限。',button('login','登录后继续',true));
 case 'gate':return card('◌','正在核验权限','正在检查录制人、指定用户和链接访问策略。');
 case 'allowed':return card('✓','可以查看录音','你的账号已获得本录音的查看权限。',button('open-detail','打开录音详情',true));
 case 'denied':return card('⊘','暂无访问权限','该录音文件尚未向你开放，请联系录制人演示用户为你开通。');
 case 'denied-org':return card('⊘','暂无访问权限','该录音文件仅向录制人所属单位的用户开放。');
 case 'apply':return card('✉','申请查看录音文件','录制人审批通过后，即可查看该录音。',button('cancel-apply','取消')+button('submit','提交申请',true),`<label for="request-reason">申请理由（选填）</label><textarea id="request-reason" placeholder="请输入申请理由">${esc(reason)}</textarea>`);
 case 'pending':return card('◷','申请已提交','申请已提交，请等待录制人处理。',button('owner-message','查看录制人验证消息',true),'<p class="fine">待审批期间再次访问，仍显示此状态，不能重复提交。</p>');
 case 'owner-msg':case 'owner-approved':case 'owner-rejected':case 'applicant-approved':case 'applicant-rejected':return message(state);
 default:return card('⊘','暂无访问权限','请从演示目录选择访问场景。');
}}
function toolbar(){return `<div class="demo-toolbar" aria-label="访问权限演示控制"><strong>权限流程演示</strong>${states.map(([value,label])=>`<button data-state="${value}" class="${state===value?'active':''}">${label}</button>`).join('')}<select aria-label="模拟访问用户" id="viewer"><option value="other" ${viewer==='other'?'selected':''}>外单位用户</option><option value="same" ${viewer==='same'?'selected':''}>同单位用户</option><option value="assigned" ${viewer==='assigned'?'selected':''}>已指定用户</option><option value="owner" ${viewer==='owner'?'selected':''}>录制人本人</option></select><select aria-label="模拟链接权限" id="policy"><option value="off" ${!demo.link?'selected':''}>链接关闭</option>${policies.map(p=>`<option value="${p}" ${demo.link&&demo.policy===p?'selected':''}>${p}</option>`).join('')}</select>${button('check','核验访问权限',true)}</div>`}
function render(){root.innerHTML=`<div class="access-shell">${toolbar()}<div class="access-app ${mode}">${mode==='mobile'?'<div class="statusbar"><span>9:41</span><span>▮▮▮　5G　▰</span></div>':''}<header class="access-header"><button class="back" data-act="back" aria-label="返回演示目录">‹</button><img src="icons/mic-audio-lines.svg" alt=""><span><strong>${esc(title)}</strong><small>录音文件 · 发起人：演示用户</small></span></header><main class="access-content">${content()}</main></div></div>`}
root.addEventListener('click',e=>{const stateButton=e.target.closest('[data-state]');if(stateButton){go(stateButton.dataset.state);return}const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='back'){location.href='index.html#permission-flow';return}
 if(a==='login'||a==='check'){go(decide());return}
 if(a==='cancel-apply'){go('denied');return}
 if(a==='submit'){reason=root.querySelector('#request-reason')?.value.trim()||'';go('pending');return}
 if(a==='owner-message'){go('owner-msg');return}
 if(a==='approve'){approval='approved';go('owner-approved');return}
 if(a==='reject'){approval='rejected';go('owner-rejected');return}
 if(a==='show-applicant'){go(approval==='approved'?'applicant-approved':'applicant-rejected');return}
 if(a==='reapply'){approval='none';go('apply');return}
 if(a==='file-link'){go(state==='applicant-approved'?'allowed':state==='applicant-rejected'?'apply':'pending');return}
 if(a==='open-detail'){const page=mode==='mobile'?'mobile-detail-summary.html':'pc-detail-summary.html';location.href=`${page}?mode=${mode}&state=detail-summary&file=${fileId}`;return}
});
root.addEventListener('change',e=>{if(e.target.id==='viewer')viewer=e.target.value;if(e.target.id==='policy'){demo.link=e.target.value!=='off';if(demo.link)demo.policy=e.target.value}});
if(state==='owner-approved'||state==='applicant-approved')approval='approved';if(state==='owner-rejected'||state==='applicant-rejected')approval='rejected';
render();
})();
