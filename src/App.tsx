import { useState, useRef, useCallback } from "react";
import { KATEGORIEN, LEVELS, HISTORY, RANGE_LENGTH, SPARTEN_MAP, ALLE_SPARTEN, initIns } from "./data/foundations";
import { css } from "./styles/globalCss";
import { T, UI } from "./styles/tokens";
import type { Answer, Insurances } from "./types/domain";
import { calcKatPts, calcTotal, getLevel, getNextRec, getPotGain } from "./utils/insurance";
import BackBtn from "./components/ui/BackBtn";
import Btn from "./components/ui/Btn";
import Card from "./components/ui/Card";
import LevelBadge from "./components/ui/LevelBadge";
import LevelUpOverlay from "./components/ui/LevelUpOverlay";
import PointsPop from "./components/ui/PointsPop";
import ProgressBar from "./components/ui/ProgressBar";

// ─── SVG ICONS ────────────────────────────────────────────────
const Icon = {
  Shield: ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Home:   ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="20" height="20"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Chart:  ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="20" height="20"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  Plus:   ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="22" height="22"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>,
  Grid:   ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="20" height="20"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  Bell:   ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="20" height="20"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
  ChevL:  ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><polyline points="15 18 9 12 15 6"/></svg>,
  Info:   ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  Check:  ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16"><polyline points="20 6 9 17 4 12"/></svg>,
  Arrow:  ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>,
};

const Bar = ProgressBar;

// ─── SCREENS ──────────────────────────────────────────────────

type HomeComputed = {
  total: number;
  lv: (typeof LEVELS)[number];
  nextLv: (typeof LEVELS)[number] | undefined;
  ptsToNext: number;
  rec: any;
  answered: number;
};


const HomeHeader = ({ rec, nav, ins }: { rec: any; nav: any; ins: Insurances }) => (
  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:UI.headerPadding,animation:"headerIn 280ms cubic-bezier(.16,1,.3,1) both"}}>
    <div>
      <div className="sora" style={{fontSize:22,fontWeight:800}}>Hey Tim</div>
      <div style={{fontSize:14,color:T.textSub,marginTop:2}}>
        {rec ? `Heute: +${getPotGain(rec,ins)} Punkte möglich` : "Alles auf dem neuesten Stand"}
      </div>
    </div>
    <button className="btn-p" onClick={() => nav("update")} style={{background:"none",border:"none",color:T.textSub,display:"flex",alignItems:"center",gap:4,padding:8}}>
      <Icon.Bell />
      <div style={{width:7,height:7,borderRadius:"50%",background:T.warn,position:"absolute",marginLeft:12,marginTop:-10}} />
    </button>
  </div>
);

const HomeLevelHeroCard = ({ total, lv, nextLv, ptsToNext, answered }: HomeComputed) => (
  <Card style={{textAlign:"center",padding:"28px 20px",marginBottom:UI.sectionGap,animation:"fadeIn 300ms ease 300ms both",background:`linear-gradient(160deg,${T.bgCard} 60%,${lv.glow})`}}>
    <div style={{marginBottom:14}}><LevelBadge pts={total} size={72}/></div>
    <div className="sora" style={{fontSize:26,fontWeight:800,color:lv.color,marginBottom:4}}>{lv.label}</div>
    <div style={{fontSize:14,color:T.textSub,marginBottom:18,lineHeight:1.5}}>
      {total<30?"Starte deine Absicherung":total<55?"Gut unterwegs":total<75?"Stark aufgestellt":"Hervorragend abgesichert"}
    </div>
    <div style={{textAlign:"left",marginBottom:8}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <span style={{fontSize:12,color:T.textSub}}>{total} Fortschritt</span>
        {nextLv&&<span style={{fontSize:12,color:lv.color,fontWeight:600}}>Noch {ptsToNext} bis {nextLv.label}</span>}
      </div>
      <Bar pct={nextLv?Math.round(((total-lv.min)/(nextLv.min-lv.min))*100):100} color={lv.color} height={6} delay={400}/>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginTop:16}}>
      {[
        {label:"Fortschritt",val:total},
        {label:"Aktiv",val:answered},
        {label:"bis "+( nextLv?.label||"Max"),val:nextLv?ptsToNext:0},
      ].map(s=>(
        <div key={s.label} style={{background:T.bg,borderRadius:10,padding:"10px 6px",textAlign:"center"}}>
          <div className="sora" style={{fontSize:20,fontWeight:800,color:lv.color}}>{s.val}</div>
          <div style={{fontSize:10,color:T.textHint,marginTop:2,fontWeight:600,letterSpacing:.4,textTransform:"uppercase"}}>{s.label}</div>
        </div>
      ))}
    </div>
  </Card>
);

const HomeRecommendationCard = ({ rec, ins, nav }: { rec: any; ins: Insurances; nav: any }) => {
  if (!rec) return null;
  return (
    <Card style={{marginBottom:UI.sectionGap,border:`1px solid ${T.primary}44`,animation:"slideUp 400ms cubic-bezier(.16,1,.3,1) 1000ms both"}}>
      <div style={{fontSize:UI.eyebrowSize,fontWeight:700,color:T.primary,letterSpacing:UI.eyebrowSpacing,textTransform:"uppercase",marginBottom:10}}>Empfehlung</div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
        <div>
          <div style={{fontSize:16,fontWeight:700,marginBottom:2}}>{rec.label}</div>
          <div style={{fontSize:13,color:T.textSub}}>{rec.hint}</div>
        </div>
        <div style={{fontSize:22,fontWeight:800,color:T.success,flexShrink:0,marginLeft:12}}>+{getPotGain(rec,ins)}</div>
      </div>
      <Btn pulse onClick={()=>nav("add",false,rec.key)}>Jetzt verbessern</Btn>
    </Card>
  );
};

const HomeCategoryProgress = ({ ins, nav }: { ins: Insurances; nav: any }) => (
  <Card style={{marginBottom:UI.sectionGap}}>
    <div style={{fontSize:UI.eyebrowSize,fontWeight:700,color:T.textSub,letterSpacing:UI.eyebrowSpacing,textTransform:"uppercase",marginBottom:14,animation:"fadeIn 300ms ease 1400ms both"}}>Dein Fortschritt</div>
    {KATEGORIEN.map((k,i)=>{
      const kPts = calcKatPts(k,ins);
      const kPct = Math.round((kPts/k.maxPts)*100);
      const col  = kPct<40?T.danger:kPct<70?T.warn:T.success;
      return (
        <div key={k.key} style={{marginBottom:i<KATEGORIEN.length-1?14:0,cursor:"pointer",animation:`slideUp 320ms cubic-bezier(.16,1,.3,1) ${1400+i*80}ms both`}}
          onClick={()=>nav("bereiche",false,k.key)}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
            <span style={{fontSize:13,fontWeight:600}}>{k.label}</span>
            <span style={{fontSize:12,color:col,fontWeight:700}}>{kPts}/{k.maxPts}</span>
          </div>
          <Bar pct={kPct} color={col} height={4} delay={1450+i*80}/>
        </div>
      );
    })}
  </Card>
);

const HomeStatusCard = ({ lv, nav }: { lv: (typeof LEVELS)[number]; nav: any }) => (
  <Card style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 16px",animation:"fadeIn 300ms ease 2000ms both"}}>
    <div>
      <div style={{fontSize:UI.eyebrowSize,fontWeight:700,color:T.textSub,letterSpacing:UI.eyebrowSpacing,textTransform:"uppercase",marginBottom:4}}>Status</div>
      <div style={{fontSize:14,fontWeight:700,color:lv.color}}>Top 36% deiner Gruppe</div>
    </div>
    <button className="btn-p" onClick={()=>nav("status")}
      style={{display:"flex",alignItems:"center",gap:6,background:"none",border:"none",color:T.textSub,fontSize:13,fontFamily:"inherit"}}>
      Verlauf ansehen <Icon.Arrow/>
    </button>
  </Card>
);

// S1: Home
const HomeScreen = ({nav,ins}:any)=>{
  const total = calcTotal(ins);
  const lv = getLevel(total);
  const nextLv = LEVELS[LEVELS.indexOf(lv)+1];
  const ptsToNext = nextLv?nextLv.min-total:0;
  const rec = getNextRec(ins);
  const answered = ALLE_SPARTEN.filter(s=>ins[s.key]?.answer!==null).length;

  return (
    <div>
      <HomeHeader rec={rec} nav={nav} ins={ins} />
      <HomeLevelHeroCard total={total} lv={lv} nextLv={nextLv} ptsToNext={ptsToNext} rec={rec} answered={answered} />
      <HomeRecommendationCard rec={rec} ins={ins} nav={nav} />
      <HomeCategoryProgress ins={ins} nav={nav} />
      <HomeStatusCard lv={lv} nav={nav} />
    </div>
  );
};

const StatusHeader = ({ nav }: { nav: any }) => (
  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:UI.headerPadding}}>
    <div style={{display:"flex",alignItems:"center",gap:12}}>
      <BackBtn onClick={()=>nav("home",true)}/>
      <span className="sora" style={{fontSize:18,fontWeight:700}}>Status & Verlauf</span>
    </div>
    <button className="btn-p" style={{background:"none",border:"none",color:T.textSub}}><Icon.Info/></button>
  </div>
);

const StatusLevelCard = ({ total, lv, nextLv }: { total: number; lv: (typeof LEVELS)[number]; nextLv: any }) => (
  <Card style={{marginBottom:UI.sectionGap,display:"flex",alignItems:"center",gap:14,padding:"18px 16px"}}>
    <LevelBadge pts={total} size={56}/>
    <div style={{flex:1}}>
      <div className="sora" style={{fontSize:18,fontWeight:700,color:lv.color}}>{lv.label}</div>
      <div style={{fontSize:13,color:T.textSub}}>Gut unterwegs</div>
      <div style={{fontSize:24,fontWeight:800,marginTop:4}}>{total} <span style={{fontSize:14,color:T.textSub,fontWeight:400}}>Fortschritt</span></div>
      {nextLv&&<div style={{fontSize:12,color:T.textHint}}>Noch {nextLv.min-total} bis {nextLv.label}</div>}
    </div>
  </Card>
);

const StatusRangeToggle = ({ range, setRange }: { range: string; setRange: (r: string)=>void }) => (
  <div style={{display:"flex",gap:8,marginBottom:UI.sectionGap}}>
    {["4W","3M","12M"].map(r=>(
      <button key={r} onClick={()=>setRange(r)} className="btn-p"
        style={{flex:1,height:34,borderRadius:8,border:`1px solid ${range===r?T.primary:T.border}`,background:range===r?`${T.primary}18`:T.bgCard,color:range===r?T.primary:T.textSub,fontFamily:"inherit",fontSize:13,fontWeight:600}}>
        {r}
      </button>
    ))}
  </div>
);

const StatusGraphCard = ({
  data, nextLv, lv, tooltip, setTooltip, x, y, W, H, pad
}: any) => (
  <Card style={{marginBottom:UI.sectionGap,padding:"18px 14px"}}>
    <div style={{fontSize:12,fontWeight:700,color:T.textSub,letterSpacing:.6,textTransform:"uppercase",marginBottom:14}}>Dein Verlauf</div>
    <div style={{position:"relative"}}>
      {nextLv&&(
        <div style={{position:"absolute",top:y(nextLv.min)-(H-20),left:pad,right:pad,borderTop:`1px dashed ${lv.color}44`,display:"flex",justifyContent:"flex-end"}}>
          <span style={{fontSize:10,color:lv.color,marginTop:-8,background:T.bgCard,padding:"0 4px"}}>{nextLv.label} ({nextLv.min})</span>
        </div>
      )}
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{overflow:"visible"}}>
        <defs>
          <linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lv.color} stopOpacity=".2"/>
            <stop offset="100%" stopColor={lv.color} stopOpacity="0"/>
          </linearGradient>
        </defs>
        <path d={`M${x(0)} ${y(data[0].pts)} ${data.map((_: any,i: number)=>`L${x(i)} ${y(data[i].pts)}`).join(" ")} L${x(data.length-1)} ${H} L${x(0)} ${H} Z`} fill="url(#gfill)"/>
        <polyline points={data.map((_: any,i: number)=>`${x(i)},${y(data[i].pts)}`).join(" ")} fill="none" stroke={lv.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        {data.map((d: any,i: number)=>(
          <g key={i} onClick={()=>setTooltip(tooltip===i?null:i)} style={{cursor:"pointer"}}>
            <circle cx={x(i)} cy={y(d.pts)} r="5" fill={T.bgCard} stroke={lv.color} strokeWidth={d.event?"2":"1.5"}/>
            {d.event&&<circle cx={x(i)} cy={y(d.pts)} r="3" fill={lv.color}/>}
          </g>
        ))}
      </svg>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
        {data.map((d: any,i: number)=><span key={i} style={{fontSize:10,color:T.textHint}}>{d.week}</span>)}
      </div>
      {tooltip!==null&&data[tooltip]&&(
        <div style={{position:"absolute",top:0,left:Math.max(0,Math.min(x(tooltip)-60,W-140)),background:T.bgCard2,border:`1px solid ${T.border}`,borderRadius:10,padding:"9px 12px",fontSize:12,minWidth:132}}>
          <div style={{fontWeight:700,color:T.text,marginBottom:2}}>{data[tooltip].week}</div>
          <div style={{color:T.textSub}}>{data[tooltip].pts} Fortschritt</div>
          {data[tooltip].event&&<div style={{color:T.success,marginTop:2}}>{data[tooltip].event}</div>}
        </div>
      )}
    </div>
  </Card>
);

const StatusStatsRow = ({ gains }: { gains: {label: string; sub: string}[] }) => (
  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:UI.sectionGap}}>
    {gains.map((g,i)=>(
      <Card key={i} style={{textAlign:"center",padding:"12px 8px"}}>
        <div className="sora" style={{fontSize:20,fontWeight:800,color:T.success}}>{g.label}</div>
        <div style={{fontSize:10,color:T.textHint,marginTop:2,fontWeight:600,letterSpacing:.4,textTransform:"uppercase"}}>{g.sub}</div>
      </Card>
    ))}
  </div>
);

const StatusLevelRoad = ({ total, lv, nextLv }: { total: number; lv: any; nextLv: any }) => (
  <Card style={{marginBottom:UI.sectionGap}}>
    <div style={{fontSize:UI.eyebrowSize,fontWeight:700,color:T.textSub,letterSpacing:UI.eyebrowSpacing,textTransform:"uppercase",marginBottom:14}}>Level-Weg</div>
    <div style={{display:"flex",alignItems:"center",gap:0}}>
      {LEVELS.map((l,i)=>{
        const isActive = l.key===lv.key;
        const isPast   = total>=l.min;
        return (
          <div key={l.key} style={{flex:1,textAlign:"center"}}>
            <div style={{display:"flex",alignItems:"center"}}>
              <div style={{flex:1,height:2,background:isPast?l.color:T.border}}/>
              <div style={{width:10,height:10,borderRadius:"50%",background:isPast?l.color:T.border,border:isActive?`2px solid ${l.color}`:undefined,flexShrink:0}}/>
              {i<LEVELS.length-1&&<div style={{flex:1,height:2,background:total>l.max?LEVELS[i+1].color:T.border}}/>}
            </div>
            <div style={{fontSize:9,color:isActive?l.color:T.textHint,fontWeight:isActive?700:400,marginTop:6}}>{l.label}</div>
          </div>
        );
      })}
    </div>
    {nextLv&&<div style={{fontSize:12,color:T.textSub,textAlign:"center",marginTop:12}}>Nächstes Ziel: <span style={{color:nextLv.color,fontWeight:700}}>{nextLv.label}</span></div>}
  </Card>
);

const StatusGainsHistory = () => {
  const events = HISTORY.filter(h=>h.event);
  return (
    <Card style={{marginBottom:UI.sectionGap}}>
      <div style={{fontSize:UI.eyebrowSize,fontWeight:700,color:T.textSub,letterSpacing:UI.eyebrowSpacing,textTransform:"uppercase",marginBottom:12}}>Was dich verbessert hat</div>
      {events.map((h,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:i<events.length-1?`1px solid ${T.border}`:"none"}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:T.success,flexShrink:0}}/>
          <span style={{fontSize:13,color:T.text,flex:1}}>{h.event}</span>
          <span style={{fontSize:12,color:T.textHint}}>{h.week}</span>
        </div>
      ))}
    </Card>
  );
};

const StatusScoreBreakdown = ({ ins }: { ins: Insurances }) => (
  <Card>
    <div style={{fontSize:UI.eyebrowSize,fontWeight:700,color:T.textSub,letterSpacing:UI.eyebrowSpacing,textTransform:"uppercase",marginBottom:12}}>Wie dein Status entsteht</div>
    {KATEGORIEN.map((k,i)=>{
      const kPts=calcKatPts(k,ins);
      return (
        <div key={k.key} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:i<KATEGORIEN.length-1?`1px solid ${T.border}`:"none"}}>
          <span style={{fontSize:13,color:T.textSub}}>{k.label}</span>
          <span style={{fontSize:13,fontWeight:700,color:T.text}}>{kPts}/{k.maxPts}</span>
        </div>
      );
    })}
  </Card>
);

// S2: Status & Verlauf
const StatusScreen = ({nav,ins}:any)=>{
  const total = calcTotal(ins);
  const lv = getLevel(total);
  const nextLv = LEVELS[LEVELS.indexOf(lv)+1];
  const [range,setRange] = useState("4W");
  const [tooltip,setTooltip] = useState<number|null>(null);
  const H=100,W=280,pad=20;
  const data = HISTORY.slice(-(RANGE_LENGTH[range] || 4));
  const minV = Math.min(...data.map(d=>d.pts))-5;
  const maxV = Math.max(...data.map(d=>d.pts))+5;
  const x=(i:number)=>pad+(i/(data.length-1))*(W-pad*2);
  const y=(v:number)=>H-pad-((v-minV)/(maxV-minV))*(H-pad*2);
  const gained = data[data.length-1].pts-data[0].pts;
  const gains = [{label:"+"+gained,sub:"verbessert"},{label:""+gained,sub:"aktiv"},{label:""+(nextLv?nextLv.min-total:0),sub:"bis "+( nextLv?.label||"Max")}];

  return (
    <div style={{animation:"slideInR .28s cubic-bezier(.16,1,.3,1) both"}}>
      <StatusHeader nav={nav} />
      <StatusLevelCard total={total} lv={lv} nextLv={nextLv} />
      <StatusRangeToggle range={range} setRange={setRange} />
      <StatusGraphCard data={data} nextLv={nextLv} lv={lv} tooltip={tooltip} setTooltip={setTooltip} x={x} y={y} W={W} H={H} pad={pad} />
      <StatusStatsRow gains={gains} />
      <StatusLevelRoad total={total} lv={lv} nextLv={nextLv} />
      <StatusGainsHistory />
      <StatusScoreBreakdown ins={ins} />
    </div>
  );
};

// S3: Next Step
const NextStepScreen = ({nav,ins,sparteKey}:any)=>{
  const sparte = SPARTEN_MAP[sparteKey]||ALLE_SPARTEN[0];
  const pot    = getPotGain(sparte,ins);
  return (
    <div style={{animation:"slideInR .28s cubic-bezier(.16,1,.3,1) both"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"24px 0 20px"}}>
        <BackBtn onClick={()=>nav("home",true)}/>
        <span className="sora" style={{fontSize:18,fontWeight:700}}>Verbesserung</span>
      </div>
      <Card style={{marginBottom:16,textAlign:"center",padding:"32px 20px",border:`1px solid ${T.success}33`}}>
        <div style={{fontSize:36,fontWeight:900,color:T.success,fontFamily:"'Sora',system-ui",marginBottom:8}}>+{pot}</div>
        <div style={{fontSize:12,color:T.textSub,letterSpacing:.6,textTransform:"uppercase",marginBottom:16}}>Punkte möglich</div>
        <div className="sora" style={{fontSize:20,fontWeight:700,marginBottom:8}}>{sparte.label}</div>
        <div style={{fontSize:14,color:T.textSub}}>Aktuell nicht ausreichend abgesichert</div>
      </Card>
      <Card style={{marginBottom:16}}>
        <div style={{fontSize:11,fontWeight:700,color:T.textSub,letterSpacing:.8,textTransform:"uppercase",marginBottom:10}}>Warum wichtig?</div>
        <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
          <div style={{color:T.primary,flexShrink:0,marginTop:2}}><Icon.Shield/></div>
          <div style={{fontSize:14,color:T.text,lineHeight:1.7}}>{sparte.hint}</div>
        </div>
      </Card>
      <Btn onClick={()=>nav("add",false,sparte.key)} style={{marginBottom:8}}>Jetzt prüfen</Btn>
      <Btn secondary onClick={()=>nav("home",true)}>Später</Btn>
    </div>
  );
};

// S4: Add
const AddScreen = ({nav,ins,setIns,sparteKey,showPoints,showLevelUp}:any)=>{
  const sparte   = SPARTEN_MAP[sparteKey]||ALLE_SPARTEN[0];
  const existing = ins[sparte.key];
  const [answer,setAnswer]   = useState<Answer>(existing?.answer||null);
  const [anbieter,setAnbieter] = useState(existing?.anbieter||"");
  const [tarif,setTarif]     = useState<"basis"|"plus"|"premium">(existing?.tarif||"basis");
  const [saved,setSaved]     = useState(false);
  const oldTotal = calcTotal(ins);
  const oldLv    = getLevel(oldTotal);

  const handleSave = ()=>{
    const newIns = {...ins,[sparte.key]:{answer,anbieter,tarif}};
    const newTotal = calcTotal(newIns);
    const newLv    = getLevel(newTotal);
    const gain     = newTotal-oldTotal;
    setIns(newIns);
    setSaved(true);
    if(gain>0) {
      setTimeout(()=>showPoints(`+${gain} Punkte`),200);
      if(newLv.key!==oldLv.key) setTimeout(()=>showLevelUp(oldLv,newLv),1000);
    }
    setTimeout(()=>nav("home"),350);
  };

  return (
    <div style={{animation:"slideInR .28s cubic-bezier(.16,1,.3,1) both"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"24px 0 20px"}}>
        <BackBtn onClick={()=>nav("bereiche",true,sparte.kategorie)}/>
        <span className="sora" style={{fontSize:18,fontWeight:700}}>Versicherung hinzufügen</span>
      </div>
      <Card style={{marginBottom:16}}>
        <div style={{fontSize:15,fontWeight:600,marginBottom:16}}>Hast du eine {sparte.label}?</div>
        <div style={{display:"flex",gap:8}}>
          {(["Ja","Nein","Unsicher"] as const).map(o=>{
            const v=o.toLowerCase() as Answer;
            const ac=answer===v;
            const col=ac?(v==="nein"?T.danger:v==="unsicher"?T.warn:T.success):T.border;
            return (
              <button key={o} onClick={()=>setAnswer(v)} className="btn-p"
                style={{flex:1,height:44,borderRadius:10,border:`1px solid ${col}`,
                  background:ac?`${col}18`:T.bgCard,color:ac?col:T.textSub,
                  fontFamily:"inherit",fontSize:14,fontWeight:600}}>
                {o}
              </button>
            );
          })}
        </div>
        {answer==="ja"&&(
          <div style={{marginTop:16,paddingTop:16,borderTop:`1px solid ${T.border}`,display:"flex",flexDirection:"column",gap:12,animation:"slideUp .3s ease both"}}>
            <div>
              <div style={{fontSize:11,fontWeight:700,color:T.textSub,letterSpacing:.6,marginBottom:6}}>ANBIETER (OPTIONAL)</div>
              <input value={anbieter} onChange={e=>setAnbieter(e.target.value)} placeholder="z.B. Allianz, DEVK, HUK…"
                style={{width:"100%",padding:"12px 14px",border:`1px solid ${T.border}`,borderRadius:10,fontSize:14,outline:"none",color:T.text,background:T.bg,fontFamily:"inherit"}}/>
            </div>
            <div>
              <div style={{fontSize:11,fontWeight:700,color:T.textSub,letterSpacing:.6,marginBottom:8}}>TARIF-NIVEAU</div>
              <div style={{display:"flex",gap:8}}>
                {([{k:"basis",l:"Basis"},{k:"plus",l:"Plus"},{k:"premium",l:"Premium"}]).map(t=>(
                  <button key={t.k} onClick={()=>setTarif(t.k as any)} className="btn-p"
                    style={{flex:1,padding:"10px 6px",borderRadius:10,border:`1px solid ${tarif===t.k?T.primary:T.border}`,
                      background:tarif===t.k?`${T.primary}18`:T.bgCard,color:tarif===t.k?T.primary:T.textSub,
                      fontFamily:"inherit",fontSize:12,fontWeight:700,textAlign:"center"}}>
                    {t.l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>
      {saved
        ?<div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,height:48,borderRadius:12,background:`${T.success}18`,color:T.success,fontSize:15,fontWeight:700,animation:"fadeIn .2s ease both"}}><Icon.Check/>Gespeichert</div>
        :<Btn onClick={handleSave} disabled={!answer}>
          {answer==="ja"?"Speichern & Score aktualisieren":answer?"Speichern":"Bitte auswählen"}
        </Btn>
      }
    </div>
  );
};

// S5: Bereiche
const BereicheScreen = ({nav,ins,katKey}:any)=>{
  const kat    = KATEGORIEN.find(k=>k.key===katKey)||KATEGORIEN[0];
  const kPts   = calcKatPts(kat,ins);
  const kPct   = Math.round((kPts/kat.maxPts)*100);
  const col    = kPct<40?T.danger:kPct<70?T.warn:T.success;
  return (
    <div style={{animation:"slideInR .28s cubic-bezier(.16,1,.3,1) both"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"24px 0 16px"}}>
        <BackBtn onClick={()=>nav("home",true)}/>
        <span className="sora" style={{fontSize:18,fontWeight:700}}>{kat.label}</span>
      </div>
      <Card style={{marginBottom:16,textAlign:"center",padding:"20px"}}>
        <div style={{fontSize:11,fontWeight:700,color:T.textSub,letterSpacing:.8,textTransform:"uppercase",marginBottom:8}}>Kategorie-Score</div>
        <div className="sora" style={{fontSize:48,fontWeight:900,color:col,lineHeight:1}}>{kPts}<span style={{fontSize:20,color:T.textHint}}>/{kat.maxPts}</span></div>
        <div style={{marginTop:12}}><Bar pct={kPct} color={col} height={6} delay={100}/></div>
      </Card>
      {kat.sparten.map((s,i)=>{
        const cur = ins[s.key];
        const hasIt = cur?.answer==="ja";
        const pot   = getPotGain(s,ins);
        return (
          <Card key={s.key} style={{marginBottom:10,animation:`slideUp 300ms cubic-bezier(.16,1,.3,1) ${i*70}ms both`}}>
            <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <span style={{fontSize:14,fontWeight:700}}>{s.label}</span>
                  {s.critical&&<span style={{fontSize:10,fontWeight:700,color:T.danger,background:`${T.danger}18`,padding:"2px 7px",borderRadius:99}}>Wichtig</span>}
                </div>
                <div style={{fontSize:12,color:T.textSub,lineHeight:1.5,marginBottom:cur?.answer?8:0}}>{s.hint}</div>
                {cur?.answer&&(
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{width:6,height:6,borderRadius:"50%",background:hasIt?T.success:T.textHint}}/>
                    <span style={{fontSize:12,color:hasIt?T.success:T.textHint,fontWeight:600}}>
                      {hasIt?`${s.label} vorhanden`:cur.answer==="nein"?"Nicht vorhanden":"Unsicher"}
                    </span>
                    {hasIt&&cur.anbieter&&<span style={{fontSize:11,color:T.textHint}}>· {cur.anbieter}</span>}
                  </div>
                )}
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                {pot>0&&<div style={{fontSize:12,fontWeight:700,color:T.success,marginBottom:6}}>+{pot}</div>}
                <button className="btn-p" onClick={()=>nav("add",false,s.key)}
                  style={{background:hasIt?T.bgCard2:`${T.primary}22`,color:hasIt?T.textSub:T.primary,border:`1px solid ${hasIt?T.border:T.primary+"44"}`,borderRadius:8,padding:"6px 12px",fontSize:12,fontWeight:700,fontFamily:"inherit"}}>
                  {hasIt?"Anpassen":"Prüfen"}
                </button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

// S6: Update / Re-Entry
const UpdateScreen = ({nav,ins}:any)=>{
  const total   = calcTotal(ins);
  const lv      = getLevel(total);
  const nextLv  = LEVELS[LEVELS.indexOf(lv)+1];
  const rec     = getNextRec(ins);
  return (
    <div style={{animation:"slideInR .28s cubic-bezier(.16,1,.3,1) both"}}>
      <div style={{padding:"24px 0 20px"}}>
        <div className="sora" style={{fontSize:18,fontWeight:700}}>Update</div>
      </div>
      <Card style={{marginBottom:12,border:`1px solid ${T.success}44`,animation:"slideUp .38s cubic-bezier(.16,1,.3,1) 300ms both"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:40,height:40,borderRadius:10,background:`${T.success}18`,display:"flex",alignItems:"center",justifyContent:"center",color:T.success}}><Icon.Chart/></div>
          <div>
            <div style={{fontSize:15,fontWeight:700,color:T.success}}>+3 Punkte seit letzter Woche</div>
            <div style={{fontSize:12,color:T.textSub,marginTop:2}}>Dein Fortschritt wächst</div>
          </div>
        </div>
      </Card>
      {rec&&(
        <Card style={{marginBottom:12,animation:"slideUp .38s cubic-bezier(.16,1,.3,1) 400ms both"}}>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
            <div style={{width:40,height:40,borderRadius:10,background:`${T.primary}18`,display:"flex",alignItems:"center",justifyContent:"center",color:T.primary}}><Icon.Shield/></div>
            <div>
              <div style={{fontSize:15,fontWeight:700}}>Neue Empfehlung erkannt</div>
              <div style={{fontSize:12,color:T.textSub,marginTop:2}}>{rec.label} · +{getPotGain(rec,ins)} Punkte</div>
            </div>
          </div>
          <Btn onClick={()=>nav("add",false,rec.key)} pulse>Jetzt ansehen</Btn>
        </Card>
      )}
      {nextLv&&(
        <Card style={{marginBottom:24,animation:"slideUp .38s cubic-bezier(.16,1,.3,1) 500ms both"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <LevelBadge pts={nextLv.min} size={40}/>
            <div>
              <div style={{fontSize:13,fontWeight:700}}>Noch {nextLv.min-total} bis {nextLv.label}</div>
              <div style={{fontSize:12,color:T.textSub,marginTop:2}}>Du bist auf dem richtigen Weg</div>
            </div>
          </div>
        </Card>
      )}
      <Btn secondary onClick={()=>nav("home",true)}>Später</Btn>
    </div>
  );
};

// ─── NAV ──────────────────────────────────────────────────────
const NAV = [
  {key:"home",    label:"Home",    icon:()=><Icon.Home/>},
  {key:"status",  label:"Status",  icon:()=><Icon.Chart/>},
  {key:"add",     label:"Hinzu",   icon:()=><Icon.Plus/>},
  {key:"bereiche",label:"Bereiche",icon:()=><Icon.Grid/>},
  {key:"update",  label:"Update",  icon:()=><Icon.Bell/>},
];

// ─── APP ──────────────────────────────────────────────────────
export default function App() {
  const [ins,setIns]         = useState<Insurances>(initIns());
  const [screen,setScreen]   = useState("home");
  const [katKey,setKatKey]   = useState("existenz");
  const [sparteKey,setSparteKey] = useState("bu");
  const [prevScore,setPrevScore] = useState<number|undefined>(undefined);
  const [ptsText,setPtsText] = useState("");
  const [showPts,setShowPts] = useState(false);
  const [lvlData,setLvlData] = useState<{from:any,to:any}|null>(null);
  const ptsTimer = useRef<any>(null);

  const nav = useCallback((to:string,back=false,extra?:string)=>{
    if(to==="bereiche"&&extra) setKatKey(extra);
    if(to==="add"&&extra)      {setSparteKey(extra);setScreen("add");return;}
    if(to==="add")             {setSparteKey(getNextRec(ins)?.key||"bu");setScreen("add");return;}
    setPrevScore(calcTotal(ins));
    setScreen(to);
  },[ins]);

  const showPoints = (text:string)=>{
    if(ptsTimer.current) clearTimeout(ptsTimer.current);
    setPtsText(text);setShowPts(true);
    ptsTimer.current = setTimeout(()=>setShowPts(false),1900);
  };
  const showLevelUp = (from:any,to:any)=>setLvlData({from,to});

  const p = {nav,ins,setIns,showPoints,showLevelUp,prevScore,sparteKey,katKey};

  const renderScreen = ()=>{
    switch(screen){
      case "home":     return <HomeScreen    {...p}/>;
      case "status":   return <StatusScreen  nav={nav} ins={ins}/>;
      case "nextstep": return <NextStepScreen nav={nav} ins={ins} sparteKey={sparteKey}/>;
      case "add":      return <AddScreen     {...p}/>;
      case "bereiche": return <BereicheScreen nav={nav} ins={ins} katKey={katKey}/>;
      case "update":   return <UpdateScreen  nav={nav} ins={ins}/>;
      default:         return <HomeScreen    {...p}/>;
    }
  };

  return (
    <>
      <style>{css}</style>
      <PointsPop text={ptsText} visible={showPts}/>
      <LevelUpOverlay visible={!!lvlData} from={lvlData?.from} to={lvlData?.to} onClose={()=>setLvlData(null)}/>
      <div style={{maxWidth:390,margin:"0 auto",minHeight:"100vh",background:T.bg,paddingBottom:80}}>
        <div key={screen} style={{padding:"0 16px"}}>{renderScreen()}</div>
      </div>
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:390,background:T.bgCard,borderTop:`1px solid ${T.border}`,display:"flex",zIndex:50,paddingBottom:8}}>
        {NAV.map(item=>(
          <button key={item.key} onClick={()=>nav(item.key)} className="btn-p"
            style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"10px 4px 4px",background:"none",border:"none",cursor:"pointer",
              color:screen===item.key?T.primary:T.textHint,transition:"color .2s"}}>
            <item.icon/>
            <span style={{fontSize:10,fontWeight:screen===item.key?700:500,fontFamily:"inherit"}}>{item.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
