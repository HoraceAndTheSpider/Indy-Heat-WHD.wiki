#!/usr/bin/env node
'use strict';

/*
 * Indy Heat original Disk.1 -> Wiki asset catalogue
 *
 * Usage (run in repository root or anywhere):
 *   node wiki/data/generate-resource-assets.cjs
 *   node wiki/data/generate-resource-assets.cjs --disk /path/to/Disk.1
 *   node wiki/data/generate-resource-assets.cjs --selftest
 *
 * No npm dependencies; uses the canonical checked-in decoders.
 * Writes wiki/data/raw/*.bin, wiki/data/graphics/*.png,
 * and wiki/data/audio/*.wav (retaining existing audio *.bin).
 *
 * Do not commit until files are reviewed locally. This script does not
 * delete any file or modify app, slave, or original Disk.1.
 */
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const zlib=require('zlib');
const os=require('os');
const crypto=require('crypto');
const args=process.argv.slice(2);
const root=path.resolve(__dirname,'../../');
const dataDir=__dirname;
const graphicDir=path.join(dataDir,'graphics');
const rawDir=path.join(dataDir,'raw');
const audioDir=path.join(dataDir,'audio');
const hex2=i=>Number(i).toString(16).toUpperCase().padStart(2,'0');
const pad3=i=>String(i).padStart(3,'0');
const hex4=i=>Number(i).toString(16).toUpperCase().padStart(4,'0');
const PAULA_PAL_CLOCK=3546895; // nominal PAL Amiga audio clock (Hz)
function ensure(p){fs.mkdirSync(p,{recursive:true})}
function file(p,b){ensure(path.dirname(p));fs.writeFileSync(p,b)}
function decoder(rel){
  const p=path.join(root,'app',rel);
  if(!fs.existsSync(p))throw new Error('Missing current project decoder: '+p);
  const module={exports:{}},context={module,exports:module.exports,console};
  vm.runInNewContext(fs.readFileSync(p,'utf8'),context,{filename:p,timeout:20000});
  return module.exports;
}
function u32(v){const x=Buffer.alloc(4);x.writeUInt32BE(v>>>0);return x}
const crcTable=new Uint32Array(256);
for(let i=0;i<256;i++){let v=i;for(let j=0;j<8;j++)v=(v&1)?(0xedb88320^(v>>>1)):(v>>>1);crcTable[i]=v>>>0}
function crc32(buf){let c=0xffffffff;for(const b of buf)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function pngChunk(tag,buf){const t=Buffer.from(tag,'ascii');return Buffer.concat([u32(buf.length),t,buf,u32(crc32(Buffer.concat([t,buf])))])}
function pngRGBA(w,h,pixels){
  if(pixels.length!==w*h*4)throw new Error('Wrong pixel count '+w+'x'+h+': '+pixels.length);
  const raw=Buffer.alloc((w*4+1)*h);
  for(let y=0;y<h;y++){const dst=y*(w*4+1);raw[dst]=0;Buffer.from(pixels.buffer,pixels.byteOffset+y*w*4,w*4).copy(raw,dst+1)}
  const ihdr=Buffer.concat([u32(w),u32(h),Buffer.from([8,6,0,0,0])]);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),pngChunk('IHDR',ihdr),pngChunk('IDAT',zlib.deflateSync(raw,{level:9})),pngChunk('IEND',Buffer.alloc(0))]);
}
function pngSave(p,w,h,rgba){file(p,pngRGBA(w,h,rgba))}
function rgbPalette(palette){
  if(!palette)return Array.from({length:32},(_,i)=>[i*8,i*8,i*8]);
  if(Array.isArray(palette.rgb))return palette.rgb;
  if(Array.isArray(palette))return palette.map(c=>Array.isArray(c)?c:[(c>>8&15)*17,(c>>4&15)*17,(c&15)*17]);
  throw new Error('Unsupported palette');
}
function rgbaFromIndices(px,pal,alphaZero=false){
  const out=new Uint8Array(px.length*4);
  for(let i=0;i<px.length;i++){let c=pal[px[i]]||[0,0,0];out[i*4]=c[0];out[i*4+1]=c[1];out[i*4+2]=c[2];out[i*4+3]=alphaZero&&px[i]===0?0:255}
  return out;
}
function solidRGBA(w,h,r=0,g=0,b=0,a=255){
  let x=new Uint8Array(w*h*4);for(let p=0;p<x.length;p+=4){x[p]=r;x[p+1]=g;x[p+2]=b;x[p+3]=a}return x
}
function blit(dst,dw,dh,frame,x,y){
  for(let j=0;j<frame.height;j++){if(y+j<0||y+j>=dh)continue;
    for(let i=0;i<frame.width;i++){if(x+i<0||x+i>=dw)continue;
      let sp=(j*frame.width+i)*4,dp=((y+j)*dw+x+i)*4;
      if(frame.rgba[sp+3]===0)continue;
      dst[dp]=frame.rgba[sp];dst[dp+1]=frame.rgba[sp+1];dst[dp+2]=frame.rgba[sp+2];dst[dp+3]=255;
    }
  }
}
const font={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111']};
function text3(dst,w,h,x,y,str){
  for(const ch of str){for(let yy=0;yy<5;yy++)for(let xx=0;xx<3;xx++)if(font[ch]?.[yy]?.[xx]==='1'){let p=((y+yy)*w+x+xx)*4;if(p>=0&&p+3<dst.length){dst[p]=255;dst[p+1]=255;dst[p+2]=255;dst[p+3]=255}}x+=4;}
}
function contactSheet(bank,graphics,id,renderOverride=null){
  const count=bank.frames.length;if(!count)return false;
  const longest=Math.max(...bank.frames.map(f=>f.width)),tallest=Math.max(...bank.frames.map(f=>f.height));
  const cellW=Math.max(longest+4,26),cellH=Math.max(tallest+12,24);
  const cols=Math.min(20,Math.max(4,Math.floor(1200/cellW))),rows=Math.ceil(count/cols);
  const w=cellW*cols,h=cellH*rows,out=solidRGBA(w,h,12,12,17);
  for(let i=0;i<count;i++){
    const col=i%cols,row=Math.floor(i/cols),x=col*cellW,y=row*cellH;
    const frame=renderOverride?renderOverride(i):graphics.renderFrame(id,i,{carColourIndex:0});
    if(frame)blit(out,w,h,frame,x+2,y+8);
    text3(out,w,h,x+2,y+1,pad3(i));
  }
  pngSave(path.join(graphicDir,'resource_'+hex2(id)+'_contact.png'),w,h,out);
  return true;
}
function wavPCM8(sampleBytes,rate){
  const n=sampleBytes.length,pad=n%2;
  const out=Buffer.alloc(44+n+pad);out.write('RIFF',0);out.writeUInt32LE(36+n+pad,4);out.write('WAVE',8);
  out.write('fmt ',12);out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(1,22);
  out.writeUInt32LE(rate,24);out.writeUInt32LE(rate,28);out.writeUInt16LE(1,32);out.writeUInt16LE(8,34);
  out.write('data',36);out.writeUInt32LE(n,40);
  for(let i=0;i<n;i++)out[44+i]=(sampleBytes[i]+128)&255;return out;
}
function selftest(){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'indyheat-asset-test-'));
  const img=solidRGBA(6,4,120,50,200);
  const png=pngRGBA(6,4,img),wav=wavPCM8(Buffer.from([0,127,128,255]),5216);
  if(png.slice(1,4).toString()!=='PNG'||png.readUInt32BE(16)!==6||png.readUInt32BE(20)!==4)throw Error('PNG check failed');
  if(wav.toString('ascii',0,4)!=='RIFF'||wav.readUInt32LE(40)!==4)throw Error('WAV check failed');
  fs.rmSync(tmp,{recursive:true,force:true});
  console.log('PNG and WAV selftest OK');
}
if(args.includes('--selftest')){selftest();process.exit(0)}
let diskFile=path.join(root,'whdload','data','Disk.1');
const di=args.indexOf('--disk');if(di>=0){if(!args[di+1])throw Error('--disk requires a file');diskFile=path.resolve(args[di+1]);}
if(!fs.existsSync(diskFile))throw new Error('Original Disk.1 not found: '+diskFile);
const disk=fs.readFileSync(diskFile);
if(disk.length!==901120)throw Error('Unexpected Disk.1 size: '+disk.length+' (expected 901120)');
const T=decoder('indyheat.js'),G=decoder('indyheat_race_graphics.js'),model=T.makeDiskModel(disk),graphics=G.attach(model);
ensure(graphicDir);ensure(rawDir);ensure(audioDir);
const presentPalette=rgbPalette(G.presentationPalette()),racePalette=rgbPalette(G.paletteFromMain(model.main));
const trackBases=new Set(T.TRACK_BASE_IDS);
const previews=new Set([0x18,0x19,0x1a,0x1b,0x1d,0x1e,0x1f,0x20,0x21,0x22]);
const presentationScreens=new Set([2,3,4,0x52,0x56,0x58]);
const largeBitplane=new Set([...presentationScreens,...trackBases]);
const periods=new Map([
  [0x24,680],[0x25,680],[0x26,340],[0x27,340],[0x28,340],[0x29,340],
  [0x2a,340],[0x2b,480],[0x2c,480],[0x2d,480],[0x2e,480],[0x2f,460],
  [0x30,2200],[0x31,360],[0x32,340],[0x33,428],[0x34,428],[0x35,750],
  [0x36,680],[0x37,340]
]);
const notices=[],index=[];
let written=0;
for(let id=0;id<=0x6a;id++){
  const name='resource_'+hex2(id);
  let data=null,rawpath=null,method='';
  if(id===1||id===0x51||periods.has(id)){
    const existing=id===1?'resource_01_BIGRUN.bin':id===0x51?'resource_51_BIGRUNHISCORE.bin':name+'.bin';
    const p=path.join(audioDir,existing);
    if(fs.existsSync(p)){data=fs.readFileSync(p);rawpath='audio/'+existing;method='existing original extracted audio';}
    else notices.push('Audio input is missing (left unchanged): '+p);
  }
  if(!data){
    try{data=Buffer.from(model.getResource(id).data);const p=path.join(rawDir,name+'.bin');file(p,data);rawpath='raw/'+name+'.bin';method='File Imploder output';}
    catch(e){
      const meta=model.resources[id],o=meta.sector*512,packed=Buffer.from(disk.subarray(o,o+meta.sectors*512));
      rawpath='raw/'+name+'_packed.bin';file(path.join(rawDir,name+'_packed.bin'),packed);method='physical packed disk sectors (unclassified format)';
      notices.push('$'+hex2(id)+': '+String(e.message||e)+'; saved unchanged packed sectors.');
    }
  }
  if(id>=0x24&&id<=0x37&&data){
    const period=periods.get(id),rate=Math.round(PAULA_PAL_CLOCK/period);
    file(path.join(audioDir,name+'.wav'),wavPCM8(data,rate));written++;
    if(id===0x30)file(path.join(audioDir,name+'_alt_period_1600.wav'),wavPCM8(data,Math.round(PAULA_PAL_CLOCK/1600)));
  }
  if(largeBitplane.has(id)&&data){
    const px=T.decodePlanar(data,320,256,5);
    const pal=trackBases.has(id)?racePalette:presentPalette;
    pngSave(path.join(graphicDir,name+'.png'),320,256,rgbaFromIndices(px,pal));written++;
    if(presentationScreens.has(id)){ // Palette ambiguity is explicit and reversible.
      pngSave(path.join(graphicDir,name+'_race_palette.png'),320,256,rgbaFromIndices(px,racePalette));written++;
    }
  }
  if(id===0x12&&data){ // $C740 is a 29-frame five-plane Gasoline Alley BOB bank, not a full-screen bitmap.
    const bank=G.decodeBank(data,{resourceId:id,strict:true});
    if(bank.frameCount!==29)throw new Error('$12 frame count unexpectedly changed: '+bank.frameCount);
    if(contactSheet(bank,graphics,id,i=>G.frameToRgba(bank.frames[i],presentPalette)))written++;
    for(let k=0;k<bank.frames.length;k++){
      const f=G.frameToRgba(bank.frames[k],presentPalette);
      pngSave(path.join(graphicDir,'resource_12_frame_'+pad3(k)+'.png'),f.width,f.height,f.rgba);
      written++;
    }
  }
  if(trackBases.has(id-1)&&data){ // foreground
    const px=T.decode1bpp(data,320,256,0),pal=[[40,40,40],[255,255,255]];
    pngSave(path.join(graphicDir,name+'.png'),320,256,rgbaFromIndices(px,pal));written++;
  }
  if(trackBases.has(id-2)&&data){ // surface
    const c=T.decodeSurface2bpp(data),pal=[[40,125,45],[255,125,30],[206,188,60],[153,110,58]];
    pngSave(path.join(graphicDir,name+'.png'),c.width,c.height,rgbaFromIndices(c.cells,pal));written++;
  }
  if(trackBases.has(id-3)&&data){ // recovery heading, colourised for inspection
    const g=T.decodeHeadingGrid(data),rgba=solidRGBA(g.width,g.height);
    for(let i=0;i<g.values.length;i++){let c=g.values[i],a=(c/256)*2*Math.PI;rgba[4*i]=128+Math.round(120*Math.cos(a));rgba[4*i+1]=128+Math.round(120*Math.sin(a));rgba[4*i+2]=100;rgba[4*i+3]=255}
    pngSave(path.join(graphicDir,name+'.png'),g.width,g.height,rgba);written++;
  }
  if(previews.has(id)&&data){
    try{
      const bk=G.decodeBank(data,{resourceId:id,strict:true});
      if(bk.frames.length===1){const f=G.frameToRgba(bk.frames[0],G.presentationPalette().rgb);pngSave(path.join(graphicDir,name+'.png'),f.width,f.height,f.rgba);written++;}
      else notices.push('$'+hex2(id)+' unusual preview frame count '+bk.frames.length);
    }catch(e){notices.push('$'+hex2(id)+' preview PNG not generated: '+String(e.message||e));}
  }
  if(id>=5&&id<=0x11||id===0x38){const bank=graphics.getBank(id);if(bank&&!bank.error&&contactSheet(bank,graphics,id))written++;}
  index.push([hex2(id),rawpath,method,data?.length||null]);
}
const manifest={
  generator:'wiki/data/generate-resource-assets.cjs',Disk1Bytes:disk.length,
  sourceSHA256:crypto.createHash('sha256').update(disk).digest('hex'),
  rawResources:index,imageOrWavWritten:written,notes:notices,
  note:'Raw files are decompressed when recognised; _packed.bin files contain original physical sectors. WAV sample rates are estimates from PAL Paula clock / original descriptor period.'
};
file(path.join(dataDir,'resource-extraction-manifest.json'),Buffer.from(JSON.stringify(manifest,null,2)+'\n'));
console.log('Generated '+written+' PNG/WAV assets; '+index.length+' resources indexed.');
console.log('Original Disk.1 SHA256:',manifest.sourceSHA256);
if(notices.length)console.log('Exceptions/notes:\n'+notices.map(x=>'  '+x).join('\n'));
