// Links are public reading references. A photograph only appears after its
// separate display permission is recorded and a local, unaltered file supplied.
// Time describes the event, not an inferred exposure date.
export const archiveRecords=[
  {
    title:'街头的牛形招牌',time:'2015 年拆卸前',place:'西营盘 · 皇后大道西 204–206 号',
    description:'森美餐厅门外，牛形招牌悬在皇后大道西上方。',
    photographer:'K. Y. Cheng',copyright:'照片版权归原权利人所有',source:'南华早报 · 街头照片',
    url:'https://www.scmp.com/culture/arts-entertainment/article/2054165/hong-kong-photographer-records-old-shops-falling-prey',
    image:null,permission:null
  },
  {
    title:'招牌拆卸现场',time:'2015 年',place:'西营盘 · 森美餐厅',
    description:'周丽珊记录了牛形招牌从街头卸下的过程。',
    photographer:'周丽珊',copyright:'© Sammy’s Kitchen Ltd.（原图注）',source:'M+ 杂志 · 拆卸记录',
    url:'https://www.mplus.org.hk/sc/magazine/collecting-neon-signs-from-hong-kongs-streets/',
    image:null,permission:null
  },
  {
    title:'M+ 馆藏实物',time:'2021 年起展出',place:'西九文化区 · M+ 修复保管中心展厅',
    description:'森美餐厅霓虹招牌，约 1978 年制。馆藏编号 2015.304。',
    credit:'图片',photographer:'© M+，香港',copyright:'作品 © 森美餐厅',source:'M+ 馆藏 · 实物与展出资料',
    url:'https://www.mplus.org.hk/sc/collection/objects/neon-sign-sammys-kitchen-204-206-queens-road-west-sai-ying-pun-hong-kong-2015304/',
    image:null,permission:null
  }
];

const cleared=r=>r.permission==='public-display' && r.image?.startsWith('./assets/');
export function historicalSection(){
  return `<section id="history" aria-labelledby="history-heading" hidden>
    <div class="history-inner">
      <h2 id="history-heading">皇后大道西的那头牛</h2>
      <div class="records">${archiveRecords.map((r,i)=>`<figure class="record">
        ${cleared(r)?`<img loading="lazy" src="${r.image}" alt="${r.description}">`:''}
        <figcaption>
          <span class="record-number">0${i+1}</span>
          <div><h3>${r.title}</h3>
          <p>${r.time}　${r.place}</p>
          ${cleared(r)?`<p>${r.description}</p>`:''}
          <small>${r.credit||"摄影"}　${r.photographer}　<span>${r.copyright}</span></small></div>
          <a href="${r.url}" rel="noopener noreferrer" target="_blank">${r.source} <span aria-hidden="true">↗</span></a>
        </figcaption>
      </figure>`).join('')}</div>
    </div>
  </section>`;
}

// Match the drawing to a permitted street photo, without transforming the photo.
// If there is no cleared file, keep the original museum framing.
export function museumTransition(scene,t,still){
  const image=document.querySelector('#history .record:first-child img');
  const model=scene.querySelector('.museum-object .landmark');
  const frame=scene.firstElementChild;
  const move=still?0:Math.min(1,Math.max(0,(t-.14)/.62));
  if(image?.naturalWidth){
    const anchor=archiveRecords[0].subject||{x:.5,y:.5,width:.64};
    const w=image.clientWidth, h=w*image.naturalHeight/image.naturalWidth;
    const x=image.getBoundingClientRect().left+w*anchor.x-model.offsetLeft;
    const y=frame.offsetHeight/2+h*(anchor.y-.5)-model.offsetTop;
    const k=w*anchor.width/model.offsetWidth;
    model.style.transform=`translate(-50%,-50%) translate(${x*move}px,${y*move}px) scale(${1+(k-1)*move})`;
  }
}
