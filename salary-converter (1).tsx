import { useState, useMemo } from "react";

const US_STATES = {
  AL:{name:"Alabama",rate:0.05},AK:{name:"Alaska",rate:0},AZ:{name:"Arizona",rate:0.025},
  AR:{name:"Arkansas",rate:0.047},CA:{name:"Californie",rate:0.093},CO:{name:"Colorado",rate:0.044},
  CT:{name:"Connecticut",rate:0.0699},DE:{name:"Delaware",rate:0.066},FL:{name:"Floride",rate:0},
  GA:{name:"Géorgie",rate:0.055},HI:{name:"Hawaï",rate:0.11},ID:{name:"Idaho",rate:0.058},
  IL:{name:"Illinois",rate:0.0495},IN:{name:"Indiana",rate:0.0305},IA:{name:"Iowa",rate:0.06},
  KS:{name:"Kansas",rate:0.057},KY:{name:"Kentucky",rate:0.045},LA:{name:"Louisiane",rate:0.0425},
  ME:{name:"Maine",rate:0.075},MD:{name:"Maryland",rate:0.0575},MA:{name:"Massachusetts",rate:0.09},
  MI:{name:"Michigan",rate:0.0425},MN:{name:"Minnesota",rate:0.0985},MS:{name:"Mississippi",rate:0.05},
  MO:{name:"Missouri",rate:0.048},MT:{name:"Montana",rate:0.059},NE:{name:"Nebraska",rate:0.0664},
  NV:{name:"Nevada",rate:0},NH:{name:"New Hampshire",rate:0.04},NJ:{name:"New Jersey",rate:0.1075},
  NM:{name:"Nouveau-Mexique",rate:0.059},NY:{name:"New York",rate:0.109},NC:{name:"Caroline du Nord",rate:0.0475},
  ND:{name:"Dakota du Nord",rate:0.0295},OH:{name:"Ohio",rate:0.0399},OK:{name:"Oklahoma",rate:0.0475},
  OR:{name:"Oregon",rate:0.099},PA:{name:"Pennsylvanie",rate:0.0307},RI:{name:"Rhode Island",rate:0.0599},
  SC:{name:"Caroline du Sud",rate:0.07},SD:{name:"Dakota du Sud",rate:0},TN:{name:"Tennessee",rate:0},
  TX:{name:"Texas",rate:0},UT:{name:"Utah",rate:0.0485},VT:{name:"Vermont",rate:0.0875},
  VA:{name:"Virginie",rate:0.0575},WA:{name:"Washington",rate:0},WV:{name:"Virginie-Occ.",rate:0.065},
  WI:{name:"Wisconsin",rate:0.0765},WY:{name:"Wyoming",rate:0}
};

const CH_CANTONS = {
  ZH:{name:"Zurich",rate:0.13},BE:{name:"Berne",rate:0.165},LU:{name:"Lucerne",rate:0.115},
  UR:{name:"Uri",rate:0.075},SZ:{name:"Schwyz",rate:0.08},OW:{name:"Obwald",rate:0.095},
  NW:{name:"Nidwald",rate:0.085},GL:{name:"Glaris",rate:0.10},ZG:{name:"Zoug",rate:0.065},
  FR:{name:"Fribourg",rate:0.155},SO:{name:"Soleure",rate:0.135},BS:{name:"Bâle-Ville",rate:0.195},
  BL:{name:"Bâle-Camp.",rate:0.155},SH:{name:"Schaffhouse",rate:0.115},AR:{name:"App. Rh-E",rate:0.10},
  AI:{name:"App. Rh-I",rate:0.085},SG:{name:"Saint-Gall",rate:0.12},GR:{name:"Grisons",rate:0.115},
  AG:{name:"Argovie",rate:0.105},TG:{name:"Thurgovie",rate:0.115},TI:{name:"Tessin",rate:0.15},
  VD:{name:"Vaud",rate:0.155},VS:{name:"Valais",rate:0.135},NE:{name:"Neuchâtel",rate:0.165},
  GE:{name:"Genève",rate:0.175},JU:{name:"Jura",rate:0.16}
};

const COUNTRIES = {
  FR:{name:"France",flag:"🇫🇷",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.2282,tb=(g-s)*0.9;let ir=0;const b=[[11497,0],[29315,0.11],[83823,0.30],[180294,0.41],[Infinity,0.45]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.45};}},
  DE:{name:"Allemagne",flag:"🇩🇪",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.2005,tb=g-s;let ir=0;if(tb<=11604)ir=0;else if(tb<=17005){const y=(tb-11604)/10000;ir=(979.18*y+1400)*y;}else if(tb<=66760){const z=(tb-17005)/10000;ir=(192.59*z+2397)*z+966;}else if(tb<=277825)ir=tb*0.42-10636;else ir=tb*0.45-18307;const soli=ir>17543?ir*0.055:0;return{net:g-s-ir-soli,socialEmployee:s,tax:ir+soli,socialEmployer:g*0.2005};}},
  GB:{name:"Royaume-Uni",flag:"🇬🇧",currency:"GBP",symbol:"£",calc:(g)=>{const ni=g>12570?(Math.min(g,50270)-12570)*0.08+Math.max(0,g-50270)*0.02:0;const tb=Math.max(0,g-12570);let ir=Math.min(tb,37700)*0.20+Math.min(Math.max(0,tb-37700),87440)*0.40+Math.max(0,tb-125140)*0.45;return{net:g-ni-ir,socialEmployee:ni,tax:ir,socialEmployer:g*0.138};}},
  CH:{name:"Suisse",flag:"🇨🇭",currency:"CHF",symbol:"CHF",hasRegion:true,regionLabel:"Canton",calc:(g,c="ZH")=>{const s=g*0.1025,tb=g-s;let fed=0;const b=[[17800,0],[31600,0.0077],[41400,0.0088],[55200,0.026],[72500,0.033],[78100,0.034],[103600,0.038],[134600,0.039],[176000,0.04],[Infinity,0.1132]];let p=0;for(const[l,r]of b){if(tb>p){fed+=(Math.min(tb,l)-p)*r;p=l;}}const cr=CH_CANTONS[c]?.rate||0.13,cant=tb*cr;return{net:g-s-fed-cant,socialEmployee:s,tax:fed+cant,socialEmployer:g*0.1025,detail:{fed,cant,name:CH_CANTONS[c]?.name}};}},
  IT:{name:"Italie",flag:"🇮🇹",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.0919,tb=g-s;let ir=0;const b=[[15000,0.23],[28000,0.25],[50000,0.35],[Infinity,0.43]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.30};}},
  ES:{name:"Espagne",flag:"🇪🇸",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.0635,tb=Math.max(0,g-s-2000);let ir=0;const b=[[12450,0.19],[20200,0.24],[35200,0.30],[60000,0.37],[300000,0.45],[Infinity,0.47]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-Math.max(0,ir),socialEmployee:s,tax:Math.max(0,ir),socialEmployer:g*0.298};}},
  PT:{name:"Portugal",flag:"🇵🇹",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.11,tb=g-s;let ir=0;const b=[[7703,0.1325],[11623,0.18],[16472,0.23],[21321,0.26],[27146,0.3275],[39791,0.37],[51997,0.435],[81199,0.45],[Infinity,0.48]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.2375};}},
  NL:{name:"Pays-Bas",flag:"🇳🇱",currency:"EUR",symbol:"€",calc:(g)=>{let ir=g<=38441?g*0.3697:38441*0.3697+(g-38441)*0.495;const ak=Math.min(5052,g*0.229),ah=g<24813?3362:Math.max(0,3362-(g-24813)*0.0633);ir=Math.max(0,ir-ak-ah);return{net:g-ir,socialEmployee:0,tax:ir,socialEmployer:g*0.19};}},
  BE:{name:"Belgique",flag:"🇧🇪",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.1307,tb=g-s;let ir=0;const b=[[15820,0.25],[27920,0.40],[48320,0.45],[Infinity,0.50]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}ir=Math.max(0,ir-9270*0.25);return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.27};}},
  LU:{name:"Luxembourg",flag:"🇱🇺",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.1245,tb=g-s;let ir=0;const b=[[12438,0],[22878,0.08],[24939,0.10],[27090,0.12],[29241,0.14],[31392,0.16],[33543,0.18],[35694,0.20],[37845,0.22],[39996,0.24],[42147,0.26],[44298,0.28],[46449,0.30],[48600,0.32],[50751,0.34],[110403,0.38],[165600,0.39],[Infinity,0.42]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.12};}},
  US:{name:"États-Unis",flag:"🇺🇸",currency:"USD",symbol:"$",hasRegion:true,regionLabel:"État",calc:(g,st="CA")=>{const fica=Math.min(g,168600)*0.062+g*0.0145,tb=Math.max(0,g-14600);let ir=0;const b=[[11600,0.10],[47150,0.12],[100525,0.22],[191950,0.24],[243725,0.32],[609350,0.35],[Infinity,0.37]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}const sr=US_STATES[st]?.rate||0,stax=g*sr;return{net:g-fica-ir-stax,socialEmployee:fica,tax:ir+stax,socialEmployer:g*0.0765,detail:{fed:ir,state:stax,name:US_STATES[st]?.name,rate:sr}};}},
  CA:{name:"Canada",flag:"🇨🇦",currency:"CAD",symbol:"CAD",calc:(g)=>{const cpp=Math.min(Math.max(0,g-3500),65700)*0.0595,ei=Math.min(g,63200)*0.0166,tb=Math.max(0,g-15705);let fed=0;const b=[[55867,0.15],[111733,0.205],[154906,0.26],[220000,0.29],[Infinity,0.33]];let p=0;for(const[l,r]of b){if(tb>p){fed+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-cpp-ei-fed-tb*0.098,socialEmployee:cpp+ei,tax:fed+tb*0.098,socialEmployer:g*0.076};}},
  SE:{name:"Suède",flag:"🇸🇪",currency:"SEK",symbol:"SEK",calc:(g)=>{const s=g*0.07,ir=g*0.3225+(g>613900?(g-613900)*0.20:0);return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.3142};}},
  DK:{name:"Danemark",flag:"🇩🇰",currency:"DKK",symbol:"DKK",calc:(g)=>{const atp=1135,ir=Math.min(g*0.1267+(Math.max(0,g-46600))*0.15+g*0.253,g*0.526);return{net:g-atp-ir,socialEmployee:atp,tax:ir,socialEmployer:g*0.01};}},
  NO:{name:"Norvège",flag:"🇳🇴",currency:"NOK",symbol:"NOK",calc:(g)=>{const s=g*0.082;let ir=g*0.22;if(g>208305)ir+=(Math.min(g,292850)-208305)*0.017;if(g>292850)ir+=(Math.min(g,670000)-292850)*0.04;if(g>670000)ir+=(Math.min(g,937900)-670000)*0.137;if(g>937900)ir+=(g-937900)*0.177;return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.141};}},
  PL:{name:"Pologne",flag:"🇵🇱",currency:"PLN",symbol:"PLN",calc:(g)=>{const s=g*0.1371,h=g*0.09,tb=g-s-3000;let ir=tb<=120000?Math.max(0,tb*0.12-3600):(120000*0.12-3600)+(tb-120000)*0.32;return{net:g-s-h-Math.max(0,ir),socialEmployee:s+h,tax:Math.max(0,ir),socialEmployer:g*0.2048};}},
  GR:{name:"Grèce",flag:"🇬🇷",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.1412,tb=g-s;let ir=0;const b=[[10000,0.09],[20000,0.22],[30000,0.28],[40000,0.36],[Infinity,0.44]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.2467};}},
  RO:{name:"Roumanie",flag:"🇷🇴",currency:"RON",symbol:"RON",calc:(g)=>{const s=g*0.25,h=g*0.10,tb=Math.max(0,g-s-h);return{net:g-s-h-tb*0.10,socialEmployee:s+h,tax:tb*0.10,socialEmployer:g*0.029};}},
  AT:{name:"Autriche",flag:"🇦🇹",currency:"EUR",symbol:"€",calc:(g)=>{const s=g*0.1812,tb=g-s;let ir=0;const b=[[12816,0],[20818,0.20],[34513,0.30],[66612,0.40],[99266,0.48],[1000000,0.50],[Infinity,0.55]];let p=0;for(const[l,r]of b){if(tb>p){ir+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-ir,socialEmployee:s,tax:ir,socialEmployer:g*0.2132};}},
  IE:{name:"Irlande",flag:"🇮🇪",currency:"EUR",symbol:"€",calc:(g)=>{const prsi=g>18304?g*0.04:0,usc=g>13000?(Math.min(g,12012)*0.005+Math.min(Math.max(0,g-12012),13748)*0.02+Math.min(Math.max(0,g-25760),49028)*0.045+Math.max(0,g-70044)*0.08):g*0.005;let ir=Math.min(g,42000)*0.20+Math.max(0,g-42000)*0.40;ir=Math.max(0,ir-3550);return{net:g-prsi-usc-ir,socialEmployee:prsi+usc,tax:ir,socialEmployer:g*0.111};}},
  AU:{name:"Australie",flag:"🇦🇺",currency:"AUD",symbol:"AUD",calc:(g)=>{const med=g>26000?g*0.02:0;let ir=0;if(g<=18200)ir=0;else if(g<=45000)ir=(g-18200)*0.19;else if(g<=120000)ir=5092+(g-45000)*0.325;else if(g<=180000)ir=29467+(g-120000)*0.37;else ir=51667+(g-180000)*0.45;return{net:g-ir-med,socialEmployee:med,tax:ir,socialEmployer:g*0.115};}},
  JP:{name:"Japon",flag:"🇯🇵",currency:"JPY",symbol:"¥",calc:(g)=>{const s=g*0.1482,ded=Math.min(1950000,Math.max(550000,g*0.4)),tb=Math.max(0,g-s-ded);let nat=0;const b=[[1950000,0.05],[3300000,0.10],[6950000,0.20],[9000000,0.23],[18000000,0.33],[40000000,0.40],[Infinity,0.45]];let p=0;for(const[l,r]of b){if(tb>p){nat+=(Math.min(tb,l)-p)*r;p=l;}}return{net:g-s-nat-tb*0.10,socialEmployee:s,tax:nat+tb*0.10,socialEmployer:g*0.155};}},
  SG:{name:"Singapour",flag:"🇸🇬",currency:"SGD",symbol:"SGD",calc:(g)=>{const cpf=Math.min(g,102000)*0.20;let ir=0;const b=[[20000,0],[30000,0.02],[40000,0.035],[80000,0.07],[120000,0.115],[160000,0.15],[200000,0.18],[240000,0.19],[280000,0.195],[320000,0.20],[500000,0.22],[1000000,0.23],[Infinity,0.24]];let p=0;for(const[l,r]of b){if(g>p){ir+=(Math.min(g,l)-p)*r;p=l;}}return{net:g-cpf-ir,socialEmployee:cpf,tax:ir,socialEmployer:g*0.17};}}
};

const FX={EUR:1,GBP:1.17,CHF:1.04,USD:0.93,CAD:0.68,PLN:0.23,RON:0.20,SEK:0.088,DKK:0.134,NOK:0.086,AUD:0.60,JPY:0.0062,SGD:0.70};

function fmt(n,sym){
  const abs=Math.abs(n);
  const sep=sym.length>1?" ":"";
  if(abs>=1000000)return sym+sep+(n/1000000).toFixed(2)+"M";
  return sym+sep+Math.round(n).toLocaleString("fr-FR");
}

function DonutChart({net,social,tax,gross,size=170}){
  const cx=size/2,cy=size/2,r=size/2-12,ir2=r*0.62;
  const data=[{v:net,c:"#6366f1"},{v:social,c:"#f43f5e"},{v:tax,c:"#f59e0b"}];
  const total=data.reduce((s,d)=>s+d.v,0);
  if(total<=0)return null;
  let cum=-Math.PI/2;
  const arcs=data.map(d=>{
    const angle=(d.v/total)*2*Math.PI*0.999;
    const x1=cx+r*Math.cos(cum),y1=cy+r*Math.sin(cum);
    cum+=angle;
    const x2=cx+r*Math.cos(cum),y2=cy+r*Math.sin(cum);
    const lg=angle>Math.PI?1:0;
    return{path:`M${x1},${y1} A${r},${r} 0 ${lg},1 ${x2},${y2} L${cx+ir2*Math.cos(cum)},${cy+ir2*Math.sin(cum)} A${ir2},${ir2} 0 ${lg},0 ${cx+ir2*Math.cos(cum-angle)},${cy+ir2*Math.sin(cum-angle)} Z`,c:d.c,pct:Math.round((d.v/total)*100)};
  });
  const netPct=Math.round((net/gross)*100);
  return(
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{filter:"drop-shadow(0 4px 12px rgba(99,102,241,0.15))"}}>
      {arcs.map((a,i)=><path key={i} d={a.path} fill={a.c} opacity="0.92"/>)}
      <circle cx={cx} cy={cy} r={ir2-2} fill="white"/>
      <text x={cx} y={cy-8} textAnchor="middle" fontSize="22" fontWeight="800" fill="#1a1a2e">{netPct}%</text>
      <text x={cx} y={cy+10} textAnchor="middle" fontSize="10" fill="#9ca3af" fontWeight="600">NET</text>
    </svg>
  );
}

export default function App(){
  const[gross,setGross]=useState(50000);
  const[country,setCountry]=useState("FR");
  const[period,setPeriod]=useState("annual");
  const[usState,setUsState]=useState("CA");
  const[chCanton,setChCanton]=useState("ZH");

  const c=COUNTRIES[country];
  const region=country==="US"?usState:country==="CH"?chCanton:null;
  const result=useMemo(()=>{try{return c.calc(gross,region);}catch{return null;}},[gross,country,region]);
  const div=period==="monthly"?12:1;
  const sym=c.symbol;
  const netPct=result?Math.round((result.net/gross)*100):0;

  const ranking=useMemo(()=>
    Object.entries(COUNTRIES).map(([k,v])=>{
      try{const r=v.calc(gross,k==="US"?usState:k==="CH"?chCanton:null);return{k,v,net:r.net,pct:Math.round((r.net/gross)*100)};}catch{return null;}
    }).filter(Boolean).sort((a,b)=>b.pct-a.pct)
  ,[gross,usState,chCanton]);

  return(
    <div style={{minHeight:"100vh",background:"#f5f6fa",fontFamily:"'Inter','Segoe UI',Arial,sans-serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        input[type=range]{-webkit-appearance:none;height:4px;border-radius:99px;background:#e2e8f0;outline:none;}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#6366f1;cursor:pointer;border:3px solid white;box-shadow:0 0 0 1px #6366f1;}
        select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%239ca3af' d='M6 8L1 3h10z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;}
        .pill-btn{border:none;cursor:pointer;border-radius:20px;padding:5px 12px;font-size:11px;font-weight:600;transition:all 0.15s;}
        .fade-in{animation:fadeIn 0.3s ease;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(4px);}to{opacity:1;transform:translateY(0);}}
      `}</style>

      {/* Header */}
      <div style={{background:"linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%)",padding:"0 28px",height:56,display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 2px 20px rgba(99,102,241,0.3)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,background:"rgba(255,255,255,0.2)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>💶</div>
          <span style={{fontSize:18,fontWeight:800,color:"white",letterSpacing:-0.5}}>SalaryNet</span>
          <span style={{fontSize:11,background:"rgba(255,255,255,0.2)",color:"white",padding:"2px 8px",borderRadius:99,fontWeight:600}}>2024–2025</span>
        </div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.7)",fontWeight:500}}>{Object.keys(COUNTRIES).length} pays · Données fiscales officielles</div>
      </div>

      <div style={{maxWidth:1020,margin:"0 auto",padding:"24px 16px"}}>

        {/* Country grid */}
        <div style={{background:"white",borderRadius:16,padding:"18px",marginBottom:16,boxShadow:"0 1px 3px rgba(0,0,0,0.06),0 4px 16px rgba(0,0,0,0.04)"}}>
          <div style={{fontSize:10,fontWeight:700,color:"#9ca3af",letterSpacing:1,textTransform:"uppercase",marginBottom:12}}>Sélectionnez un pays</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {Object.entries(COUNTRIES).map(([k,v])=>(
              <button key={k} onClick={()=>setCountry(k)}
                style={{border:"none",borderRadius:10,padding:"7px 10px",background:country===k?"#6366f1":"#f5f6fa",cursor:"pointer",display:"flex",alignItems:"center",gap:5,transition:"all 0.15s",transform:country===k?"scale(1.05)":"scale(1)",boxShadow:country===k?"0 2px 8px rgba(99,102,241,0.35)":"none"}}>
                <span style={{fontSize:17}}>{v.flag}</span>
                <span style={{fontSize:11,fontWeight:700,color:country===k?"white":"#6b7280"}}>{k}</span>
                {v.hasRegion&&<span style={{fontSize:7,background:country===k?"rgba(255,255,255,0.3)":"#fbbf24",color:country===k?"white":"white",borderRadius:99,padding:"1px 4px",fontWeight:700}}>★</span>}
              </button>
            ))}
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          {/* LEFT */}
          <div style={{display:"flex",flexDirection:"column",gap:14}}>

            {/* Region selector */}
            {(country==="US"||country==="CH")&&(
              <div className="fade-in" style={{background:"white",borderRadius:16,padding:"18px",boxShadow:"0 1px 3px rgba(0,0,0,0.06)",borderLeft:`4px solid ${country==="US"?"#f43f5e":"#f59e0b"}`}}>
                <div style={{fontSize:10,fontWeight:700,color:"#9ca3af",letterSpacing:1,textTransform:"uppercase",marginBottom:10}}>
                  {country==="US"?"🇺🇸 État fédéré":"🇨🇭 Canton"}
                </div>
                {country==="US"?(
                  <>
                    <select value={usState} onChange={e=>setUsState(e.target.value)}
                      style={{width:"100%",padding:"10px 12px",border:"1.5px solid #e2e8f0",borderRadius:10,fontSize:13,color:"#1a1a2e",background:"white",outline:"none",marginBottom:10}}>
                      {Object.entries(US_STATES).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([k,v])=>(
                        <option key={k} value={k}>{v.name} ({k}) — {v.rate===0?"Exonéré":(v.rate*100).toFixed(1)+"%"}</option>
                      ))}
                    </select>
                    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                      {[["CA","CA 9.3%"],["TX","TX 0%"],["NY","NY 10.9%"],["FL","FL 0%"],["WA","WA 0%"],["OR","OR 9.9%"]].map(([k,l])=>(
                        <button key={k} className="pill-btn" onClick={()=>setUsState(k)}
                          style={{background:usState===k?"#f43f5e":"#fef2f2",color:usState===k?"white":"#be123c"}}>{l}</button>
                      ))}
                    </div>
                    {result?.detail&&(
                      <div style={{marginTop:12,display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
                        {[["Fédéral",result.detail.fed],["État",result.detail.state],["FICA",result.socialEmployee]].map(([l,v])=>(
                          <div key={l} style={{background:"#fef2f2",borderRadius:8,padding:"8px",textAlign:"center"}}>
                            <div style={{fontSize:10,color:"#9ca3af",marginBottom:2}}>{l}</div>
                            <div style={{fontSize:12,fontWeight:700,color:"#be123c"}}>{fmt(v/div,sym)}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ):(
                  <>
                    <select value={chCanton} onChange={e=>setChCanton(e.target.value)}
                      style={{width:"100%",padding:"10px 12px",border:"1.5px solid #e2e8f0",borderRadius:10,fontSize:13,color:"#1a1a2e",background:"white",outline:"none",marginBottom:10}}>
                      {Object.entries(CH_CANTONS).sort((a,b)=>a[1].rate-b[1].rate).map(([k,v])=>(
                        <option key={k} value={k}>{v.name} — {(v.rate*100).toFixed(1)}% cantonal</option>
                      ))}
                    </select>
                    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                      {[["ZG","Zoug 6.5%"],["SZ","Schwyz 8%"],["ZH","Zurich 13%"],["GE","Genève 17.5%"],["VD","Vaud 15.5%"],["BS","Bâle 19.5%"]].map(([k,l])=>(
                        <button key={k} className="pill-btn" onClick={()=>setChCanton(k)}
                          style={{background:chCanton===k?"#f59e0b":"#fffbeb",color:chCanton===k?"white":"#92400e"}}>{l}</button>
                      ))}
                    </div>
                    {result?.detail&&(
                      <div style={{marginTop:12,display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6}}>
                        {[["Fédéral",result.detail.fed],["Cantonal",result.detail.cant],["AVS/AI",result.socialEmployee]].map(([l,v])=>(
                          <div key={l} style={{background:"#fffbeb",borderRadius:8,padding:"8px",textAlign:"center"}}>
                            <div style={{fontSize:10,color:"#9ca3af",marginBottom:2}}>{l}</div>
                            <div style={{fontSize:12,fontWeight:700,color:"#92400e"}}>{fmt(v/div,sym)}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Salary input */}
            <div style={{background:"white",borderRadius:16,padding:"18px",boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}>
              <div style={{fontSize:10,fontWeight:700,color:"#9ca3af",letterSpacing:1,textTransform:"uppercase",marginBottom:12}}>Salaire brut annuel</div>
              <div style={{position:"relative",marginBottom:14}}>
                <input type="number" value={gross} onChange={e=>setGross(Math.max(0,Number(e.target.value)))}
                  style={{width:"100%",padding:"14px 48px 14px 16px",fontSize:24,fontWeight:800,border:"2px solid #6366f1",borderRadius:12,outline:"none",color:"#1a1a2e",background:"white",letterSpacing:-0.5}}/>
                <span style={{position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",fontSize:16,color:"#9ca3af",fontWeight:700}}>{sym}</span>
              </div>
              <input type="range" min="5000" max="500000" step="1000" value={gross} onChange={e=>setGross(Number(e.target.value))} style={{width:"100%",marginBottom:4}}/>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"#c4c9d4",marginBottom:14}}><span>5k</span><span>250k</span><span>500k</span></div>
              <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:14}}>
                {[25000,35000,50000,70000,100000,150000,200000].map(v=>(
                  <button key={v} className="pill-btn" onClick={()=>setGross(v)}
                    style={{background:gross===v?"#6366f1":"#f5f6fa",color:gross===v?"white":"#6b7280"}}>
                    {v/1000}k
                  </button>
                ))}
              </div>
              <div style={{display:"flex",gap:8}}>
                {[["annual","Annuel"],["monthly","Mensuel"]].map(([k,l])=>(
                  <button key={k} onClick={()=>setPeriod(k)}
                    style={{flex:1,padding:"9px",border:"none",borderRadius:10,background:period===k?"#6366f1":"#f5f6fa",color:period===k?"white":"#6b7280",fontWeight:700,fontSize:13,cursor:"pointer",transition:"all 0.15s"}}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT — Results */}
          {result&&(
            <div className="fade-in" style={{display:"flex",flexDirection:"column",gap:14}}>
              {/* Hero result */}
              <div style={{background:"linear-gradient(135deg,#6366f1,#8b5cf6)",borderRadius:16,padding:"22px",color:"white",boxShadow:"0 4px 20px rgba(99,102,241,0.35)"}}>
                <div style={{fontSize:11,fontWeight:600,opacity:0.75,marginBottom:4}}>{c.flag} {c.name} · {period==="monthly"?"Salaire mensuel net":"Salaire annuel net"}</div>
                <div style={{fontSize:42,fontWeight:800,letterSpacing:-2,lineHeight:1}}>{fmt(result.net/div,sym)}</div>
                <div style={{fontSize:13,opacity:0.8,marginTop:6}}>sur {fmt(gross/div,sym)} brut · taux net {netPct}%</div>
                <div style={{marginTop:14,height:1,background:"rgba(255,255,255,0.2)"}}/>
                <div style={{marginTop:12,display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  <div><div style={{fontSize:10,opacity:0.6,marginBottom:2}}>Net mensuel</div><div style={{fontSize:15,fontWeight:700}}>{fmt(result.net/12,sym)}</div></div>
                  <div><div style={{fontSize:10,opacity:0.6,marginBottom:2}}>Coût employeur</div><div style={{fontSize:15,fontWeight:700}}>{fmt((gross+result.socialEmployer)/div,sym)}</div></div>
                </div>
              </div>

              {/* Donut + breakdown */}
              <div style={{background:"white",borderRadius:16,padding:"18px",boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:10,fontWeight:700,color:"#9ca3af",letterSpacing:1,textTransform:"uppercase",marginBottom:14}}>Répartition</div>
                <div style={{display:"flex",alignItems:"center",gap:18}}>
                  <DonutChart net={result.net} social={result.socialEmployee} tax={result.tax} gross={gross} size={150}/>
                  <div style={{flex:1,display:"flex",flexDirection:"column",gap:12}}>
                    {[{l:"Net",v:result.net,c:"#6366f1"},{l:"Charges salariales",v:result.socialEmployee,c:"#f43f5e"},{l:"Impôt revenu",v:result.tax,c:"#f59e0b"}].map(item=>{
                      const pct=Math.round((item.v/gross)*100);
                      return(
                        <div key={item.l}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"#374151",fontWeight:500}}>
                              <div style={{width:8,height:8,borderRadius:"50%",background:item.c}}/>
                              {item.l}
                            </div>
                            <span style={{fontSize:12,fontWeight:700,color:item.c}}>{pct}%</span>
                          </div>
                          <div style={{background:"#f5f6fa",borderRadius:99,height:5,overflow:"hidden"}}>
                            <div style={{width:pct+"%",background:item.c,height:"100%",borderRadius:99,transition:"width 0.5s cubic-bezier(.4,0,.2,1)"}}/>
                          </div>
                          <div style={{fontSize:11,color:"#9ca3af",marginTop:2}}>{fmt(item.v/div,sym)}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mini stat grid */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[
                  {l:"Taux impôt",v:Math.round((result.tax/gross)*100)+"%",sub:"impôt / brut",c:"#fef9c3"},
                  {l:"Taux total",v:Math.round(((result.tax+result.socialEmployee)/gross)*100)+"%",sub:"tous prélèvements",c:"#fce7f3"},
                ].map(s=>(
                  <div key={s.l} style={{background:s.c,borderRadius:12,padding:"12px 14px"}}>
                    <div style={{fontSize:10,color:"#9ca3af",marginBottom:3}}>{s.l}</div>
                    <div style={{fontSize:22,fontWeight:800,color:"#1a1a2e"}}>{s.v}</div>
                    <div style={{fontSize:10,color:"#6b7280"}}>{s.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Ranking */}
        {result&&(
          <div style={{background:"white",borderRadius:16,padding:"20px",marginTop:16,boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
              <div>
                <div style={{fontSize:14,fontWeight:700,color:"#1a1a2e"}}>Comparaison internationale</div>
                <div style={{fontSize:12,color:"#9ca3af",marginTop:1}}>Taux de rétention net pour {fmt(gross,sym)} brut · {period==="monthly"?"mensuel":"annuel"}</div>
              </div>
              <div style={{fontSize:11,background:"#f0fdf4",color:"#16a34a",padding:"4px 10px",borderRadius:99,fontWeight:600}}>
                #{ranking.findIndex(r=>r.k===country)+1} / {ranking.length}
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {ranking.map(({k,v,net,pct},i)=>{
                const isCurrent=k===country;
                return(
                  <div key={k} onClick={()=>setCountry(k)}
                    style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",borderRadius:8,cursor:"pointer",background:isCurrent?"#f5f3ff":"transparent",transition:"background 0.15s"}}>
                    <div style={{width:18,fontSize:10,fontWeight:700,color:i<3?"#f59e0b":"#d1d5db",textAlign:"center"}}>{i+1}</div>
                    <div style={{width:20,textAlign:"center",fontSize:15}}>{v.flag}</div>
                    <div style={{width:105,fontSize:11,fontWeight:isCurrent?700:500,color:isCurrent?"#6366f1":"#374151",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
                      {v.name}{k==="US"&&isCurrent?" ("+usState+")":k==="CH"&&isCurrent?" ("+chCanton+")":""}
                    </div>
                    <div style={{flex:1,background:"#f5f6fa",borderRadius:99,height:14,overflow:"hidden"}}>
                      <div style={{width:pct+"%",background:isCurrent?"#6366f1":i===0?"#10b981":"#c7d2fe",height:"100%",borderRadius:99,transition:"width 0.5s cubic-bezier(.4,0,.2,1)",display:"flex",alignItems:"center",justifyContent:"flex-end",paddingRight:4}}>
                        {pct>15&&<span style={{fontSize:8,fontWeight:700,color:"white"}}>{pct}%</span>}
                      </div>
                    </div>
                    <div style={{width:90,fontSize:11,fontWeight:600,color:"#1a1a2e",textAlign:"right"}}>{fmt(net,v.symbol)}</div>
                  </div>
                );
              })}
            </div>
            <div style={{marginTop:12,fontSize:10,color:"#c4c9d4",borderTop:"1px solid #f5f6fa",paddingTop:10}}>
              Calcul pour célibataire sans enfant. Cliquez sur un pays pour le sélectionner. Taux de change indicatifs.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
