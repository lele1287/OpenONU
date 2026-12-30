'use strict';
'require view';
'require rpc';

const callLuckyApi = rpc.declare({
	object: 'luci.lucky',
	method: 'api',
	params: [ 'payload' ],
	timeout: 60000
});

const DEFAULT_CMD = {
	IPv4: 'curl https://ip.3322.net',
	IPv6: 'curl https://v6.ident.me'
};

const DEFAULT_TELECOM_SOURCES = [
	'stun://stun.miwifi.com',
	'stun://stun.chat.bilibili.com',
	'https://ddns.oray.com/checkip',
	'http://v4.66666.host:66/ip',
	'https://myip.ipip.net',
	'http://v4.666666.host:66/ip',
	'https://ip.3322.net',
	'https://ddns.oray.com/checkip',
	'https://4.ipw.cn',
	'https://v4.yinghualuo.cn/bejson',
	'https://myip.ipip.net'
].join('\n');

const LUCKY_STYLE = `
.ld-wrap{max-width:1120px;margin:18px auto;color:var(--onu-text-primary,#24384b)}
.ld-title{font-size:25px;font-weight:700;padding:12px 4px 20px;border-bottom:1px solid var(--onu-border-moderate,#d4e0eb)}
.ld-card{border:1px solid var(--onu-border-subtle,#cbd9e6);border-radius:17px;margin:16px 0;background:var(--onu-bg-glass-card,rgba(255,255,255,.42));overflow:visible}
.ld-sec{padding:17px 19px;border-bottom:1px solid var(--onu-border-subtle,#d2deea)}
.ld-sec:last-child{border:0}
.ld-label{display:block;font-weight:600;margin:8px 0}
.ld-input,.ld-select,.ld-text{width:100%;box-sizing:border-box;border:1px solid var(--onu-border-moderate,#cbd8e5);border-radius:12px;padding:12px 14px;background:var(--onu-bg-input,#f4f8fc);color:var(--onu-text-primary,#24384b);font-size:15px}
.ld-text{min-height:90px}
.ld-tabs{display:flex;border-bottom:1px solid var(--onu-border-moderate,#cbd8e5);overflow-x:auto;margin-top:22px}
.ld-tab{padding:13px 17px;white-space:nowrap;cursor:pointer;color:var(--onu-text-secondary,#5d7184);border-bottom:3px solid transparent;font-weight:600}
.ld-tab.active{color:var(--onu-brand-text,#1976c9);border-color:var(--onu-brand-text,#1976c9)}
.ld-pane{display:none}
.ld-pane.active{display:block}
.ld-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.ld-field{margin:10px 0}
.ld-help{color:var(--onu-brand-text,#2779bd);font-size:13px;margin:8px 4px}
.ld-warn{color:#e28a8a;font-size:13px;margin:5px 4px}
.ld-actions{display:flex;justify-content:flex-end;gap:12px;position:sticky;bottom:0;background:var(--onu-bg-elevated,#edf4fa);padding:14px;border-top:1px solid var(--onu-border-moderate,#d3dfeb);z-index:5}
.ld-btn{border:1px solid var(--onu-brand-border,#8eb6d9);border-radius:12px;padding:9px 16px;background:var(--onu-bg-glass-card,#f6fbff);color:var(--onu-brand-text,#2478bb);cursor:pointer;font-weight:600;font-size:14px}
.ld-btn:hover{opacity:.85}
.ld-btn.primary{background:var(--onu-brand,#1976c9);color:#fff;border-color:var(--onu-brand,#1976c9)}
.ld-btn.danger{color:#e07b7b}
.ld-btn.sm{padding:6px 12px;font-size:13px;border-radius:9px}
.ld-toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:10px;justify-content:space-between}
.ld-task{display:grid;grid-template-columns:minmax(140px,0.9fr) minmax(300px,1.7fr) minmax(140px,0.9fr) auto;align-items:center;padding:14px 18px;border-bottom:1px solid var(--onu-border-subtle,#d8e2eb);gap:12px}
.ld-task:last-child{border-bottom:0}
.ld-task-main{display:contents}
.ld-task-name{font-size:16px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis}
.ld-task-name .ld-muted{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12.5px;margin-top:4px}
.ld-ipbox{min-width:0;display:flex;align-items:center;gap:6px}
.ld-statusbox{min-width:0}
.ld-ip{font-family:monospace;font-size:13px;font-weight:600;color:var(--onu-brand-text,#1976c9);white-space:nowrap}
.ld-tag{display:inline-block;padding:2px 8px;border-radius:8px;font-size:12px;font-weight:600;border:1px solid var(--onu-border-moderate,#cbd8e5);color:var(--onu-text-secondary,#5d7184);flex-shrink:0}
.ld-status{font-weight:700;font-size:15px}
.ld-status.ok{color:#2aa86b}
.ld-status.bad{color:#e07b7b}
.ld-status.off{color:var(--onu-text-secondary,#75899b)}
.ld-task-detail{font-size:12px;color:var(--onu-text-secondary,#75899b);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:300px}
.ld-fail{color:#e07b7b}
.ld-ip-quick{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.ld-ip-note{padding:10px 12px;border-radius:10px;background:var(--onu-bg-input,#f4f8fc);border:1px solid var(--onu-border-subtle,#d2deea);font-size:13px;line-height:1.6;margin-bottom:12px}
.ld-flow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 16px}
.ld-flow-step{border-radius:12px;padding:11px 12px;text-align:center;border:1px solid var(--onu-border-subtle,#d2deea);background:var(--onu-bg-glass-card,#f2f9f2)}
.ld-flow-step.alt{background:var(--onu-bg-input,#eef4fc)}
.ld-flow-step strong{display:block;font-size:14px;margin-bottom:3px}
.ld-flow-step span{font-size:12px;color:var(--onu-text-secondary,#5d7184);word-break:break-all}
.ld-sources-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}
@media(max-width:860px){.ld-flow{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.ld-flow{grid-template-columns:1fr}}
.ld-service{display:inline-flex;align-items:center;gap:6px;padding:2px 11px;border-radius:999px;font-size:12.5px;font-weight:700;vertical-align:middle}
.ld-service.on{color:#19a463;background:rgba(42,168,107,.16);border:1px solid #2aa86b;box-shadow:0 0 9px rgba(42,168,107,.45)}
.ld-service.off{color:#e34d4d;background:rgba(227,77,77,.16);border:1px solid #e34d4d;box-shadow:0 0 9px rgba(227,77,77,.45)}
.ld-service-dot{width:8px;height:8px;border-radius:50%;background:currentColor;display:inline-block}
.ld-telecom-preview{margin-top:10px;padding:12px 14px;border-radius:10px;background:var(--onu-bg-input,#f4f8fc);border:1px solid var(--onu-border-moderate,#cbd8e5);font-size:13px;line-height:1.6}
.ld-ops{display:flex;align-items:center;gap:8px;justify-content:flex-end;white-space:nowrap}
.ld-switch{position:relative;display:inline-block;width:44px;height:24px;vertical-align:middle;flex-shrink:0}
.ld-switch input{opacity:0;width:0;height:0}
.ld-slider{position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;border-radius:24px;background:var(--onu-border-moderate,#b8c6d4);transition:.2s}
.ld-slider:before{position:absolute;content:"";height:18px;width:18px;left:3px;bottom:3px;border-radius:50%;background:#fff;transition:.2s}
.ld-switch input:checked + .ld-slider{background:#2aa86b}
.ld-switch input:checked + .ld-slider:before{transform:translateX(20px)}
.ld-menu{position:relative;display:inline-block}
.ld-menu-list{display:none;position:absolute;right:0;top:32px;min-width:110px;border:1px solid var(--onu-border-moderate,#cbd8e5);border-radius:10px;background:var(--onu-bg-elevated,#f4f8fc);box-shadow:0 6px 18px rgba(0,0,0,.25);z-index:50;padding:4px}
.ld-menu-list.open{display:block}
.ld-menu-list button{display:block;width:100%;text-align:left;border:0;background:transparent;color:var(--onu-text-primary,#24384b);padding:8px 12px;border-radius:7px;cursor:pointer;font-size:14px}
.ld-menu-list button:hover{background:var(--onu-bg-glass-card,#e3eef8)}
.ld-logbox{background:#0b141f;color:#f4f8fc;border-radius:12px;padding:14px;font-family:monospace;font-size:13px;font-weight:500;line-height:1.65;max-height:380px;overflow:auto;white-space:pre-wrap;word-break:break-all;margin-top:12px;border:1px solid #33465b}
.ld-cmd-preview{margin-top:10px;padding:12px 14px;border-radius:10px;background:var(--onu-bg-input,#f4f8fc);border:1px solid var(--onu-border-moderate,#cbd8e5);font-size:13px;line-height:1.6}
.ld-muted{color:var(--onu-text-secondary,#75899b);font-size:13px}
.ld-hide{display:none!important}
@media(max-width:980px){.ld-task{grid-template-columns:minmax(0,1fr) auto;gap:6px 12px}.ld-task-name,.ld-ipbox,.ld-statusbox{grid-column:1}.ld-task > .ld-ops{grid-column:2;grid-row:1 / span 3;align-self:center}}
@media(max-width:640px){.ld-grid{grid-template-columns:1fr}.ld-tab{padding:12px 10px}.ld-task{grid-template-columns:1fr}.ld-task > .ld-ops{grid-column:1;grid-row:auto;justify-content:flex-start;margin-top:6px}}
`;

const LUCKY_MARKUP = `
<div class="ld-wrap">
 <div class="ld-title">Lucky DDNS 管理</div>
 <div class="ld-flow" id="data-flow">
  <div class="ld-flow-step"><strong>LuCI 页面</strong><span>新增任务、编辑任务、删除任务、查看状态</span></div>
  <div class="ld-flow-step alt"><strong>rpcd / ucode 接口</strong><span>读取、校验、保存、重载、查询运行状态</span></div>
  <div class="ld-flow-step alt"><strong>统一配置文件</strong><span>/etc/lucky-openonu/config.json</span></div>
  <div class="ld-flow-step"><strong>lucky-openonu 后台</strong><span>定时解析、IP 检测、DNS 更新、失败重试</span></div>
 </div>
 <div class="ld-card" id="task-card">
  <div class="ld-sec">
   <div class="ld-toolbar">
    <div><strong>DDNS 任务</strong> <span class="ld-service off" id="service-state"></span> <span class="ld-muted" id="service-hint"></span></div>
    <div class="ld-ops">
     <button class="ld-btn sm primary" id="service-toggle">启动服务</button>
     <button class="ld-btn sm" id="sync-all">立即同步全部</button>
     <button class="ld-btn sm" id="refresh">刷新状态</button>
     <button class="ld-btn sm" id="reload">重载配置</button>
     <button class="ld-btn sm primary" id="add">＋ 新增 DDNS 任务</button>
    </div>
   </div>
  </div>
  <div id="tasks"><div class="ld-sec">正在读取任务…</div></div>
 </div>
 <div class="ld-card" id="log-card">
  <div class="ld-sec">
   <div class="ld-toolbar">
    <div><strong>运行与 IP 更新日志</strong> <span class="ld-muted" id="log-hint">/var/log/lucky-openonu.log（仅保留最新 200 条）</span></div>
    <div class="ld-ops">
     <label class="ld-muted"><input type="checkbox" id="log-auto" checked> 自动刷新</label>
     <button class="ld-btn sm" id="log-refresh">刷新日志</button>
     <button class="ld-btn sm danger" id="log-clear">清空日志</button>
    </div>
   </div>
   <pre class="ld-logbox" id="log-content">正在读取日志…</pre>
  </div>
 </div>
 <div id="editor" class="ld-hide">
  <div class="ld-title" id="editor-title">新增 DDNS 任务</div>
  <div class="ld-sec" style="text-align:right"><a href="#" id="guide">✦ 新手引导</a>　<a href="#" id="quick">⚒ 快速填写</a></div>
  <div class="ld-card"><div class="ld-sec"><div class="ld-field"><label class="ld-label">任务名称</label><input class="ld-input" id="TaskName" placeholder="可留空"></div><label><input type="checkbox" id="Enable" checked> 任务开关</label></div></div>
  <div class="ld-tabs"><div class="ld-tab active" data-tab="dns">DNS 服务商设置</div><div class="ld-tab" data-tab="ip">IP 变量</div><div class="ld-tab" data-tab="domains">域名记录（需添加）</div><div class="ld-tab" data-tab="webhook">Webhook</div><div class="ld-tab" data-tab="advanced">高级设置</div></div>
  <div class="ld-card">
   <div class="ld-pane active" id="pane-dns"><div class="ld-sec"><label class="ld-label">托管服务商</label><select class="ld-select" id="Provider"><option value="cloudflare">Cloudflare</option><option value="alidns">阿里云 DNS</option><option value="dnspod">腾讯云 DNSPod</option><option value="huaweicloud">华为云 DNS</option><option value="baiducloud">百度云 DNS</option><option value="porkbun">Porkbun</option><option value="3322">3322（公云 / f3322）</option><option value="duckdns">DuckDNS</option><option value="dnshe">dns.he.net（HE DNS）</option><option value="callback">自定义 Callback</option></select><div class="ld-help" id="provider-help">创建 API Token → 编辑区域 DNS（使用模板）</div><div class="ld-warn" id="provider-warn">建议使用具有 DNS 编辑权限的区域 Token。</div></div>
    <div class="ld-sec" id="credentials"><div class="ld-grid"><div id="id-field"><label class="ld-label" id="id-label">Access Key ID</label><input class="ld-input" id="DNS_ID"></div><div><label class="ld-label" id="secret-label">Secret / Token</label><div style="display:flex;gap:8px"><input class="ld-input" id="DNS_Secret" type="password" style="flex:1"><button class="ld-btn sm" type="button" id="show-secret">显示</button></div></div></div></div>
    <div class="ld-sec ld-hide" id="callback-fields"><label class="ld-label">Callback URL</label><input class="ld-input" id="Callback_URL"><div class="ld-grid"><div><label class="ld-label">请求方法</label><select class="ld-select" id="Callback_Method"><option>GET</option><option>POST</option><option>PUT</option></select></div><div><label class="ld-label">预设服务商</label><input class="ld-input" id="Callback_Server"></div></div><label class="ld-label">请求头（每行一条）</label><textarea class="ld-text" id="Callback_Headers"></textarea><label class="ld-label">请求正文</label><textarea class="ld-text" id="Callback_Body"></textarea></div>
   </div>
   <div class="ld-pane" id="pane-ip"><div class="ld-sec"><div class="ld-ip-note"><strong>IPv4 / IPv6 分开检测</strong>：每条任务独立选择 IP 类型与检测源，互不影响。可分别建立 IPv4（A 记录）与 IPv6（AAAA 记录）任务；默认新任务使用电信多源探测获取 1.x.x.x 公网 IPv4。</div><div class="ld-ip-quick"><button class="ld-btn sm" type="button" id="quick-ipv4">＋ IPv4 独立检测任务</button><button class="ld-btn sm" type="button" id="quick-ipv6">＋ IPv6 独立检测任务</button></div><div class="ld-grid"><div><label class="ld-label">IP 类型</label><select class="ld-select" id="TaskType"><option>IPv4</option><option>IPv6</option></select></div><div><label class="ld-label">获取方式</label><select class="ld-select" id="GetType"><option value="url">通过 URL 获取</option><option value="netInterface">从路由器网卡直接获取</option><option value="cmd">本地命令（自定义获取 IP）</option><option value="telecom">公网多源探测</option></select></div></div><div id="url-fields"><label class="ld-label">IP 检测 URL（每行一个）</label><textarea class="ld-text" id="URL" placeholder="https://ip.3322.net"></textarea><label class="ld-label">IP 正则表达式（可选）</label><input class="ld-input" id="IPReg"></div><div id="cmd-fields" class="ld-hide"><label class="ld-label">自定义获取 IP 命令</label><textarea class="ld-text" id="Cmd" placeholder="curl cip.cc" style="min-height:70px;font-family:monospace"></textarea><div class="ld-help">系统提取命令输出中的首个匹配 IP。命令在路由器上以 root 执行，请仅使用可信命令。</div><button class="ld-btn sm" type="button" id="preview-cmd">执行命令并预览</button><div class="ld-cmd-preview ld-hide" id="cmd-preview"></div></div><div id="interface-fields" class="ld-hide"><label class="ld-label">路由器网卡</label><div style="display:flex;gap:8px"><select class="ld-select" id="NetInterface"></select><button class="ld-btn sm" type="button" id="refresh-ifaces">刷新网卡</button></div><div id="custom-iface" class="ld-hide" style="margin-top:8px"><input class="ld-input" id="NetInterfaceCustom" placeholder="手动输入网卡名"></div><div class="ld-help" id="iface-help">直接读取所选网卡的系统 IP，无需经过外部检测 URL。</div><label class="ld-label">IP 匹配规则（可选）</label><input class="ld-input" id="NetIPReg" placeholder="留空取第一个 IP；可填第 N 个、正则或前缀* / *后缀"><div class="ld-muted" style="margin-top:6px">提示：所选网卡的 IP 会实时显示在任务列表中。</div></div><div id="telecom-fields" class="ld-hide"><label class="ld-label">公网多源检测源（每行一个，支持 stun://、http://、https://，可自行输入或调整）</label><textarea class="ld-text" id="TelecomSources" style="min-height:150px;font-family:monospace"></textarea><div class="ld-field" style="margin-top:10px"><label style="display:inline-flex;align-items:center;gap:6px"><input type="checkbox" id="TelecomGuardQuick" checked> 启用公网 IP 前两段校验</label><label class="ld-label" style="margin-top:8px">允许的 IP 前两段（逗号分隔，最多匹配前两段；留空默认 1）</label><div class="ld-sources-row"><input class="ld-input" id="GuardPrefixesQuick" value="1" placeholder="1 或 1.82" style="max-width:220px"><button class="ld-btn sm primary" type="button" id="save-prefixes">保存 IP 前两段</button><span class="ld-muted">如 1 匹配 1.x.x.x，1.82 匹配 1.82.x.x；独立保存并热重载</span></div></div><div class="ld-sources-row"><button class="ld-btn sm primary" type="button" id="save-sources">保存检测源</button><button class="ld-btn sm" type="button" id="preview-telecom">探测并预览结果</button><span class="ld-muted">保存检测源经 rpcd/ucode 写入统一配置并热重载，独立生效</span></div><div class="ld-help">依次尝试上述检测源，仅当获取到符合「允许的 IP 前两段」的公网 IPv4（默认 1，即 1.x.x.x）时作为正确 IP 更新；获取到移动 10.x.x.x 等不符合的地址时给出提示且不做更新，3 分钟后重新获取，连续 20 次未取得后改为 10 分钟重试一次。同步前会先解析域名当前 IP：与本地 IP 一致则不同步，不一致才按本地 IP 更新。</div><div class="ld-telecom-preview ld-hide" id="telecom-preview"></div></div></div></div></div>
   <div class="ld-pane" id="pane-domains"><div class="ld-sec"><label class="ld-label">域名记录（每行一个，支持多条记录与 host:domain 格式） <span class="ld-muted" id="domain-count"></span></label><textarea class="ld-text" style="min-height:150px" id="Domains" placeholder="example.com&#10;www.example.com&#10;*.example.com"></textarea><div class="ld-muted">IPv4 自动更新 A 记录，IPv6 自动更新 AAAA 记录；重复域名会自动去重。</div></div></div>
   <div class="ld-pane" id="pane-webhook"><div class="ld-sec"><label><input type="checkbox" id="WebhookEnable"> 启用 Webhook</label><br><label><input type="checkbox" id="WebhookCallOnGetIPfail"> 获取 IP 失败时也触发</label><label class="ld-label">Webhook URL</label><input class="ld-input" id="WebhookURL"><div class="ld-grid"><div><label class="ld-label">请求方法</label><select class="ld-select" id="WebhookMethod"><option>GET</option><option>POST</option><option>PUT</option></select></div><div><label class="ld-label">代理方式</label><select class="ld-select" id="WebhookProxy"><option value="">不使用代理</option><option value="dns">使用 DNS 代理设置</option></select></div></div><label class="ld-label">请求头（每行一条）</label><textarea class="ld-text" id="WebhookHeaders"></textarea><label class="ld-label">请求正文</label><textarea class="ld-text" id="WebhookRequestBody"></textarea><label class="ld-label">成功响应匹配内容（每行一条）</label><textarea class="ld-text" id="WebhookSuccessContent"></textarea><label><input type="checkbox" id="WebhookDisableCallbackSuccessContentCheck"> 禁用成功响应内容检查</label></div></div>
   <div class="ld-pane" id="pane-advanced"><div class="ld-sec"><label><input type="checkbox" id="TelecomGuard" checked> 启用公网 IP 前两段校验（默认仅允许 1.x.x.x，拦截移动 10.x.x.x 大内网/私网）</label><div class="ld-field"><label class="ld-label">允许的 IP 前两段（逗号分隔，最多匹配前两段；留空默认 1）</label><input class="ld-input" id="GuardPrefixes" value="1" placeholder="1 或 1.82"></div><div class="ld-help">可输入 1 段（如 1 匹配 1.x.x.x）或 2 段（如 1.82 匹配 1.82.x.x），超过两段自动只取前两段；提取到的 IPv4 不符合时，或属于 10.0.0.0/8、100.64.0.0/10 等运营商大内网/私网地址时，不做 DNS 更新并在日志中提示。</div></div><div class="ld-sec"><div class="ld-grid"><div><label class="ld-label">强制同步间隔（秒）</label><input class="ld-input" type="number" id="ForceInterval" value="3600" min="60"></div><div><label class="ld-label">首次检查延迟（秒）</label><input class="ld-input" type="number" id="FirstCheckDelay" value="16" min="0"></div><div><label class="ld-label">检查间隔（秒）</label><input class="ld-input" type="number" id="Intervals" value="36" min="30"></div><div><label class="ld-label">HTTP 超时（秒）</label><input class="ld-input" type="number" id="HttpClientTimeout" value="10" min="3" max="60"></div><div><label class="ld-label">DNS TTL（秒）</label><input class="ld-input" id="TTL" value="600"><div class="ld-muted">1 = 自动，或 60~86400 秒</div></div><div><label class="ld-label">API 网络协议</label><select class="ld-select" id="CallAPINetwork"><option value="tcp">自动</option><option value="tcp4">仅 IPv4</option><option value="tcp6">仅 IPv6</option></select></div></div><label><input type="checkbox" id="ResolverDoaminCheck"> 更新前先解析域名，IP 相同时跳过更新</label><label class="ld-label">自定义 DNS 服务器（每行一个，留空使用默认）</label><textarea class="ld-text" id="DNSServerList"></textarea><label class="ld-label">DNS API 代理地址</label><input class="ld-input" id="HttpClientProxyAddr"></div></div>
  </div>
  <div class="ld-actions"><button class="ld-btn" id="cancel">取消</button><button class="ld-btn primary" id="save">新建任务</button></div>
 </div><div id="notice" style="display:none;margin:12px 0"></div>
</div>
`;

return view.extend({
	render: function() {
		const root = E('div');
		root.innerHTML = '<style>' + LUCKY_STYLE + '</style>' + LUCKY_MARKUP;

		let tasks = [], editKey = null, globalCfg = {}, state = {}, interfaces = { ipv4: [], ipv6: [] };
		const $ = (id) => root.querySelector("#" + id);
		const lines = (v) => (v || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
		const join = (v) => Array.isArray(v) ? v.join('\n') : '';
		const val = (id, v) => {
			if (v !== undefined && $(id))
				$(id).value = v == null ? '' : v;
			return $(id) ? $(id).value : '';
		};
		const chk = (id, v) => {
			if (v !== undefined)
				$(id).checked = !!v;
			return $(id).checked;
		};
		const note = (s, bad) => {
			const n = $('notice');
			n.textContent = s;
			n.className = bad ? 'alert-message error' : 'alert-message';
			n.style.display = 'block';
			setTimeout(() => { n.style.display = 'none'; }, 4500);
		};
		const post = (o) => callLuckyApi(JSON.stringify(o));

		function stateOf(t) {
			const list = (state && state.tasks) || [];
			for (let i = 0; i < list.length; i++)
				if (list[i].task_key === t.TaskKey)
					return list[i];
			return {};
		}

		function load() {
			return post({ action: 'status' }).then((d) => {
				if (!d || !d.ok)
					throw Error(d ? d.error : '无响应');
				globalCfg = d.config.DDNSConfigure || {};
				tasks = d.config.DDNSTaskList || [];
				state = d.state || {};
				state.running = !!d.running;
				state.manual_enabled = d.manual_enabled !== false;
				state.active_tasks = d.active_tasks || 0;
				interfaces = d.interfaces || { ipv4: [], ipv6: [] };
				render();
				loadLogs();
			}).catch((e) => note('读取状态失败：' + e.message, true));
		}

		function loadLogs() {
			return post({ action: 'logs', lines: 200 }).then((d) => {
				if (!d || !d.ok)
					return;
				const box = $('log-content');
				const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
				box.textContent = d.log || '（暂无日志）';
				if ($('log-auto').checked || nearBottom)
					box.scrollTop = box.scrollHeight;
			}).catch(() => {});
		}

		function render() {
			const b = $('tasks');
			b.innerHTML = '';
			const svc = $('service-state');
			svc.className = 'ld-service ' + (state.running ? 'on' : 'off');
			svc.innerHTML = '<span class="ld-service-dot"></span>' +
				(state.running ? '服务运行中' : '服务已停止') +
				(state.version ? ' · v' + state.version.replace('-openonu', '') : '');
			const hint = $('service-hint');
			if (state.running)
				hint.textContent = '';
			else if (state.manual_enabled === false)
				hint.textContent = '· 已手动停止';
			else
				hint.textContent = '· 无启用的 DDNS 任务，程序已自动停止';
			const toggle = $('service-toggle');
			toggle.textContent = state.running ? '停止服务' : '启动服务';
			toggle.className = state.running ? 'ld-btn sm danger' : 'ld-btn sm primary';
			if (!tasks.length) {
				b.innerHTML = '<div class="ld-sec ld-muted">暂无任务，请点击“新增 DDNS 任务”。</div>';
				return;
			}
			tasks.forEach((t) => {
				const st = stateOf(t);
				const r = document.createElement('div');
				r.className = 'ld-task';

				const main = document.createElement('div');
				main.className = 'ld-task-main';
				const a = document.createElement('div');
				a.className = 'ld-task-name';
				a.textContent = t.TaskName || '未命名任务';
				const sub = document.createElement('div');
				sub.className = 'ld-muted';
				sub.title = '';
				sub.textContent = (t.Domains || []).length + ' 条记录 · ' + ((t.DNS || {}).Name || '') +
					(t.GetType === 'netInterface' ? ' · 网卡[' + (t.NetInterface || '') + ']' :
					 t.GetType === 'cmd' ? ' · 本地命令' :
					 t.GetType === 'telecom' ? ' · 公网多源探测' : '');
				sub.title = sub.textContent;
				a.appendChild(sub);
				main.appendChild(a);

				const ipbox = document.createElement('div');
				ipbox.className = 'ld-ipbox';
				const tag = document.createElement('span');
				tag.className = 'ld-tag';
				tag.textContent = t.TaskType || 'IPv4';
				ipbox.appendChild(tag);
				const ip = document.createElement('span');
				ip.className = 'ld-ip';
				ip.textContent = st.ip_addr || '—';
				ipbox.appendChild(ip);
				main.appendChild(ipbox);

				const statusBox = document.createElement('div');
				statusBox.className = 'ld-statusbox';
				const s = document.createElement('div');
				const ok = st.status === '正常';
				s.className = 'ld-status ' + (ok ? 'ok' : (t.Enable ? 'bad' : 'off'));
				s.textContent = st.status || (t.Enable ? '等待检查' : '未启用');
				const times = document.createElement('div');
				times.className = 'ld-muted';
				times.textContent = (st.last_sync ? '上次同步 ' + st.last_sync : '尚未同步') + (st.next_check ? ', 下次检查 ' + st.next_check : '');
				statusBox.appendChild(s);
				statusBox.appendChild(times);
				const detail = document.createElement('div');
				detail.className = 'ld-task-detail';
				detail.textContent = '上次更新 IP：' + (st.last_update_ip || '—') +
					(st.last_update_time ? ' · ' + st.last_update_time : '') +
					(t.TTL ? ' · TTL ' + t.TTL : '') +
					(st.retry_count ? ' · 失败 ' + st.retry_count + ' 次' : '');
				detail.title = detail.textContent;
				statusBox.appendChild(detail);
				if (st.status_msg) {
					const msg = document.createElement('div');
					msg.className = 'ld-task-detail ld-fail';
					msg.title = st.status_msg;
					msg.textContent = st.status_msg;
					statusBox.appendChild(msg);
				}
				main.appendChild(statusBox);
				r.appendChild(main);

				const ops = document.createElement('div');
				ops.className = 'ld-ops';

				const sy = document.createElement('button');
				sy.className = 'ld-btn sm';
				sy.textContent = '立即同步';
				sy.onclick = () => post({ action: 'sync', key: t.TaskKey }).then((d) => {
					if (!d || !d.ok)
						throw Error(d ? d.error : '无响应');
					note(d.message);
					setTimeout(() => { load(); }, 6000);
				}).catch((e) => note('触发同步失败：' + e.message, true));
				ops.appendChild(sy);

				const sw = document.createElement('label');
				sw.className = 'ld-switch';
				sw.title = t.Enable ? '点击停用' : '点击启用';
				const cb = document.createElement('input');
				cb.type = 'checkbox';
				cb.checked = !!t.Enable;
				cb.onchange = () => post({ action: 'toggle', key: t.TaskKey, enable: cb.checked })
					.then((d) => { if (!d || !d.ok) throw Error(d ? d.error : '无响应'); return load(); })
					.catch((e) => { cb.checked = !cb.checked; note('切换失败：' + e.message, true); });
				const sl = document.createElement('span');
				sl.className = 'ld-slider';
				sw.appendChild(cb);
				sw.appendChild(sl);
				ops.appendChild(sw);

				const menu = document.createElement('div');
				menu.className = 'ld-menu';
				const more = document.createElement('button');
				more.className = 'ld-btn sm';
				more.textContent = '⋯';
				const ml = document.createElement('div');
				ml.className = 'ld-menu-list';
				const editBtn = document.createElement('button');
				editBtn.textContent = '编辑任务';
				editBtn.onclick = () => { ml.classList.remove('open'); editor(t); };
				const delBtn = document.createElement('button');
				delBtn.textContent = '删除任务';
				delBtn.onclick = () => { ml.classList.remove('open'); if (confirm('确定删除该 DDNS 任务？')) post({ action: 'delete', key: t.TaskKey }).then(load); };
				ml.appendChild(editBtn);
				ml.appendChild(delBtn);
				more.onclick = () => ml.classList.toggle('open');
				menu.appendChild(more);
				menu.appendChild(ml);
				ops.appendChild(menu);
				r.appendChild(ops);
				b.appendChild(r);
			});
		}

		function tab(n) {
			root.querySelectorAll('.ld-tab').forEach((x) => x.classList.toggle('active', x.dataset.tab === n));
			root.querySelectorAll('.ld-pane').forEach((x) => x.classList.toggle('active', x.id === 'pane-' + n));
		}

		function provider() {
			const p = val('Provider'), cb = p === 'callback';
			const noID = (p === 'cloudflare' || p === 'duckdns' || p === 'dnshe');
			$('credentials').classList.toggle('ld-hide', cb);
			$('callback-fields').classList.toggle('ld-hide', !cb);
			$('id-field').classList.toggle('ld-hide', noID);
			$('id-label').textContent = p === '3322' ? '3322 用户名' : 'Access Key ID';
			$('secret-label').textContent = p === '3322' ? '3322 密码' : p === 'duckdns' ? 'DuckDNS Token' : p === 'dnshe' ? 'HE DDNS 更新密钥' : 'Secret / Token';
			const help = {
				cloudflare: '创建 API Token → 编辑区域 DNS，需 Zone:DNS:Edit 权限。',
				'3322': '填写 3322 / 公云 / f3322 的用户名与密码，调用 members.3322.org 更新。',
				duckdns: '填写 DuckDNS Token；域名记录填 xxx.duckdns.org 或 xxx。',
				dnshe: '填写 dns.he.net 动态 DNS 页面中生成的更新密钥（Password）。',
				callback: '填写自定义更新接口及请求参数。'
			};
			$('provider-help').textContent = help[p] || '填写该 DNS 服务商提供的 Access Key ID 和 Secret。';
			$('provider-warn').textContent = p === 'cloudflare' ? '注意：建议使用区域级 Token，不要使用权限过大的全局密钥。' : '';
		}

		function fillInterfaces(selected, allowCustom) {
			const ipType = val('TaskType');
			const list = (interfaces[ipType === 'IPv6' ? 'ipv6' : 'ipv4']) || [];
			const sel = $('NetInterface');
			const cur = selected !== undefined ? selected : sel.value;
			sel.innerHTML = '';
			list.forEach((x) => {
				const o = document.createElement('option');
				o.value = x.name;
				o.textContent = x.name + '  —  ' + (x.addresses || []).join(', ');
				sel.appendChild(o);
			});
			const custom = document.createElement('option');
			custom.value = '__custom__';
			custom.textContent = '其他网卡（手动输入）';
			sel.appendChild(custom);
			let matched = false;
			for (let i = 0; i < list.length; i++) {
				if (list[i].name === cur) { matched = true; break; }
			}
			if (cur && matched)
				sel.value = cur;
			else if (allowCustom && cur && cur !== '__custom__') {
				sel.value = '__custom__';
				val('NetInterfaceCustom', cur);
			}
			else if (list.length)
				sel.value = list[0].name;
			else
				sel.value = '__custom__';
			$('iface-help').textContent = list.length
				? '以上为路由器当前 ' + ipType + ' 网卡及实时 IP，选择后直接读取该网卡地址。'
				: '未检测到可用的 ' + ipType + ' 网卡地址，可手动输入网卡名。';
			customIface();
		}

		function customIface() {
			$('custom-iface').classList.toggle('ld-hide', val('NetInterface') !== '__custom__');
		}

		function syncDefaultCmd() {
			const cur = val('Cmd').trim();
			const t = val('TaskType');
			if (cur === '' || cur === DEFAULT_CMD.IPv4 || cur === DEFAULT_CMD.IPv6)
				val('Cmd', DEFAULT_CMD[t] || DEFAULT_CMD.IPv4);
		}

		function ipmode() {
			const g = val('GetType');
			$('url-fields').classList.toggle('ld-hide', g !== 'url');
			$('interface-fields').classList.toggle('ld-hide', g !== 'netInterface');
			$('cmd-fields').classList.toggle('ld-hide', g !== 'cmd');
			$('telecom-fields').classList.toggle('ld-hide', g !== 'telecom');
			$('telecom-preview').classList.add('ld-hide');
			if (g === 'cmd')
				syncDefaultCmd();
		}

		function editor(t) {
			t = t || {};
			editKey = t.TaskKey || null;
			$('editor').classList.remove('ld-hide');
			$('task-card').classList.add('ld-hide');
			$('log-card').classList.add('ld-hide');
			$('editor-title').textContent = editKey ? '编辑 DDNS 任务' : '新增 DDNS 任务';
			$('save').textContent = editKey ? '保存修改' : '新建任务';
			const d = t.DNS || {}, c = d.Callback || {};
			val('TaskName', t.TaskName || '');
			chk('Enable', t.Enable !== false);
			val('Provider', d.Name || 'cloudflare');
			val('DNS_ID', d.ID || '');
			val('DNS_Secret', d.Secret || '');
			val('TaskType', t.TaskType || 'IPv4');
			fillInterfaces(t.NetInterface || '', true);
			val('GetType', t.GetType || 'url');
			val('URL', join(t.URL));
			const globalSources = (globalCfg.TelecomSources && globalCfg.TelecomSources.length) ? globalCfg.TelecomSources : lines(DEFAULT_TELECOM_SOURCES);
			const taskSources = join(t.URL || []);
			const sameAsGlobal = taskSources === globalSources.join('\n');
			val('TelecomSources', (t.GetType === 'telecom' && taskSources && !sameAsGlobal) ? taskSources : globalSources.join('\n'));
			val('Cmd', t.Cmd || (DEFAULT_CMD[t.TaskType === 'IPv6' ? 'IPv6' : 'IPv4']));
			$('cmd-preview').classList.add('ld-hide');
			$('telecom-preview').classList.add('ld-hide');
			$('DNS_Secret').type = 'password';
			$('show-secret').textContent = '显示';
			const guardOn = globalCfg.TelecomGuard !== false;
			const guardText = (globalCfg.TelecomPrefixes && globalCfg.TelecomPrefixes.length) ? globalCfg.TelecomPrefixes.join(', ') : '1';
			chk('TelecomGuard', guardOn);
			val('GuardPrefixes', guardText);
			chk('TelecomGuardQuick', guardOn);
			val('GuardPrefixesQuick', guardText);
			val('NetIPReg', t.GetType === 'netInterface' ? (t.IPReg || '') : '');
			val('IPReg', t.GetType === 'url' ? (t.IPReg || '') : '');
			val('Domains', join(t.Domains));
			updateDomainCount();
			val('Callback_URL', c.URL || '');
			val('Callback_Method', c.Method || 'GET');
			val('Callback_Server', c.Server || '');
			val('Callback_Headers', join(c.Headers));
			val('Callback_Body', c.RequestBody || '');
			chk('WebhookEnable', t.WebhookEnable);
			chk('WebhookCallOnGetIPfail', t.WebhookCallOnGetIPfail);
			val('WebhookURL', t.WebhookURL || '');
			val('WebhookMethod', t.WebhookMethod || 'GET');
			val('WebhookProxy', t.WebhookProxy || '');
			val('WebhookHeaders', join(t.WebhookHeaders));
			val('WebhookRequestBody', t.WebhookRequestBody || '');
			val('WebhookSuccessContent', join(t.WebhookSuccessContent));
			chk('WebhookDisableCallbackSuccessContentCheck', t.WebhookDisableCallbackSuccessContentCheck);
			val('ForceInterval', d.ForceInterval || 3600);
			val('FirstCheckDelay', globalCfg.FirstCheckDelay || 16);
			val('Intervals', globalCfg.Intervals || 36);
			val('HttpClientTimeout', t.HttpClientTimeout || 10);
			val('TTL', t.TTL || '600');
			val('CallAPINetwork', d.CallAPINetwork || 'tcp');
			chk('ResolverDoaminCheck', d.ResolverDoaminCheck);
			val('DNSServerList', join(d.DNSServerList));
			val('HttpClientProxyAddr', d.HttpClientProxyAddr || '');
			provider();
			ipmode();
			tab('dns');
			window.scrollTo(0, 0);
		}

		function close() {
			$('editor').classList.add('ld-hide');
			$('task-card').classList.remove('ld-hide');
			$('log-card').classList.remove('ld-hide');
		}

		root.querySelectorAll('.ld-tab').forEach((x) => { x.onclick = () => tab(x.dataset.tab); });
		$('Provider').onchange = provider;
		$('GetType').onchange = ipmode;
		$('TaskType').onchange = () => {
			fillInterfaces();
			syncDefaultCmd();
			if (val('TaskType') === 'IPv6' && val('GetType') === 'telecom') {
				val('GetType', 'url');
				if (!val('URL').trim())
					val('URL', 'https://v6.ident.me');
				ipmode();
			}
		};
		$('show-secret').onclick = () => {
			const inp = $('DNS_Secret');
			const show = inp.type === 'password';
			inp.type = show ? 'text' : 'password';
			$('show-secret').textContent = show ? '隐藏' : '显示';
		};
		$('NetInterface').onchange = customIface;
		$('refresh-ifaces').onclick = () => post({ action: 'status' }).then((d) => {
			if (d && d.ok) {
				interfaces = d.interfaces || interfaces;
				fillInterfaces();
				note('网卡列表已刷新');
			}
		});
		function updateDomainCount() {
			const n = lines(val('Domains')).length;
			$('domain-count').textContent = '（当前 ' + n + ' 条）';
		}
		$('Domains').oninput = updateDomainCount;
		const newTask = (ipType) => editor({
			Enable: true, TaskType: ipType,
			GetType: ipType === 'IPv4' ? 'telecom' : 'url',
			Cmd: DEFAULT_CMD[ipType],
			URL: ipType === 'IPv6' ? [ 'https://v6.ident.me' ] : [],
			DNS: { Name: 'cloudflare', ForceInterval: 3600 }
		});
		$('add').onclick = () => newTask('IPv4');
		$('quick-ipv4').onclick = () => newTask('IPv4');
		$('quick-ipv6').onclick = () => newTask('IPv6');
		$('cancel').onclick = close;
		$('refresh').onclick = () => load();
		$('service-toggle').onclick = () => post({ action: state.running ? 'stop' : 'start' }).then((d) => {
			if (!d || !d.ok)
				throw Error(d ? d.error : '无响应');
			note(d.message);
			return load();
		}).catch((e) => note('服务操作失败：' + e.message, true));
		$('reload').onclick = () => post({ action: 'reload' }).then((d) => {
			if (!d || !d.ok)
				throw Error(d ? d.error : '无响应');
			note(d.message || '配置已重载');
			return load();
		}).catch((e) => note('重载配置失败：' + e.message, true));
		$('sync-all').onclick = () => post({ action: 'sync' }).then((d) => {
			if (!d || !d.ok)
				throw Error(d ? d.error : '无响应');
			note(d.message);
			setTimeout(() => { load(); }, 6000);
		}).catch((e) => note('触发同步失败：' + e.message, true));
		$('preview-cmd').onclick = () => {
			const box = $('cmd-preview');
			box.classList.remove('ld-hide');
			box.textContent = '正在执行命令…';
			post({ action: 'previewCmd', cmd: val('Cmd'), ipType: val('TaskType') }).then((d) => {
				if (!d || !d.ok)
					throw Error(d ? d.error : '无响应');
				box.innerHTML = '';
				const line = document.createElement('div');
				const strong = document.createElement('strong');
				strong.textContent = d.ip || '未匹配到 IP';
				line.appendChild(document.createTextNode('提取结果（' + (d.ip_type || val('TaskType')) + '）：'));
				line.appendChild(strong);
				box.appendChild(line);

				if (d.ip && d.ip_type && d.ip_type !== val('TaskType')) {
					val('TaskType', d.ip_type);
					fillInterfaces();
					syncDefaultCmd();
					const tip = document.createElement('div');
					tip.style.cssText = 'margin-top:6px;color:#e07b7b;font-size:12.5px';
					tip.textContent = '命令输出为 ' + d.ip_type + ' 地址，已自动将 IP 类型赋值为 ' + d.ip_type + '。';
					box.appendChild(tip);
				}
				if (d.ip) {
					const g = document.createElement('div');
					g.style.cssText = 'margin-top:6px;font-size:12.5px;color:' + (d.guard_ok ? '#2aa86b' : '#e07b7b');
					g.textContent = d.guard_ok ? '✓ 电信公网 IP 校验通过' : '⚠ ' + (d.guard_msg || 'IP 校验未通过，不做更新');
					box.appendChild(g);
				}
				if (d.output) {
					const pre = document.createElement('div');
					pre.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px solid var(--onu-border-subtle,#d2deea);font-family:monospace;white-space:pre-wrap;word-break:break-all';
					pre.textContent = '命令输出：' + d.output;
					box.appendChild(pre);
				}
			}).catch((e) => { box.textContent = '执行失败：' + e.message; });
		};
		// 主界面「公网多源探测」与「高级设置」中的前两段 IP 输入框双向同步
		$('GuardPrefixes').oninput = () => { $('GuardPrefixesQuick').value = $('GuardPrefixes').value; };
		$('GuardPrefixesQuick').oninput = () => { $('GuardPrefixes').value = $('GuardPrefixesQuick').value; };
		$('TelecomGuard').onchange = () => { $('TelecomGuardQuick').checked = $('TelecomGuard').checked; };
		$('TelecomGuardQuick').onchange = () => { $('TelecomGuard').checked = $('TelecomGuardQuick').checked; };
		$('save-prefixes').onclick = () => post({
			action: 'savePrefixes',
			guard: chk('TelecomGuardQuick'),
			prefixes: val('GuardPrefixesQuick')
		}).then((d) => {
			if (!d || !d.ok)
				throw Error(d ? d.error : '无响应');
			note(d.message || '允许的 IP 前两段已保存');
			return load();
		}).then(() => {
			const saved = (globalCfg.TelecomPrefixes && globalCfg.TelecomPrefixes.length) ? globalCfg.TelecomPrefixes.join(', ') : '1';
			val('GuardPrefixesQuick', saved);
			val('GuardPrefixes', saved);
			chk('TelecomGuardQuick', globalCfg.TelecomGuard !== false);
			chk('TelecomGuard', globalCfg.TelecomGuard !== false);
		}).catch((e) => note('保存 IP 前两段失败：' + e.message, true));
		$('save-sources').onclick = () => post({ action: 'saveSources', sources: val('TelecomSources') }).then((d) => {
			if (!d || !d.ok)
				throw Error(d ? d.error : '无响应');
			note(d.message || '检测源已保存');
			return load();
		}).then(() => {
			const globalSources = (globalCfg.TelecomSources && globalCfg.TelecomSources.length) ? globalCfg.TelecomSources : lines(DEFAULT_TELECOM_SOURCES);
			val('TelecomSources', globalSources.join('\n'));
		}).catch((e) => note('保存检测源失败：' + e.message, true));
		$('preview-telecom').onclick = () => {
			const box = $('telecom-preview');
			box.classList.remove('ld-hide');
			box.textContent = '正在依次探测检测源，请稍候…';
			post({ action: 'previewTelecom', sources: val('TelecomSources'), prefixes: val('GuardPrefixesQuick') }).then((d) => {
				if (!d || !d.ok)
					throw Error(d ? d.error : '无响应');
				box.innerHTML = '';
				const line = document.createElement('div');
				const strong = document.createElement('strong');
				strong.textContent = d.ip || '未获取到正确公网IP';
				line.appendChild(document.createTextNode('探测结果：'));
				line.appendChild(strong);
				box.appendChild(line);
				if (d.source) {
					const s = document.createElement('div');
					s.style.cssText = 'margin-top:6px;font-size:12.5px;color:var(--onu-text-secondary,#75899b)';
					s.textContent = '命中来源：' + d.source;
					box.appendChild(s);
				}
				const g = document.createElement('div');
				g.style.cssText = 'margin-top:6px;font-size:12.5px;color:' + (d.guard_ok ? '#2aa86b' : '#e07b7b');
				g.textContent = d.guard_ok ? '✓ 已获取到符合允许前两段的公网 IP，可用于更新' : '⚠ ' + (d.guard_msg || '没有获取到正确公网IP，将按 3 分钟 / 10 分钟策略重试');
				box.appendChild(g);
				if ((d.details || []).length) {
					const pre = document.createElement('div');
					pre.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px solid var(--onu-border-subtle,#d2deea);font-family:monospace;white-space:pre-wrap;word-break:break-all;font-size:12px';
					pre.textContent = '探测明细：\n' + d.details.map((x) => x.source + ' → ' + (x.ip || '无IP') + (x.ok ? ' ✓' : '（' + (x.reason || '不符合') + '）')).join('\n');
					box.appendChild(pre);
				}
			}).catch((e) => { box.textContent = '探测失败：' + e.message; });
		};
		$('log-refresh').onclick = () => loadLogs();
		$('log-auto').onchange = () => { if ($('log-auto').checked) loadLogs(); };
		$('log-clear').onclick = () => { if (confirm('确定清空运行日志？')) post({ action: 'clearlog' }).then((d) => { note(d.message); loadLogs(); }); };
		$('guide').onclick = (e) => { e.preventDefault(); alert('选择服务商并填写凭据，在「IP 变量」中选择 URL 或路由器网卡，填写域名记录后保存。'); };
		$('quick').onclick = (e) => {
			e.preventDefault();
			val('URL', 'https://ip.3322.net');
			tab('ip');
			note('已填入常用 IPv4 检测地址，请补充域名和服务商凭据。');
		};

		$('save').onclick = () => {
			const p = val('Provider');
			const dns = {
				Name: p, ID: val('DNS_ID'), Secret: val('DNS_Secret'),
				ForceInterval: +val('ForceInterval') || 3600,
				ResolverDoaminCheck: chk('ResolverDoaminCheck'),
				CallAPINetwork: val('CallAPINetwork'),
				HttpClientProxyAddr: val('HttpClientProxyAddr')
			};
			if (p === 'callback') {
				dns.Callback = {
					URL: val('Callback_URL'), Method: val('Callback_Method'),
					Server: val('Callback_Server'), Headers: lines(val('Callback_Headers')),
					RequestBody: val('Callback_Body')
				};
			}
			const getType = val('GetType');
			const netIf = val('NetInterface');
			const t = {
				TaskName: val('TaskName'), Enable: chk('Enable'),
				TaskType: val('TaskType'), GetType: getType,
				URL: getType === 'telecom' ? lines(val('TelecomSources')) : lines(val('URL')),
				Cmd: val('Cmd'),
				NetInterface: netIf === '__custom__' ? val('NetInterfaceCustom') : netIf,
				IPReg: getType === 'netInterface' ? val('NetIPReg') : val('IPReg'),
				Domains: lines(val('Domains')), DNS: dns,
				WebhookEnable: chk('WebhookEnable'),
				WebhookCallOnGetIPfail: chk('WebhookCallOnGetIPfail'),
				WebhookURL: val('WebhookURL'), WebhookMethod: val('WebhookMethod'),
				WebhookProxy: val('WebhookProxy'), WebhookHeaders: lines(val('WebhookHeaders')),
				WebhookRequestBody: val('WebhookRequestBody'),
				WebhookSuccessContent: lines(val('WebhookSuccessContent')),
				WebhookDisableCallbackSuccessContentCheck: chk('WebhookDisableCallbackSuccessContentCheck'),
				HttpClientTimeout: +val('HttpClientTimeout') || 10, TTL: val('TTL')
			};
			post({
				action: 'save', key: editKey, task: t,
				firstDelay: +val('FirstCheckDelay') || 16,
				interval: +val('Intervals') || 300,
				guard: chk('TelecomGuard'),
				guardPrefixes: val('GuardPrefixes')
			}).then((r) => {
				if (!r || !r.ok)
					throw Error(r ? r.error : '无响应');
				note(r.message || '保存成功');
				close();
				return load();
			}).catch((e) => note('保存失败：' + e.message, true));
		};

		// 仅在主界面周期性刷新状态；勾选自动刷新时每 3 秒刷新日志并滚动到最新
		setInterval(() => {
			if ($('editor').classList.contains('ld-hide'))
				load();
		}, 20000);
		setInterval(() => {
			if ($('editor').classList.contains('ld-hide') && $('log-auto').checked)
				loadLogs();
		}, 3000);

		load();
		return root;
	}
});
