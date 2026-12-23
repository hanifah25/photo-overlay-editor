const $ = id => document.getElementById(id);
const mainInput=$('mainFiles'), overlayInput=$('overlayFile'), canvas=$('preview'), ctx=canvas.getContext('2d');
let mainFiles=[], mainImages=[], overlayImage=null, currentIndex=0;
const controls=['size','x','y','opacity','rotation'];
function value(id){return Number($(id).value)}
function updateLabels(){for(const id of controls){const suffix=id==='rotation'?'°':'%';$(id+'Val').textContent=value(id)+suffix} }
function loadImage(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file);const img=new Image();img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Gagal membaca '+file.name))};img.src=url})}
function draw(){
 updateLabels();
 if(!mainImages.length){$('emptyState').hidden=false;return}
 const img=mainImages[currentIndex];const maxW=1400;const scale=Math.min(1,maxW/img.naturalWidth);
 canvas.width=Math.round(img.naturalWidth*scale);canvas.height=Math.round(img.naturalHeight*scale);
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
 if(overlayImage){
  const ratio=value('size')/100;
  const ow=canvas.width*ratio, oh=ow*(overlayImage.naturalHeight/overlayImage.naturalWidth);
  const fit=Math.min(1,canvas.height*0.95/oh);
  const w=ow*fit,h=oh*fit;
  const cx=(canvas.width-w)*value('x')/100+w/2;
  const cy=(canvas.height-h)*value('y')/100+h/2;
  ctx.save();ctx.globalAlpha=value('opacity')/100;ctx.translate(cx,cy);ctx.rotate(value('rotation')*Math.PI/180);ctx.drawImage(overlayImage,-w/2,-h/2,w,h);ctx.restore();
 }
 $('emptyState').hidden=true;
 $('photoCount').textContent=`Foto ${currentIndex+1} dari ${mainImages.length}`;
 $('downloadOne').disabled=!overlayImage;$('downloadAll').disabled=!overlayImage;
}
mainInput.addEventListener('change',async e=>{
 mainFiles=Array.from(e.target.files||[]);mainImages=[];
 try{for(const f of mainFiles)mainImages.push(await loadImage(f));currentIndex=0;draw();$('status').textContent=`${mainImages.length} foto utama berhasil dimuat.`}
 catch(err){$('status').textContent=err.message}
});
overlayInput.addEventListener('change',async e=>{
 const f=e.target.files?.[0];if(!f)return;
 try{overlayImage=await loadImage(f);draw();$('status').textContent='Overlay berhasil dimuat.'}
 catch(err){$('status').textContent=err.message}
});
controls.forEach(id=>$(id).addEventListener('input',draw));
$('reset').addEventListener('click',()=>{const defaults={size:25,x:50,y:50,opacity:100,rotation:0};for(const [k,v] of Object.entries(defaults))$(k).value=v;draw()});
function makeJpg(img){const c=document.createElement('canvas');const scale=Math.min(1,2200/img.naturalWidth);c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
 const ratio=value('size')/100;let w=c.width*ratio,h=w*(overlayImage.naturalHeight/overlayImage.naturalWidth);const fit=Math.min(1,c.height*.95/h);w*=fit;h*=fit;const cx=(c.width-w)*value('x')/100+w/2,cy=(c.height-h)*value('y')/100+h/2;
 g.save();g.globalAlpha=value('opacity')/100;g.translate(cx,cy);g.rotate(value('rotation')*Math.PI/180);g.drawImage(overlayImage,-w/2,-h/2,w,h);g.restore();
 return new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.93))}
function safeName(name){return name.replace(/\.[^.]+$/,'').replace(/[^\w-]+/g,'_')+'_overlay.jpg'}
$('downloadOne').addEventListener('click',async()=>{if(!overlayImage||!mainImages.length)return;const blob=await makeJpg(mainImages[currentIndex]);const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=safeName(mainFiles[currentIndex].name);a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);$('status').textContent='Foto berhasil disiapkan untuk diunduh.'});
$('downloadAll').addEventListener('click',async()=>{if(!window.JSZip){$('status').textContent='Fitur ZIP membutuhkan koneksi internet. Gunakan Download foto ini.';return}if(!overlayImage||!mainImages.length)return;
 const zip=new JSZip();$('status').textContent='Memproses foto...';$('downloadAll').disabled=true;
 try{for(let i=0;i<mainImages.length;i++){const blob=await makeJpg(mainImages[i]);zip.file(safeName(mainFiles[i].name),blob);$('status').textContent=`Memproses ${i+1}/${mainImages.length}...`}
 const out=await zip.generateAsync({type:'blob'});const url=URL.createObjectURL(out);const a=document.createElement('a');a.href=url;a.download='photo_overlay_hasil.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);$('status').textContent=`Selesai. ${mainImages.length} foto dimasukkan ke ZIP.`
 }catch(err){$('status').textContent='Gagal membuat ZIP: '+err.message}finally{$('downloadAll').disabled=false}
});
updateLabels();draw();
