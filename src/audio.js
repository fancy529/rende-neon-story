// The external player is created only during the reader's sound-button click.
// The workshop and bus have their own local soundscape, independent of Apple Music.
function mountPlayer(onClose){
  const dock=document.createElement('aside');
  dock.className='music-dock';
  dock.setAttribute('aria-label','Apple Music 播放器');
  dock.innerHTML=`<div class="music-grip"><span title="按住拖动播放器">⠿　Hong Kong</span>
      <button type="button" class="music-fold" aria-expanded="true" aria-controls="apple-player">收起</button>
      <button type="button" class="music-stop" title="关闭播放器，保留工序和车窗音效">只留音效</button></div>
    <div id="apple-player">
    <iframe title="Apple Music · The Weeknd · Hong Kong (feat. 王菲季候風)" height="175"
      allow="autoplay; encrypted-media" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
      referrerpolicy="strict-origin-when-cross-origin" src="https://embed.music.apple.com/cn/album/hong-kong-feat-%E7%8E%8B%E8%8F%B2%E5%AD%A3%E5%80%99%E9%A2%A8/6829122413?i=6829122414&amp;theme=dark"></iframe>
    <a href="https://music.apple.com/cn/album/6829122413?i=6829122414" target="_blank" rel="noopener noreferrer">在 Apple Music 打开《Hong Kong》 ↗</a></div>`;
  dock.querySelector('.music-stop').onclick=onClose;
  const fold=dock.querySelector('.music-fold');
  fold.onclick=()=>{
    // Keep the original frame mounted so folding it doesn't restart playback.
    const folded=dock.classList.toggle('folded');
    fold.setAttribute('aria-expanded',String(!folded));
    fold.textContent=folded?'展开':'收起';
    dock.querySelector('#apple-player').inert=folded;
    fit();
  };
  const grip=dock.querySelector('.music-grip');
  let start;
  const place=(x,y)=>{
    dock.style.left=Math.max(0,Math.min(innerWidth-dock.offsetWidth,x))+'px';
    dock.style.top=Math.max(0,Math.min(innerHeight-dock.offsetHeight,y))+'px';
  };
  grip.onpointerdown=e=>{
    if(e.button!==0||e.target.closest('button'))return;
    start={x:e.clientX-dock.offsetLeft,y:e.clientY-dock.offsetTop};
    grip.setPointerCapture(e.pointerId);
  };
  grip.onpointermove=e=>{
    if(start&&grip.hasPointerCapture(e.pointerId))place(e.clientX-start.x,e.clientY-start.y);
  };
  grip.onlostpointercapture=()=>{start=null};
  const fit=()=>place(dock.offsetLeft,dock.offsetTop);
  document.getElementById('app').append(dock);
  fit();
  addEventListener('resize',fit);
  return ()=>{removeEventListener('resize',fit);dock.remove()};
}

export class AudioController {
  enabled=false;
  scene=0;
  ride=null;
  lastTool=-1;
  lastPulse=-1;

  toggle(){
    this.enabled=!this.enabled;
    if(!this.enabled){
      this.closeSong?.();
      this.closeSong=null;
      if(this.master)this.master.gain.setTargetAtTime(0,this.context.currentTime,.015);
      this.setBus(this.ride);
      navigator.vibrate?.(0);
      return false;
    }
    this.closeSong=mountPlayer(()=>{
      this.closeSong?.();
      this.closeSong=null;
      document.querySelector('#sound span').textContent='仅音效';
    });
    try {
      if(!this.master)this.setup();
      this.context.resume().catch(()=>{});
      this.master.gain.setTargetAtTime(.42,this.context.currentTime,.04);
      this.setScene(this.scene);
      this.setBus(this.ride);
      this.tone(620,880,.1,.07);
    }catch{ /* The song can still play on browsers without Web Audio. */ }
    return true;
  }

  setup(){
    const Context=window.AudioContext||window.webkitAudioContext;
    const c=this.context=new Context();
    this.master=c.createGain();
    this.master.gain.value=0;
    this.master.connect(c.destination);
    this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);
    const data=this.noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    this.wind=this.rumble(400);
    this.road=this.rumble(125);
    this.engine=c.createOscillator();
    this.engine.type='triangle';
    this.motor=c.createGain();
    this.motor.gain.value=0;
    this.engine.connect(this.motor).connect(this.master);
    this.engine.start();
  }

  rumble(hz){
    const c=this.context,noise=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
    noise.buffer=this.noise;noise.loop=true;
    filter.type='lowpass';filter.frequency.value=hz;
    gain.gain.value=0;
    noise.connect(filter).connect(gain).connect(this.master);
    noise.start();
    return {gain:gain.gain,hz:filter.frequency};
  }

  setScene(scene){
    this.scene=scene;
    if(!this.wind)return;
    const t=this.context.currentTime;
    this.wind.hz.setTargetAtTime([510,110,280,420,650,145][scene]??290,t,.5);
    this.wind.gain.setTargetAtTime(scene===4 ? .31 : scene===1||scene===5 ? .06 : .14,t,.5);
  }

  setBus(ride){
    const previous=this.ride;
    this.ride=ride;
    if(!this.motor||!previous&&!ride)return;
    const time=this.context.currentTime;
    if(!ride||!this.enabled){
      this.road.gain.setTargetAtTime(0,time,.14);
      this.motor.gain.setTargetAtTime(0,time,.14);
      return;
    }
    const {distance:d,later}=ride;
    const speed=later ? .83+.15*Math.sin(d*9) : Math.min(1,Math.max(0,(.51-d)*6));
    this.engine.frequency.setTargetAtTime(57+41*speed+Math.sin(d*35)*2,time,.16);
    this.motor.gain.setTargetAtTime(.043+.046*speed,time,.25);
    this.road.gain.setTargetAtTime(.18+.43*speed,time,.22);
    this.road.hz.setTargetAtTime(110+speed*270,time,.18);
    if(!previous||previous.later!==later)return;
    if(previous.distance<.42&&d>=.42&&!later)this.rustle(1250,.76,.22);
    if(Math.floor(previous.distance*12)<Math.floor(d*12))this.tone(117,46,.14,.075);
  }

  // Short envelopes keep repeated strokes and individual tool sounds separate.
  play(source,output,seconds,level,delay){
    const c=this.context,t=c.currentTime+delay,amp=c.createGain();
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.linearRampToValueAtTime(level,t+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    output.connect(amp).connect(this.master);
    source.start(t);source.stop(t+seconds);
  }
  tone(hz,end,seconds,level,delay=0){
    const c=this.context,osc=c.createOscillator(),t=c.currentTime+delay;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+seconds);
    this.play(osc,osc,seconds,level,delay);
  }
  rustle(hz,seconds,level,delay=0){
    const c=this.context,source=c.createBufferSource(),band=c.createBiquadFilter();
    source.buffer=this.noise;
    source.playbackRate.value=.87+Math.random()*.25;
    band.type='bandpass';band.frequency.value=hz;band.Q.value=.85;
    source.connect(band);
    this.play(source,band,seconds,level,delay);
  }
  tool(kind,progress){
    if(!this.enabled||!this.master)return;
    const t=this.context.currentTime;
    if(t-this.lastTool<.065)return;
    this.lastTool=t;
    if(t-this.lastPulse>.23){
      navigator.vibrate?.(7);
      this.lastPulse=t;
    }
    if(kind==='pencil')this.rustle(2900+Math.random()*950,.13,.16);
    if(kind==='torch'){this.rustle(790,.34,.29);this.rustle(3500,.24,.055)}
    if(kind==='bend')this.tone(680-progress*270,640-progress*270,.25,.041);
    if(kind==='seal')this.rustle(930,.18,.18);
    if(kind==='pump')this.rustle(900-progress*570,.32,.32);
    if(kind==='fill')this.rustle(2200+progress*1300,.3,.16);
  }
  cue(kind){
    if(!this.enabled)return;
    navigator.vibrate?.(kind==='bell'?[25,50,30]:kind==='power'?[12,28,21]:18);
    if(!this.master)return;
    switch(kind){
      case 'bell':this.tone(938,938,.68,.21);this.tone(784,784,1,.21,.19);break;
      case 'power':this.rustle(1280,.09,.43);this.tone(123,61,.81,.19,.04);break;
      case 'paper':this.rustle(1800,.3,.16);break;
      case 'heated':this.rustle(510,.6,.42);break;
      case 'seal':this.tone(550,210,.17,.22);this.rustle(1510,.1,.27);break;
      case 'vacuum':this.tone(225,74,.32,.22);this.rustle(530,.25,.33);break;
      case 'fill':this.rustle(3400,.63,.17);this.tone(410,320,.09,.13,.15);break;
      case 'glass':this.tone(1320,1290,.34,.14);this.tone(2070,2020,.27,.055,.02);break;
    }
  }
}
