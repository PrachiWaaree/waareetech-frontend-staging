// Product illustrations from the approved mockup, used when a product has no CMS image.
// kinds: cell, pack, cabinet, container, resi
// Their gradients are defined once by <EssArtDefs/> (rendered in the always-visible
// header): a gradient defined inside a hidden view would not paint anywhere.
export const ESS_ART_DEFS = "<defs><linearGradient id=\"g-cell\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#1FB5AC\"/><stop offset=\"1\" stop-color=\"#006E66\"/></linearGradient><linearGradient id=\"g-white\" x1=\"0\" x2=\"1\"><stop offset=\"0\" stop-color=\"#FFFFFF\"/><stop offset=\"1\" stop-color=\"#DDE4E1\"/></linearGradient></defs>";

function art(kind, mini) {
  const vb = '0 0 260 200';
  if(kind==='cell') return `<svg viewBox="${vb}" aria-hidden="true"><ellipse cx="130" cy="182" rx="80" ry="9" fill="currentColor" opacity=".08"/>
    <path d="M85 40l60-14 38 14v130l-60 14-38-14z" fill="url(#g-cell)"/><path d="M85 40l60-14 38 14-60 14z" fill="#5FD3CB"/><path d="M123 54v130l60-14V40z" fill="#006058" opacity=".55"/>
    <ellipse cx="112" cy="38" rx="8" ry="3.5" fill="#E6ECE9"/><rect x="104" y="33" width="16" height="5" fill="#E6ECE9"/><ellipse cx="112" cy="33" rx="8" ry="3.5" fill="#fff"/><ellipse cx="156" cy="41" rx="8" ry="3.5" fill="#E6ECE9"/><rect x="148" y="36" width="16" height="5" fill="#E6ECE9"/><ellipse cx="156" cy="36" rx="8" ry="3.5" fill="#fff"/>
    ${mini?'':'<text x="104" y="120" font-family="Arial Black,Arial" font-size="15" fill="#fff" transform="rotate(-1 104 120)">WAAREE</text><text x="104" y="138" font-family="Arial" font-size="11" fill="#CFF3EF">LFP</text>'}</svg>`;
  if(kind==='pack') return `<svg viewBox="${vb}" aria-hidden="true"><ellipse cx="130" cy="170" rx="110" ry="10" fill="currentColor" opacity=".08"/>
    <path d="M24 100l150-30 64 24v44l-150 32-64-26z" fill="url(#g-white)" stroke="#B9C6C1"/><path d="M24 100l150-30 64 24-150 30z" fill="#F7FAF9" stroke="#B9C6C1"/>
    <path d="M88 124v46l150-32V94z" fill="#E3EAE7" stroke="#B9C6C1"/>
    ${[0,1,2,3,4,5].map(i=>`<path d="M${46+i*22} ${102-i*4.5}l16-3 10 4-16 3z" fill="#00A19A" opacity=".8"/>`).join('')}
    <path d="M88 140l150-32" stroke="#37B34B" stroke-width="4"/>${mini?'':'<text x="130" y="150" font-family="Arial Black,Arial" font-size="12" fill="#00793F" transform="rotate(-12 130 150)">WAAREE</text>'}</svg>`;
  if(kind==='cabinet') return `<svg viewBox="${vb}" aria-hidden="true"><ellipse cx="130" cy="186" rx="90" ry="9" fill="currentColor" opacity=".08"/>
    <rect x="62" y="14" width="96" height="170" rx="4" fill="url(#g-white)" stroke="#B9C6C1"/><rect x="158" y="24" width="40" height="160" fill="#D5DED9" stroke="#B9C6C1"/>
    <path d="M158 14l40 10" stroke="#B9C6C1"/><rect x="72" y="26" width="76" height="6" rx="3" fill="#37B34B"/>
    ${mini?'':'<text x="80" y="54" font-family="Arial Black,Arial" font-size="12" fill="#00793F">WAAREE</text>'}
    <rect x="76" y="120" width="30" height="40" rx="2" fill="none" stroke="#9FB1AA"/>${[0,1,2,3,4].map(i=>`<path d="M80 ${126+i*7}h22" stroke="#9FB1AA"/>`).join('')}
    <rect x="116" y="70" width="6" height="30" rx="3" fill="#9FB1AA"/><path d="M168 60h20M168 70h20M168 80h20" stroke="#A9B8B2" stroke-width="3"/><circle cx="80" cy="78" r="5" fill="#E1352B" opacity=".85"/></svg>`;
  if(kind==='container') return `<svg viewBox="${vb}" aria-hidden="true"><ellipse cx="130" cy="176" rx="124" ry="10" fill="currentColor" opacity=".08"/>
    <path d="M10 70l180-24 60 16v100l-180 26-60-18z" fill="url(#g-white)" stroke="#B9C6C1"/><path d="M10 70l180-24 60 16-180 24z" fill="#F7FAF9" stroke="#B9C6C1"/>
    <path d="M70 86v102l180-26V62z" fill="#E3EAE7" stroke="#B9C6C1"/>
    ${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${84+i*20} ${88-i*2.7}v88" stroke="#C3CEC9"/>`).join('')}
    <path d="M70 100l180-25" stroke="#37B34B" stroke-width="4"/>${mini?'':'<text x="120" y="130" font-family="Arial Black,Arial" font-size="15" fill="#00793F" transform="rotate(-8 120 130)">WAAREE BESS</text>'}
    ${[0,1,2].map(i=>`<circle cx="${28+i*0}" cy="${104+i*22}" r="8" fill="none" stroke="#9FB1AA" stroke-width="2"/>`).join('')}</svg>`;
  if(kind==='resi') return `<svg viewBox="${vb}" aria-hidden="true"><ellipse cx="130" cy="186" rx="60" ry="8" fill="currentColor" opacity=".08"/>
    ${[0,1,2].map(i=>`<rect x="92" y="${40+i*48}" width="76" height="44" rx="6" fill="url(#g-white)" stroke="#B9C6C1"/><rect x="92" y="${40+i*48}" width="76" height="9" rx="4" fill="#37B34B"/>`).join('')}
    <rect x="92" y="20" width="76" height="20" rx="6" fill="#00793F"/>${mini?'':'<text x="102" y="34" font-family="Arial Black,Arial" font-size="10" fill="#fff">WAAREE</text>'}<circle cx="156" cy="30" r="3" fill="#7EE08C"/></svg>`;
  return '';
}

export const essArt = (kind) => art(kind) || "";

export const EssArtDefs = () => (
    <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: ESS_ART_DEFS }}
    />
);
