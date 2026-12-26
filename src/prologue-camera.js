// Reproject the three illustrated views onto water, pavement, facades and quay walls.
// All depths and camera positions below share the same metre scale.
const vertexSource = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0., 1.); }
`;

const fragmentSource = `
precision highp float;
uniform sampler2D harbour, quay, street, signAtlas;
// xy = centre in the reference painting, z = mounting distance, w = tile width.
uniform vec4 signPlacements[8];
uniform vec2 resolution;
uniform float progress, walk, focus;
const vec2 focal = vec2(.82, 1.458);
const vec3 harbourEye = vec3(-13., 11., 0.);
const vec3 quayEye = vec3(0., 2.15, 121.);
const vec3 streetEye = vec3(.4, 1.75, 160.);
const vec2 harbourHorizon = vec2(.52, .58);
const vec2 quayHorizon = vec2(.498, .744);
const vec2 streetHorizon = vec2(.522, .79);

vec2 projectPoint(vec3 point, vec3 eye, vec2 horizon) {
  return clamp(horizon + focal * (point.xy-eye.xy) * vec2(1.,-1.)
    / max(.01, point.z-eye.z), .0003, .9997);
}

// Return the nearest visible surface. The finite floor and side walls stop at
// the bridge, so its opening reveals a real continuation of the same sightline.
vec3 roomHit(vec3 eye, vec3 ray, float entry, float back, vec2 sides) {
  float distance = back-eye.z;
  float nearLimit = max(.001, entry-eye.z);
  if (ray.y < -.0001) {
    float ground = -eye.y/ray.y;
    if (ground > nearLimit) distance = min(distance, ground);
  }
  if (abs(ray.x) > .0001) {
    float wall = ((ray.x < 0. ? sides.x : sides.y)-eye.x)/ray.x;
    if (wall > nearLimit) distance = min(distance, wall);
  }
  return eye + ray * distance;
}

// A reference painting only describes rays in front of its own lens. From
// farther offshore, sight through its entrance plane before tracing the room.
// This keeps the pavement and vehicles upright while approaching that plane.
void sightThroughEntrance(inout vec3 eye, inout vec3 ray, vec3 reference, float convergence) {
  if (eye.z >= reference.z) return;
  vec3 target = eye + ray * (reference.z + convergence - eye.z);
  float setback = reference.z-eye.z;
  float nearCamera = 1.-smoothstep(0.,7.,setback);
  eye = vec3(mix(reference.xy,eye.xy,nearCamera),reference.z);
  // Keep off-axis rays inside the illustrated field as the view turns in.
  ray = vec3((target.xy-eye.xy)/(convergence+setback),1.);
}

vec3 streetView(vec3 eye, vec3 ray) {
  sightThroughEntrance(eye,ray,streetEye,31.);
  vec3 p = roomHit(eye, ray, 155., 233., vec2(-6.3, 6.8));
  vec3 color = texture2D(street, projectPoint(p, streetEye, streetHorizon)).rgb;
  // Composite the mounting planes back to front inside the very same bridge opening.
  for (int i = 0; i < 8; i++) {
    // Replace just this tile with its matching full-resolution SVG at street level.
    if (i == 0 && progress >= 1.) continue;
    vec4 sign = signPlacements[i];
    float planeZ = streetEye.z + sign.z;
    if (planeZ <= eye.z || planeZ > p.z) continue;
    vec3 hit = eye + ray * (planeZ - eye.z);
    vec2 uv = streetHorizon + focal * (hit.xy - streetEye.xy) * vec2(1., -1.) / sign.z;
    vec2 tile = .5 + (uv - sign.xy) / (sign.w * vec2(1., 16./9.));
    if (min(tile.x,tile.y) <= .001 || max(tile.x,tile.y) >= .999) continue;
    vec2 cell = vec2(mod(float(i),3.), floor(float(i)/3.));
    vec4 ink = texture2D(signAtlas,(cell+tile)/3.);
    color = color * (1.-ink.a) + ink.rgb;
  }
  return color;
}

vec3 bridgeView(vec3 eye, vec3 ray) {
  if (eye.z >= 155.) return streetView(eye, ray);
  sightThroughEntrance(eye,ray,quayEye,52.);
  vec3 p = roomHit(eye, ray, 127., 155., vec2(-10.8, 11.1));
  vec3 color = texture2D(quay, projectPoint(p, quayEye, quayHorizon)).rgb;
  if (p.z < 154.98) return color;
  // The diagonal knees and columns frame the aperture under the painted bridge.
  float lintel = 6.93 - max(0., abs(p.x)-7.5)*.78;
  float clearance = min(9.2-abs(p.x), lintel-p.y);
  float opening = smoothstep(.03, .76, clearance);
  if (opening > 0.) color = mix(color, streetView(eye,ray), opening);
  return color;
}

vec3 harbourView(vec3 eye, vec3 ray) {
  if (eye.z >= 127.) return bridgeView(eye,ray);
  vec3 p = roomHit(eye, ray, 0., 127., vec2(-1200.,1200.));
  vec2 uv = projectPoint(p, harbourEye, harbourHorizon);
  vec3 front = texture2D(harbour, uv).rgb;
  if (p.z < 126.98) return front;
  // A low, uneven roofline separates the quay from the more distant towers.
  float roof = .649 + .008*sin(uv.x*83.) + .003*sin(uv.x*266.);
  vec3 distant = texture2D(harbour,
    projectPoint(eye+ray*(246.-eye.z), harbourEye, harbourHorizon)).rgb;
  front = mix(distant, front, smoothstep(roof-.023,roof+.017,uv.y));
  // A narrow lane sits behind the low warehouses to the right of the towers.
  // Its near corner obscures the bridge until the camera clears the quay.
  float distanceToShore = 127.-eye.z;
  float roofHeight = 4.85 + .38*smoothstep(-3.,1.,p.x);
  float jamb = min(p.x+3.25,4.1-p.x);
  float edge = min(jamb,roofHeight-p.y);
  float rim = mix(.18,1.05,smoothstep(3.,48.,distanceToShore));
  float entry = smoothstep(-rim,rim,edge);
  float detail = 1.-smoothstep(13.,48.,distanceToShore);
  if (entry*detail > 0.) {
    vec3 lane = bridgeView(eye,ray);
    // Distant street lights merge into the amber light already on the waterfront.
    vec3 haze = mix(front,vec3(.71,.51,.34),.22);
    lane = mix(haze,lane,detail);
    front = mix(front,lane,entry*detail);
  }
  return front;
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x/resolution.x, 1.-gl_FragCoord.y/resolution.y);
  float crop = (resolution.x/resolution.y)/(16./9.);
  uv = (uv-.5)*vec2(min(1.,crop),min(1.,1./crop))+.5;
  float z = 160.*mix(progress,smoothstep(0.,1.,progress),.85);
  float landing = smoothstep(45.,127.,z);
  float streetLevel = smoothstep(127.,160.,z);
  float approachX = mix(harbourEye.x,-7.8,smoothstep(0.,84.,z));
  approachX = mix(approachX,0.,smoothstep(83.,126.,z));
  vec3 eye = vec3(approachX+.4*streetLevel,
    mix(11.,2.15,landing)-.4*streetLevel,z);
  vec2 horizon = mix(mix(harbourHorizon,quayHorizon,landing),streetHorizon,streetLevel);
  vec3 ray = vec3((uv-horizon)*vec2(1.,-1.)/focal,1.);
  eye.z += walk;
  eye.x += walk*.085;
  ray.x += walk*.010;
  ray.y += walk*.006;
  vec3 scene = harbourView(eye,ray);
  float luminance = dot(scene,vec3(.25,.62,.13));
  scene = mix(scene,vec3(.033,.028,.055)+luminance*vec3(.11,.09,.15),focus);
  gl_FragColor = vec4(scene,1.);
}
`;

function makeCameraRenderer(canvas, images, placements) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  images.forEach((image, index) => {
    gl.activeTexture(gl.TEXTURE0+index);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    const isAtlas = index === 3;
    const format = isAtlas ? gl.RGBA : gl.RGB;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, isAtlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, image);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, ['harbour','quay','street','signAtlas'][index]),index);
  });
  if (gl.getError() !== gl.NO_ERROR) throw new Error('Camera texture upload failed');
  gl.uniform4fv(gl.getUniformLocation(program,'signPlacements[0]'),placements);
  const size = gl.getUniformLocation(program,'resolution');
  const progress = gl.getUniformLocation(program,'progress');
  const walk = gl.getUniformLocation(program,'walk');
  const focus = gl.getUniformLocation(program,'focus');
  return (p, distance, dim, width, height) => {
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0,0,width,height);
    }
    gl.uniform2f(size,width,height);
    gl.uniform1f(progress,p);
    gl.uniform1f(walk,distance);
    gl.uniform1f(focus,dim);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}

function setupScrollCue(button) {
  let timeout;
  const dismiss = () => {
    clearTimeout(timeout);
    button.classList.remove('show-hint');
    window.removeEventListener('scroll', dismiss);
  };
  const show = () => {
    clearTimeout(timeout);
    button.classList.add('show-hint');
    window.addEventListener('scroll', dismiss, { passive: true });
  };
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') show();
  });
  button.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') dismiss();
  });
  button.addEventListener('focus', show);
  button.addEventListener('blur', dismiss);
  button.addEventListener('click', () => {
    show();
    timeout = setTimeout(dismiss, 2400);
  });
}

export async function startPrologueCamera() {
  const track = document.querySelector('.lp-approach');
  if (!track) return;
  const pin = track.querySelector('.lp-camera-pin');
  const shots = [...pin.querySelectorAll('.lp-shot')];
  const [first, second, third, fourth] = shots;
  setupScrollCue(first.querySelector('.lp-scroll-cue'));
  const signs = [...pin.querySelectorAll('.lp-passing-sign')];
  const placements = new Float32Array(signs.flatMap(sign => {
    const {width,height} = sign.viewBox.baseVal;
    const {x,y,depth,size} = sign.dataset;
    return [Number(x),Number(y),Number(depth),Number(size)*3.8*Math.max(width,height)/width];
  }));
  const cow = third.querySelector('.lp-sammy');
  const sheet = fourth.querySelector('.lp-paper');
  const neon = cow.querySelector('svg');
  const pencil = document.createElementNS(neon.namespaceURI,'g');
  pencil.setAttribute('class','lp-pencil-lines');
  for (const line of fourth.querySelectorAll('.lp-cow-line')) {
    pencil.append(line.cloneNode(true));
  }
  const construction = pencil.firstElementChild.cloneNode(true);
  construction.setAttribute('transform','translate(-2.2 1.7) rotate(-.2 400 450)');
  construction.style.cssText = 'stroke-width:1;opacity:.4;stroke-dasharray:45 6 17 2 84 12';
  pencil.prepend(construction);
  const glass = [...neon.children];
  const anchors = shots.slice(1).map(shot => {
    const marker = document.createElement('span');
    marker.className = 'lp-arrival-anchor';
    return {shot,marker,id:shot.id};
  });
  const ease = (a,b,value) => {
    const t = Math.max(0,Math.min(1,(value-a)/(b-a)));
    return t*t*(3-2*t);
  };
  const images = [first.querySelector('img'), pin.querySelector('.lp-quay-source'), second.querySelector('img'), pin.querySelector('.lp-sign-atlas')];
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.className = 'lp-camera-frame';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  track.classList.toggle('camera-pending',!motion.matches);
  let render, active = false, frame = 0, last = -1, lastExit = -1;

  let focusAt=null, holding=false;
  function draw() {
    frame = 0;
    if (!active) return;
    const width = pin.clientWidth, height = pin.clientHeight;
    const travel = track.offsetHeight-height;
    const distance = -track.getBoundingClientRect().top;
    const p = Math.max(0,Math.min(1,distance/Math.max(1,travel)));
    const exit = Math.max(0,Math.min(1,(distance-travel)/height));
    const ratio = Math.min(devicePixelRatio,2,2200/Math.max(width,height));
    const portrait=width<=height;
    const lensHeight=canvas.clientHeight || height;
    const w = Math.round(width*ratio), h = Math.round(lensHeight*ratio);
    if (!holding && p === last && exit === lastExit && canvas.width === w && canvas.height === h) return;
    last = p;
    lastExit = exit;
    const travelUnits = p*750;
    const harbour = Math.min(1,travelUnits/350);
    const scrollQ = Math.max(0,(travelUnits-350)/400);
    if(scrollQ<.54 || scrollQ>=.84)focusAt=null;
    else if(focusAt===null)focusAt=performance.now();
    let q=scrollQ;
    holding=false;
    if(focusAt!==null && scrollQ>.58 && !exit){
      const elapsed=performance.now()-focusAt;
      q=.58+(scrollQ-.58)*ease(1000,1550,elapsed);
      if(elapsed<1550){holding=true;requestDraw();}
    }
    const walk = 21*ease(0,.53,q);
    const dim = ease(.16,.54,q);
    const paper = ease(.61,.91,q);
    if(q<.92)render(Math.min(1,harbour/.94),walk,dim,w,h);

    // Same camera projection as streetView, including portrait cropping.
    // The bridge occludes the distant sign naturally until the SVG takes over.
    const [cx,cy,depth,span]=placements;
    const scaleX=Math.max(width,lensHeight*16/9), scaleY=scaleX*9/16;
    const turn=ease(.03,.5,q), close=ease(.09,.56,q), settle=ease(.78,.97,q);
    const z=Math.min(walk,5);
    const u=.522+((cx-.522)*depth-.82*.085*z)/(depth-z)-.82*.010*z;
    const v=.79+((cy-.79)*depth)/(depth-z)+1.458*.006*z;
    const base=scaleX*span/3.8*depth/(depth-z);
    const compact=height<=620 && width>height;
    const closeSize=base+(Math.min(width*.83,height*(compact ? .62 : .79))-base)*close;
    const draftSize=compact?Math.min(width*.39,height*.63):Math.min(width*.76,height*.61);
    const size=closeSize+(draftSize-closeSize)*settle;
    cow.style.width=size+'px';
    cow.style.left=width*(.5-(compact ? .23 : 0)*settle)+scaleX*(u-.5)*(1-turn)+'px';
    cow.style.top=height*(.41+(compact ? .08 : -.01)*settle)+(height*(portrait ? .05 : .09)+scaleY*(v-.5))*(1-turn)+'px';
    cow.style.opacity=harbour>=.94?1:0;
    cow.style.transform='translate(-50%,-50%)';
    cow.style.setProperty('--cow-stroke',(10-4.4*close)+'px');
    const ink = ease(.67,.86,q);
    for (const part of glass) {
      const isType = part.classList.contains('lp-cow-type');
      const isBoard = part.classList.contains('lp-cow-board');
      if (part.classList.contains('lp-cow-bracket')) part.style.opacity = 1-ease(.14,.37,q);
      else if (isBoard) part.style.opacity = .88*(1-ease(.61,.76,q));
      else part.style.opacity = isType ? 1-ease(.62,.77,q) : 1-ease(.73,.91,q);
    }
    pencil.style.opacity = ease(.62,.77,q);
    pencil.style.clipPath = `inset(0 0 ${(1-ink)*100}% 0)`;
    sheet.style.opacity = paper;
    document.body.classList.toggle('prologue-paper',paper>.57);
    // Paper and ink leave in the same native scroll layer.
    canvas.style.visibility = q>=.92 ? 'hidden' : '';
    const opacity = [1-ease(0,.13,harbour),
      ease(.81,.94,harbour)*(1-ease(.04,.20,q)),
      ease(.36,.52,q)*(1-ease(.57,.70,q)),ease(.85,.97,q)*(1-ease(0,.23,exit))];
    shots.forEach((shot,i) => {
      shot.style.opacity = opacity[i];
      shot.inert = opacity[i]<.08;
    });
  }
  function requestDraw() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  function configure() {
    const enabled = Boolean(render) && !motion.matches;
    if (enabled === active && !track.classList.contains('camera-pending')) return;
    const origin=document.getElementById('origin');
    const previousTop=origin?.getBoundingClientRect().top;
    const preserveReading=previousTop<innerHeight && scrollY>0;
    const linkedShot=anchors.find(({id,shot})=>location.hash==='#'+id && Math.abs(shot.getBoundingClientRect().top)<2);
    active = enabled;
    last = -1;
    if (active) {
      anchors.forEach(({shot,marker,id},i) => {
        shot.removeAttribute('id');
        marker.id = id;
        marker.style.top = [350,566,750][i]+'svh';
        track.append(marker);
      });
      pin.prepend(canvas);
      canvas.after(sheet,cow);
      neon.append(pencil);
    } else {
      canvas.remove();
      pin.style.removeProperty('mask-image');
      anchors.forEach(({shot,marker,id}) => { marker.remove(); shot.id = id; });
      third.querySelector('.lp-object-field').after(cow);
      fourth.prepend(sheet);
      pencil.remove();
      for (const part of glass) part.style.removeProperty('opacity');
      cow.removeAttribute('style');
      sheet.removeAttribute('style');
      for (const shot of shots) {
        shot.style.removeProperty('opacity');
        shot.inert = false;
      }
    }
    if(!active)document.body.classList.remove('prologue-paper');
    track.classList.toggle('has-camera',active);
    track.classList.remove('camera-pending');
    if(preserveReading)scrollBy({top:origin.getBoundingClientRect().top-previousTop,behavior:'instant'});
    else if(active && linkedShot)linkedShot.marker.scrollIntoView({behavior:'instant'});
    draw();
  }
  try {
    await Promise.all(images.map(async image => {
      try {
        await image.decode();
      } catch (error) {
        const source=new URL(image.currentSrc || image.src,document.baseURI);
        if (!/^https?:$/.test(source.protocol)) throw error;
        source.searchParams.set('retry','1');
        image.src=source.href;
        await image.decode();
      }
    }));
    render = makeCameraRenderer(canvas,images,placements);
  } catch (error) {
    console.warn('Prologue camera:',error);
  }
  configure();
  addEventListener('scroll',requestDraw,{passive:true});
  addEventListener('resize',requestDraw);
  addEventListener('pageshow',requestDraw);
  motion.addEventListener('change',configure);
  canvas.addEventListener('webglcontextlost',event => {
    event.preventDefault();
    render = null;
    configure();
  });
  canvas.addEventListener('webglcontextrestored',() => {
    render = makeCameraRenderer(canvas,images,placements);
    configure();
  });
}
