// 《吞食三国传》三国杀五势力牌框、勾玉 SVG 及私有立绘渐进替换组件
// 严格遵循 docs/DESIGN.md §5.1 规范：五势力色系、13px 最小字号、无遮挡素雅排印。

export const SGS_FACTION_STYLES = {
  wei: { label: '魏', cls: 'faction-wei', border: '#1D4ED8', tint: '#EFF6FF', sealBg: '#1D4ED8' },
  shu: { label: '蜀', cls: 'faction-shu', border: '#15803D', tint: '#F0FDF4', sealBg: '#15803D' },
  wu:  { label: '吴', cls: 'faction-wu',  border: '#B91C1C', tint: '#FEF2F2', sealBg: '#B91C1C' },
  qun: { label: '群', cls: 'faction-qun', border: '#57534E', tint: '#F5F5F4', sealBg: '#44403C' },
  god: { label: '神', cls: 'faction-god', border: '#B45309', tint: '#FFFBEB', sealBg: '#B45309' }
};

export function getFactionStyle(camp) {
  return SGS_FACTION_STYLES[camp] || SGS_FACTION_STYLES.qun;
}

export function clearFactionClasses(el) {
  if (!el) return;
  el.classList.remove('sgs-framed', 'faction-wei', 'faction-shu', 'faction-wu', 'faction-qun', 'faction-god', 'is-sgs-locked');
}

export function applyFactionClasses(el, camp, locked = false) {
  if (!el) return;
  clearFactionClasses(el);
  const st = getFactionStyle(camp);
  el.classList.add('sgs-framed', st.cls);
  if (locked) el.classList.add('is-sgs-locked');
}

export function renderMagatamasSvg(count, isGod = false, compact = false) {
  const safeCount = Math.max(1, Math.min(6, Number(count) || 4));
  const w = compact ? 11 : 14;
  const h = compact ? 14 : 18;
  const fill = isGod ? '#D97706' : '#15803D';
  const stroke = isGod ? '#92400E' : '#14532D';
  const hi = isGod ? '#FEF08A' : '#86EFAC';
  let items = '';
  for (let i = 0; i < safeCount; i++) {
    items += `<svg class="sgs-magatama-svg" width="${w}" height="${h}" viewBox="0 0 14 18" aria-hidden="true">
      <path d="M7 1.2C3.8 1.2 1.6 3.7 1.6 6.8c0 3.1 2.2 4.7 3.6 6 .7.6.9 1.6.1 2.6-.3.4-.2 1.2.6 1.2 2.9 0 6.5-2.6 6.5-7.8C12.4 4 10.1 1.2 7 1.2z" fill="${fill}" stroke="${stroke}" stroke-width="1"/>
      <circle cx="6.8" cy="5.4" r="1.5" fill="${hi}"/>
    </svg>`;
  }
  return `<span class="sgs-hp-magatamas" aria-label="体力 ${safeCount}">${items}</span>`;
}

export function renderSgsTopBarHtml(sgsData, { compact = false, extraRightHtml = '' } = {}) {
  if (!sgsData) return '';
  const st = getFactionStyle(sgsData.camp);
  const sealText = sgsData.faction || st.label;
  const packText = sgsData.packShort || sgsData.pack || '标';
  const magHtml = renderMagatamasSvg(sgsData.maxHpMagatama, Boolean(sgsData.isGod), compact);
  return `
    <span class="sgs-top-left">
      <span class="sgs-faction-seal${compact ? ' is-compact' : ''}">${sealText}</span>
      ${magHtml}
    </span>
    <span class="sgs-top-right">
      <span class="sgs-pack-badge${compact ? ' is-compact' : ''}">${packText}</span>
      ${extraRightHtml || ''}
    </span>
  `;
}

export function renderSgsSkillChipsHtml(sgsData, maxCount = 2) {
  if (!sgsData || !Array.isArray(sgsData.skills) || sgsData.skills.length === 0) return '';
  return sgsData.skills
    .slice(0, maxCount)
    .map(sk => `<span class="sgs-skill-chip">${sk.name}</span>`)
    .join('');
}

export function renderSgsSkillCardsHtml(sgsData) {
  if (!sgsData || !Array.isArray(sgsData.skills) || sgsData.skills.length === 0) return '';
  return sgsData.skills
    .map(sk => `<div class="sgs-skill-detail-row"><span class="sgs-skill-chip">${sk.name}</span><span class="sgs-skill-desc">${sk.desc}</span></div>`)
    .join('');
}

export function hydrateSgsPortrait(imgEl, heroId, sgsSyncInstance) {
  if (!imgEl || !heroId || !sgsSyncInstance) return;
  imgEl.dataset.sgsPortraitId = heroId;
  imgEl.classList.remove('is-real-portrait');
  if (!sgsSyncInstance.isSynced() || !sgsSyncInstance.isHeroUnlocked(heroId)) return;

  sgsSyncInstance.getPortraitObjectUrl(heroId).then((url) => {
    if (!url || !imgEl.isConnected || imgEl.dataset.sgsPortraitId !== heroId) return;
    imgEl.src = url;
    imgEl.classList.add('is-real-portrait');
  }).catch(() => {});
}
