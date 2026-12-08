/* THE ZERO FILE — shared site enhancements v1.4.0 */
(() => {
  'use strict';
  const LANG_KEY = 'zeroFile.language';
  const SETTINGS_KEY = 'zeroFile.settings';
  const readSettings = () => {
    try { return { theme: 'dark', fontScale: 1, reducedMotion: false, sound: true, volume: 0.35, confirmReport: true, notifications: true, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
    catch { return { theme:'dark', fontScale:1, reducedMotion:false, sound:true, volume:.35, confirmReport:true, notifications:true }; }
  };
  const saveSettings = value => localStorage.setItem(SETTINGS_KEY, JSON.stringify(value));
  const applySettings = value => {
    document.documentElement.dataset.theme = value.theme || 'dark';
    document.documentElement.style.setProperty('--zf-font-scale', String(value.fontScale || 1));
    document.documentElement.classList.toggle('zf-reduced-motion', !!value.reducedMotion);
    document.documentElement.classList.toggle('zf-light-theme', value.theme === 'light');
    document.documentElement.dataset.theme = value.theme === 'light' ? 'light' : 'dark';
    if (document.body) document.body.style.zoom = String(value.fontScale || 1);
    const audio = document.querySelector('#background-music');
    if (audio) { audio.volume = Math.max(0, Math.min(1, Number(value.volume ?? .35))); if (!value.sound) audio.pause(); }
    document.dispatchEvent(new CustomEvent('zero-file-settings-changed', { detail: { settings: value } }));
  };
  const css = document.createElement('style');
  css.textContent = `
    #zf-back-to-top{position:fixed;right:26px;bottom:26px;z-index:9998;display:grid;place-items:center;width:54px;height:54px;padding:0;border:1px solid rgba(194,173,125,.58);border-radius:50%;background:radial-gradient(circle at 32% 24%,#45616a 0,#29434b 42%,#172d35 100%);color:#f0e5cf;font:0/1 'Be Vietnam Pro',Arial,sans-serif;box-shadow:0 7px 22px rgba(0,0,0,.24),inset 0 1px 5px rgba(255,255,255,.16),inset 0 -5px 12px rgba(0,0,0,.16);cursor:pointer;opacity:0;visibility:hidden;transform:translateY(10px) scale(.96);transition:opacity .24s,transform .28s cubic-bezier(.2,.8,.2,1),visibility .24s,border-color .24s,box-shadow .24s}
    #zf-back-to-top::before{content:'';position:absolute;inset:5px;border:1px solid rgba(238,222,190,.24);border-radius:50%;box-shadow:inset 0 1px 4px rgba(255,255,255,.10)}#zf-back-to-top::after{content:'⌃';position:relative;top:2px;font:500 27px/1 'Be Vietnam Pro',Arial,sans-serif;color:inherit;text-shadow:0 1px 3px #0004}#zf-back-to-top.is-visible{opacity:1;visibility:visible;transform:translateY(0) scale(1)}#zf-back-to-top:hover{border-color:#ddc99e;transform:translateY(-3px) scale(1.035);box-shadow:0 11px 26px rgba(0,0,0,.25),0 0 0 5px rgba(194,173,125,.07),inset 0 1px 5px rgba(255,255,255,.2)}#zf-back-to-top:focus-visible{outline:2px solid #c8a77a;outline-offset:4px}
    .zf-settings-overlay{position:fixed;inset:0;z-index:10020;display:flex;align-items:flex-start;justify-content:center;padding:clamp(18px,5vh,54px) 18px 18px;background:#050a0bd9;backdrop-filter:blur(7px);overflow-y:auto}
    .zf-settings-panel{width:min(100%,720px);max-height:calc(95vh - 36px);overflow:auto;padding:28px 30px;border:1px solid #315362;background:#0C1B21;color:#DDE5E2;box-shadow:0 25px 80px #0009;font-family:'Be Vietnam Pro',Arial,sans-serif}
    .zf-settings-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:16px;border-bottom:1px solid #ffffff20}.zf-settings-kicker{color:#C2AD7D;font-size:10px;letter-spacing:.14em}.zf-settings-head h2{margin-top:5px;font-size:22px}.zf-settings-close{border:1px solid #ffffff30;background:transparent;color:#e8e1d2;width:36px;height:36px;font-size:22px;cursor:pointer}
    .zf-settings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:14px;margin-top:20px}.zf-setting{display:flex;flex-direction:column;justify-content:center;min-height:92px}.zf-setting label{line-height:1.5}.zf-setting input[type=range]{margin:5px 0 3px}.zf-setting-music{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(180px,.9fr);align-items:center;column-gap:22px;row-gap:8px}.zf-setting-music .music-setting-copy{min-width:0}.zf-setting-music .music-setting-controls{display:flex;align-items:center;gap:12px;min-width:0}.zf-setting-music .music-setting-controls input[type=range]{flex:1;min-width:90px}.zf-setting-music .music-volume-value{min-width:42px;text-align:right;font-variant-numeric:tabular-nums;color:#c8a77a;font-size:12px}.zf-setting{padding:14px;border:1px solid #ffffff20;background:#ffffff06;min-width:0}.zf-setting label,.zf-setting strong{display:block;margin-bottom:8px;color:#e8e1d2;font-size:12px}.zf-setting small{display:block;color:#9ba7a3;font-size:10px;line-height:1.6}.zf-setting select,.zf-setting input[type=range]{width:100%;accent-color:#c8a77a}.zf-setting select{padding:9px;border:1px solid #ffffff30;background:#11191b;color:#e8e1d2}.zf-setting input[type=checkbox]{accent-color:#c8a77a;width:17px;height:17px;vertical-align:middle;margin-right:7px}.zf-settings-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:10px;margin-top:18px}.zf-settings-actions button{padding:10px 15px;border:1px solid #315362;background:#193744;color:#E8D7AF;cursor:pointer}.zf-settings-actions .primary{background:#193744}.zf-light-theme body{background:#DCD0BC!important;color:#49392D!important}/* Light theme uses dedicated surface colors; never brighten the whole component. */
    .zf-light-theme .topbar,.zf-light-theme .mode-card,.zf-light-theme .featured-case,.zf-light-theme .multiplayer-panel{filter:none}.zf-reduced-motion *, .zf-reduced-motion *::before,.zf-reduced-motion *::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}
    .zf-light-theme .zf-settings-panel{background:#E8DECE;color:#49392D;border-color:#B8A68D}.zf-light-theme .zf-settings-head{border-color:#d8d0c3}.zf-light-theme .zf-settings-close{color:#263532;border-color:#cfc6b7}.zf-light-theme .zf-setting{background:#E5D9C5;border-color:#B8A68D}.zf-light-theme .zf-setting label,.zf-light-theme .zf-setting strong{color:#263532}.zf-light-theme .zf-setting small{color:#64716a}.zf-light-theme .zf-setting select{background:#F0E8DA;color:#49392D;border-color:#B8A68D}.zf-light-theme .zf-settings-actions button{color:#354640;border-color:#b8a17e}.zf-light-theme .zf-settings-actions .primary{background:#74583F;color:#F4EBDD;border-color:#74583F}
    .zf-settings-launcher{position:fixed;right:26px;top:20px;bottom:auto;z-index:9999;width:46px;height:46px;border:1px solid #315362;border-radius:50%;background:#193744;color:#E8D7AF;font-size:21px;box-shadow:0 8px 25px #0005;cursor:pointer;transition:transform .2s,border-color .2s}
    .zf-settings-launcher:hover{transform:translateY(-2px);border-color:#C2AD7D}.zf-settings-launcher.zf-settings-in-header{position:static;flex:0 0 42px;width:42px;height:42px;margin-left:8px;}
    .zf-light-theme .zf-settings-launcher{background:#74583F;color:#F4EBDD;border-color:#B8A68D}
    @media(max-width:640px){#zf-back-to-top{right:15px;bottom:15px;width:48px;height:48px}.zf-settings-launcher{right:15px;top:14px;width:42px;height:42px}.zf-settings-grid{grid-template-columns:1fr}.zf-setting-music{grid-column:auto;grid-template-columns:1fr}.zf-settings-panel{padding:20px 18px}.zf-settings-actions{justify-content:stretch}.zf-settings-actions button{flex:1 1 42%}}
    /* v1.4.20 — center the complete settings dialog and every setting control */
    .zf-settings-overlay{align-items:center!important;justify-content:center!important;padding:20px!important;box-sizing:border-box}
    .zf-settings-panel{position:relative;box-sizing:border-box;width:min(100%,760px)!important;max-height:min(88vh,900px)!important;margin:auto!important;overflow-y:auto;overflow-x:hidden;text-align:center;border-radius:22px}
    .zf-settings-head{position:relative;display:flex;justify-content:center!important;align-items:center!important;text-align:center;padding:4px 48px 18px!important;min-height:62px}
    .zf-settings-head>div{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
    .zf-settings-head h2{margin:7px 0 0!important;text-align:center;line-height:1.35}
    .zf-settings-close{position:absolute;right:0;top:0;display:grid;place-items:center;border-radius:50%;width:36px;height:36px;line-height:1}
    .zf-settings-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:stretch!important;justify-items:stretch;gap:14px;margin:20px auto 0!important;width:100%;max-width:660px}
    .zf-setting{box-sizing:border-box;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;min-width:0;min-height:112px;padding:18px 16px!important;border-radius:16px}
    .zf-setting label,.zf-setting strong,.zf-setting small{text-align:center!important;width:100%;line-height:1.55}
    .zf-setting label{display:flex!important;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}
    .zf-setting label input[type=checkbox]{flex:0 0 auto;margin:0 2px 0 0!important}
    .zf-setting select{display:block;width:min(100%,300px)!important;max-width:100%;margin:0 auto;text-align:center;text-align-last:center;border-radius:10px;min-height:40px}
    .zf-setting-music{grid-column:1/-1!important;display:grid!important;grid-template-columns:1fr!important;justify-items:center;gap:14px!important}
    .zf-setting-music .music-setting-copy,.zf-setting-music .music-setting-controls{width:100%;max-width:480px;display:flex!important;flex-direction:column;align-items:center!important;justify-content:center!important;text-align:center;gap:8px!important}
    .zf-setting-music .music-setting-controls input[type=range]{width:min(100%,360px)!important;min-width:0!important;margin:4px auto!important}
    .zf-setting-music .music-volume-value{min-width:0!important;text-align:center!important}
    .zf-setting input[type=range]{max-width:360px;margin:8px auto!important}
    .zf-settings-actions{display:flex;justify-content:center!important;align-items:center;gap:10px;margin:22px auto 0!important;max-width:660px}
    .zf-settings-actions button{border-radius:999px!important;min-height:42px}
    @media(max-width:640px){.zf-settings-overlay{padding:12px!important;align-items:center!important}.zf-settings-panel{width:100%!important;max-height:92vh!important;padding:22px 16px!important;border-radius:18px}.zf-settings-grid{grid-template-columns:1fr!important;max-width:420px}.zf-setting-music{grid-column:auto!important}.zf-settings-head{padding-left:40px!important;padding-right:40px!important}.zf-settings-actions{justify-content:center!important}.zf-settings-actions button{flex:1 1 100%;max-width:100%}}
    /* v1.4.26 — align the CASE ARCHIVE settings launcher with the archive header */
    .archive-topbar{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:16px!important}
    .archive-topbar>.zf-settings-launcher{position:static!important;inset:auto!important;transform:none!important;flex:0 0 42px!important;width:42px!important;height:42px!important;margin:0 0 0 auto!important;align-self:center!important;display:grid!important;place-items:center!important}
    .archive-topbar>.zf-settings-launcher:hover{transform:translateY(-2px)!important}
    .archive-topbar>.zf-settings-launcher:focus-visible{outline:2px solid #c8a77a!important;outline-offset:4px}
    .archive-topbar>.archive-brand{min-width:0;flex:0 1 auto}
    .archive-topbar>.archive-brand>span{min-width:0}
    .zf-settings-overlay{padding:20px!important}
    .zf-settings-panel{width:min(760px,calc(100vw - 40px))!important;margin:0 auto!important}
    .zf-settings-grid{box-sizing:border-box;justify-items:stretch!important;align-items:stretch!important}
    .zf-settings-actions{width:100%;box-sizing:border-box;flex-wrap:wrap!important}
    .zf-settings-actions button{min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere}
    @media(max-width:640px){.archive-topbar{flex-direction:row!important;align-items:center!important}.archive-topbar>.zf-settings-launcher{margin-left:auto!important;flex:0 0 40px!important;width:40px!important;height:40px!important}.zf-settings-overlay{padding:12px!important}.zf-settings-panel{width:100%!important}.zf-settings-grid{grid-template-columns:minmax(0,1fr)!important}.zf-settings-actions button{flex:1 1 100%!important}}
    /* v1.4.33 — final alignment pass for archive settings and co-op lobby */
    .archive-topbar{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:16px!important}
    .archive-topbar>.zf-settings-launcher{margin-left:auto!important;align-self:center!important;position:static!important;transform:none!important;display:grid!important;place-items:center!important;line-height:1!important}
    .zf-settings-overlay{display:flex!important;align-items:center!important;justify-content:center!important;overflow-y:auto!important;padding:24px!important}
    .zf-settings-panel{margin:auto!important;max-height:calc(100dvh - 48px)!important;overflow:auto!important}
    .zf-settings-head{position:relative!important;min-height:58px!important;padding:0 54px 16px!important;display:flex!important;align-items:center!important;justify-content:center!important}
    .zf-settings-head>div{width:100%!important;min-width:0!important}
    .zf-settings-close{position:absolute!important;right:0!important;top:50%!important;transform:translateY(-50%)!important;width:40px!important;height:40px!important;min-width:40px!important;padding:0!important;margin:0!important;display:grid!important;place-items:center!important;line-height:1!important;font:400 25px/1 Arial,sans-serif!important;border-radius:50%!important;box-sizing:border-box!important}
    .zf-settings-close:hover{transform:translateY(-50%) scale(1.04)!important}
    .zf-settings-grid{box-sizing:border-box!important}
    .zf-settings-actions{box-sizing:border-box!important}
    .zf-dialog-close{width:38px!important;height:38px!important;padding:0!important;display:grid!important;place-items:center!important;top:12px!important;right:12px!important;line-height:1!important;font:400 27px/1 Arial,sans-serif!important;border:1px solid #ffffff30!important;border-radius:50%!important}
    .zf-room-lobby{width:min(100%,560px)!important;max-height:calc(100dvh - 36px);overflow-y:auto;padding:34px!important}
    .zf-lobby-code-label,.zf-lobby-section-title,.zf-lobby-meta>span{font:10px 'DM Mono',monospace;letter-spacing:.14em;color:#c8a77a}
    .zf-lobby-code-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 15px;margin:8px 0 18px;border:1px solid #c8a77a55;background:#10191b}
    .zf-lobby-code-row strong{font:600 26px 'DM Mono',monospace;letter-spacing:.2em;color:#e8e1d2}
    .zf-copy-code{padding:9px 12px;border:1px solid #c8a77a66;background:#263b3d;color:#e8e1d2;font:10px 'DM Mono',monospace;cursor:pointer}
    .zf-lobby-meta{display:flex;flex-direction:column;gap:7px;padding:12px 0;border-bottom:1px solid #ffffff20}
    .zf-lobby-meta strong{font:11px 'DM Mono',monospace;color:#d7ddd8}
    .zf-lobby-section-title{display:flex;justify-content:space-between;margin:20px 0 10px}
    .zf-lobby-members{display:grid;gap:8px}
    .zf-lobby-member{display:flex;align-items:center;gap:11px;padding:10px;border:1px solid #ffffff1c;background:#ffffff08}
    .zf-lobby-avatar{width:36px;height:36px;display:grid;place-items:center;border:1px solid #c8a77a66;border-radius:50%;color:#e8d1a9;font:15px 'DM Mono',monospace}
    .zf-lobby-member>span:nth-child(2){display:grid;gap:3px;min-width:0}.zf-lobby-member strong{color:#e8e1d2;font-size:12px}.zf-lobby-member small{color:#91a19b;font:9px 'DM Mono',monospace;letter-spacing:.1em}.zf-lobby-member em{margin-left:auto;color:#c8a77a;font:9px 'DM Mono',monospace;font-style:normal}
    .zf-lobby-status{display:flex;align-items:center;gap:9px;margin:16px 0;color:#9ba7a3;font:9px 'DM Mono',monospace;line-height:1.6}.zf-lobby-status span{width:7px;height:7px;flex:0 0 7px;border-radius:50%;background:#8fbd9b;box-shadow:0 0 10px #8fbd9b88}
    .zf-lobby-actions{display:flex;gap:10px;margin-top:18px}.zf-lobby-actions button{flex:1;min-height:44px;padding:10px;border:1px solid #b83b43;background:#b83b43;color:#fff5ed;font:10px 'DM Mono',monospace;letter-spacing:.06em;cursor:pointer}.zf-lobby-actions .zf-lobby-leave{border-color:#ffffff30;background:transparent;color:#c6cfca}
    @media(max-width:640px){.zf-settings-overlay{padding:12px!important}.zf-settings-panel{max-height:calc(100dvh - 24px)!important}.zf-settings-close{right:0!important}.zf-room-lobby{padding:28px 18px!important}.zf-lobby-actions{flex-direction:column}.zf-lobby-code-row strong{font-size:21px}}

  `;
  document.head.appendChild(css);
  const top = document.createElement('button');
  top.id = 'zf-back-to-top'; top.type = 'button'; top.textContent = ''; top.setAttribute('aria-label', 'Cuộn lên đầu trang'); top.title = 'Back to top';
  document.body.appendChild(top);

  // Keep Settings available outside the investigation workspace as well.
  if (!document.getElementById('settings-button')) {
    const launcher = document.createElement('button');
    launcher.id = 'settings-button'; launcher.type = 'button'; launcher.className = 'zf-settings-launcher';
    launcher.textContent = '⚙'; launcher.setAttribute('aria-label', 'Settings'); launcher.title = 'Cài đặt / Settings';
    const headerSlot = document.querySelector('.topbar-actions, .archive-topbar, .story-actions');
    if (headerSlot) { launcher.classList.add('zf-settings-in-header'); headerSlot.appendChild(launcher); }
    else document.body.appendChild(launcher);
  }
  const updateTop = () => top.classList.toggle('is-visible', window.scrollY > 320);
  window.addEventListener('scroll', updateTop, { passive:true }); updateTop();
  top.addEventListener('click', () => window.scrollTo({ top:0, behavior: readSettings().reducedMotion ? 'auto' : 'smooth' }));
  applySettings(readSettings());

  function openSettings() {
    if (document.querySelector('.zf-settings-overlay')) return;
    const lang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi';
    const vi = lang === 'vi'; const v = readSettings();
    const text = vi ? {
      kicker:'THE ZERO FILE / SYSTEM', title:'CÀI ĐẶT HỆ THỐNG', language:'Ngôn ngữ', theme:'Giao diện', dark:'Tối', light:'Sáng', size:'Cỡ chữ', motion:'Giảm hiệu ứng chuyển động', sound:'Nhạc nền', soundHelp:'Bật hoặc tắt nhạc nền của THE ZERO FILE.', volume:'Âm lượng nhạc', confirm:'Xác nhận trước khi chốt lựa chọn', notify:'Hiển thị thông báo trong trò chơi', reset:'Khôi phục mặc định', exportData:'Xuất dữ liệu tiến độ', importData:'Nhập dữ liệu tiến độ', save:'LƯU CÀI ĐẶT', close:'ĐÓNG', small:'Nhỏ', normal:'Mặc định', large:'Lớn'
    } : {
      kicker:'THE ZERO FILE / SYSTEM', title:'SYSTEM SETTINGS', language:'Language', theme:'Appearance', dark:'Dark', light:'Light', size:'Text size', motion:'Reduce motion effects', sound:'Background music', soundHelp:'Turn THE ZERO FILE background music on or off.', volume:'Music volume', confirm:'Confirm before submitting a report', notify:'Show in-game notifications', reset:'Restore defaults', exportData:'Export progress data', importData:'Import progress data', save:'SAVE SETTINGS', close:'CLOSE', small:'Small', normal:'Default', large:'Large'
    };
    const overlay=document.createElement('div'); overlay.className='zf-settings-overlay'; overlay.innerHTML=`<section class="zf-settings-panel" role="dialog" aria-modal="true" aria-labelledby="zf-settings-title"><header class="zf-settings-head"><div><span class="zf-settings-kicker">${text.kicker}</span><h2 id="zf-settings-title">${text.title}</h2></div><button class="zf-settings-close" type="button" aria-label="Close">×</button></header><div class="zf-settings-grid"><div class="zf-setting"><label for="zf-set-language">${text.language}</label><select id="zf-set-language"><option value="vi">Tiếng Việt</option><option value="en">English</option></select></div><div class="zf-setting"><label for="zf-set-theme">${text.theme}</label><select id="zf-set-theme"><option value="dark">${text.dark}</option><option value="light">${text.light}</option></select></div><div class="zf-setting"><label for="zf-set-size">${text.size}</label><select id="zf-set-size"><option value="0.92">${text.small}</option><option value="1">${text.normal}</option><option value="1.08">${text.large}</option></select></div><div class="zf-setting zf-setting-music"><div class="music-setting-copy"><strong>${text.sound}</strong><label><input id="zf-set-sound" type="checkbox">${text.sound}</label><small>${text.soundHelp}</small></div><div class="music-setting-controls"><label for="zf-set-volume">${text.volume}</label><input id="zf-set-volume" type="range" min="0" max="1" step="0.05"><span class="music-volume-value" id="zf-set-volume-value"></span></div></div><div class="zf-setting"><strong>${text.motion}</strong><label><input id="zf-set-motion" type="checkbox">${text.motion}</label></div><div class="zf-setting"><strong>${text.confirm}</strong><label><input id="zf-set-confirm" type="checkbox">${text.confirm}</label></div><div class="zf-setting"><strong>${text.notify}</strong><label><input id="zf-set-notify" type="checkbox">${text.notify}</label></div></div><footer class="zf-settings-actions"><button type="button" id="zf-settings-export">${text.exportData}</button><button type="button" id="zf-settings-import">${text.importData}</button><input id="zf-settings-file" type="file" accept="application/json,.json" hidden><button type="button" id="zf-settings-reset">${text.reset}</button><button type="button" class="primary" id="zf-settings-save">${text.save}</button></footer></section>`;
    document.body.appendChild(overlay);
    const $=sel=>overlay.querySelector(sel);
    $('#zf-set-language').value=lang; $('#zf-set-theme').value=v.theme; $('#zf-set-size').value=String(v.fontScale); $('#zf-set-sound').checked=!!v.sound; $('#zf-set-volume').value=v.volume; $('#zf-set-volume-value').textContent=`${Math.round(v.volume*100)}%`; $('#zf-set-motion').checked=!!v.reducedMotion; $('#zf-set-confirm').checked=v.confirmReport!==false; $('#zf-set-notify').checked=v.notifications!==false;
    $('#zf-set-volume').addEventListener('input',e=>$('#zf-set-volume-value').textContent=`${Math.round(Number(e.target.value)*100)}%`);
    const close=()=>overlay.remove(); $('.zf-settings-close').addEventListener('click',close); overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
    $('#zf-settings-export').addEventListener('click',()=>{
      const payload={format:'THE_ZERO_FILE_SAVE',version:'1.4.0',exportedAt:new Date().toISOString(),data:{}};
      for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key && key.startsWith('zeroFile.'))payload.data[key]=localStorage.getItem(key);}
      const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='THE_ZERO_FILE_progress_backup.json'; a.click(); URL.revokeObjectURL(url);
    });
    $('#zf-settings-import').addEventListener('click',()=>$('#zf-settings-file').click());
    $('#zf-settings-file').addEventListener('change',async e=>{
      const file=e.target.files?.[0]; if(!file)return;
      try{const payload=JSON.parse(await file.text()); if(payload.format!=='THE_ZERO_FILE_SAVE' || !payload.data || typeof payload.data!=='object')throw new Error('Invalid save file');
        Object.entries(payload.data).forEach(([key,value])=>{if(key.startsWith('zeroFile.') && typeof value==='string')localStorage.setItem(key,value);});
        if(confirm(vi?'Đã nhập dữ liệu. Tải lại trang để áp dụng tiến độ?':'Data imported. Reload the page to apply the progress?'))location.reload();
      }catch(err){alert(vi?'Tệp lưu không hợp lệ hoặc bị hỏng.':'The save file is invalid or corrupted.');}
      e.target.value='';
    });
    $('#zf-settings-reset').addEventListener('click',()=>{const defaults={theme:'dark',fontScale:1,reducedMotion:false,sound:true,volume:.35,confirmReport:true,notifications:true}; saveSettings(defaults); applySettings(defaults); close(); openSettings();});
    $('#zf-settings-save').addEventListener('click',()=>{
      const next={theme:$('#zf-set-theme').value,fontScale:Number($('#zf-set-size').value),reducedMotion:$('#zf-set-motion').checked,sound:$('#zf-set-sound').checked,volume:Number($('#zf-set-volume').value),confirmReport:$('#zf-set-confirm').checked,notifications:$('#zf-set-notify').checked};
      saveSettings(next); applySettings(next);
      const selected=$('#zf-set-language').value;
      if(selected!==lang){localStorage.setItem(LANG_KEY,selected); if(typeof window.zeroFileSetLanguage==='function')window.zeroFileSetLanguage(selected); else window.location.reload();}
      close();
    });
    $('.zf-settings-close').focus();
  }
  document.addEventListener('click',e=>{const btn=e.target.closest('#settings-button'); if(btn){e.preventDefault();openSettings();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.zf-settings-overlay')?.remove();});
})();
