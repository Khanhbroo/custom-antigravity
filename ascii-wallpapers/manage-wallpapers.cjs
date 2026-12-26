/* Usage: node manage-wallpapers.cjs install|verify|status|restore|uninstall [app-or-asar-path] */
'use strict';
// When run by Antigravity itself (ELECTRON_RUN_AS_NODE), Electron's fs treats app.asar as a folder; read it as a plain file.
if(process.versions&&process.versions.electron)process.noAsar=true;
const fs=require('fs'), path=require('path'), crypto=require('crypto'), vm=require('vm'), os=require('os');
const {execFileSync}=require('child_process');
const isFile=p=>{try{return fs.existsSync(p)&&fs.statSync(p).isFile();}catch{return false;}};
function resolveArchive(customArg){
 const custom=customArg||process.argv[3]||process.env.ANTIGRAVITY_ASAR||process.env.ANTIGRAVITY_APP_PATH;
 if(custom){
  const p=path.resolve(custom);
  if(isFile(p))return p;
  const nested=[path.join(p,'Contents','Resources','app.asar'),path.join(p,'resources','app.asar'),path.join(p,'app.asar')].find(isFile);
  if(nested)return nested;
  try{if(fs.existsSync(p)&&fs.statSync(p).isDirectory())return path.join(p,'app.asar');}catch{}
  return p;
 }
 const candidates=process.platform==='darwin'
  ? ['/Applications/Antigravity.app/Contents/Resources/app.asar',path.join(os.homedir(),'Applications','Antigravity.app','Contents','Resources','app.asar')]
  : process.platform==='win32'
  ? [
      ...(process.env.LOCALAPPDATA?[path.join(process.env.LOCALAPPDATA,'Programs','antigravity','resources','app.asar'),path.join(process.env.LOCALAPPDATA,'Programs','Antigravity','resources','app.asar')]:[]),
      ...(process.env.ProgramFiles?[path.join(process.env.ProgramFiles,'Antigravity','resources','app.asar'),path.join(process.env.ProgramFiles,'antigravity','resources','app.asar')]:[])
    ]
  : process.platform==='linux'
  ? [
      '/opt/Antigravity/resources/app.asar',
      '/opt/antigravity/resources/app.asar',
      '/usr/lib/antigravity/resources/app.asar',
      '/usr/lib/Antigravity/resources/app.asar',
      path.join(os.homedir(),'.local','share','antigravity','resources','app.asar'),
      path.join(os.homedir(),'.local','share','Antigravity','resources','app.asar')
    ]
  : [];
 return candidates.find(fs.existsSync)||candidates[0]||'';
}
const appDirOf=arch=>path.dirname(path.dirname(arch||''));
const MARKER='// BEGIN LOCAL ASCII WALLPAPERS';
// Acrylic glass themes need the window itself to start transparent; dist/utils.js creates it with the curtain colour.
const UTILS_BG_ORIG='const baseWin = new electron_1.BaseWindow({\n            ...baseWindowOptions,\n            backgroundColor: curtainColor,\n        });';
const UTILS_BG_PATCHED="const baseWin = new electron_1.BaseWindow({\n            ...baseWindowOptions,\n            backgroundColor: '#00000000', /* ascii-wallpapers: transparent for acrylic glass */\n        });";
function patchUtils(src){
 if(src==null)return null;
 for(const eol of ['\n','\r\n']){const a=UTILS_BG_ORIG.replace(/\n/g,eol);if(src.split(a).length===2)return src.replace(a,UTILS_BG_PATCHED.replace(/\n/g,eol));}
 return null;
}
const appVersionOf=bytes=>{try{return JSON.parse(packedText(bytes,'package.json')||'{}').version||'';}catch{return '';}};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// Builds that were inspected by hand. Any other build must pass inspect() before it is patched.
const VERIFIED={
 '046fa2ba9abe96bc915eb7ed12887c067396a8a12148842ab4f4e2cd05a68feb':'2.28.2',
 '290e1b7a1caa430a0c5367c7b433e8d284e2ca5d0b305e91e5ce8ec926f43283':'2.29.0'
};
function parse(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length<16||bytes.readUInt32LE(0)!==4)throw Error('Unexpected ASAR format');
 const dataStart=8+bytes.readUInt32LE(4),headerLen=bytes.readUInt32LE(12);
 if(dataStart<16||dataStart>bytes.length||16+headerLen>dataStart)throw Error('Unexpected ASAR format');
 const header=JSON.parse(bytes.subarray(16,16+headerLen).toString('utf8'));
 return {header,dataStart};
}
function entries(header){
 const map=new Map();
 (function walk(tree,prefix){for(const [name,item] of Object.entries(tree.files||{})){const p=prefix?prefix+'/'+name:name;if(item.files)walk(item,p);else map.set(p,item);}})(header,'');
 return map;
}
function packedText(bytes,p){
 const {header,dataStart}=parse(bytes),item=entries(header).get(p);
 if(!item||item.unpacked||item.link)return null;
 const off=Number(item.offset),size=Number(item.size);
 if(!Number.isFinite(off)||!Number.isFinite(size)||off<0||size<0||dataStart+off+size>bytes.length)throw Error('Unexpected ASAR format');
 return bytes.subarray(dataStart+off,dataStart+off+size).toString('utf8');
}
// Electron fuses live after a fixed sentinel in the executable. Fuse 4 is EnableEmbeddedAsarIntegrityValidation:
// if a build turns it on, any edited archive would stop the app from launching, so refuse instead.
const FUSE_SENTINEL=Buffer.from('dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX');
function scanFuseWire(buf,limit=buf.length,state={seenOff:false,seenUnknown:false}){
 let pos=0;
 while((pos=buf.indexOf(FUSE_SENTINEL,pos))>=0&&pos<limit){
  const w=pos+FUSE_SENTINEL.length;
  pos++;
  if(w+2>buf.length||buf[w]!==1){state.seenUnknown=true;continue;}
  const len=buf[w+1];
  if(len<=4||w+2+len>buf.length){state.seenUnknown=true;continue;}
  const flag=buf.subarray(w+2,w+2+len).toString('latin1')[4];
  if(flag==='1')return 'on';
  if(flag==='0')state.seenOff=true;else state.seenUnknown=true;
 }
 return null;
}
function asarIntegrityFuse(targetDir=appDirOf(resolveArchive())){
 const exe=process.platform==='darwin'
  ? path.join(targetDir,'Frameworks','Electron Framework.framework','Electron Framework')
  : process.platform==='win32'
  ? path.join(targetDir,'Antigravity.exe')
  : [path.join(targetDir,'antigravity'),path.join(targetDir,'Antigravity')].find(fs.existsSync)||path.join(targetDir,'antigravity');
 if(!fs.existsSync(exe))return 'unknown';
 const state={seenOff:false,seenUnknown:false};
 let fd;
 try{
  fd=fs.openSync(exe,'r');
  const CHUNK=4*1024*1024,TAIL=512,buf=Buffer.allocUnsafe(CHUNK+TAIL);
  let pos=0;
  for(;;){
   const n=fs.readSync(fd,buf,0,buf.length,pos);
   if(n<=0)break;
   const eof=n<buf.length,limit=eof?n:n-TAIL;
   const hit=scanFuseWire(buf.subarray(0,n),limit,state);
   if(hit==='on')return 'on';
   if(eof)break;
   pos+=limit;
  }
  return !state.seenUnknown&&state.seenOff?'off':'unknown';
 }catch(e){
  if(e?.code==='ENOENT'||e?.code==='ENOTDIR'){
   let bytes;
   try{bytes=fs.readFileSync(exe);}catch{return 'unknown';}
   const hit=scanFuseWire(bytes,bytes.length,state);
   if(hit==='on')return 'on';
   return !state.seenUnknown&&state.seenOff?'off':'unknown';
  }
  return 'unknown';
 }finally{
  if(fd!==undefined){try{fs.closeSync(fd);}catch{}}
 }
}
// Compile the patched file the way Electron loads CommonJS, without running it.
function compiles(source,name){
 try{new vm.Script('(function (exports, require, module, __filename, __dirname) {'+source+'\n})',{filename:name});return true;}catch{return false;}
}
function inspect(original,script,mainScript,targetDir=appDirOf(resolveArchive())){
 const errors=[],warnings=[];
 let pkg={};try{pkg=JSON.parse(packedText(original,'package.json')||'{}');}catch{}
 const preload=packedText(original,'dist/preload.js'),main=packedText(original,'dist/main.js');
 if(pkg.productName!=='Antigravity')errors.push('package.json does not describe Antigravity');
 if(pkg.main!=='dist/main.js')errors.push('the app entry point is no longer dist/main.js');
 if(preload===null)errors.push('dist/preload.js is missing or not packed in the archive');
 if(main===null)errors.push('dist/main.js is missing or not packed in the archive');
 if(preload?.includes(MARKER)||main?.includes(MARKER))errors.push('this archive already contains wallpapers but has no matching backup; reinstall Antigravity to get a clean copy');
 if(preload!==null&&/\bdrawAsciiScene\b/.test(preload))errors.push('dist/preload.js already declares drawAsciiScene');
 if(preload!==null&&!compiles(preload+'\n\n'+MARKER+'\n;\n'+script,'dist/preload.js'))errors.push('the patched dist/preload.js would not compile');
 if(main!==null&&!compiles(main+'\n\n'+MARKER+'\n;\n'+mainScript,'dist/main.js'))errors.push('the patched dist/main.js would not compile');
 const utils=packedText(original,'dist/utils.js'),utilsPatched=patchUtils(utils);
 if(utilsPatched===null)warnings.push('dist/utils.js has no window background hook; the Acrylic Glass theme will not be see-through');
 else if(!compiles(utilsPatched,'dist/utils.js'))errors.push('the patched dist/utils.js would not compile');
 const fuse=asarIntegrityFuse(targetDir);
 if(fuse==='on')errors.push('Electron ASAR integrity validation is enabled for this build');
 if(fuse==='unknown'&&process.platform==='darwin')errors.push('could not verify the macOS Electron ASAR integrity fuse; refusing to modify the application');
 else if(fuse==='unknown')warnings.push('could not read Electron fuses from '+(process.platform==='win32'?'Antigravity.exe':'antigravity binary'));
 if(preload!==null){
  if(!preload.includes('const electron_1 = require("electron")'))warnings.push('preload has no electron_1; preferences fall back to page storage');
  if(!preload.includes('electronNativeAPI'))warnings.push('preload has no electronNativeAPI; the title bar will not be recolored');
  if(!preload.includes("'agent:update-active-count'"))warnings.push('preload no longer reports running agents; "React to agents" will have no effect');
 }
 return {version:pkg.version||'unknown',verified:VERIFIED[sha(original)]===pkg.version,errors,warnings};
}
function repack(original,script,mainScript){
 const {header,dataStart}=parse(original);
 const utilsPatched=patchUtils(packedText(original,'dist/utils.js'));
 const chunks=[];let offset=0;
 function walk(tree,prefix=''){
  for(const [name,item] of Object.entries(tree.files||{})){
   const p=prefix?prefix+'/'+name:name;
   if(item.files){walk(item,p);continue;}
   if(item.unpacked||item.link)continue;
   const off=Number(item.offset),sz=Number(item.size);
   if(!Number.isFinite(off)||!Number.isFinite(sz)||off<0||sz<0||dataStart+off+sz>original.length)throw Error('Unexpected ASAR format');
   let content=original.subarray(dataStart+off,dataStart+off+sz);
   const editUtils=p==='dist/utils.js'&&utilsPatched!==null;
   if(p==='dist/preload.js'||p==='dist/main.js'||editUtils){
    if(editUtils)content=Buffer.from(utilsPatched,'utf8');
    else content=Buffer.concat([content,Buffer.from('\n\n'+MARKER+'\n;\n'),Buffer.from(p==='dist/preload.js'?script:mainScript)]);
    const blockSize=item.integrity?.blockSize||4194304,blocks=[];
    for(let i=0;i<content.length;i+=blockSize)blocks.push(sha(content.subarray(i,i+blockSize)));
    item.integrity={algorithm:'SHA256',hash:sha(content),blockSize,blocks};
   }
   item.offset=String(offset);item.size=content.length;offset+=content.length;chunks.push(content);
  }
 }
 walk(header);
 const json=Buffer.from(JSON.stringify(header));
 const padded=Math.ceil((4+json.length)/4)*4;
 const head=Buffer.alloc(4+padded);
 head.writeUInt32LE(padded,0);head.writeUInt32LE(json.length,4);json.copy(head,8);
 const size=Buffer.alloc(8);size.writeUInt32LE(4,0);size.writeUInt32LE(head.length,4);
 const output=Buffer.concat([size,head,...chunks]);
 // Verify every packed file after rebuilding offsets, including the edited preload and block hashes.
 const decoded=parse(output);
 function verify(tree){for(const item of Object.values(tree.files||{})){
  if(item.files){verify(item);continue;}if(item.unpacked||item.link)continue;
  const data=output.subarray(decoded.dataStart+Number(item.offset),decoded.dataStart+Number(item.offset)+item.size);
  if(data.length!==item.size)throw Error('Repacked archive verification failed');
  if(item.integrity){
   if(sha(data)!==item.integrity.hash)throw Error('Repacked archive verification failed');
   if(Array.isArray(item.integrity.blocks)){
    const bs=item.integrity.blockSize||4194304;
    if(data.length>0&&Math.ceil(data.length/bs)!==item.integrity.blocks.length)throw Error('Repacked archive verification failed');
    for(let i=0,bi=0;i<data.length;i+=bs,bi++)if(sha(data.subarray(i,i+bs))!==item.integrity.blocks[bi])throw Error('Repacked archive verification failed');
   }
  }
 }}verify(decoded.header);
 return output;
}
function permissionError(p){
 if(process.platform==='win32')return Error('Permission denied writing to '+p+'. Run PowerShell as Administrator and try again.');
 return Error('Permission denied writing to '+p+'. Run with: sudo node manage-wallpapers.cjs '+(process.argv[2]||'install'));
}
function replace(bytes,targetArchive=resolveArchive()||'app.asar'){
 const temp=targetArchive+'.ascii-wallpapers.tmp.'+process.pid;
 try{fs.writeFileSync(temp,bytes);fs.renameSync(temp,targetArchive);}
 catch(e){
  try{fs.unlinkSync(temp);}catch{}
  if(e.code==='EBUSY')throw Error('The app archive is in use. Close Antigravity completely (including the tray icon) and try again.');
  if(['EACCES','EPERM'].includes(e.code)){
   if(process.platform==='win32')throw Error('Permission denied writing to '+targetArchive+'. Run PowerShell as Administrator, or close Antigravity completely and try again.');
   throw permissionError(targetArchive);
  }
  throw e;
 }
}
function readReceipt(receiptPath,backupPath){
 if(!fs.existsSync(receiptPath))return null;
 try{
  const parsed=JSON.parse(fs.readFileSync(receiptPath,'utf8'));
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('invalid');
  return parsed;
 }catch{
  throw Error('Corrupt wallpaper receipt at '+receiptPath+'; remove it or restore from '+backupPath);
 }
}
function writeAtomic(target,data){
 const tmp=target+'.tmp.'+process.pid+'.'+Date.now()+'.'+Math.random().toString(36).slice(2);
 try{fs.writeFileSync(tmp,data);fs.renameSync(tmp,target);}
 catch(e){
  try{fs.unlinkSync(tmp);}catch{}
  if(['EACCES','EPERM'].includes(e.code))throw permissionError(target);
  throw e;
 }
}
function signedMacBundle(archive){
 if(process.platform!=='darwin')return null;
 const resources=path.dirname(archive),contents=path.dirname(resources),bundle=path.dirname(contents);
 if(path.basename(archive)!=='app.asar'||path.basename(resources)!=='Resources'||
    path.basename(contents)!=='Contents'||!bundle.endsWith('.app'))return null;
 // The signature seal also exists on bundles already broken by an older installer.
 return isFile(path.join(contents,'_CodeSignature','CodeResources'))?bundle:null;
}
function restoreMacBundle(bundle,archive,current,original){
 const resources=path.dirname(archive);
 const artifacts=fs.readdirSync(resources).filter(name=>
  /^app\.asar\.ascii-wallpapers\.(?:json|backup(?:\.[\w.+-]+-\d+)?)$/.test(name));
 const staging=fs.mkdtempSync(path.join(os.tmpdir(),'antigravity-wallpaper-restore-'));
 const removed=[];
 try{
  for(const name of artifacts){
   fs.copyFileSync(path.join(resources,name),path.join(staging,name));
  }
  for(const name of artifacts){
   fs.unlinkSync(path.join(resources,name));
   removed.push(name);
  }
  if(original!==current)replace(original,archive);
  execFileSync('/usr/bin/codesign',['--verify','--deep','--strict',bundle],{stdio:'pipe'});
 }catch(error){
  try{
   for(const name of removed)fs.copyFileSync(path.join(staging,name),path.join(resources,name));
   if(original!==current&&!fs.readFileSync(archive).equals(current))replace(current,archive);
  }catch(rollbackError){
   throw Error('Could not roll back the repair. Wallpaper backup files are at '+staging+': '+rollbackError.message);
  }
  fs.rmSync(staging,{recursive:true,force:true});
  if(['EACCES','EPERM'].includes(error.code))throw permissionError(resources);
  if(error.status)throw Error('macOS could not validate the restored signature. Reinstall Antigravity from https://antigravity.google/download.\n'+String(error.stderr).trim());
  throw error;
 }
 fs.rmSync(staging,{recursive:true,force:true});
}
// The standalone Antigravity Extras pack used to re-pack the archive on top of an installed copy, so the archive no longer
// matches our receipt. When it still carries our marker and the backup is the same app build, the backup is the clean app.
function backupUnderOtherPatch(current,r,backup){
 if(!r||!isFile(backup))return null;
 if(!(packedText(current,'dist/preload.js')||'').includes(MARKER))return null;
 const b=fs.readFileSync(backup);
 return sha(b)===r.original&&appVersionOf(b)===appVersionOf(current)?b:null;
}
// Helpers the Extras compile on first use (see wallpapers-main.js).
function removeNativeHelpers(){
 if(process.platform!=='win32'||!process.env.APPDATA)return;
 try{fs.rmSync(path.join(process.env.APPDATA,'Antigravity','ascii-wallpapers-native'),{recursive:true,force:true});}catch{}
}
const WATCHER_TASK='AntigravityAsciiWallpapersAutoReinstall';
const WATCHER_MOD_FILES=['manage-wallpapers.cjs','wallpaper-scenes.js','ascii-wallpapers.js','model-slider.js','wallpapers-main.js','version.json'];
function watcherDir(){
 if(process.platform==='win32'&&process.env.APPDATA)return path.join(process.env.APPDATA,'Antigravity','ascii-wallpapers-watcher');
 if(process.platform==='linux')return path.join(os.homedir(),'.config','Antigravity','ascii-wallpapers-watcher');
 return '';
}
function buildWatchScript(){
 return `'use strict';
if(process.versions&&process.versions.electron)process.noAsar=true;
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const cfgPath=path.join(__dirname,'config.json'),logPath=path.join(__dirname,'watcher.log');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function log(msg){
 try{
  const line=new Date().toISOString()+' '+msg+'\\n';
  let prev='';try{prev=fs.readFileSync(logPath,'utf8');}catch{}
  const lines=(prev+line).trim().split(/\\r?\\n/).slice(-50);
  fs.writeFileSync(logPath,lines.join('\\n')+'\\n','utf8');
 }catch{}
}
function run(){
 let cfg;try{cfg=JSON.parse(fs.readFileSync(cfgPath,'utf8'));}catch{return;}
 const archive=cfg?.archive;
 if(!archive||!fs.existsSync(archive))return;
 const receiptPath=archive+'.ascii-wallpapers.json';
 let receipt=null;try{receipt=JSON.parse(fs.readFileSync(receiptPath,'utf8'));}catch{}
 const current=fs.readFileSync(archive);
 if(receipt&&sha(current)===receipt.patched)return;
 const mgr=path.join(__dirname,'manage-wallpapers.cjs');
 if(!fs.existsSync(mgr))return;
 try{
  execFileSync(process.execPath,[mgr,'install',archive],{stdio:'pipe',windowsHide:true});
  log('Reinstalled ASCII wallpapers after Antigravity update.');
 }catch(e){
  const msg=String(e?.stderr||e?.message||e||'').trim().slice(0,220);
  if(/in use|EBUSY/i.test(msg))log('Update detected; waiting for Antigravity to close before reinstalling.');
  else log('Auto-reinstall skipped: '+msg);
 }
}
run();
`;
}
function syncWatcherBundle(archive,sourceDir=__dirname){
 const dir=watcherDir();
 if(!dir||!fs.existsSync(dir))return false;
 for(const f of WATCHER_MOD_FILES){
  const src=path.join(sourceDir,f),dst=path.join(dir,f);
  if(fs.existsSync(src)&&path.resolve(src)!==path.resolve(dst))fs.copyFileSync(src,dst);
 }
 fs.writeFileSync(path.join(dir,'watch-reinstall.cjs'),buildWatchScript(),'utf8');
 fs.writeFileSync(path.join(dir,'config.json'),JSON.stringify({archive,updatedAt:new Date().toISOString()},null,2),'utf8');
 return true;
}
function installWatcher(archive,sourceDir=__dirname){
 if(process.platform==='darwin')throw Error('Auto-reinstall watcher is unavailable for signed macOS builds.');
 const dir=watcherDir();
 if(!dir)throw Error('Could not determine user config directory for auto-reinstall watcher.');
 fs.mkdirSync(dir,{recursive:true});
 syncWatcherBundle(archive,sourceDir);
 const script=path.join(dir,'watch-reinstall.cjs');
 if(process.platform==='win32'){
  const vbs=path.join(dir,'run-hidden.vbs');
  const nodeBin=process.execPath.replace(/"/g,'""'),scr=script.replace(/"/g,'""');
  const envLine=process.versions?.electron?'sh.Environment("Process")("ELECTRON_RUN_AS_NODE") = "1"\r\n':'';
  fs.writeFileSync(vbs,`Set sh = CreateObject("WScript.Shell")\r\n${envLine}sh.Run """${nodeBin}"" ""${scr}""", 0, False\r\n`,'utf8');
  execFileSync('schtasks',['/Create','/F','/SC','MINUTE','/MO','5','/TN',WATCHER_TASK,'/TR',`wscript.exe "${vbs}"`],{stdio:'pipe',windowsHide:true});
  return {dir,task:WATCHER_TASK};
 }
 if(process.platform==='linux'){
  const unitDir=path.join(os.homedir(),'.config','systemd','user');
  fs.mkdirSync(unitDir,{recursive:true});
  const envLine=process.versions?.electron?'Environment=ELECTRON_RUN_AS_NODE=1\n':'';
  fs.writeFileSync(path.join(unitDir,'antigravity-ascii-wallpapers-watch.service'),`[Unit]\nDescription=Reinstall Antigravity ASCII Wallpapers after app updates\n\n[Service]\nType=oneshot\n${envLine}ExecStart="${process.execPath}" "${script}"\n`,'utf8');
  fs.writeFileSync(path.join(unitDir,'antigravity-ascii-wallpapers-watch.timer'),`[Unit]\nDescription=Check every 5 minutes if Antigravity updated\n\n[Timer]\nOnBootSec=1min\nOnUnitActiveSec=5min\n\n[Install]\nWantedBy=timers.target\n`,'utf8');
  try{execFileSync('systemctl',['--user','daemon-reload'],{stdio:'pipe'});execFileSync('systemctl',['--user','enable','--now','antigravity-ascii-wallpapers-watch.timer'],{stdio:'pipe'});}catch{}
  return {dir,task:'antigravity-ascii-wallpapers-watch.timer'};
 }
 throw Error('Auto-reinstall watcher is not supported on '+process.platform);
}
function uninstallWatcher(){
 const dir=watcherDir();
 if(process.platform==='win32'){
  try{execFileSync('schtasks',['/Delete','/F','/TN',WATCHER_TASK],{stdio:'pipe',windowsHide:true});}catch{}
 }else if(process.platform==='linux'){
  try{execFileSync('systemctl',['--user','disable','--now','antigravity-ascii-wallpapers-watch.timer'],{stdio:'pipe'});}catch{}
  const unitDir=path.join(os.homedir(),'.config','systemd','user');
  try{fs.rmSync(path.join(unitDir,'antigravity-ascii-wallpapers-watch.timer'),{force:true});}catch{}
  try{fs.rmSync(path.join(unitDir,'antigravity-ascii-wallpapers-watch.service'),{force:true});}catch{}
  try{execFileSync('systemctl',['--user','daemon-reload'],{stdio:'pipe'});}catch{}
 }
 if(dir)try{fs.rmSync(dir,{recursive:true,force:true});}catch{}
 return true;
}
function main(){
 let action=process.argv[2];
 if(action==='uninstall')action='restore';
 if(!['install','restore','verify','status','watch','unwatch'].includes(action))throw Error('Use install, verify, status, restore, or uninstall (optional: watch, unwatch)');
 if(action==='unwatch'){uninstallWatcher();console.log('Auto-reinstall watcher removed.');return;}
 const resolved=resolveArchive();
 if(!resolved||!isFile(resolved))throw Error('Antigravity was not found at '+resolved);
 const realPath=process.platform==='darwin'?fs.realpathSync(resolved):resolved;
 const macBundle=signedMacBundle(realPath)||signedMacBundle(resolved);
 const archive=macBundle?path.join(macBundle,'Contents','Resources','app.asar'):resolved;
 if(action==='watch'){
  if(macBundle)throw Error('Auto-reinstall watcher is unavailable for signed macOS builds.');
  const res=installWatcher(archive,__dirname);
  console.log('Enabled optional auto-reinstall watcher ('+res.task+'). If Antigravity updates and removes the mod, it will be reinstalled automatically.');
  return;
 }
 const appDir=appDirOf(archive),backup=archive+'.ascii-wallpapers.backup',receipt=archive+'.ascii-wallpapers.json';
 const macInstallError='Wallpaper installation is unavailable for signed macOS builds of Antigravity. Changing the app archive breaks its code signature. If an older installer already patched the app, run uninstall to repair it.';
 if(action==='install'&&macBundle)throw Error(macInstallError);
 const current=fs.readFileSync(archive),digest=sha(current);
 const r=readReceipt(receipt,backup);
 if(action==='restore'){
  if(macBundle){
   if(!r) {
    try{
     execFileSync('/usr/bin/codesign',['--verify','--deep','--strict',macBundle],{stdio:'pipe'});
    }catch{
     throw Error('No wallpaper receipt found and macOS could not verify the app signature. Reinstall Antigravity from https://antigravity.google/download.');
    }
    console.log('Antigravity already has a valid macOS signature.');
    return;
   }
   if(digest!==r.original&&digest!==r.patched)throw Error('The app has changed since installation. Reinstall Antigravity from https://antigravity.google/download if macOS still blocks it.');
   if(digest!==r.original&&!isFile(backup))throw Error('No wallpaper backup found. Reinstall Antigravity from https://antigravity.google/download.');
   const original=digest===r.original?current:fs.readFileSync(backup);
   if(sha(original)!==r.original)throw Error('Backup checksum does not match');
   restoreMacBundle(macBundle,archive,current,original);
   console.log('Original Antigravity restored and its macOS signature verified.');
   return;
  }
  if(!r||!fs.existsSync(backup))throw Error('No wallpaper backup found');
  if(digest===r.original){console.log('Original app is already restored.');return;}
  const underOther=digest!==r.patched?backupUnderOtherPatch(current,r,backup):null;
  if(underOther){replace(underOther,archive);removeNativeHelpers();uninstallWatcher();console.log('Original Antigravity '+(r.version||'')+' restored, including removal of the old Extras pack. Reload its window.');return;}
  if(digest!==r.patched)throw Error('The app has changed since installation (probably an update, which already removed the wallpapers). Nothing to restore.');
  const b=fs.readFileSync(backup);if(sha(b)!==r.original)throw Error('Backup checksum does not match');
  replace(b,archive);removeNativeHelpers();uninstallWatcher();console.log('Original Antigravity '+(r.version||'')+' restored. Reload its window to remove wallpapers.');return;
 }
 // Find the clean archive: the backup when our patch is installed, otherwise the archive itself.
 let original=current,state='not installed';
 if(r&&digest===r.patched){
  if(!fs.existsSync(backup))throw Error('Wallpapers are installed but the backup is missing');
  original=fs.readFileSync(backup);
  if(sha(original)!==r.original)throw Error('Original backup checksum does not match');
  state='installed';
 }else if(r&&digest!==r.original){
  const b=backupUnderOtherPatch(current,r,backup);
  if(b){original=b;state='installed, then changed by another patch (such as the old Extras pack); reinstalling from the backup';}
  else state='removed by an app update';
 }
 const MOD_FILES=['manage-wallpapers.cjs','wallpaper-scenes.js','ascii-wallpapers.js','model-slider.js','wallpapers-main.js'];
 const modHash=sha(Buffer.concat(MOD_FILES.map(f=>fs.readFileSync(path.join(__dirname,f)))));
 let modVersion='0.0.0';
 try{modVersion=String(JSON.parse(fs.readFileSync(path.join(__dirname,'version.json'),'utf8'))?.version||'0.0.0').trim();}catch{}
 const script=fs.readFileSync(path.join(__dirname,'wallpaper-scenes.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'ascii-wallpapers.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'model-slider.js'),'utf8');
 const mainScript=`globalThis.__AGY_WALLPAPERS_META=${JSON.stringify({modVersion,modHash,archive,sourceDir:__dirname})};\n`+fs.readFileSync(path.join(__dirname,'wallpapers-main.js'),'utf8');
 const report=inspect(original,script,mainScript,appDir);
 const label='Antigravity '+report.version+(report.verified?' (hand-verified build)':' (checked automatically)');
 for(const w of report.warnings)console.warn('Note: '+w+'.');
 if(action==='status'){
  console.log(label+': wallpapers '+state+(r?' (last installed for '+r.version+' at '+r.installedAt+')':'')+'.');
  console.log(macBundle?macInstallError:report.errors.length?'Cannot be patched:\n - '+report.errors.join('\n - '):'Ready to patch.');
  return;
 }
 if(report.errors.length)throw Error('Cannot patch '+label+':\n - '+report.errors.join('\n - '));
 const patched=repack(original,script,mainScript);
 if(action==='verify'){console.log(label+': archive rebuild verified, with all packed file integrity hashes intact. No files changed.');return;}
 if(digest===sha(patched)){console.log('Latest ASCII wallpapers are installed for '+label+'; checksum verified.');return;}
 // Backup, swap, and receipt update are bracketed so partial failures restore prior state.
 let createdBackup=false,movedOld='',swapped=false;
 try{
  if(fs.existsSync(backup)&&sha(fs.readFileSync(backup))!==sha(original)){
   const old=backup+'.'+(r?.version||'previous')+'-'+Date.now();
   try{fs.renameSync(backup,old);}catch(e){if(['EACCES','EPERM'].includes(e.code))throw permissionError(old);throw e;}
   movedOld=old;
  }
  if(!fs.existsSync(backup)){
   try{fs.writeFileSync(backup,original,{flag:'wx'});}catch(e){if(['EACCES','EPERM'].includes(e.code))throw permissionError(backup);throw e;}
   createdBackup=true;
  }
  const next={version:report.version,modVersion,verified:report.verified,original:sha(original),patched:sha(patched),installedAt:new Date().toISOString(),backup};
  replace(patched,archive);
  swapped=true;
  // Written only after a successful swap, so a failed swap rolls back and leaves prior state intact.
  writeAtomic(receipt,JSON.stringify(next,null,2));
  try{syncWatcherBundle(archive,__dirname);}catch{}
  if(movedOld)console.log('Kept the backup from the previous app build at '+movedOld);
  console.log('Installed ASCII wallpapers for '+label+'. Original archive backed up at '+backup);
 }catch(e){
  if(swapped){try{replace(original,archive);}catch{}}
  if(createdBackup){try{fs.unlinkSync(backup);}catch{}}
  if(movedOld){try{fs.renameSync(movedOld,backup);}catch{}}
  throw e;
 }
}
if(require.main===module){
 try{main();}catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={resolveArchive,replace,inspect,repack,parse,asarIntegrityFuse,VERIFIED,permissionError,installWatcher,uninstallWatcher,watcherDir,buildWatchScript,main};
