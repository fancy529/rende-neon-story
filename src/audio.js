export class AudioController {
  enabled=false;
  scene=0;
  ride=null;
  lastTool=-1;
  lastPulse=-1;

  constructor(song){
    this.song=song;
    song.volume=.34;
    this.onHide=()=>{if(document.hidden)this.stopTorch()};
    document.addEventListener('visibilitychange',this.onHide);
    window.addEventListener('blur',()=>this.stopTorch());
  }

  playSong(){
    if(!this.enabled)return;
    // Request the file and start playback only inside the reader's gesture.
    if(!this.song.src||this.song.error)this.song.src='./assets/audio/hong-kong.m4a';
    this.song.play().catch(error=>{
      if(this.enabled && error.name!=='AbortError')this.song.dispatchEvent(new Event('playback-error'));
    });
  }

  toggle(){
    this.enabled=!this.enabled;
    if(!this.enabled){
      this.song.pause();
      this.stopTorch();
      if(this.master)this.master.gain.setTargetAtTime(0,this.context.currentTime,.015);
      this.setBus(this.ride);
      navigator.vibrate?.(0);
      return false;
    }
    this.playSong();
    try {
      if(!this.master)this.setup();
      this.context.resume().catch(()=>{});
      this.master.gain.setTargetAtTime(.42,this.context.currentTime,.04);
      this.setScene(this.scene);
      this.setBus(this.ride);
    }catch{ /* Native music playback works without Web Audio. */ }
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
    if(scene!==2)this.stopTorch();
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

  // A gas torch is one sustained jet. Let its pressure build on ignition,
  // with low turbulent combustion, midrange roar and a narrow air hiss.
  startTorch(){
    if(!this.enabled||!this.master||this.flame)return;
    const c=this.context,t=c.currentTime;
    const source=c.createBufferSource(),amp=c.createGain();
    source.buffer=this.noise;
    source.loop=true;
    source.playbackRate.value=.96;
    const band=(hz,q,amount)=>{
      const filter=c.createBiquadFilter(),gain=c.createGain();
      filter.type='bandpass';
      filter.frequency.value=hz;
      filter.Q.value=q;
      gain.gain.value=amount;
      source.connect(filter).connect(gain).connect(amp);
      return filter;
    };
    band(192,.79,.91);
    const jet=band(710,.84,.52);
    band(3410,.72,.18);
    // Irregular pressure fluctuations stay audible when the hand is still.
    const turbulence=c.createBiquadFilter(),flutter=c.createGain();
    turbulence.type='lowpass';
    turbulence.frequency.value=19;
    flutter.gain.value=5.2;
    source.connect(turbulence).connect(flutter).connect(amp.gain);
    amp.gain.value=.77;
    const envelope=c.createGain();
    envelope.gain.setValueAtTime(0,t);
    envelope.gain.linearRampToValueAtTime(1.08,t+.058);
    envelope.gain.setTargetAtTime(.72,t+.062,.10);
    amp.connect(envelope).connect(this.master);
    source.onended=()=>{amp.disconnect();flutter.disconnect();envelope.disconnect()};
    source.start(t,Math.random()*2);
    this.flame={source,envelope,jet,last:t};
    this.rustle(380,.24,.38);
    this.rustle(3100,.065,.27);
  }

  sweepTorch(x){
    if(!this.flame)return;
    const flame=this.flame,t=this.context.currentTime;
    const speed=Math.min(1,Math.abs(x-(flame.x??x))/Math.max(.015,t-flame.last)/680);
    flame.last=t;
    flame.x=x;
    const heat=Math.max(0,Math.min(1,(790-x)/420));
    flame.jet.frequency.setTargetAtTime(610+170*heat+245*speed,t,.065);
    flame.source.playbackRate.setTargetAtTime(.92+.13*heat+.09*speed,t,.08);
  }

  stopTorch(){
    if(!this.flame)return;
    const {source,envelope}=this.flame;
    const t=this.context.currentTime;
    const gain=envelope.gain;
    const current=gain.value;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(current,t);
    gain.setTargetAtTime(0,t,.052);
    source.playbackRate.setTargetAtTime(.52,t,.073);
    source.stop(t+.33);
    this.flame=null;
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
      case 'heated':break; // The torch release already supplies the sound.
      case 'seal':this.tone(550,210,.17,.22);this.rustle(1510,.1,.27);break;
      case 'vacuum':this.tone(225,74,.32,.22);this.rustle(530,.25,.33);break;
      case 'fill':this.rustle(3400,.63,.17);this.tone(410,320,.09,.13,.15);break;
      case 'glass':this.tone(1320,1290,.34,.14);this.tone(2070,2020,.27,.055,.02);break;
    }
  }
}
