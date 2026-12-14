let state=new URLSearchParams(location.search).get('state')||'denied';
if(state==='rejected-access')state='apply';if(state==='allowed')location.replace('pc-detail-summary.html');
let settingsMode='仅自己和课堂创建人',settingsPolicy='同单位可查看',settingsReturnState='settings';
let settingsUsers=[],settingsPickerReturn='settings';
if(state==='settings-picker')settingsMode='指定用户可见';
if(state==='settings-users'){settingsMode='指定用户可见';settingsUsers=['李明','示例用户']}
const root=document.getElementById('flow');
function go(next){if(next==='allowed'){location.href='pc-detail-summary.html';return}state=next==='rejected-access'?'apply':next;(()=>{const u=new URL(location.href);u.searchParams.set('state',state);history.replaceState(null,'',u)})();render()}
const player=()=>'<img class="player" src="assets/current-player.png" alt="录音文件播放页">';
const protectedPlayer=()=>'<div class="protected-head"><span class="protected-logo">f</span><div>示例单位<div class="protected-meta">k016　2026-12-04 17:34</div></div></div><div class="protected-panel"></div>';
function accessCard(icon,title,copy,actions,kind=''){
 return `<div class="screen">${protectedPlayer()}<div class="state-card"><div class="symbol ${kind}">${icon}</div><h2>${title}</h2><p>${copy}</p>${actions}</div></div>`;
}
function messageShell(content,side='验证消息'){
 return `<div class="screen message-app"><aside class="msg-side"><div class="msg-search">⌕　搜索</div><div class="msg-item"><span class="msg-avatar">课</span><div>课堂交流小组<div class="msg-hint">新消息　12-11</div></div></div><div class="msg-item selected"><span class="msg-icon">✓</span><div>${side}<div class="msg-hint">录制权限通知</div></div></div><div class="msg-item"><span class="msg-avatar">教</span><div>教务处<div class="msg-hint">工作消息　12-10</div></div></div></aside><main class="msg-main"><div class="msg-title">验证消息</div>${content}<div class="msg-foot">审批结果会通过验证消息通知申请人。</div></main></div>`;
}
function ownerMessage(result='pending'){
 const action=result==='pending'?'<div class="msg-actions"><button class="btn" onclick="go(\'owner-rejected\')">拒绝</button><button class="btn primary" onclick="go(\'owner-approved\')">同意</button></div>':`<div class="msg-status">${result==='approved'?'已同意':'已拒绝'}</div>`;
 return messageShell(`<div class="msg-card"><span class="msg-avatar">王</span><div class="msg-content"><div class="msg-person">示例用户</div><div class="msg-date">2026-12-11 10:42</div><h3>录音文件查看申请</h3><p>示例用户申请查看你录制的 <span class="file">「课程理论与案例应用」</span></p><p>申请理由：需要回看课堂内容，用于整理教研资料。</p></div>${action}</div>`);
}
function applicantMessage(result='approved'){
 const approved=result==='approved';
 return messageShell(`<div class="msg-card"><span class="msg-avatar">张</span><div class="msg-content"><div class="msg-person">演示用户</div><div class="msg-date">2026-12-11 11:05</div><p class="msg-result">您对<span class="file clickable" onclick="go('${approved?'allowed':'apply'}')">「课程理论与案例应用」</span>录音文件的查看申请${approved?'已通过':'未通过'}。</p></div><div class="msg-status">${approved?'已同意':'已拒绝'}</div></div>`);
}
function openSettingsPicker(returnTo='settings'){settingsPickerReturn=returnTo;if(state==='settings'||state==='settings-on')settingsReturnState=state;go('settings-picker')}
function openSettingsUsers(){settingsReturnState=state;go('settings-users')}
function removeSettingsUser(name){settingsUsers=settingsUsers.filter(user=>user!==name);render()}
function saveSettingsUsers(){settingsUsers=[...root.querySelectorAll('.settings-person input:checked')].map(input=>input.value);go(settingsPickerReturn==='users'?'settings-users':settingsReturnState)}
function settingsUserControl(){return settingsUsers.length?`<button class="settings-avatars" onclick="openSettingsUsers()" aria-label="查看已指定用户">${settingsUsers.slice(0,3).map(name=>`<i class="settings-avatar">${name[0]}</i>`).join('')}<span>共${settingsUsers.length}人 ›</span></button>`:`<button class="settings-plus" onclick="openSettingsPicker('settings')" aria-label="添加指定用户">＋</button>`}
function settingsUsersDialog(){return `<div class="settings-overlay"></div><div class="settings-users-dialog"><div class="settings-dialog-head"><button onclick="go(settingsReturnState)">‹</button><h2>已指定用户（${settingsUsers.length}）</h2><button onclick="go(settingsReturnState)">×</button></div><div class="settings-people"><div class="settings-person"><span class="settings-avatar creator">冯</span>冯雨晴 <small class="creator-tag">创建者</small></div>${settingsUsers.map(name=>`<div class="settings-person"><span class="settings-avatar">${name[0]}</span>${name}<button class="remove-user" onclick="removeSettingsUser('${name}')">移除</button></div>`).join('')}</div><div class="settings-dialog-foot"><button onclick="openSettingsPicker('users')">＋ 添加指定用户</button></div></div>`}
function settingsPickerDialog(){const people=[['李明','教师'],['示例用户','助教'],['陈晨','参与人'],['周雅','参与人']];return `<div class="settings-overlay"></div><div class="settings-picker"><h2>添加默认指定用户</h2><p>选择后将应用于今后生成的录音文件。</p>${people.map(([name,role])=>`<label class="settings-person"><input type="checkbox" value="${name}" ${settingsUsers.includes(name)?'checked':''}><span class="settings-avatar">${name[0]}</span>${name}　·　${role}</label>`).join('')}<div class="picker-actions"><button class="btn" onclick="go(settingsPickerReturn==='users'?'settings-users':settingsReturnState)">取消</button><button class="btn primary" onclick="saveSettingsUsers()">确定</button></div></div>`}
function settingsScreen(on=false){
 const modes=['仅自己和课堂创建人','共建教师和助教可见','课堂参与人可见','指定用户可见'];
 const policies=['同单位可查看','所有人可查看','同单位可申请权限查看','所有人可申请权限查看'];
 return `<div class="screen settings"><div class="settings-top">设置</div><div class="settings-layout"><nav class="settings-nav"><div class="navitem">⚙　常规设置</div><div class="navitem">▣　视频</div><div class="navitem">◖　音频</div><div class="navitem active">◎　录制与回放</div><div class="navitem">▤　字幕</div><div class="navitem">♙　账号安全与隐私</div></nav><main class="settings-main"><h2>录制与回放</h2><div class="settings-panel"><h3>默认录制权限</h3><p class="desc">仅对以后生成的录音文件生效；已生成文件在各自详情页调整。</p><div class="settings-row"><span>指定用户查看</span><select aria-label="默认指定用户查看">${modes.map(x=>`<option>${x}</option>`).join('')}</select>${settingsMode==='指定用户可见'?settingsUserControl():''}</div><div class="settings-row"><span>通过链接查看</span><button class="toggle ${on?'on':''}" role="switch" aria-checked="${on}" onclick="go('${on?'settings':'settings-on'}')"></button></div>${on?`<div class="settings-row child"><span>其他用户访问权限</span><select aria-label="默认链接访问权限">${policies.map(x=>`<option>${x}</option>`).join('')}</select></div>`:''}</div></main></div></div>`;
}
function render(){
 let html='';
 switch(state){
  case 'allowed':html=`<div class="screen">${player()}</div>`;break;
  case 'login':html=accessCard('◉','请先登录','登录后可核对你的课堂身份、单位和申请记录。','<button class="btn primary" onclick="go(permissionGate())">登录后继续</button>','blue');break;
  case 'denied':html=accessCard('⊘','暂无访问权限','暂无访问权限，请联系录音人 演示用户 为您开通','');break;
  case 'denied-org':html=accessCard('⊘','暂无访问权限','暂无访问权限，仅向 示例单位 的用户开放。','');break;
  case 'apply':html=`<div class="screen">${protectedPlayer()}<div class="state-card form-card"><div class="symbol blue">✉</div><h2>申请查看录音文件</h2><p>录音人审批通过后，即可获得查看录音文件的权限。</p><label>申请理由</label><textarea placeholder="请输入申请理由"></textarea><div class="form-actions"><button class="btn" onclick="history.back()">取消</button><button class="btn primary" onclick="go('pending')">提交申请</button></div></div></div>`;break;
  case 'pending':html=accessCard('◷','申请已提交','申请已提交，请等待处理','','blue');break;
  case 'owner':html=ownerMessage();break;
  case 'owner-approved':html=ownerMessage('approved');break;
  case 'owner-rejected':html=ownerMessage('rejected');break;
  case 'applicant-approved':html=applicantMessage('approved');break;
  case 'applicant-rejected':html=applicantMessage('rejected');break;
  case 'settings':html=settingsScreen(false);break;
  case 'settings-on':html=settingsScreen(true);break;
  case 'settings-picker':html=settingsScreen(settingsReturnState==='settings-on')+settingsPickerDialog();break;
  case 'settings-users':html=settingsScreen(settingsReturnState==='settings-on')+settingsUsersDialog();break;
  default:html=accessCard('⊘','暂无访问权限','该录音文件未向你开放。','');
 }
 root.innerHTML=html;
 if(state==='settings-picker'||state==='settings-users')root.querySelector('[aria-label="默认指定用户查看"]').value=settingsMode;
 if(state==='settings'||state==='settings-on'){
  const scope=root.querySelector('[aria-label="默认指定用户查看"]');
  scope.value=settingsMode;
  scope.onchange=e=>{settingsMode=e.target.value;render()};
  const policySelect=root.querySelector('[aria-label="默认链接访问权限"]');
  if(policySelect){policySelect.value=settingsPolicy;policySelect.onchange=e=>settingsPolicy=e.target.value}
 }
}
render();

function permissionGate(){
 const p=new URLSearchParams(location.search),file=Number(p.get('file'))||1,viewer=p.get('viewer')||'other';
 let v={};try{v=JSON.parse(localStorage.getItem(`fy-recorder-file-share-v2-${file}`)||'{}')}catch{}
 if(viewer==='owner'||viewer==='assigned')return 'allowed';
 if(!v.link)return 'denied';
 const policy=v.policy||'同单位可查看';
 if(policy.startsWith('同单位')&&viewer!=='same')return 'denied-org';
 return policy.includes('申请')?'apply':'allowed';
 }
