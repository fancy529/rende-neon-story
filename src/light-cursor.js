// Native cursors stay on the contact point even while a glass bend is redrawn.
function cursorImage(mode) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=40;
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  ctx.translate(20,20);
  function pool(x,y,radius,color){
    const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,color+'da');
    glow.addColorStop(.42,color+'62');
    glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  const size=mode==='press'?7:mode==='hover'?15:11;
  pool(-size*.3,1,size,'#71f2cf');
  pool(size*.27,-2,size,'#ff79ba');
  pool(0,2,size*.79,'#ffce50');
  ctx.shadowColor='#281934';
  ctx.shadowBlur=3;
  if(mode!=='rest'){
    const rim=ctx.createLinearGradient(-12,0,12,0);
    rim.addColorStop(0,'#88fff0');
    rim.addColorStop(.5,'#fff49e');
    rim.addColorStop(1,'#ff8aca');
    ctx.beginPath();
    ctx.arc(0,0,size-1,0,Math.PI*2);
    ctx.strokeStyle=rim;
    ctx.lineWidth=1.4;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0,0,mode==='press'?1.8:3,0,Math.PI*2);
  ctx.fillStyle='#fffcc0';
  ctx.fill();
  return 'url("'+canvas.toDataURL()+'") 20 20';
}

export function setLightCursor(){
  const root=document.documentElement;
  for(const mode of ['rest','hover','press']){
    const image=cursorImage(mode);
    if(image)root.style.setProperty('--point-'+mode,image);
  }
}
