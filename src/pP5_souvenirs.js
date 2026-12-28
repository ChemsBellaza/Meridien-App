/* ============ PILOTE « Souvenirs de voyage » (v149, à valider) ============
   Un Veilleur rapporte des souvenirs de ses escales : un seul porté à la fois, en plus du fond.
   Pas de boutique, pas de monnaie : les souvenirs se GAGNENT (jamais avec des boussoles dépensées : les boussoles sont le score).
   Les souvenirs suivent le compte (comme les familiers) : on garde le sien en changeant de Veilleur.
   Rareté : Commun (régularité), Rare (performance), Légende (champion de saison).
   Dessin : deux emplacements seulement, tête et cou, accrochés au centre et au rayon de la tête que donne creatureSVG (hr, hy) ;
   masqués sur les petits avatars (moins de 58 px) pour ne pas surcharger.
   Placé après pP4_mascottes.js (enveloppe creatureSVG) ; pet.acc est un champ facultatif (absent = aucun souvenir). */
ITEMS.acc = { label: "Souvenirs", list: [
  { id: "none", label: "Aucun" },
  { id: "echarpe", label: "Écharpe de voyage", rar: "commun", need: { k: "games", v: 8 } },
  { id: "boussole", label: "Boussole de cou", rar: "commun", need: { k: "gems", v: 1000 } },
  { id: "plume", label: "Plume de la série", rar: "rare", need: { k: "streak", v: 7 } },
  { id: "ruban", label: "Ruban d'explorateur", rar: "rare", need: { k: "fmts", v: 15 } },
  { id: "medaille", label: "Médaille de podium", rar: "rare", need: { k: "podium", v: 1 } },
  { id: "laurier", label: "Couronne de laurier", rar: "legende", need: { k: "champ", v: 1 } }
] };
PET_CATS.push("acc");
const RAR_LABEL = { commun: "Commun", rare: "Rare", legende: "Légende" };
function accSVG(id, hr, hy) {
  const s = hr / 24, f = v => (+v).toFixed(1), x0 = 60, top = hy - hr, neck = hy + hr * .9;
  const leaf = (x, y, a, c, d) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(4.4 * s)}" ry="${f(2 * s)}" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="${c}" stroke="${d}" stroke-width="${f(.7 * s)}"/>`;
  switch (id) {
    case "laurier": { // deux branches dorées qui se rejoignent au sommet du crâne
      let g = ""; for (const side of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (-90 + side * (18 + i * 15)) * Math.PI / 180, R = hr * 1.0, x = x0 + Math.cos(a) * R, y = hy - hr * .12 + Math.sin(a) * R;
        g += leaf(x, y, a * 180 / Math.PI + 90 + side * 35, i % 2 ? "#F2C14E" : "#E3A72F", "#8A5A06"); }
      return `<g class="pacc">${g}<circle cx="${x0}" cy="${f(top - hr * .02)}" r="${f(2.2 * s)}" fill="#FFF3C4" stroke="#8A5A06" stroke-width="${f(.7 * s)}"/></g>`;
    }
    case "echarpe": { const w = hr * .78, y = neck;
      return `<g class="pacc"><path d="M${f(x0 - w)} ${f(y - 2 * s)} Q${x0} ${f(y + 9 * s)} ${f(x0 + w)} ${f(y - 2 * s)}" fill="none" stroke="#E85A4F" stroke-width="${f(6.5 * s)}" stroke-linecap="round"/><path d="M${f(x0 - w)} ${f(y - 2 * s)} Q${x0} ${f(y + 9 * s)} ${f(x0 + w)} ${f(y - 2 * s)}" fill="none" stroke="#FFD2C2" stroke-width="${f(1.4 * s)}" stroke-dasharray="${f(2 * s)} ${f(3 * s)}"/><path d="M${f(x0 + w * .45)} ${f(y + 3 * s)} l${f(3 * s)} ${f(12 * s)} l${f(5.5 * s)} ${f(-1.5 * s)} l${f(-3 * s)} ${f(-11 * s)}z" fill="#D2463C"/></g>`;
    }
    case "boussole": { const y = neck + hr * .36, r = 7 * s;
      return `<g class="pacc"><path d="M${f(x0 - hr * .5)} ${f(neck - 2 * s)} L${x0} ${f(y - r)} L${f(x0 + hr * .5)} ${f(neck - 2 * s)}" fill="none" stroke="#6B4A2B" stroke-width="${f(1.3 * s)}"/><circle cx="${x0}" cy="${f(y)}" r="${f(r)}" fill="#FFC24A" stroke="#8A5A06" stroke-width="${f(1.1 * s)}"/><path d="M${x0} ${f(y - r * .7)} l${f(1.4 * s)} ${f(r * .7)} l${f(-1.4 * s)} ${f(r * .7)} l${f(-1.4 * s)} ${f(-r * .7)}z" fill="#E8483B"/></g>`;
    }
    case "medaille": { const y = neck + hr * .42, r = 6.6 * s;
      return `<g class="pacc"><path d="M${f(x0 - hr * .4)} ${f(neck - 3 * s)} L${f(x0 - 1.5 * s)} ${f(y - r)} L${f(x0 + 1.5 * s)} ${f(y - r)} L${f(x0 + hr * .4)} ${f(neck - 3 * s)}" fill="none" stroke="#4F78E8" stroke-width="${f(3.2 * s)}"/><circle cx="${x0}" cy="${f(y)}" r="${f(r)}" fill="#E3A72F" stroke="#8A5A06" stroke-width="${f(1 * s)}"/><path transform="translate(${x0} ${f(y)}) scale(1.3) translate(${-x0} ${f(-y)})" d="M${x0} ${f(y - 3 * s)} l${f(.9 * s)} ${f(2 * s)} ${f(2.1 * s)} ${f(.2 * s)} ${f(-1.6 * s)} ${f(1.4 * s)} ${f(.5 * s)} ${f(2.1 * s)} ${f(-1.9 * s)} ${f(-1.1 * s)} ${f(-1.9 * s)} ${f(1.1 * s)} ${f(.5 * s)} ${f(-2.1 * s)} ${f(-1.6 * s)} ${f(-1.4 * s)} ${f(2.1 * s)} ${f(-.2 * s)}z" fill="#FFF3C4"/></g>`;
    }
    case "ruban": { const x = x0 + hr * .7, y = hy - hr * .78, w = 9 * s;
      return `<g class="pacc"><path d="M${f(x)} ${f(y)} l${f(-w)} ${f(-w * .7)} l0 ${f(w * 1.4)}z" fill="#8C79EE" stroke="#4C3EBE" stroke-width="${f(.8 * s)}" stroke-linejoin="round"/><path d="M${f(x)} ${f(y)} l${f(w)} ${f(-w * .7)} l0 ${f(w * 1.4)}z" fill="#8C79EE" stroke="#4C3EBE" stroke-width="${f(.8 * s)}" stroke-linejoin="round"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(2.1 * s)}" fill="#FFC24A" stroke="#4C3EBE" stroke-width="${f(.8 * s)}"/></g>`;
    }
    case "plume": { const x = x0 - hr * .72, y = hy - hr * .86;
      return `<g class="pacc" transform="rotate(-28 ${f(x)} ${f(y)}) translate(${f(x)} ${f(y)}) scale(1.45) translate(${f(-x)} ${f(-y)})"><path d="M${f(x)} ${f(y + 9 * s)} C${f(x - 5 * s)} ${f(y)} ${f(x - 3 * s)} ${f(y - 9 * s)} ${f(x)} ${f(y - 12 * s)} C${f(x + 3 * s)} ${f(y - 9 * s)} ${f(x + 5 * s)} ${f(y)} ${f(x)} ${f(y + 9 * s)}z" fill="#2FA3A0" stroke="#1B6B69" stroke-width="${f(.8 * s)}"/><path d="M${f(x)} ${f(y + 11 * s)} L${f(x)} ${f(y - 10 * s)}" stroke="#E9FFF9" stroke-width="${f(.9 * s)}"/><path d="M${f(x - 2.5 * s)} ${f(y - 2 * s)} l${f(2.5 * s)} ${f(2 * s)} M${f(x + 2.5 * s)} ${f(y + 1 * s)} l${f(-2.5 * s)} ${f(2 * s)}" stroke="#E9FFF9" stroke-width="${f(.7 * s)}"/></g>`;
    }
  }
  return "";
}
{
  const creatureSVG4 = creatureSVG;
  creatureSVG = function (pet, opt = {}) {
    const c = creatureSVG4(pet, opt);
    if (pet && pet.acc && pet.acc !== "none" && !opt.sil && !opt.noacc) return { ...c, svg: c.svg + (c.hx ? `<g transform="translate(${(c.hx - 60).toFixed(1)} 0)">${accSVG(pet.acc, c.hr, c.hy)}</g>` : accSVG(pet.acc, c.hr, c.hy)) };
    return c;
  };
}
