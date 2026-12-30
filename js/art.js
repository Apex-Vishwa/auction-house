// All artwork here is original and drawn in code: team crests and player avatars.
// Avatars show a role and a kit colour only. They have no facial features and are not a likeness of anyone.
const CREST={
 CHE:'<path d="M22 14v23H10zM25 10c9 7 13 17 12 27H25z" fill="K"/><path d="M8 41h34l-5 6H13z" fill="#fff"/>',
 MUM:'<path d="M25 10c6 9 10 14 10 20a10 10 0 0 1-20 0c0-6 4-11 10-20z" fill="#fff"/><path d="M12 45q6-5 13 0t13 0" stroke="K" stroke-width="4" fill="none"/>',
 BLR:'<circle cx="25" cy="20" r="10" fill="K"/><circle cx="15" cy="25" r="7" fill="K"/><circle cx="35" cy="25" r="7" fill="K"/><path d="M22 26h6l1 20h-8z" fill="#fff"/>',
 KOL:'<rect x="11" y="17" width="28" height="22" rx="4" fill="K"/><path d="M15 21h8v8h-8zM27 21h8v8h-8z" fill="#fff"/><path d="M18 11h14M25 11v6" stroke="#fff" stroke-width="3"/><circle cx="18" cy="42" r="3.5" fill="#fff"/><circle cx="32" cy="42" r="3.5" fill="#fff"/>',
 HYD:'<path d="M9 28a16 16 0 0 0 32 0z" fill="K"/><path d="M25 44 13 29M25 44V29M25 44l12-15" stroke="#fff" stroke-width="2"/><circle cx="25" cy="20" r="8" fill="#fff"/>',
 DEL:'<path d="M9 42 26 16l8 8z" fill="K"/><circle cx="32" cy="18" r="8" fill="#fff"/>',
 PUN:'<path d="M25 47V18" stroke="#fff" stroke-width="3"/><g fill="K"><ellipse cx="25" cy="13" rx="4" ry="7"/><ellipse cx="17" cy="22" rx="4" ry="7" transform="rotate(-35 17 22)"/><ellipse cx="33" cy="22" rx="4" ry="7" transform="rotate(35 33 22)"/><ellipse cx="17" cy="34" rx="4" ry="7" transform="rotate(-35 17 34)"/><ellipse cx="33" cy="34" rx="4" ry="7" transform="rotate(35 33 34)"/></g>',
 JAI:'<path d="M25 46C8 36 8 18 25 9c17 9 17 27 0 37z" fill="K"/><circle cx="25" cy="25" r="8" fill="#fff"/><circle cx="25" cy="26" r="4" fill="C"/>',
 AHM:'<path d="M25 9 39 24 25 40 11 24z" fill="K"/><path d="M25 9v31M11 24h28" stroke="C" stroke-width="2"/><path d="M25 40q7 3 0 8" stroke="#fff" stroke-width="3" fill="none"/>',
 LKO:'<path d="M20 11h10v4H20zM18 41h14v4H18z" fill="#fff"/><path d="M17 16h16l4 12-4 12H17l-4-12z" fill="K"/><path d="M25 20c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z" fill="C"/>'};
function crest(t,cls=''){
 const d=(CREST[t.s]||'').replace(/"K"/g,`"${t.k}"`).replace(/"C"/g,`"${t.c}"`);
 return `<svg class="crest ${cls}" viewBox="0 0 50 60" aria-hidden="true"><path d="M3 5q22-6 44 0v28q0 17-22 25Q3 50 3 33z" fill="${t.c}" stroke="${t.k}" stroke-width="3"/>${d}</svg>`;
}
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const ACC=['#ffd166','#7bdff2','#f7a072','#b8f2a0','#ffc6ff','#cdb4ff','#ffffff'];
// Head and shoulders in the country colour; headgear and kit show the role.
function portrait(p,col,small){
 const h=hash(p.slug),a=ACC[h%ACC.length],v=(h>>>4)%4,w=(h>>>8)%3,skin='#dfe4f5',dark='#1a2147',r=p.role;
 let s=small?'':['<path d="M-10 40 130-20v30L-10 70zM-10 100 130 40v18L-10 118z" fill="#fff" opacity=".1"/>','<circle cx="60" cy="62" r="54" fill="#fff" opacity=".1"/><circle cx="60" cy="62" r="40" fill="#fff" opacity=".08"/>','<path d="M60 70-20 0h30zM60 70 45-10h30zM60 70 110 0h30zM60 70-20 90v30zM60 70l80 20v30z" fill="#fff" opacity=".1"/>','<path d="M0 20h120v8H0zM0 48h120v8H0zM0 76h120v8H0z" fill="#fff" opacity=".08"/>'][v];
 if(!small&&(r==='BAT'||r==='AR'))s+='<g transform="rotate(24 100 70)"><rect x="93" y="12" width="17" height="66" rx="6" fill="#e6c88f" stroke="#a7834f" stroke-width="2"/><rect x="98" y="76" width="7" height="30" rx="3" fill="#333"/></g>';
 s+=`<path d="M8 152q2-42 34-46h36q32 4 34 46z" fill="${col}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`;
 s+=['<path d="M22 116 16 152M98 116l6 36" stroke="A" stroke-width="6"/>','<path d="M12 132h96" stroke="A" stroke-width="7"/>','<path d="M30 109 60 134l30-25" stroke="A" stroke-width="6" fill="none"/>'][w].replace('A',a);
 s+=`<path d="M48 88h24v18q-12 12-24 0z" fill="#c3cbe6"/><path d="M36 58q0-26 24-26t24 26q0 36-24 40-24-4-24-40z" fill="${skin}"/>`;
 if(r==='BAT'||r==='WK')s+=`<path d="M31 62q-3-38 29-38t29 38l-9-4q-20-7-40 0z" fill="${dark}"/><path d="M28 60q32-13 64 0l-2 6q-30-10-60 0z" fill="${a}"/><path d="M36 74h48M38 84h44M46 66v24M74 66v24" stroke="${dark}" stroke-width="2.6" fill="none"/>`;
 else if(r==='AR')s+=`<path d="M33 56q0-30 27-30t27 30z" fill="${dark}"/><path d="M33 54q32-9 66 5-32 3-66 1z" fill="${a}"/>`;
 else s+=`<path d="M35 58q-3-32 25-32t25 32q-4-14-12-16-14 4-28 0-8 4-10 16z" fill="${dark}"/><path d="M35 50q25-9 50 0v7q-25-9-50 0z" fill="${a}"/>`;
 if(!small){
  if(r==='BOWL'||r==='AR')s+='<g transform="translate(99 124)"><circle r="12" fill="#c62828"/><path d="M-9-6Q0 2 9-6M-9-2Q0 6 9-2" stroke="#fff" stroke-width="1.6" fill="none"/></g>';
  if(r==='WK')s+=`<g fill="${a}" stroke="${dark}" stroke-width="2"><path d="M10 128q-4-16 4-16t8 8q6-4 8 2l-2 20H14z"/><path d="M110 128q4-16-4-16t-8 8q-6-4-8 2l2 20h10z"/></g>`;
  s+=`<text x="60" y="144" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="20" fill="#fff" stroke="${dark}" stroke-width="3" paint-order="stroke">${esc(initials(p.name))}</text>`;
 }
 return `<svg class="por" viewBox="${small?'14 16 92 92':'0 0 120 150'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
}
