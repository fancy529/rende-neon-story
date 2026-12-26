// Keep each working surface square in screen units. The inlet and outlet
// fractions are shared between adjacent sheets so joints survive rotation.
export const upright = matchMedia('(max-aspect-ratio: 1/1)');
export function fitWorkshop(board, i, original) {
  const w=board.clientWidth, h=board.clientHeight;
  if(!w || !h) return;
  const svg=board.querySelector('.craft-art');
  const ink=(selector,d)=>board.querySelectorAll(selector).forEach(p=>p.setAttribute('d',d));
  const setRoute=d=>ink('.route path,.lit-paint path,.test-light',d);
  const mask=board.querySelector('#discharge-reveal');
  const torch=board.querySelector('.torch');
  if(!upright.matches){
    svg.setAttribute('viewBox','0 0 1366 768');
    svg.setAttribute('preserveAspectRatio','none');
    if(i!==2)setRoute(original);
    else {
      ink('.bend-target',original);
      ink('.bend-join path','M473 699V769');
    }
    if(mask){mask.setAttribute('y',-280);mask.setAttribute('height',1328);}
    if(torch)torch.style.removeProperty('--torch-scale');
    return;
  }
  // Local coordinates of the working point, with room for fingers and copy.
  const [x,width,y,level]=[
    null,[181-.07*923/.83,923/.83,192,.31],
    [181-.07*584,584,545,.62],[230,1100,270,.32],
    [1164-.84909*943/.76,943/.76,448,.6],[320,1020,403,.38]
  ][i];
  const height=width*h/w, top=y-level*height, start=top-2, bottom=top+height+2;
  svg.setAttribute('viewBox',[x,top,width,height].join(' '));
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  if(i===1){
    setRoute('M1104 '+start+'V140Q1104 192 1052 192H233Q181 192 181 244V'+bottom);
    torch.style.setProperty('--torch-scale',Math.min(2.1,height*.26/275));
  }else if(i===2){
    ink('.bend-target','M181 '+start+'V515Q181 545 211 545H443Q473 545 473 575V'+bottom);
    ink('.bend-join path','M473 699V'+bottom);
  }else if(i===3){
    const elbow=top+.21*height;
    setRoute('M857 '+start+'V'+(elbow-32)+'q0 32 -32 32H505q-32 0 -32 32V228Q473 270 515 270H1122Q1164 270 1164 312V'+bottom);
  }else if(i===4){
    mask.setAttribute('y',start-200);mask.setAttribute('height',height+404);
    setRoute('M1164 '+start+'V390Q1164 448 1106 448H279Q221 448 221 506V'+bottom);
  }else{
    setRoute('M411 '+start+'V-30q0 45 45 45h150');
  }
}
