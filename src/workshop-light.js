// Reflections follow the workpiece on each plate. Coordinates share the tube drawings' artboard.
const fields = [
  [[1040,540,535,82,-.27,'#849dd7'],[1005,556,385,47,-.35,'#d9a8bb'],[948,571,202,30,-.38,'#ffda80']],
  [[667,222,390,84,-.1,'#7e7dc4'],[716,207,215,44,-.16,'#c784ac'],[742,204,121,24,-.20,'#dfa998']],
  [[383,586,382,77,.14,'#718acb'],[404,594,268,49,.17,'#b083ca'],[435,596,142,20,.19,'#f4b991']],
  [[863,263,430,88,-.08,'#497baa'],[910,253,251,58,-.12,'#71b7b2'],[947,243,141,31,-.17,'#a9a0cd']],
  [[878,494,510,90,-.15,'#6758c6'],[912,481,310,50,-.18,'#ac66ad'],[930,475,190,23,-.19,'#e2a58d']],
  [[985,646,460,91,-.17,'#6875b8'],[1010,636,310,54,-.2,'#9c77ac'],[1061,621,168,31,-.27,'#cba88a']]
];

function haze(ctx,x,y,rx,ry,tilt,color,opacity){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(tilt);
  ctx.scale(rx,ry);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color+'e0');
  g.addColorStop(.46,color+'91');
  g.addColorStop(.78,color+'31');
  g.addColorStop(1,color+'00');
  ctx.fillStyle=g;
  ctx.globalAlpha=opacity;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

export function paintWorkshopLight(board,i){
  const canvas=board.querySelector('.craft-atmos');
  if(canvas.width===1120)return;
  canvas.width=1120;
  canvas.height=630;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.scale(canvas.width/1366,canvas.height/768);
  let seed=541+i*37;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const swatches=fields[i];
  // Light grazing the bench opens a coloured plane underneath the diagram.
  if(i>0){
    const floor=[0,790,220,980,810,1050][i];
    haze(ctx,floor,787,900,138,-.045,swatches[0][5],.43);
    haze(ctx,floor+140,766,530,56,-.085,swatches[1][5],.54);
    haze(ctx,floor+218,750,246,23,-.095,swatches[2][5],.46);
  }
  for(const [x,y,rx,ry,tilt,col] of swatches){
    haze(ctx,x,y,rx,ry,tilt,col,i===0?.45:.62);
    // Loose islands of pigment taper into the dark around each pool.
    ctx.fillStyle=col;
    const c=Math.cos(tilt),s=Math.sin(tilt);
    for(let k=0;k<2550;k++){
      const u=(random()+random()+random()-1.5)*.75;
      const v=(random()+random()-1)*(1-Math.min(.85,Math.abs(u)*.7));
      const a=u*rx,b=(v+.22*Math.sin(u*7))*ry;
      const size=.45+random()**3*1.65;
      ctx.globalAlpha=(.09+random()*.42)*(1-Math.min(.92,Math.abs(u)*.68));
      ctx.fillRect(x+a*c-b*s,y+a*s+b*c,size,size);
    }
  }
  ctx.globalAlpha=1;
  // A hairline glint splits into a coloured reflection along the edge of the work surface.
  const [x,y,rx,ry,angle,color]=swatches[0];
  ctx.translate(x,y);
  ctx.rotate(angle);
  const sheen=ctx.createLinearGradient(-rx,0,rx,0);
  for(const [offset,tint] of [[0,color+'00'],[.3,color+'15'],[.57,'#ffe4b792'],[.77,'#9bdcd35a'],[1,color+'00']])sheen.addColorStop(offset,tint);
  ctx.strokeStyle=sheen;
  ctx.lineWidth=.9;
  ctx.beginPath();
  ctx.moveTo(-rx,ry*.66);
  ctx.bezierCurveTo(-rx*.46,ry*.8,-rx*.18,-ry*.15,0,ry*.07);
  ctx.bezierCurveTo(rx*.22,ry*.24,rx*.59,-ry*.72,rx,-ry*.48);
  ctx.stroke();
}
