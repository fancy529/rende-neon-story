// The night scenes use the workbench's actual bends and lettering. Paint the
// enamel and the light in separate passes once per design, never during a pan.
const padding=120;
const artWidth=940, artHeight=790;
const width=artWidth+2*padding, height=artHeight+2*padding;

function surface(){
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.translate(padding-35,padding-45);
  c.lineJoin=c.lineCap='round';
  return c;
}

// Collect the transforms of the original hand-lettered SVG paths, including
// the rotation of each glyph. Uniform tube diameters are applied afterwards.
function tubing(group){
  const result=new Path2D();
  function visit(node,parent){
    const xform=node.transform.baseVal.consolidate();
    const matrix=xform?parent.multiply(xform.matrix):parent;
    if(node.localName==='g'){
      for(const child of node.children)visit(child,matrix);
    }else{
      const path=new Path2D(node.getAttribute('d')||'');
      if(node.localName==='ellipse'){
        const [x,y,rx,ry]=['cx','cy','rx','ry'].map(k=>Number(node.getAttribute(k)));
        path.ellipse(x,y,rx,ry,0,0,2*Math.PI);
      }
      result.addPath(path,matrix);
    }
  }
  visit(group,new DOMMatrix());
  return result;
}

function wash(c,x,y,rx,ry,color,angle=0){
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);
  g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;
  c.fillRect(-1,-1,2,2);
  c.restore();
}

function ink(c,path,color,size,alpha=1,x=0,y=0){
  c.save();
  c.translate(x,y);
  c.strokeStyle=color;
  c.lineWidth=size;
  c.globalAlpha=alpha;
  c.stroke(path);
  c.restore();
}

function enamel(c,shape,paths,random){
  // A narrow turned edge, with the cool reflected sky along the top.
  const base=c.createLinearGradient(180,80,380,730);
  for(const [position,color] of [[0,'#675770'],[.19,'#503d4c'],[.48,'#403345'],[.69,'#514050'],[1,'#44405b']])
    base.addColorStop(position,color);
  c.save();
  c.translate(5,7);
  c.fillStyle='#29243b';
  c.fill(shape);
  ink(c,shape,'#302d49',14);
  c.restore();
  c.fillStyle=base;
  c.fill(shape);
  ink(c,shape,base,12);
  c.save();
  c.clip(shape);
  wash(c,763,126,350,232,'#41416c94');
  wash(c,104,375,224,388,'#ab627945',-.25);
  wash(c,450,604,430,210,'#f4a17e46');
  wash(c,436,300,485,240,'#26264181',-.18);
  // Broken washes and fine dry marks keep the metal in the same register
  // as the painted balconies. The seed is stable across both journeys.
  for(let i=0;i<170;i++){
    const color=random()>.5?'#deb09512':'#25265c20';
    wash(c,random()*948,random()*825,21+random()*106,11+random()*46,color,-random()*.8);
  }
  for(let i=0;i<3400;i++){
    const x=random()*948,y=random()*825,dy=1+random()**3*47;
    c.strokeStyle=random()>.56?'#22203917':'#ffd7b912';
    c.lineWidth=.5+random()**3*7;
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(x+dy*(random()*.42-.15),y-dy);
    c.stroke();
  }
  c.restore();
  for(const [i,path] of paths.entries()){
    const d=[5.4,8.2,5.1][i];
    ink(c,path,'#252135',d+4,.53,1.8,3.5);
    ink(c,path,['#9990a6','#729092','#9e7879'][i],d+1,.69);
    ink(c,path,'#eee1ed',d*.37,.43,-.5,-.8);
  }
}

// Cast into the image from outside the canvas. This deposits only soft light,
// without a second hard outline. No CSS blur on SVG <use> is required.
function bloom(c,path,color,radius,weight,alpha){
  c.save();
  c.translate(-width,0);
  c.shadowOffsetX=width;
  c.shadowBlur=radius;
  c.shadowColor=color;
  c.lineWidth=weight;
  c.strokeStyle='#fff';
  c.globalAlpha=alpha;
  c.stroke(path);
  c.restore();
}

function lights(c,[body,english,chinese]){
  wash(c,350,313,469,251,'#75eaca43',-.18);
  wash(c,913,207,170,132,'#ffdc9959',.3);
  wash(c,106,275,200,307,'#f3b5b735',.19);
  wash(c,503,443,305,152,'#ff683b4b',-.08);
  wash(c,784,144,260,186,'#ffbda338');
  wash(c,186,168,291,120,'#ee9eab24',-.18);
  const white=c.createLinearGradient(374,68,529,785);
  white.addColorStop(0,'#fff9ec');
  white.addColorStop(.39,'#fff1d9');
  white.addColorStop(.65,'#fff7e8');
  white.addColorStop(1,'#ffdfc1');
  for(const [path,diameter,outer,inner,core] of [
    [body,5.3,'#ffc18e','#ffdaab',white],
    [english,7.7,'#30efaf','#6fff93','#ccffb7'],
    [chinese,4.8,'#ff4824','#ff6034','#ffcf83']
  ]){
    bloom(c,path,outer,87,46,.30);
    bloom(c,path,outer,34,19,.49);
    bloom(c,path,inner,14,diameter*1.7,.74);
    bloom(c,path,inner,5.6,diameter*1.15,.85);
    ink(c,path,core,diameter,.90);
    ink(c,path,'#fffce8',diameter*.42,.57,-.25,-.4);
  }
  // Keep the unlit centre of the eye legible even at bus-window scale.
  wash(c,823,141,38,29,'#96e4ff55');
  wash(c,823,141,7,8,'#212440ff');
  wash(c,417,464,100,44,'#ffb25645');
  wash(c,249,233,81,66,'#eeffcf3d');
}

// Fine paint tooth in the opaque plate, more visible speckling out in the
// penumbra. Scatter alpha as well as pigment to avoid rectangular edges.
function grain(c,random,lit){
  const pixels=c.getImageData(0,0,width,height),rgba=pixels.data;
  for(let i=0;i<rgba.length;i+=4){
    const a=rgba[i+3];
    if(!a)continue;
    const noise=random()+random()-1;
    const v=noise*(lit?10:15);
    rgba[i]+=v;
    rgba[i+1]+=v*.91;
    rgba[i+2]+=v*1.18;
    if(a<250)rgba[i+3]+=noise*Math.min(a,255-a)*(lit ? .29 : .32);
  }
  c.putImageData(pixels,0,0);
}

export function paintSign(svg){
  const silhouette=new Path2D(svg.querySelector('defs > path').getAttribute('d'));
  const paths=Array.from(svg.querySelectorAll('defs > g'),tubing);
  let seed=5816;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const plate=surface(),light=surface();
  enamel(plate,silhouette,paths,random);
  lights(light,paths);
  grain(plate,random,false);
  grain(light,random,true);
  return [plate.canvas,light.canvas];
}

export function hangPaintedSign(host,paint){
  const mount=document.createElement('div');
  mount.className='finished-sign painted-sign';
  mount.setAttribute('aria-hidden','true');
  mount.style.setProperty('--spill-x',100*padding/artWidth+'%');
  mount.style.setProperty('--spill-y',100*padding/artHeight+'%');
  const resolution=host.closest('.route-view') ? .65 : 1;
  paint.forEach((layer,index)=>{
    let output=layer;
    if(layer.parentNode || resolution<1){
      output=document.createElement('canvas');
      output.width=Math.round(width*resolution);
      output.height=Math.round(height*resolution);
      output.getContext('2d').drawImage(layer,0,0,output.width,output.height);
    }
    output.className=index?'sign-current':'sign-board';
    mount.append(output);
  });
  host.replaceChildren(mount);
}
