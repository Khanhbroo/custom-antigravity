/* Isolated wallpaper preferences and optional version.json auto-updater; never writes Antigravity's settings file. */
;(() => {
  'use strict';
  const {app,ipcMain}=require('electron');
  const fs=require('fs'), path=require('path'), vm=require('vm');
  const {spawn,execFileSync}=require('child_process');
  const THEMES=new Set(['off','custom','clouds','aurora','lagoon','koi','jelly','boats','sakura','fireflies','moon','dunes','rain','snow','lanterns','meadow','galaxy','bamboo','code','tide','autumn','alpine','retro','lava','catnap','supercell','vents','candles','neon','blackhole','volcano','starry','radar','saturn','kelp','glitch','peacock','blueprint','stainedglass','inkwash','glacier','balloons','reef','popart','cranes','tea','oasis','lavender','windmills','island','opart','zen','winter','christmas','santa','cybergrid','matrixrain','biolum','sakuranight','plasma','northernice','campfire','nebula','matcha','vortex','obsidianpeaks','tokyonight','darkcherry','velvetblack','equalizer','leafpulse','acrylic','velvetnavy','smokedgold','midnightsage','rosemauve','warmespresso','nordfrost','copperdusk','kyotopaper','lilacmist','cobaltpulse','lighthouse','orbitstation','forestcamp','deepwhale','nighttrain','skyislands','moonpagoda','mantareef','cherrybridge','cybercity','windmillvalley','snowcabin','submarine','velvetemerald','crimsonmatrix','solarflare','hexpulse','ivorysilk','willowsunset','solarsystem','mercury','venus','earth','mars','jupiter','saturnplanet','uranus','neptune','antigravitylogo']);
  const MOD_FILES=['manage-wallpapers.cjs','wallpaper-scenes.js','ascii-wallpapers.js','model-slider.js','wallpapers-main.js'];
  const BASE_RAW='https://raw.githubusercontent.com/erlttt0/antigravity-ascii-wallpapers/main';
  const META=globalThis.__AGY_WALLPAPERS_META||{};
  const CURRENT_VERSION=String(META.modVersion||'0.0.0').trim();
  const file=()=>path.join(app.getPath('userData'),'ascii-wallpapers-preferences.json');
  const stagingRoot=()=>path.join(app.getPath('userData'),'ascii-wallpapers-staging');
  function assertOrigin(event){
    const sf=event?.senderFrame,sender=event?.sender;
    if(!sf||sf.parent||(sender?.mainFrame&&sf!==sender.mainFrame)||sender?.getType?.()==='webview'||!/^https?:\/\/127\.0\.0\.1:\d+\//.test(sf.url||'')){
      throw Error('Unsupported wallpaper origin');
    }
  }
  function readPrefsRaw(){
    try{return JSON.parse(fs.readFileSync(file(),'utf8'));}catch{return {};}
  }
  function isAutoUpdateEnabled(){
    try{
      const raw=readPrefsRaw()['asciiWallpaperPreferences.v1'];
      if(!raw)return true;
      const p=JSON.parse(raw);
      return p?.autoUpdate!==false;
    }catch{return true;}
  }
  function compareSemver(a,b){
    const pa=String(a||'0.0.0').replace(/^v/i,'').split('.').map(n=>parseInt(n,10)||0);
    const pb=String(b||'0.0.0').replace(/^v/i,'').split('.').map(n=>parseInt(n,10)||0);
    for(let i=0;i<Math.max(pa.length,pb.length,3);i++){
      const da=pa[i]||0,db=pb[i]||0;
      if(da!==db)return da>db?1:-1;
    }
    return 0;
  }
  function writePrefsMerged(patch){
    const current=readPrefsRaw();
    const data=JSON.stringify({...current,...patch});
    const target=file(),tmp=`${target}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
    fs.mkdirSync(path.dirname(target),{recursive:true});
    try{fs.writeFileSync(tmp,data,'utf8');fs.renameSync(tmp,target);}catch(e){try{fs.unlinkSync(tmp);}catch{}throw e;}
  }
  ipcMain.handle('ascii-wallpapers:get',event=>{
    assertOrigin(event);
    return readPrefsRaw();
  });
  ipcMain.handle('ascii-wallpapers:save',(event,changes)=>{
    assertOrigin(event);
    const key='asciiWallpaperPreferences.v1',raw=changes?.[key];
    if(typeof raw!=='string'||raw.length>4096)throw Error('Invalid wallpaper preferences');
    let p;
    try{p=JSON.parse(raw);}catch{throw Error('Invalid wallpaper preferences');}
    if(!p||typeof p!=='object'||Array.isArray(p)||!THEMES.has(p.theme)||!Number.isFinite(p.intensity)||p.intensity<15||p.intensity>100||typeof p.paused!=='boolean'||(p.reactive!==undefined&&typeof p.reactive!=='boolean')||(p.recolor!==undefined&&typeof p.recolor!=='boolean')||(p.glyphs!==undefined&&!['ascii','braille','blocks','katakana'].includes(p.glyphs))||(p.scale!==undefined&&!['fine','normal','chunky'].includes(p.scale))||(p.quota!==undefined&&typeof p.quota!=='boolean')||(p.modelSlider!==undefined&&typeof p.modelSlider!=='boolean')||(p.autoUpdate!==undefined&&typeof p.autoUpdate!=='boolean')||(p.favorites!==undefined&&(!Array.isArray(p.favorites)||p.favorites.some(id=>typeof id!=='string'||!THEMES.has(id)))))throw Error('Invalid wallpaper preferences');
    const favorites=Array.isArray(p.favorites)?[...new Set(p.favorites.filter(id=>THEMES.has(id)))]:[];
    writePrefsMerged({[key]:JSON.stringify({theme:p.theme,intensity:p.intensity,paused:p.paused,reactive:p.reactive!==false,recolor:p.recolor!==false,glyphs:p.glyphs||'ascii',scale:p.scale||'normal',quota:p.quota!==false,modelSlider:p.modelSlider!==false,autoUpdate:p.autoUpdate!==false,favorites})});
  });
  const EXTRA_KEYS=new Set(['agyPowerTools.v1','agyCleanStart.enabled.v1','agyWelcomeSeen.v3']);
  ipcMain.handle('ascii-wallpapers:extras-save',(event,changes)=>{
    assertOrigin(event);
    if(!changes||typeof changes!=='object'||Array.isArray(changes))throw Error('Invalid wallpaper extras');
    const keys=Object.keys(changes);
    if(!keys.length||keys.some(k=>!EXTRA_KEYS.has(k)))throw Error('Invalid wallpaper extras');
    const patch={};
    for(const k of keys){
      const raw=changes[k];
      if(k==='agyCleanStart.enabled.v1'||k==='agyWelcomeSeen.v3'){
        if(raw!=='0'&&raw!=='1')throw Error('Invalid wallpaper extras');
        patch[k]=raw;
        continue;
      }
      if(typeof raw!=='string'||raw.length>4096)throw Error('Invalid wallpaper extras');
      let p;
      try{p=JSON.parse(raw);}catch{throw Error('Invalid wallpaper extras');}
      if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid wallpaper extras');
      if((p.chatWidth!==undefined&&!['normal','wide','full'].includes(p.chatWidth))||
         (p.bgMask!==undefined&&!['off','chat','always'].includes(p.bgMask))||
         (p.perfProfile!==undefined&&!['quality','balanced','lite'].includes(p.perfProfile))||
         (p.fontScale!==undefined&&(!Number.isFinite(p.fontScale)||p.fontScale<90||p.fontScale>125))||
         (p.eqGain!==undefined&&(!Number.isFinite(p.eqGain)||p.eqGain<50||p.eqGain>250))||
         (p.eqHoldSec!==undefined&&(!Number.isFinite(p.eqHoldSec)||p.eqHoldSec<0||p.eqHoldSec>30))||
         (p.hoverDrawer!==undefined&&typeof p.hoverDrawer!=='boolean')||
         (p.dialSort!==undefined&&!['recent','oldest','az'].includes(p.dialSort))||
         (p.hideLogo!==undefined&&typeof p.hideLogo!=='boolean')||
         (p.acrylicColor!==undefined&&(typeof p.acrylicColor!=='string'||!/^#[0-9a-f]{6}$/i.test(p.acrylicColor))))throw Error('Invalid wallpaper extras');
      patch[k]=JSON.stringify({
        chatWidth:p.chatWidth||'normal',
        bgMask:p.bgMask||'chat',
        perfProfile:p.perfProfile||'balanced',
        fontScale:Number.isFinite(p.fontScale)?p.fontScale:100,
        eqGain:Number.isFinite(p.eqGain)?p.eqGain:100,
        eqHoldSec:Number.isFinite(p.eqHoldSec)?p.eqHoldSec:10,
        hoverDrawer:p.hoverDrawer!==false,
        dialSort:p.dialSort||'recent',
        hideLogo:p.hideLogo===true,
        acrylicColor:p.acrylicColor||'#8cd96c'
      });
    }
    writePrefsMerged(patch);
  });

  // Versioned auto-updater: checks version.json on main; only downloads & stages when remote.version > installed version.
  let updateStatus={state:'idle',version:'',notes:'',currentVersion:CURRENT_VERSION,dir:''};
  let checkInFlight=null;
  let helperSpawned=false;

  async function fetchText(url){
    const ctrl=new AbortController();
    const t=setTimeout(()=>ctrl.abort(),10000);
    try{
      const sep=url.includes('?')?'&':'?';
      const r=await fetch(`${url}${sep}t=${Date.now()}`,{signal:ctrl.signal,cache:'no-store',headers:{'User-Agent':'antigravity-ascii-wallpapers'}});
      if(!r.ok)throw Error(`HTTP ${r.status}`);
      return await r.text();
    }finally{clearTimeout(t);}
  }
  function buildApplyHelper(){
    return `'use strict';
const fs=require('fs'),path=require('path'),{execFileSync,spawn}=require('child_process');
const [stageDir,archivePath,pidStr,relaunchPath]=process.argv.slice(2);
const parentPid=Number(pidStr)||0;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function alive(pid){if(!pid)return false;try{process.kill(pid,0);return true;}catch{return false;}}
(async()=>{
  const deadline=Date.now()+20000;
  while(alive(parentPid)&&Date.now()<deadline)await sleep(300);
  await sleep(450);
  const mgr=path.join(stageDir,'manage-wallpapers.cjs');
  let ok=false;
  for(let i=0;i<6&&!ok;i++){
    try{
      execFileSync(process.execPath,[mgr,'install',archivePath],{stdio:'ignore',env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}});
      ok=true;
    }catch{await sleep(600);}
  }
  try{fs.rmSync(stageDir,{recursive:true,force:true});}catch{}
  if(relaunchPath){
    try{
      if(process.platform==='darwin'){
        const appBundle=relaunchPath.replace(/\\/Contents\\/MacOS\\/.*$/,'');
        spawn('open',['-n',appBundle],{detached:true,stdio:'ignore'}).unref();
      }else{
        spawn(relaunchPath,[],{detached:true,stdio:'ignore',windowsHide:false}).unref();
      }
    }catch{}
  }
})();`;
  }
  function spawnUpdater(relaunch){
    if(helperSpawned||updateStatus.state!=='ready'||!updateStatus.dir||!META.archive)return false;
    const helper=path.join(updateStatus.dir,'apply-update.cjs');
    if(!fs.existsSync(helper))return false;
    helperSpawned=true;
    const args=[helper,updateStatus.dir,META.archive,String(process.pid),relaunch?process.execPath:''];
    try{
      const child=spawn('node',args,{detached:true,stdio:'ignore',windowsHide:true});
      child.on('error',()=>{
        try{
          const fallback=spawn(process.execPath,args,{detached:true,stdio:'ignore',windowsHide:true,env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}});
          fallback.unref();
        }catch{}
      });
      child.unref();
      return true;
    }catch{
      try{
        const fallback=spawn(process.execPath,args,{detached:true,stdio:'ignore',windowsHide:true,env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}});
        fallback.unref();
        return true;
      }catch{
        helperSpawned=false;
        return false;
      }
    }
  }
  async function checkForUpdate(force=false){
    if(!META.archive||typeof fetch!=='function')return updateStatus;
    if(!force&&!isAutoUpdateEnabled())return updateStatus;
    if(checkInFlight)return checkInFlight;
    checkInFlight=(async()=>{
      const prev=updateStatus;
      updateStatus={...prev,state:'checking'};
      try{
        const manifestText=await fetchText(`${BASE_RAW}/version.json`);
        const manifest=JSON.parse(manifestText);
        const remoteVer=String(manifest?.version||'').trim();
        const remoteNotes=String(manifest?.notes||'').trim().slice(0,200);
        if(!/^\d+\.\d+\.\d+/.test(remoteVer))throw Error('Invalid version.json');
        if(compareSemver(remoteVer,CURRENT_VERSION)<=0){
          updateStatus={state:'up-to-date',version:CURRENT_VERSION,notes:'',currentVersion:CURRENT_VERSION,dir:''};
          return updateStatus;
        }
        if(prev.state==='ready'&&prev.version===remoteVer&&prev.dir&&fs.existsSync(path.join(prev.dir,'apply-update.cjs'))){
          updateStatus=prev;
          return updateStatus;
        }
        const safeVer=remoteVer.replace(/[^0-9A-Za-z._-]/g,'');
        const stageDir=path.join(stagingRoot(),safeVer);
        fs.mkdirSync(stageDir,{recursive:true});
        fs.writeFileSync(path.join(stageDir,'version.json'),manifestText,'utf8');
        for(const f of MOD_FILES){
          const txt=await fetchText(`${BASE_RAW}/${f}`);
          new vm.Script('(function(exports,require,module,__filename,__dirname){'+txt+'\n})',{filename:f});
          fs.writeFileSync(path.join(stageDir,f),txt,'utf8');
        }
        fs.writeFileSync(path.join(stageDir,'apply-update.cjs'),buildApplyHelper(),'utf8');
        updateStatus={state:'ready',version:remoteVer,notes:remoteNotes,currentVersion:CURRENT_VERSION,dir:stageDir};
        return updateStatus;
      }catch(e){
        updateStatus=prev.state==='ready'?prev:{state:force?'error':'idle',version:'',notes:force?String(e?.message||'').slice(0,120):'',currentVersion:CURRENT_VERSION,dir:''};
        return updateStatus;
      }finally{
        checkInFlight=null;
      }
    })();
    return checkInFlight;
  }

  const publicStatus=st=>({state:st.state,version:st.version,notes:st.notes,currentVersion:st.currentVersion});

  // Your background: one image or video kept in userData, plus the theme derived from it.
  const MEDIA_TYPES={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm'};
  const MEDIA_LIMIT={image:30*1024*1024,video:200*1024*1024};
  const mediaDir=()=>path.join(app.getPath('userData'),'ascii-wallpapers-media');
  const mediaMeta=()=>path.join(mediaDir(),'background.json');
  function readMediaMeta(){try{const m=JSON.parse(fs.readFileSync(mediaMeta(),'utf8'));return m&&typeof m==='object'&&MEDIA_TYPES[m.type]?m:null;}catch{return null;}}
  function clearMediaFiles(keep){try{for(const f of fs.readdirSync(mediaDir()))if(/^background\./.test(f)&&f!==keep)fs.rmSync(path.join(mediaDir(),f),{force:true});}catch{}}
  ipcMain.handle('ascii-wallpapers:media-get',event=>{
    assertOrigin(event);
    const meta=readMediaMeta();
    if(!meta)return null;
    try{return {meta,data:fs.readFileSync(path.join(mediaDir(),'background.'+MEDIA_TYPES[meta.type]))};}catch{return null;}
  });
  ipcMain.handle('ascii-wallpapers:media-save',(event,payload)=>{
    assertOrigin(event);
    const type=String(payload?.type||''),ext=MEDIA_TYPES[type],kind=type.split('/')[0];
    if(!ext)throw Error('Use a PNG, JPEG, WebP or GIF image, or an MP4 or WebM video');
    const data=payload?.data;
    if(!(data instanceof Uint8Array)||!data.length)throw Error('The file is empty');
    if(data.length>MEDIA_LIMIT[kind])throw Error((kind==='video'?'Videos':'Images')+' must be under '+Math.round(MEDIA_LIMIT[kind]/1048576)+' MB');
    const theme=payload?.theme&&typeof payload.theme==='object'?payload.theme:null;
    fs.mkdirSync(mediaDir(),{recursive:true});
    const name='background.'+ext,target=path.join(mediaDir(),name),tmp=target+'.tmp';
    fs.writeFileSync(tmp,Buffer.from(data.buffer,data.byteOffset,data.byteLength));fs.renameSync(tmp,target);
    clearMediaFiles(name);
    const meta={type,kind,name:String(payload?.name||'').slice(0,120),size:data.length,mode:payload?.mode==='picture'?'picture':'ascii',dim:Number(payload?.dim)||0,theme,savedAt:Date.now()};
    fs.writeFileSync(mediaMeta(),JSON.stringify(meta));
    return meta;
  });
  // Style and dim changes without re-sending the file.
  ipcMain.handle('ascii-wallpapers:media-update',(event,changes)=>{
    assertOrigin(event);
    const meta=readMediaMeta();if(!meta)return null;
    if(changes?.mode==='picture'||changes?.mode==='ascii')meta.mode=changes.mode;
    if(Number.isFinite(Number(changes?.dim)))meta.dim=Math.max(0,Math.min(80,Number(changes.dim)));
    fs.writeFileSync(mediaMeta(),JSON.stringify(meta));
    return meta;
  });
  ipcMain.handle('ascii-wallpapers:media-clear',event=>{
    assertOrigin(event);
    clearMediaFiles(null);try{fs.rmSync(mediaMeta(),{force:true});}catch{}
    return true;
  });
  ipcMain.handle('ascii-wallpapers:update-status',event=>{
    assertOrigin(event);
    return publicStatus(updateStatus);
  });
  ipcMain.handle('ascii-wallpapers:check-update',async event=>{
    assertOrigin(event);
    return publicStatus(await checkForUpdate(true));
  });
  ipcMain.handle('ascii-wallpapers:apply-update',event=>{
    assertOrigin(event);
    if(updateStatus.state!=='ready')return false;
    const ok=spawnUpdater(true);
    if(ok){
      updateStatus={...updateStatus,state:'applying'};
      setTimeout(()=>{try{app.quit();}catch{}},120);
    }
    return ok;
  });

  // Optional auto-reinstall detector: opt-in background check that reinstalls the mod if an Antigravity update overwrites app.asar.
  const watcherRoot=()=>path.join(app.getPath('userData'),'ascii-wallpapers-watcher');
  const watcherSupported=()=>Boolean(META.archive)&&(process.platform==='win32'||process.platform==='linux');
  const isWatcherEnabled=()=>watcherSupported()&&fs.existsSync(path.join(watcherRoot(),'watch-reinstall.cjs'))&&fs.existsSync(path.join(watcherRoot(),'config.json'));
  function readWatcherLastLog(){
    try{
      const lines=fs.readFileSync(path.join(watcherRoot(),'watcher.log'),'utf8').trim().split(/\r?\n/).filter(Boolean);
      return lines[lines.length-1]||'';
    }catch{return '';}
  }
  async function ensureWatcherSourceDir(){
    const allFiles=[...MOD_FILES,'version.json'];
    if(META.sourceDir&&allFiles.every(f=>fs.existsSync(path.join(META.sourceDir,f))))return META.sourceDir;
    const dir=watcherRoot();
    if(allFiles.every(f=>fs.existsSync(path.join(dir,f))))return dir;
    if(typeof fetch!=='function')throw Error('Could not locate installer files to set up auto-reinstall.');
    fs.mkdirSync(dir,{recursive:true});
    const manifestText=await fetchText(`${BASE_RAW}/version.json`);
    JSON.parse(manifestText);
    fs.writeFileSync(path.join(dir,'version.json'),manifestText,'utf8');
    for(const f of MOD_FILES){
      const txt=await fetchText(`${BASE_RAW}/${f}`);
      new vm.Script('(function(exports,require,module,__filename,__dirname){'+txt+'\n})',{filename:f});
      fs.writeFileSync(path.join(dir,f),txt,'utf8');
    }
    return dir;
  }
  ipcMain.handle('ascii-wallpapers:watcher-status',event=>{
    assertOrigin(event);
    return {supported:watcherSupported(),enabled:isWatcherEnabled(),lastLog:readWatcherLastLog()};
  });
  ipcMain.handle('ascii-wallpapers:watcher-set',async(event,enable)=>{
    assertOrigin(event);
    if(!watcherSupported())return {ok:false,enabled:false,error:'Auto-reinstall is only supported on Windows and Linux.'};
    try{
      if(enable){
        const srcDir=await ensureWatcherSourceDir();
        const mgr=path.join(srcDir,'manage-wallpapers.cjs');
        execFileSync(process.execPath,[mgr,'watch',META.archive],{stdio:'pipe',windowsHide:true,env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}});
        return {ok:true,enabled:isWatcherEnabled()};
      }else{
        const mgr=[path.join(watcherRoot(),'manage-wallpapers.cjs'),META.sourceDir?path.join(META.sourceDir,'manage-wallpapers.cjs'):''].find(p=>p&&fs.existsSync(p));
        if(mgr){
          execFileSync(process.execPath,[mgr,'unwatch'],{stdio:'pipe',windowsHide:true,env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}});
        }else{
          if(process.platform==='win32'){try{execFileSync('schtasks',['/Delete','/F','/TN','AntigravityAsciiWallpapersAutoReinstall'],{stdio:'pipe',windowsHide:true});}catch{}}
          try{fs.rmSync(watcherRoot(),{recursive:true,force:true});}catch{}
        }
        return {ok:true,enabled:isWatcherEnabled()};
      }
    }catch(e){
      return {ok:false,enabled:isWatcherEnabled(),error:String(e?.stderr||e?.message||e||'Failed to update auto-reinstall watcher').trim()};
    }
  });

  if(app&&typeof app.whenReady==='function'){
    app.whenReady().then(()=>{
      setTimeout(()=>{if(isAutoUpdateEnabled())checkForUpdate(false);},12000);
      setInterval(()=>{if(isAutoUpdateEnabled())checkForUpdate(false);},6*60*60*1000).unref?.();
    }).catch(()=>{});
    app.on('will-quit',()=>{
      if(updateStatus.state==='ready'&&isAutoUpdateEnabled()&&!helperSpawned)spawnUpdater(false);
    });
  }
})();

// ===== Antigravity Extras: main process (acrylic glass, audio EQ, conversation list) =====
;(() => {
  'use strict';
  try {
    const { app, ipcMain, BrowserWindow, BaseWindow } = require('electron');
    const fs = require('fs'), path = require('path'), os = require('os');
    const { spawn, execFile } = require('child_process');
    const crypto = require('crypto');

    // Two tiny Windows helpers (WASAPI loopback spectrum for the EQ themes, DWM acrylic backdrop) ship as C# source and
    // are compiled on first use with the C# compiler that comes with Windows (.NET Framework 4), so the repo has no binaries.
    const NATIVE = {
      audio: { target: 'exe', src: "using System;\nusing System.Runtime.InteropServices;\nusing System.Text;\nusing System.Threading;\n\nnamespace AudioSpectrum\n{\n    [ComImport, Guid(\"BCDE0395-E52F-467C-8E3D-C4579291692E\")]\n    class MMDeviceEnumeratorComObject { }\n\n    [ComImport, Guid(\"A95664D2-9614-4F35-A746-DE8DB63617E6\"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]\n    interface IMMDeviceEnumerator\n    {\n        int NotImpl1();\n        [PreserveSig]\n        int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppDevice);\n    }\n\n    [ComImport, Guid(\"D666063F-1587-4E43-81F1-B948E807363F\"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]\n    interface IMMDevice\n    {\n        [PreserveSig]\n        int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);\n    }\n\n    [ComImport, Guid(\"1CB9AD4C-DBFA-4c32-B178-C2F568A703B2\"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]\n    interface IAudioClient\n    {\n        [PreserveSig]\n        int Initialize(int ShareMode, int StreamFlags, long hnsBufferDuration, long hnsPeriodicity, IntPtr pFormat, IntPtr AudioSessionGuid);\n        [PreserveSig]\n        int GetBufferSize(out uint pNumBufferFrames);\n        [PreserveSig]\n        int GetStreamLatency(out long phnsLatency);\n        [PreserveSig]\n        int GetCurrentPadding(out uint pNumPaddingFrames);\n        [PreserveSig]\n        int IsFormatSupported(int ShareMode, IntPtr pFormat, out IntPtr ppClosestMatch);\n        [PreserveSig]\n        int GetMixFormat(out IntPtr ppDeviceFormat);\n        [PreserveSig]\n        int GetDevicePeriod(out long phnsDefaultDevicePeriod, out long phnsMinimumDevicePeriod);\n        [PreserveSig]\n        int Start();\n        [PreserveSig]\n        int Stop();\n        [PreserveSig]\n        int Reset();\n        [PreserveSig]\n        int SetEventHandle(IntPtr eventHandle);\n        [PreserveSig]\n        int GetService(ref Guid riid, [MarshalAs(UnmanagedType.IUnknown)] out object ppv);\n    }\n\n    [ComImport, Guid(\"C8ADBD64-E71E-48a0-A4DE-185C395CD317\"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]\n    interface IAudioCaptureClient\n    {\n        [PreserveSig]\n        int GetBuffer(out IntPtr ppData, out uint pNumFramesToRead, out uint pdwFlags, out ulong pu64DevicePosition, out ulong pu64QPCPosition);\n        [PreserveSig]\n        int ReleaseBuffer(uint NumFramesRead);\n        [PreserveSig]\n        int GetNextPacketSize(out uint pNumFramesInNextPacket);\n    }\n\n    [StructLayout(LayoutKind.Sequential)]\n    struct WAVEFORMATEX\n    {\n        public ushort wFormatTag;\n        public ushort nChannels;\n        public uint nSamplesPerSec;\n        public uint nAvgBytesPerSec;\n        public ushort nBlockAlign;\n        public ushort wBitsPerSample;\n        public ushort cbSize;\n    }\n\n    class Program\n    {\n        const int FFT_SIZE = 512;\n        const int BANDS = 24;\n        static readonly double[] window = new double[FFT_SIZE];\n        static readonly double[] re = new double[FFT_SIZE];\n        static readonly double[] im = new double[FFT_SIZE];\n        static readonly float[] ring = new float[FFT_SIZE];\n        static int ringPos = 0;\n\n        static void InitWindow()\n        {\n            for (int i = 0; i < FFT_SIZE; i++)\n                window[i] = 0.5 * (1.0 - Math.Cos(2.0 * Math.PI * i / (FFT_SIZE - 1)));\n        }\n\n        static void FFT(double[] r, double[] im)\n        {\n            int n = r.Length;\n            int j = 0;\n            for (int i = 0; i < n; i++)\n            {\n                if (i < j)\n                {\n                    double tr = r[i]; r[i] = r[j]; r[j] = tr;\n                    double ti = im[i]; im[i] = im[j]; im[j] = ti;\n                }\n                int m = n >> 1;\n                while (m >= 1 && j >= m) { j -= m; m >>= 1; }\n                j += m;\n            }\n            for (int len = 2; len <= n; len <<= 1)\n            {\n                double ang = -2.0 * Math.PI / len;\n                double wlenR = Math.Cos(ang), wlenI = Math.Sin(ang);\n                for (int i = 0; i < n; i += len)\n                {\n                    double wR = 1.0, wI = 0.0;\n                    int half = len >> 1;\n                    for (int k = 0; k < half; k++)\n                    {\n                        int u = i + k, v = u + half;\n                        double vR = r[v] * wR - im[v] * wI;\n                        double vI = r[v] * wI + im[v] * wR;\n                        r[v] = r[u] - vR; im[v] = im[u] - vI;\n                        r[u] += vR; im[u] += vI;\n                        double nwR = wR * wlenR - wI * wlenI;\n                        wI = wR * wlenI + wI * wlenR;\n                        wR = nwR;\n                    }\n                }\n            }\n        }\n\n        static int Main()\n        {\n            InitWindow();\n            Guid IID_IAudioClient = new Guid(\"1CB9AD4C-DBFA-4c32-B178-C2F568A703B2\");\n            Guid IID_IAudioCaptureClient = new Guid(\"C8ADBD64-E71E-48a0-A4DE-185C395CD317\");\n\n            var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());\n            IMMDevice device;\n            if (enumerator.GetDefaultAudioEndpoint(0, 0, out device) != 0 || device == null)\n                return 1;\n\n            object objClient;\n            if (device.Activate(ref IID_IAudioClient, 23, IntPtr.Zero, out objClient) != 0 || objClient == null)\n                return 2;\n            var client = (IAudioClient)objClient;\n\n            IntPtr fmtPtr;\n            if (client.GetMixFormat(out fmtPtr) != 0 || fmtPtr == IntPtr.Zero)\n                return 3;\n            var fmt = (WAVEFORMATEX)Marshal.PtrToStructure(fmtPtr, typeof(WAVEFORMATEX));\n            int channels = Math.Max(1, (int)fmt.nChannels);\n            int sampleRate = Math.Max(8000, (int)fmt.nSamplesPerSec);\n            int bytesPerSample = Math.Max(2, fmt.wBitsPerSample / 8);\n            bool isFloat = fmt.wFormatTag == 3 || (fmt.wFormatTag == 0xFFFE && fmt.wBitsPerSample == 32);\n\n            // AUDCLNT_SHAREMODE_SHARED = 0, AUDCLNT_STREAMFLAGS_LOOPBACK = 0x00020000\n            if (client.Initialize(0, 0x00020000, 1000000, 0, fmtPtr, IntPtr.Zero) != 0)\n                return 4;\n            Marshal.FreeCoTaskMem(fmtPtr);\n\n            object objCap;\n            if (client.GetService(ref IID_IAudioCaptureClient, out objCap) != 0 || objCap == null)\n                return 5;\n            var cap = (IAudioCaptureClient)objCap;\n\n            if (client.Start() != 0)\n                return 6;\n\n            double[] smooth = new double[BANDS];\n            int[] binEdges = new int[BANDS + 1];\n            double minF = 45.0, maxF = Math.Min(12000.0, sampleRate * 0.45);\n            for (int b = 0; b <= BANDS; b++)\n            {\n                double f = minF * Math.Pow(maxF / minF, (double)b / BANDS);\n                int bin = (int)Math.Round(f * FFT_SIZE / sampleRate);\n                if (bin < 1) bin = 1;\n                if (bin >= FFT_SIZE / 2) bin = FFT_SIZE / 2 - 1;\n                binEdges[b] = bin;\n            }\n\n            var sb = new StringBuilder(128);\n            byte[] tmpBytes = new byte[65536];\n            double autoGain = 0.08;\n\n            while (true)\n            {\n                uint packetLen = 0;\n                bool gotAudio = false;\n                while (cap.GetNextPacketSize(out packetLen) == 0 && packetLen > 0)\n                {\n                    IntPtr dataPtr;\n                    uint frames, flags;\n                    ulong devPos, qpcPos;\n                    if (cap.GetBuffer(out dataPtr, out frames, out flags, out devPos, out qpcPos) != 0)\n                        break;\n                    try\n                    {\n                        bool silent = (flags & 0x2) != 0;\n                        int totalBytes = (int)frames * channels * bytesPerSample;\n                        if (silent || dataPtr == IntPtr.Zero)\n                        {\n                            for (uint f = 0; f < frames; f++)\n                            {\n                                ring[ringPos] = 0f;\n                                ringPos = (ringPos + 1) & (FFT_SIZE - 1);\n                            }\n                        }\n                        else\n                        {\n                            gotAudio = true;\n                            if (totalBytes > tmpBytes.Length) tmpBytes = new byte[totalBytes];\n                            Marshal.Copy(dataPtr, tmpBytes, 0, totalBytes);\n                            for (int f = 0; f < frames; f++)\n                            {\n                                float sum = 0f;\n                                int frameOff = f * channels * bytesPerSample;\n                                for (int c = 0; c < channels; c++)\n                                {\n                                    int off = frameOff + c * bytesPerSample;\n                                    if (isFloat && bytesPerSample == 4)\n                                        sum += BitConverter.ToSingle(tmpBytes, off);\n                                    else if (bytesPerSample == 2)\n                                        sum += BitConverter.ToInt16(tmpBytes, off) / 32768f;\n                                }\n                                ring[ringPos] = sum / channels;\n                                ringPos = (ringPos + 1) & (FFT_SIZE - 1);\n                            }\n                        }\n                    }\n                    finally\n                    {\n                        cap.ReleaseBuffer(frames);\n                    }\n                }\n\n                for (int i = 0; i < FFT_SIZE; i++)\n                {\n                    int idx = (ringPos + i) & (FFT_SIZE - 1);\n                    re[i] = ring[idx] * window[i];\n                    im[i] = 0.0;\n                }\n                FFT(re, im);\n\n                double framePeak = 0.0;\n                double[] raw = new double[BANDS];\n                for (int b = 0; b < BANDS; b++)\n                {\n                    int lo = binEdges[b];\n                    int hi = Math.Max(lo + 1, binEdges[b + 1]);\n                    double acc = 0.0;\n                    for (int k = lo; k < hi; k++)\n                    {\n                        double mag = Math.Sqrt(re[k] * re[k] + im[k] * im[k]) / (FFT_SIZE * 0.5);\n                        if (mag > acc) acc = mag;\n                    }\n                    // Gentle treble tilt so highs look lively alongside bass\n                    double tilt = 1.0 + 1.6 * ((double)b / BANDS);\n                    raw[b] = acc * tilt;\n                    if (raw[b] > framePeak) framePeak = raw[b];\n                }\n\n                if (gotAudio && framePeak > 0.002)\n                {\n                    autoGain = Math.Max(0.03, autoGain * 0.96 + framePeak * 0.06);\n                    if (framePeak > autoGain) autoGain = framePeak * 0.85;\n                }\n                else\n                {\n                    autoGain = Math.Max(0.05, autoGain * 0.99);\n                }\n\n                sb.Length = 0;\n                for (int b = 0; b < BANDS; b++)\n                {\n                    double norm = Math.Min(1.0, Math.Pow(raw[b] / Math.Max(0.02, autoGain), 0.72));\n                    smooth[b] = norm > smooth[b] ? smooth[b] * 0.35 + norm * 0.65 : smooth[b] * 0.78 + norm * 0.22;\n                    int val = (int)Math.Round(smooth[b] * 255.0);\n                    if (val < 0) val = 0;\n                    if (val > 255) val = 255;\n                    if (b > 0) sb.Append(',');\n                    sb.Append(val);\n                }\n                Console.WriteLine(sb.ToString());\n                Thread.Sleep(33);\n            }\n        }\n    }\n}\n" },
      dwm: { target: 'winexe', src: "using System;\nusing System.Runtime.InteropServices;\n\nnamespace DwmAcrylic\n{\n    [StructLayout(LayoutKind.Sequential)]\n    struct MARGINS\n    {\n        public int cxLeftWidth;\n        public int cxRightWidth;\n        public int cyTopHeight;\n        public int cyBottomHeight;\n    }\n\n    [StructLayout(LayoutKind.Sequential)]\n    struct AccentPolicy\n    {\n        public int AccentState;\n        public int AccentFlags;\n        public uint GradientColor; // AABBGGRR\n        public int AnimationId;\n    }\n\n    [StructLayout(LayoutKind.Sequential)]\n    struct WindowCompositionAttributeData\n    {\n        public int Attribute;\n        public IntPtr Data;\n        public int SizeOfData;\n    }\n\n    class Program\n    {\n        [DllImport(\"dwmapi.dll\")]\n        static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int attrValue, int attrSize);\n\n        [DllImport(\"dwmapi.dll\")]\n        static extern int DwmExtendFrameIntoClientArea(IntPtr hwnd, ref MARGINS margins);\n\n        [DllImport(\"user32.dll\")]\n        static extern int SetWindowCompositionAttribute(IntPtr hwnd, ref WindowCompositionAttributeData data);\n\n        const int DWMWA_USE_IMMERSIVE_DARK_MODE = 20;\n        const int DWMWA_SYSTEMBACKDROP_TYPE = 38;\n        const int DWMSBT_AUTO = 0;\n        const int DWMSBT_NONE = 1;\n        const int DWMSBT_TRANSIENTWINDOW = 3; // Acrylic\n\n        const int WCA_ACCENT_POLICY = 19;\n        const int ACCENT_DISABLED = 0;\n        const int ACCENT_ENABLE_ACRYLICBLURBEHIND = 4;\n\n        static void SetAccent(IntPtr hwnd, int state, uint abgr)\n        {\n            var policy = new AccentPolicy\n            {\n                AccentState = state,\n                AccentFlags = state == ACCENT_ENABLE_ACRYLICBLURBEHIND ? 2 : 0,\n                GradientColor = abgr,\n                AnimationId = 0\n            };\n            int size = Marshal.SizeOf(policy);\n            IntPtr ptr = Marshal.AllocHGlobal(size);\n            try\n            {\n                Marshal.StructureToPtr(policy, ptr, false);\n                var data = new WindowCompositionAttributeData\n                {\n                    Attribute = WCA_ACCENT_POLICY,\n                    Data = ptr,\n                    SizeOfData = size\n                };\n                SetWindowCompositionAttribute(hwnd, ref data);\n            }\n            finally\n            {\n                Marshal.FreeHGlobal(ptr);\n            }\n        }\n\n        static int Main(string[] args)\n        {\n            if (args.Length < 2) return 1;\n            long raw;\n            if (!long.TryParse(args[0], out raw) || raw == 0) return 2;\n            IntPtr hwnd = new IntPtr(raw);\n            string mode = args[1].ToLowerInvariant();\n\n            int dark = 1;\n            DwmSetWindowAttribute(hwnd, DWMWA_USE_IMMERSIVE_DARK_MODE, ref dark, sizeof(int));\n\n            if (mode == \"acrylic\")\n            {\n                SetAccent(hwnd, ACCENT_DISABLED, 0);\n                MARGINS m = new MARGINS { cxLeftWidth = -1, cxRightWidth = -1, cyTopHeight = -1, cyBottomHeight = -1 };\n                DwmExtendFrameIntoClientArea(hwnd, ref m);\n                int backdrop = DWMSBT_TRANSIENTWINDOW;\n                DwmSetWindowAttribute(hwnd, DWMWA_SYSTEMBACKDROP_TYPE, ref backdrop, sizeof(int));\n            }\n            else if (mode == \"acrylic-unfocused\")\n            {\n                // DWMSBT_AUTO (0) hands backdrop control to SetWindowCompositionAttribute\n                // so Windows 11 keeps acrylic blur alive even while unfocused!\n                int autoVal = DWMSBT_AUTO;\n                DwmSetWindowAttribute(hwnd, DWMWA_SYSTEMBACKDROP_TYPE, ref autoVal, sizeof(int));\n                MARGINS m = new MARGINS { cxLeftWidth = -1, cxRightWidth = -1, cyTopHeight = -1, cyBottomHeight = -1 };\n                DwmExtendFrameIntoClientArea(hwnd, ref m);\n                uint abgr = (0x28u << 24) | (0x0Du << 16) | (0x0Eu << 8) | 0x0Au;\n                SetAccent(hwnd, ACCENT_ENABLE_ACRYLICBLURBEHIND, abgr);\n            }\n            else\n            {\n                SetAccent(hwnd, ACCENT_DISABLED, 0);\n                int backdrop = DWMSBT_NONE;\n                DwmSetWindowAttribute(hwnd, DWMWA_SYSTEMBACKDROP_TYPE, ref backdrop, sizeof(int));\n            }\n            return 0;\n        }\n    }\n}\n" }
    };
    const nativeReady = {}, nativeWaiters = {};
    function withNative(name, cb) {
      if (process.platform !== 'win32') return;
      if (nativeReady[name]) { cb(nativeReady[name]); return; }
      if (nativeWaiters[name]) { nativeWaiters[name].push(cb); return; }
      const spec = NATIVE[name];
      const dir = path.join(app.getPath('userData'), 'ascii-wallpapers-native');
      const tag = crypto.createHash('sha256').update(spec.src).digest('hex').slice(0, 12);
      const exe = path.join(dir, name + '-' + tag + '.exe');
      if (fs.existsSync(exe)) { nativeReady[name] = exe; cb(exe); return; }
      const windir = process.env.WINDIR || process.env.SystemRoot || 'C:/Windows';
      const csc = [path.join(windir, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe'), path.join(windir, 'Microsoft.NET', 'Framework', 'v4.0.30319', 'csc.exe')].find((p) => fs.existsSync(p));
      if (!csc) return;
      const csFile = path.join(dir, name + '.cs');
      try {
        fs.mkdirSync(dir, { recursive: true });
        for (const f of fs.readdirSync(dir)) if (f.startsWith(name + '-') && f.endsWith('.exe') && f !== path.basename(exe)) { try { fs.unlinkSync(path.join(dir, f)); } catch {} }
        fs.writeFileSync(csFile, spec.src);
      } catch { return; }
      nativeWaiters[name] = [cb];
      execFile(csc, ['/nologo', '/optimize+', '/target:' + spec.target, '/out:' + exe, csFile], { windowsHide: true, timeout: 60000 }, (err) => {
        const waiters = nativeWaiters[name] || [];
        delete nativeWaiters[name];
        if (err || !fs.existsSync(exe)) return;
        nativeReady[name] = exe;
        for (const w of waiters) { try { w(exe); } catch {} }
      });
    }

    let audioProc = null;
    const audioSubs = new Set();

    function stopAudio() {
      if (audioProc) {
        try { audioProc.kill(); } catch {}
        audioProc = null;
      }
    }

    function startAudio() {
      if (audioProc) return;
      withNative('audio', (exe) => startAudioWith(exe));
    }

    function startAudioWith(AUDIO_EXE) {
      if (audioProc || audioSubs.size === 0) return;
      try {
        const proc = spawn(AUDIO_EXE, [], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
        audioProc = proc;
        let carry = '';
        proc.stdout.on('data', (chunk) => {
          carry += chunk.toString('utf8');
          let nl;
          while ((nl = carry.indexOf('\n')) >= 0) {
            const line = carry.slice(0, nl).trim();
            carry = carry.slice(nl + 1);
            if (!line) continue;
            const parts = line.split(',');
            if (parts.length < 8) continue;
            const bands = new Array(parts.length);
            let sum = 0;
            for (let i = 0; i < parts.length; i++) {
              const v = (parseInt(parts[i], 10) || 0) / 255;
              bands[i] = v;
              sum += v;
            }
            const level = sum / parts.length;
            for (const wc of [...audioSubs]) {
              if (!wc || wc.isDestroyed()) { audioSubs.delete(wc); continue; }
              try { wc.send('agy-audio:bands', bands, level); } catch {}
            }
            if (audioSubs.size === 0) stopAudio();
          }
        });
        proc.on('exit', () => { if (audioProc === proc) audioProc = null; });
        proc.on('error', () => { if (audioProc === proc) audioProc = null; });
      } catch {
        audioProc = null;
      }
    }

    ipcMain.handle('agy-audio:subscribe', (event, enable) => {
      const wc = event.sender;
      if (enable) {
        audioSubs.add(wc);
        wc.once('destroyed', () => {
          audioSubs.delete(wc);
          if (audioSubs.size === 0) stopAudio();
        });
        startAudio();
      } else {
        audioSubs.delete(wc);
        if (audioSubs.size === 0) stopAudio();
      }
      return true;
    });

    const hiddenCurtains = new Set();
    const acrylicBoundWins = new WeakSet();
    const guardedSurfaces = new WeakMap();
    let glassMode = 'none';

    function guardSurfaceBg(target) {
      if (!target || typeof target !== 'object' || typeof target.setBackgroundColor !== 'function') return;
      if (guardedSurfaces.has(target)) return;
      const entry = { orig: target.setBackgroundColor, lastOpaque: null };
      const wrapped = function (color) {
        if (color && String(color).toLowerCase() !== '#00000000') {
          entry.lastOpaque = color;
          if (glassMode === 'acrylic') return entry.orig.call(this, '#00000000');
        }
        return entry.orig.call(this, color);
      };
      try {
        target.setBackgroundColor = wrapped;
        guardedSurfaces.set(target, entry);
      } catch {}
    }

    function restoreSurfaceBg(target) {
      const entry = target && typeof target === 'object' ? guardedSurfaces.get(target) : null;
      if (entry && entry.lastOpaque) {
        try { entry.orig.call(target, entry.lastOpaque); } catch {}
      }
    }

    function enforceAcrylicTransparency(win, senderWc) {
      if (!win || win.isDestroyed?.()) return;
      guardSurfaceBg(win);
      try { win.setBackgroundColor?.('#00000000'); } catch {}
      walkViews(win.contentView, (v) => {
        guardSurfaceBg(v);
        try { v.setBackgroundColor?.('#00000000'); } catch {}
        if (!senderWc) return;
        try {
          const wc = v.webContents;
          if (wc && wc !== senderWc && !wc.isDestroyed?.()) {
            const url = wc.getURL?.() || '';
            if (url.startsWith('data:text/html')) {
              v.setVisible?.(false);
              hiddenCurtains.add(v);
            }
          }
        } catch {}
      });
    }

    function notifyWindowFocus(win, focused) {
      walkViews(win?.contentView, (v) => {
        try {
          const wc = v.webContents;
          if (wc && !wc.isDestroyed?.()) wc.send('agy-window:focus-state', focused);
        } catch {}
      });
      try {
        if (win?.webContents && !win.webContents.isDestroyed?.()) {
          win.webContents.send('agy-window:focus-state', focused);
        }
      } catch {}
    }

    function bindAcrylicFocusHandlers(win) {
      if (!win || acrylicBoundWins.has(win) || typeof win.on !== 'function') return;
      acrylicBoundWins.add(win);
      win.on('blur', () => {
        if (glassMode !== 'acrylic' || win.isDestroyed?.()) return;
        notifyWindowFocus(win, false);
      });
      win.on('focus', () => {
        if (glassMode !== 'acrylic' || win.isDestroyed?.()) return;
        notifyWindowFocus(win, true);
        enforceAcrylicTransparency(win, null);
        try { if (typeof win.setBackgroundMaterial === 'function') win.setBackgroundMaterial('acrylic'); } catch {}
        applyDwmBackdrop(win, 'acrylic');
      });
    }

    function walkViews(view, fn) {
      if (!view) return;
      fn(view);
      try {
        for (const child of (view.children || [])) walkViews(child, fn);
      } catch {}
    }

    function readHwndString(win) {
      try {
        const buf = win.getNativeWindowHandle?.();
        if (!buf || !buf.length) return '';
        if (buf.length >= 8 && typeof buf.readBigUInt64LE === 'function') {
          return buf.readBigUInt64LE(0).toString();
        }
        return String(buf.readUInt32LE(0));
      } catch {
        return '';
      }
    }

    function applyDwmBackdrop(win, mode) {
      const hwnd = readHwndString(win);
      if (!hwnd || hwnd === '0') return;
      withNative('dwm', (DWM_EXE) => {
        if (win.isDestroyed?.()) return;
        try { execFile(DWM_EXE, [hwnd, mode], { windowsHide: true }, () => {}); } catch {}
      });
    }

    function applyAcrylicToWindows(modeOrBool, senderWc) {
      const enable = modeOrBool === true || modeOrBool === 'acrylic';
      const mode = enable ? 'acrylic' : 'none';
      glassMode = mode;
      const wins = [];
      try {
        const bw = BaseWindow?.fromWebContents?.(senderWc) || BrowserWindow?.fromWebContents?.(senderWc);
        if (bw) wins.push(bw);
      } catch {}
      try {
        for (const w of (BaseWindow?.getAllWindows?.() || [])) {
          if (w && !wins.includes(w)) wins.push(w);
        }
      } catch {}
      try {
        for (const w of (BrowserWindow?.getAllWindows?.() || [])) {
          if (w && !wins.includes(w)) wins.push(w);
        }
      } catch {}
      let ok = false;
      for (const win of wins) {
        if (!win || win.isDestroyed?.()) continue;
        try {
          if (enable) {
            bindAcrylicFocusHandlers(win);
            enforceAcrylicTransparency(win, senderWc);
            if (typeof win.setBackgroundMaterial === 'function') {
              win.setBackgroundMaterial('acrylic');
            }
            applyDwmBackdrop(win, 'acrylic');
            notifyWindowFocus(win, win.isFocused?.() !== false);
          } else {
            if (typeof win.setBackgroundMaterial === 'function') win.setBackgroundMaterial('none');
            applyDwmBackdrop(win, 'none');
            for (const v of [...hiddenCurtains]) {
              try { v.setVisible?.(true); } catch {}
              hiddenCurtains.delete(v);
            }
            restoreSurfaceBg(win);
            walkViews(win.contentView, restoreSurfaceBg);
          }
          ok = true;
        } catch {}
      }
      return ok;
    }

    ipcMain.handle('agy-window:acrylic', (event, modeOrBool) => {
      return applyAcrylicToWindows(modeOrBool, event.sender);
    });

    ipcMain.handle('agy-conv:list', () => {
      try {
        const dir = path.join(os.homedir(), '.gemini', 'antigravity', 'annotations');
        if (!fs.existsSync(dir)) return [];
        const files = fs.readdirSync(dir).filter((f) => f.endsWith('.pbtxt'));
        const items = [];
        for (const f of files) {
          try {
            const full = path.join(dir, f);
            const raw = fs.readFileSync(full, 'utf8');
            if (/archived\s*:\s*true/i.test(raw)) continue;
            const tm = raw.match(/title\s*:\s*"((?:[^"\\]|\\.)*)"/);
            if (!tm) continue;
            const title = tm[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\').trim();
            if (!title) continue;
            const vm = raw.match(/last_user_view_time\s*:\s*\{\s*seconds\s*:\s*(\d+)/);
            const ts = vm ? parseInt(vm[1], 10) : Math.floor(fs.statSync(full).mtimeMs / 1000);
            items.push({ id: f.replace(/\.pbtxt$/, ''), title, ts });
          } catch {}
        }
        items.sort((a, b) => b.ts - a.ts);
        return items.slice(0, 28);
      } catch {
        return [];
      }
    });

    if (app && typeof app.on === 'function') {
      app.on('will-quit', stopAudio);
    }
  } catch {}
})();
// ===== End Antigravity Extras =====
