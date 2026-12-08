export const chapters = [
  ['prologue', '序幕', '满街霓虹'],
  ['origin', '第一幕', '一张草图'],
  ['workshop', '第二幕', '霓虹制作工坊'],
  ['lighting', '第三幕', '一块招牌亮起来了'],
  ['city', '第四幕', '一座城市的霓虹'],
  ['epilogue', '第四幕', '再次相遇'],
];

export const sources = {
  object: ["M+ 馆藏 · 森美餐厅霓虹招牌", 'https://www.mplus.org.hk/en/collection/objects/neon-sign-sammys-kitchen-204-206-queens-road-west-sai-ying-pun-hong-kong-2015304/'],
  audio: ['M+ 语音导赏 · 叶凤仪口述', 'https://audioguide.mplus.org.hk/sc/locations/neon-sign-for-sammys-kitchen/'],
  removal: ['M+ 杂志 · 从街头走进博物馆', 'https://www.mplus.org.hk/tc/magazine/collecting-neon-signs-from-hong-kongs-streets/'],
  craft: ['M+ 网上展览 · 探索霓虹', 'https://www.neonsigns.hk/'],
  recollection: ['新华社 · 霓虹灯招牌：点亮昔日“夜香港”', 'https://industry.people.com.cn/n1/2019/0401/c413883-31007534.html'],
  archive: ['M+ 档案 · 南华光管公司档案', 'https://www.mplus.org.hk/en/collection/archives/nam-wah-neon-company-archive-ca13/'],
  conservation: ['M+ 展览 · 修復霓虹', 'https://www.mplus.org.hk/en/exhibitions/conserving-neon-culture/'],
  kai: ['M+ 馆藏 · 雞記蔴雀耍樂', 'https://www.mplus.org.hk/en/collection/objects/neon-sign-kai-kee-mahjong-parlour-yue-man-square-kwun-tong-kowloon-2013238/'],
  tailor: ['M+ 杂志 · 保育及展示香港霓虹招牌', 'https://www.mplus.org.hk/en/magazine/collecting-conserving-exhibiting-neon-signs-mplus-museum-hong-kong/'],
};

export const steps = [
  ['绘制纸样', 'FULL-SCALE PATTERN', '工匠将设计放大成与成品尺寸一致的纸样，规划每一段玻璃管的弯曲与连接。', '霓虹工坊 · 字形与线路规划'],
  ['规划灯管', 'TUBE LAYOUT', '纸上的笔画，开始有了可以制作的路径。', '沿着轮廓，描出灯管路线'],
  ['加热玻璃', 'LOCAL HEATING', '玻璃经过加热逐渐软化。', '霓虹工坊 · 手工玻璃弯管'],
  ['弯管与修整', 'BENDING & SHAPING', '工匠沿着纸样反复弯折、调整，让坚硬的玻璃慢慢形成文字的笔画。', '拖动玻璃管，完成弯折'],
  ['封接电极', 'ELECTRODE SEAL', '弯好的玻璃管还不会发光。工匠封接电极，排除管内空气，再充入适当的低压气体。', '霓虹工坊 · 电极与气体放电'],
  ['抽气与充气', 'VACUUM & FILL', '通电后，气体放电，原本透明的玻璃管开始发光。', '探索灯管内部的发光原理'],
  ['安装与组装', 'MOUNTING', '牛形轮廓、中英文店名，一根根灯管被固定在招牌结构上。', '拖动灯管，完成招牌组装'],
  ['通电测试', 'FIRST LIGHT', '不同的笔画，逐渐组成完整的森美餐厅招牌。', '拨动测试开关，观察三组灯管依次亮起。'],
];

export const notes = {
  design: ['手札01', '设计不只发生在纸上', '一头牛画得像，不代表挂到街上也容易辨认。', '霓虹工匠不仅要制作玻璃管，也需要根据观看距离与材料条件调整设计。', 'object'],
  bend: ['手札02', '玻璃为什么需要吹气？', '玻璃加热弯折时，管身可能收窄或变形。', '工匠需要配合吹气与调整，保持玻璃管的形状。这种判断依赖长期积累的手工经验。', 'recollection'],
  assembly: ['手札03', '招牌背后的双手', '从设计、弯管到金属结构、电气安装，一块大型霓虹招牌往往需要不同工种协作。', '街上的一块灯牌，背后是许多人共同完成的工作。', 'craft'],
};

export const atlas = [
  { name: '森美餐廳', kind: '餐厅', place: '西营盘 · 皇后大道西 204–206 号', date: '约 1978', color: 'mint', source: 'object' },
  { name: '雞記', kind: '娱乐场所', place: '观塘 · 裕民坊', date: '1976', color: 'pink', source: 'kai' },
  { name: '非常好', kind: '裁缝店', place: '油麻地 · 众坊街 71 号', date: '1963 · 早于主线', color: 'amber', source: 'tailor' },
];

export const link = (key, label) => {
  const [title, url] = sources[key];
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label || title}</a>`;
};
