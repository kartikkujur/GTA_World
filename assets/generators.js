(() => {
  "use strict";
  const root = document.querySelector("[data-generator]");
  if (!root) return;
  const mode = root.dataset.generator;
  const rp = mode === "rp";
  const $ = (id) => document.getElementById(id);
  const names = {
    male: ["Adrian","Andre","Axel","Benicio","Blake","Caleb","Cameron","Cesar","Cole","Damian","Dante","Darius","Diego","Dominic","Elias","Felix","Gabriel","Isaac","Jack","Javier","Jonah","Julian","Kai","Leo","Lorenzo","Luca","Marcus","Mateo","Miles","Nico","Rafael","Roman","Santiago","Tobias","Victor","Xavier"],
    female: ["Adriana","Alana","Amara","Anya","Aria","Avery","Camila","Carmen","Celeste","Dahlia","Elena","Eva","Gabriela","Isabel","Jade","Jasmine","Kiara","Layla","Leila","Luna","Maya","Mila","Naomi","Nina","Olivia","Paloma","Raina","Reina","Rosa","Sabrina","Sienna","Sofia","Talia","Valentina","Vega","Zara"],
    neutral: ["Alex","Ari","Avery","Ash","Billie","Blair","Cameron","Casey","Charlie","Dakota","Drew","Emerson","Frankie","Harley","Jamie","Jordan","Kai","Lane","Morgan","Parker","Quinn","Reese","Remy","Riley","River","Rowan","Sage","Sam","Shiloh","Skyler","Taylor"]
  };
  const surnames = {
    street: ["Vega","Torres","Vargas","Santos","Cruz","Reyes","Rios","Valdez","Navarro","Mendez","Cortez","Morales","Delgado","Ortega","Rivera","Silva","Knight","Banks","Cole","West","Stone","Reed","Fox","Wells"],
    civilian: ["Bennett","Carter","Clark","Diaz","Ellis","Foster","Garcia","Hayes","Hernandez","Kim","Lee","Lopez","Martinez","Miller","Morgan","Nguyen","Parker","Patel","Perez","Reed","Robinson","Scott","Taylor","Walker","Williams"],
    business: ["Sterling","Blackwell","Mercer","Sullivan","Sinclair","Harrington","Calloway","Bishop","Wright","Prescott","Monroe","Hawthorne","Kensington","Lawson","Coleman","Westbrook","Valentine","Stone","Bennett","Pierce"],
    racer: ["Drake","Rush","Lane","Hunt","Cross","Marino","Pace","Sparks","Chase","Blaze","Ashton","Ryder","Cruz","Voss","Hart","Vale","Storm","Talon","Wolfe","Jetson"],
    service: ["Brooks","Fletcher","Hayes","Grant","Torres","Dawson","Miller","Reyes","Harris","Kennedy","Rhodes","Carter","Marshall","Wilson","Parker","Clark","Briggs","Reed","Santos","Diaz"]
  };
  const gangs = {
    street: [["Neon","Midnight","Eastside","Southside","Urban","Harbor","Sunset","Vice","Silver","Downtown","Palm","Nightfall","Ocean","Backstreet"],["Crew","Kings","Riders","Circle","Collective","Pack","Legion","Squad","Alliance","Outliers","Union"]],
    luxury: [["Velvet","Golden","Onyx","Diamond","Royal","Ivory","Platinum","Obsidian","Crimson","Emerald","Blackwater","Sterling"],["Society","Syndicate","Club","Circle","Empire","Crown","Collective","Union","House","Alliance"]],
    racers: [["Apex","Turbo","Redline","Nightshift","Full Throttle","Velocity","Ghostline","Overdrive","Drift","Coastal","Nitro","Fastlane"],["Runners","Racers","Riders","Crew","Circuit","Collective","Motors","Legion","Squad","Club"]],
    biker: [["Iron","Chrome","Dust","Desert","Steel","Thunder","Storm","Rogue","Blacktop","Wild","Copper","Ash"],["Riders","Road Crew","Nomads","Wheels","Outriders","Road Club","Rovers","Road Kings","Pack"]],
    playful: [["Mango","Pink","Disco","Tropical","Lucky","Coconut","Retro","Sunshine","Pizza","Bubblegum","Electric","Flamingo"],["Bandits","Squad","Misfits","Crew","Bunch","Club","Rascals","Society","Riders","Legends"]]
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const title = (s) => s.trim().replace(/\s+/g," ").slice(0,28);
  function buildName() {
    if (rp) {
      const gender = $("gender").value;
      const pool = gender === "any" ? [...new Set(Object.values(names).flat())] : names[gender];
      return pick(pool) + " " + (title($("keyword").value) || pick(surnames[$("style").value]));
    }
    const [a,b] = gangs[$("style").value];
    const custom = title($("keyword").value);
    return (custom ? custom + (Math.random() < .45 ? " " + pick(a) : "") : pick(a)) + " " + pick(b);
  }
  const tag = (s) => s.split(/\s+/).length > 2 ? s.split(/\s+/).map(w=>w[0]).join("").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5) : (s.split(/\s+/)[0].replace(/[^A-Za-z0-9]/g,"").slice(0,2) + s.split(/\s+/).at(-1).replace(/[^A-Za-z0-9]/g,"").slice(0,2)).toUpperCase();
  let results = [];
  let favorites = [];
  const storeKey = "vice-atlas-favorites-v1-" + mode;
  try {const saved = JSON.parse(localStorage.getItem(storeKey) || "[]"); if(Array.isArray(saved)) favorites = [...new Set(saved.filter(x=>typeof x==="string" && x.length<=90))].slice(0,250);} catch {}
  const announce = (s) => $("message").textContent = s;
  function persist() {
    try {localStorage.setItem(storeKey, JSON.stringify(favorites)); return true;} catch {return false;}
  }
  function toggle(n) {
    const exists = favorites.includes(n);
    if (!exists && favorites.length >= 250) { announce("Favorites limit reached. Remove an older name first."); return; }
    favorites = exists ? favorites.filter(x=>x!==n) : [...favorites,n];
    const saved = persist();
    render();
    announce(saved ? (exists ? "Removed from favorites." : "Saved to favorites.") : "Favorites updated for this session; browser storage is unavailable.");
  }
  async function copy(value) {
    try {
      if (navigator.clipboard?.writeText) {await navigator.clipboard.writeText(value); announce("Copied to clipboard."); return;}
    } catch {}
    const area = document.createElement("textarea");
    area.value=value; area.style.position="fixed";area.style.opacity="0";document.body.append(area);
    area.select();
    let ok = false;
    try {ok = document.execCommand("copy");} catch {}
    area.remove();
    if(ok) announce("Copied to clipboard.");
    else {const manual=$("manual-copy");manual.hidden=false;manual.value=value;manual.focus();manual.select();announce("Select and copy the text manually.");}
  }
  function action(label,handler,cls) {const b=document.createElement("button");b.type="button";b.textContent=label;b.className=cls||"";b.addEventListener("click",handler);return b;}
  function row(n, isSaved) {
    const li=document.createElement("li");li.className="name-row";
    const info=document.createElement("div");info.className="name-info";
    const strong=document.createElement("strong");strong.textContent=n;info.append(strong);
    if(!rp){const small=document.createElement("small");small.textContent="Crew tag: "+(tag(n)||"CUSTOM");info.append(small);}
    const buttons=document.createElement("div");buttons.className="row-actions";
    const c=action("Copy",()=>copy(n),"copy-btn");c.setAttribute("aria-label","Copy "+n);
    const f=action(isSaved?"★":"☆",()=>toggle(n),"favorite-btn");
    f.setAttribute("aria-label",(isSaved?"Remove ":"Save ")+n+(isSaved?" from favorites":" to favorites"));f.setAttribute("aria-pressed",String(isSaved));
    buttons.append(c,f);li.append(info,buttons);return li;
  }
  function render(){
    $("results").replaceChildren(...results.map(n=>row(n,favorites.includes(n))));
    $("favorites").replaceChildren(...favorites.map(n=>row(n,true)));
    $("favorite-empty").hidden=favorites.length>0;
    $("result-count").textContent=results.length+" names";
    $("favorite-count").textContent=favorites.length+" saved";
    $("copy-all").disabled=results.length===0;
  }
  function generate(){
    const count=Number($("count").value);
    const set=new Set();
    for(let i=0;i<2000 && set.size<count;i++) set.add(buildName());
    results=[...set];render();
    announce(results.length+" unique "+(rp?"character":"crew")+" names generated."+(results.length<count?" Try another style or remove the custom keyword for more variety.":""));
  }
  $("generator-form").addEventListener("submit",(e)=>{e.preventDefault();generate();});
  $("copy-all").addEventListener("click",()=>copy(results.join("\n")));
  generate();
})();
