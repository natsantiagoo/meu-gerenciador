import { useState, useEffect, useContext, createContext } from "react";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, set } from "firebase/database";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "firebase/auth";
import {
  LayoutDashboard, FolderKanban, CheckSquare, ListTodo, Plus, X, Trash2, Edit3,
  ChevronRight, ChevronDown, Calendar, CalendarDays, Flag, Filter, Clock, GanttChartSquare,
  AlertTriangle, TrendingUp, Layers, GitBranch, Columns3, ListTree, BarChart3,
  Circle, CheckCircle2, Loader, Search, RotateCcw, Folder, Link2, ZoomIn, User,
  Rocket, Home, Briefcase, Heart, Code2, PenTool, ShoppingCart, GraduationCap,
  Plane, Camera, Music, Dumbbell, Palette, BookOpen, Building2, Target, Lightbulb, Coffee,
  LogOut
} from "lucide-react";

/* ─── FIREBASE — substitua os valores abaixo pelos seus ─────────────────── */
const firebaseConfig = {
    apiKey: "AIzaSyCv18ZVDPXUk5yT8OHTSrnoLUBwC3SGUzo",
    authDomain: "meu-gerenciador-3bce8.firebaseapp.com",
    databaseURL: "https://meu-gerenciador-3bce8-default-rtdb.firebaseio.com",
    projectId: "meu-gerenciador-3bce8",
    storageBucket: "meu-gerenciador-3bce8.firebasestorage.app",
    messagingSenderId: "718417368723",
    appId: "1:718417368723:web:ba03cb16df6a837f849f66"
};
const firebaseApp    = initializeApp(firebaseConfig);
const database       = getDatabase(firebaseApp);
const auth           = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();
/* ─────────────────────────────────────────────────────────────────────────── */

/* ── Theme ── */
const T = {
  primary:"#A2AD91", primaryDark:"#7e8c66", primaryDarker:"#6b784f",
  pink:"#DBB4AD", peach:"#FFE3DC", plum:"#3A2D32", plumLight:"#5a4a50",
  bg:"#EDF0EA", border:"#CDD8C7", text:"#3A2D32", textMuted:"#7a8a72",
};
const CSS = `
.app-root{font-family:'Montserrat',ui-sans-serif,system-ui,sans-serif;}
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');
.btn-primary{background:${T.primaryDark};color:#fff;transition:background .15s;}
.btn-primary:hover{background:${T.primaryDarker};}
.sidebar{background:${T.primary};}
.nav-item{color:#2c2329;transition:background .15s,color .15s;}
.nav-item:hover{background:rgba(0,0,0,.1);}
.nav-active{background:#34292e !important;color:#f5ede8 !important;font-weight:600;}
.subnav{color:#2c2329;transition:background .15s;background:rgba(255,255,255,.22);margin-bottom:2px;}
.subnav:hover{background:rgba(255,255,255,.36);}
.subnav-active{background:#34292e !important;color:#f5ede8 !important;font-weight:500;}
.chip-active{background:${T.primaryDark} !important;color:#fff !important;border-color:${T.primaryDark} !important;}
.fld:focus{outline:none;box-shadow:0 0 0 3px rgba(126,140,102,.35);border-color:${T.primary};}
.add-tile:hover{color:${T.primaryDark};border-color:${T.primary};}
.row-h:hover{background:rgba(162,173,145,.2);}
.g-row:hover{background:rgba(162,173,145,.18);}
`;

/* ── Constants ── */
const PROJECT_COLORS = [T.primary,T.pink,T.plum,T.primaryDark,"#c98a6b","#6d8a96","#b08a4a","#9b7d8a"];
const STATUS = {
  todo:  { label:"A fazer",        color:"#7d7470", bg:"#ede9e6" },
  doing: { label:"Em andamento",   color:"#5f7e96", bg:"#e1ecf2" },
  done:  { label:"Concluído",      color:"#5e7a4f", bg:"#dcebd6" },
};
const PRIORITY = {
  low:    { label:"Baixa",  color:"#5e7a4f", bg:"#dcebd6" },
  medium: { label:"Média",  color:"#b07d4a", bg:"#f3e8d8" },
  high:   { label:"Alta",   color:"#b05a4a", bg:"#f5e0dc" },
};
const KIND = {
  work:     { label:"Trabalho", icon:Briefcase, color:"#5e7a82" },
  personal: { label:"Pessoal",  icon:User,      color:"#9e7575" },
};
const HASH_COLORS   = [T.primary,T.pink,T.primaryDark,"#c98a6b","#6d8a96","#b08a4a","#9b7d8a","#7a9b8a"];
const CUSTOM_PALETTE= [T.primary,T.primaryDark,T.pink,T.plum,"#c98a6b","#e07a5f","#6d8a96","#3d8aa8","#b08a4a","#c9a227","#9b5de5","#06d6a0"];
const PROJECT_ICONS = { folder:FolderKanban,rocket:Rocket,home:Home,briefcase:Briefcase,heart:Heart,code:Code2,pen:PenTool,cart:ShoppingCart,grad:GraduationCap,plane:Plane,camera:Camera,music:Music,dumbbell:Dumbbell,palette:Palette,book:BookOpen,building:Building2,target:Target,bulb:Lightbulb,coffee:Coffee };
const ROW_H=40, AXIS_H=44, GROUP_BAR_H=14, TASK_BAR_H=20;
const DAY_PX={ day:38,week:16,month:6,quarter:2.5,year:1 };
const ZOOMS=[["day","Dia"],["week","Semana"],["month","Mês"],["quarter","Trimestre"],["year","Ano"]];
const PT_DAYS=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

/* ── Helpers ── */
const uid       = () => Math.random().toString(36).slice(2,10);
const today     = () => new Date().toISOString().slice(0,10);
const daysAgo   = n => { const d=new Date(); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10); };
const daysAhead = n => { const d=new Date(); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); };
const hashColor = t => HASH_COLORS[[...t].reduce((a,c)=>a+c.charCodeAt(0),0)%HASH_COLORS.length];
const fmtDate   = s => s?new Date(s+"T00:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"short"}):"";
const dDiff     = (a,b) => (new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000;
const shiftDate = (s,days) => { const d=new Date(s+"T00:00:00"); d.setDate(d.getDate()+Math.round(days)); return d.toISOString().slice(0,10); };
const getMondayOf = s => { const d=new Date(s+"T00:00:00"); const day=d.getDay(); d.setDate(d.getDate()+(day===0?-6:1-day)); return d.toISOString().slice(0,10); };
const taskProgress  = t => t.subtasks?.length?t.subtasks.filter(s=>s.done).length/t.subtasks.length:t.status==="done"?1:0;
const groupProgress = ts => ts.length?ts.reduce((a,t)=>a+taskProgress(t),0)/ts.length:0;

const TagCtx    = createContext({ colors:{}, setColor:()=>{} });
const useExpand = () => { const [open,setOpen]=useState({}); return { isOpen:k=>open[k]!==false, toggle:k=>setOpen(o=>({...o,[k]:o[k]===false})) }; };
const ProjectIcon = ({ name, size=16, style }) => { const I=PROJECT_ICONS[name]||FolderKanban; return <I size={size} style={style}/>; };

/* ── Seed data ── */
const seed = () => {
  const p1="proj_site", p2="proj_reforma", st=n=>"st_"+n;
  const projects=[
    { id:p1,name:"Lançamento do Novo Site",color:T.primary,icon:"rocket",kind:"work",description:"Reformulação completa do site institucional.",
      phases:[
        {id:"plan",name:"Planejamento",stages:[{id:st("pesq"),name:"Pesquisa"},{id:st("escopo"),name:"Definição de Escopo"}]},
        {id:"design",name:"Design",stages:[{id:st("wf"),name:"Wireframes"},{id:st("ui"),name:"UI Visual"}]},
        {id:"dev",name:"Desenvolvimento",stages:[{id:st("front"),name:"Frontend"},{id:st("back"),name:"Backend"}]},
        {id:"launch",name:"Lançamento",stages:[{id:st("qa"),name:"Testes"},{id:st("golive"),name:"Go-live"}]},
      ]},
    { id:p2,name:"Reforma do Apartamento",color:T.pink,icon:"home",kind:"personal",description:"Reforma da sala e cozinha.",
      phases:[
        {id:"rproj",name:"Projeto",stages:[{id:st("medidas"),name:"Medidas e Orçamento"}]},
        {id:"robra",name:"Obra",stages:[{id:st("demo"),name:"Demolição"},{id:st("acab"),name:"Acabamento"}]},
      ]},
  ];
  const T1=uid(),T2=uid(),T3=uid(),T4=uid(),T5=uid(),T6=uid(),T7=uid(),T8=uid(),T9=uid(),T10=uid(),T11=uid(),T12=uid();
  const tasks=[
    {id:T1,title:"Entrevistar usuários",description:"5 entrevistas com clientes.",status:"done",priority:"high",kind:"work",startDate:daysAgo(20),dueDate:daysAgo(14),tags:["pesquisa","ux"],projectId:p1,phaseId:"plan",stageId:st("pesq"),deps:[],completedAt:daysAgo(15),subtasks:[{id:uid(),title:"Recrutar participantes",done:true},{id:uid(),title:"Conduzir entrevistas",done:true},{id:uid(),title:"Sintetizar achados",done:true}]},
    {id:T2,title:"Análise de concorrentes",description:"",status:"doing",priority:"medium",kind:"work",startDate:daysAgo(12),dueDate:daysAhead(2),tags:["pesquisa"],projectId:p1,phaseId:"plan",stageId:st("pesq"),deps:[T1],subtasks:[{id:uid(),title:"Mapear 5 concorrentes",done:true},{id:uid(),title:"Tabela comparativa",done:false}]},
    {id:T3,title:"Documento de escopo",description:"Definir entregáveis e prazos.",status:"todo",priority:"high",kind:"work",startDate:daysAhead(3),dueDate:daysAhead(9),tags:["doc"],projectId:p1,phaseId:"plan",stageId:st("escopo"),deps:[T2],subtasks:[]},
    {id:T4,title:"Wireframes da home",description:"",status:"todo",priority:"medium",kind:"work",startDate:daysAhead(10),dueDate:daysAhead(16),tags:["design"],projectId:p1,phaseId:"design",stageId:st("wf"),deps:[T3],subtasks:[{id:uid(),title:"Mobile",done:false},{id:uid(),title:"Desktop",done:false}]},
    {id:T5,title:"Design system",description:"Tokens, cores e componentes.",status:"todo",priority:"medium",kind:"work",startDate:daysAhead(17),dueDate:daysAhead(27),tags:["design","ui"],projectId:p1,phaseId:"design",stageId:st("ui"),deps:[T4],subtasks:[]},
    {id:T6,title:"Implementar header",description:"",status:"todo",priority:"low",kind:"work",startDate:daysAhead(28),dueDate:daysAhead(33),tags:["frontend"],projectId:p1,phaseId:"dev",stageId:st("front"),deps:[T5],subtasks:[]},
    {id:T7,title:"API de autenticação",description:"Login social + e-mail.",status:"todo",priority:"high",kind:"work",startDate:daysAhead(28),dueDate:daysAhead(38),tags:["backend"],projectId:p1,phaseId:"dev",stageId:st("back"),deps:[T5],subtasks:[{id:uid(),title:"OAuth Google",done:false},{id:uid(),title:"JWT",done:false}]},
    {id:T8,title:"Testes de QA",description:"",status:"todo",priority:"medium",kind:"work",startDate:daysAhead(39),dueDate:daysAhead(44),tags:["qa"],projectId:p1,phaseId:"launch",stageId:st("qa"),deps:[T6,T7],subtasks:[]},
    {id:T9,title:"Publicar em produção",description:"",status:"todo",priority:"high",kind:"work",startDate:daysAhead(45),dueDate:daysAhead(47),tags:["deploy"],projectId:p1,phaseId:"launch",stageId:st("golive"),deps:[T8],subtasks:[]},
    {id:T10,title:"Orçar com 3 empreiteiros",description:"",status:"done",priority:"high",kind:"personal",startDate:daysAgo(30),dueDate:daysAgo(22),tags:["orçamento"],projectId:p2,phaseId:"rproj",stageId:st("medidas"),deps:[],completedAt:daysAgo(23),subtasks:[]},
    {id:T11,title:"Comprar materiais",description:"Pisos, tinta e louças.",status:"doing",priority:"medium",kind:"personal",startDate:daysAgo(6),dueDate:daysAhead(2),tags:["compras"],projectId:p2,phaseId:"robra",stageId:st("demo"),deps:[T10],subtasks:[{id:uid(),title:"Pisos",done:true},{id:uid(),title:"Tinta",done:true},{id:uid(),title:"Louças",done:false}]},
    {id:T12,title:"Pintura das paredes",description:"",status:"todo",priority:"low",kind:"personal",startDate:daysAhead(4),dueDate:daysAhead(6),tags:["acabamento"],projectId:p2,phaseId:"robra",stageId:st("acab"),deps:[T11],subtasks:[]},
    {id:uid(),title:"Agendar dentista",description:"Limpeza semestral.",status:"todo",priority:"medium",kind:"personal",startDate:today(),dueDate:today(),tags:["saúde"],projectId:null,phaseId:null,stageId:null,deps:[],subtasks:[]},
    {id:uid(),title:"Renovar passaporte",description:"",status:"todo",priority:"high",kind:"personal",startDate:daysAgo(1),dueDate:daysAhead(1),tags:["pessoal","documentos"],projectId:null,phaseId:null,stageId:null,deps:[],subtasks:[{id:uid(),title:"Tirar foto",done:false},{id:uid(),title:"Agendar PF",done:false}]},
    {id:uid(),title:"Preparar reunião trimestral",description:"Slides + métricas.",status:"doing",priority:"medium",kind:"work",startDate:today(),dueDate:daysAhead(3),tags:["reunião"],projectId:null,phaseId:null,stageId:null,deps:[],subtasks:[]},
  ];
  const lists=[
    {id:uid(),name:"Compras do Mês",description:"Itens essenciais da casa.",tags:["casa","mensal"],groups:[
      {id:uid(),name:"Hortifruti",items:[{id:uid(),text:"Banana",done:true,note:"",tags:[]},{id:uid(),text:"Alface",done:false,note:"",tags:[]},{id:uid(),text:"Tomate",done:false,note:"",tags:[]}]},
      {id:uid(),name:"Limpeza",items:[{id:uid(),text:"Detergente",done:false,note:"",tags:["urgente"]},{id:uid(),text:"Sabão em pó",done:true,note:"",tags:[]}]},
      {id:uid(),name:"Outros",items:[{id:uid(),text:"Pilhas AA",done:false,note:"comprar 4",tags:[]}]},
    ]},
    {id:uid(),name:"Livros",description:"Acompanhamento de leitura.",tags:["leitura"],groups:[
      {id:uid(),name:"Lendo",items:[{id:uid(),text:"O Hobbit",done:false,note:"pág. 120",tags:["ficção"]}]},
      {id:uid(),name:"Lidos",items:[{id:uid(),text:"Sapiens",done:true,note:"★★★★★",tags:["história"]},{id:uid(),text:"Atomic Habits",done:true,note:"★★★★☆",tags:["produtividade"]}]},
      {id:uid(),name:"Quero Ler",items:[{id:uid(),text:"Duna",done:false,note:"",tags:["ficção"]}]},
    ]},
    {id:uid(),name:"Filmes & Séries",description:"O que estou assistindo.",tags:["lazer"],groups:[
      {id:uid(),name:"Assistindo",items:[{id:uid(),text:"Severance (T2)",done:false,note:"ep. 4",tags:["série"]}]},
      {id:uid(),name:"Vistos",items:[{id:uid(),text:"Oppenheimer",done:true,note:"★★★★★",tags:["filme"]},{id:uid(),text:"The Bear (T1)",done:true,note:"★★★★☆",tags:["série"]}]},
      {id:uid(),name:"Watchlist",items:[{id:uid(),text:"Interstellar",done:false,note:"",tags:["filme"]}]},
    ]},
  ];
  const tagColors={ pesquisa:T.primary,design:T.pink,backend:T.plum,frontend:T.primaryDark,ux:"#6d8a96",série:"#9b5de5",filme:"#c98a6b" };
  return { projects, tasks, lists, tagColors };
};

/* ── Small UI components ── */
function ProgressBar({ value, color=T.primary, height=8 }) {
  return <div className="w-full rounded-full overflow-hidden" style={{height,background:"#e0e0e0"}}><div className="h-full rounded-full transition-all" style={{width:`${Math.round(value*100)}%`,background:color}}/></div>;
}
function Badge({ children, color, bg }) { return <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full" style={{color,background:bg}}>{children}</span>; }
function KindBadge({ kind }) { const k=KIND[kind]||KIND.work; const I=k.icon; return <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full" style={{color:k.color,background:k.color+"22"}}><I size={10}/>{k.label}</span>; }
function Segmented({ value, onChange, options }) { return <div className="flex rounded-lg overflow-hidden border" style={{borderColor:T.border}}>{options.map(([v,l])=><button key={v} onClick={()=>onChange(v)} className="px-3 py-1.5 text-xs transition" style={{background:value===v?T.primaryDark:"#fff",color:value===v?"#fff":T.text}}>{l}</button>)}</div>; }
function KindToggle({ value, onChange }) { return <div className="flex gap-2">{Object.keys(KIND).map(k=>{ const K=KIND[k]; const I=K.icon; const on=value===k; return <button key={k} onClick={()=>onChange(k)} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border transition" style={{borderColor:on?K.color:T.border,background:on?K.color+"22":"#fff",color:on?K.color:T.textMuted,fontWeight:on?600:400}}><I size={14}/>{K.label}</button>; })}</div>; }
function TagPill({ tag, onRemove, editable }) {
  const {colors,setColor}=useContext(TagCtx); const c=colors[tag]||hashColor(tag); const [open,setOpen]=useState(false);
  return (
    <span className="relative inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full" style={{color:c,background:c+"22"}}>
      {editable&&<button onClick={()=>setOpen(o=>!o)} className="w-2.5 h-2.5 rounded-full border border-white/60" style={{background:c}}/>}
      {tag}{onRemove&&<button onClick={onRemove}><X size={11}/></button>}
      {open&&<span className="absolute z-30 top-6 left-0 bg-white border rounded-lg p-2 flex flex-wrap gap-1.5 w-44 shadow-lg" style={{borderColor:T.border}} onClick={e=>e.stopPropagation()}>{CUSTOM_PALETTE.map(col=><button key={col} onClick={()=>{setColor(tag,col);setOpen(false);}} className="w-5 h-5 rounded-full" style={{background:col,outline:col===c?`2px solid ${T.plum}`:"none",outlineOffset:1}}/>)}</span>}
    </span>
  );
}

/* ── Gantt helpers ── */
function buildTicks(d0,days,zoom,dayPx) {
  const ticks=[]; const start=new Date(d0+"T00:00:00");
  for(let i=0;i<=days;i++){
    const d=new Date(start); d.setDate(d.getDate()+i); let hit=false,label="",major=false;
    if(zoom==="day"){hit=true;label=d.getDate();major=d.getDate()===1;}
    else if(zoom==="week"){if(d.getDay()===1){hit=true;label=`${String(d.getDate()).padStart(2,"0")}/${d.getMonth()+1}`;major=d.getDate()<=7;}}
    else if(zoom==="month"){if(d.getDate()===1){hit=true;label=d.toLocaleDateString("pt-BR",{month:"short"});major=d.getMonth()===0;}}
    else if(zoom==="quarter"){if(d.getDate()===1&&d.getMonth()%3===0){hit=true;label="T"+(Math.floor(d.getMonth()/3)+1)+" "+String(d.getFullYear()).slice(2);major=d.getMonth()===0;}}
    else if(zoom==="year"){if(d.getDate()===1&&d.getMonth()===0){hit=true;label=d.getFullYear();major=true;}}
    if(hit) ticks.push({left:i*dayPx,label,major});
  }
  return ticks;
}
function DragBar({left,width,height,color,opacity,rounded,dayPx,onDrop,title,children}) {
  const [dx,setDx]=useState(0);
  const begin=e=>{ e.preventDefault();e.stopPropagation(); const sx=e.clientX;
    const move=ev=>setDx(ev.clientX-sx);
    const up=ev=>{ window.removeEventListener("mousemove",move);window.removeEventListener("mouseup",up); const days=Math.round((ev.clientX-sx)/dayPx); setDx(0); if(days!==0) onDrop(days); };
    window.addEventListener("mousemove",move);window.addEventListener("mouseup",up); };
  return <div onMouseDown={begin} className={`absolute ${rounded} flex items-center px-2 cursor-grab active:cursor-grabbing select-none shadow-sm`} style={{left:left+dx,width:Math.max(width,8),top:(ROW_H-height)/2,height,background:color,opacity,zIndex:2}} title={title}>{children}</div>;
}
function GanttView({roots,allTasks,onReschedule,onShiftTasks}) {
  const {isOpen,toggle}=useExpand(); const [zoom,setZoom]=useState("week");
  const dated=allTasks.filter(t=>t.startDate&&t.dueDate);
  if(!dated.length) return <p className="text-sm" style={{color:T.textMuted}}>Adicione datas às tarefas para visualizar o Gantt.</p>;
  let d0=dated.reduce((m,t)=>t.startDate<m?t.startDate:m,dated[0].startDate);
  let d1=dated.reduce((m,t)=>t.dueDate>m?t.dueDate:m,dated[0].dueDate);
  d0=shiftDate(d0,-3); d1=shiftDate(d1,3);
  const days=Math.max(1,dDiff(d0,d1)); const dayPx=DAY_PX[zoom]; const chartW=days*dayPx;
  const barX=date=>dDiff(d0,date)*dayPx;
  const setRange=n=>{ if(n.type==="task"){n.range=(n.task.startDate&&n.task.dueDate)?{start:n.task.startDate,end:n.task.dueDate}:null;return n.range;} let s=null,e=null;(n.children||[]).forEach(c=>{const r=setRange(c);if(r){if(!s||r.start<s)s=r.start;if(!e||r.end>e)e=r.end;}});n.range=s?{start:s,end:e}:null;return n.range; };
  roots.forEach(setRange);
  const collectIds=n=>n.type==="task"?(n.range?[n.task.id]:[]):(n.children||[]).flatMap(collectIds);
  const rows=[]; const walk=(n,depth)=>{ rows.push({n,depth}); if(n.children?.length&&isOpen(n.key)) n.children.forEach(c=>walk(c,depth+1)); }; roots.forEach(r=>walk(r,0));
  const rectById={}; rows.forEach((r,idx)=>{ if(r.n.type==="task"&&r.n.range) rectById[r.n.task.id]={idx,left:barX(r.n.range.start),right:barX(r.n.range.end)+dayPx}; });
  const connectors=[]; rows.forEach(r=>{ if(r.n.type==="task")(r.n.task.deps||[]).forEach(dep=>{ const a=rectById[dep],b=rectById[r.n.task.id]; if(a&&b) connectors.push({x1:a.right,y1:a.idx*ROW_H+ROW_H/2,x2:b.left,y2:b.idx*ROW_H+ROW_H/2}); }); });
  const ticks=buildTicks(d0,days,zoom,dayPx); const todayX=(today()>=d0&&today()<=d1)?barX(today()):null; const rowsH=rows.length*ROW_H;
  const Chev=({open})=>open?<ChevronDown size={14}/>:<ChevronRight size={14}/>;
  return (
    <div>
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <p className="text-[11px] flex items-center gap-3" style={{color:T.textMuted}}><span className="flex items-center gap-1"><Link2 size={12}/>ligações entre tarefas</span><span>arraste barras para reagendar</span></p>
        <div className="flex items-center gap-2"><ZoomIn size={15} style={{color:T.textMuted}}/><div className="flex rounded-lg overflow-hidden border" style={{borderColor:T.border}}>{ZOOMS.map(([z,lbl])=><button key={z} onClick={()=>setZoom(z)} className="px-2.5 py-1 text-xs transition" style={{background:zoom===z?T.primaryDark:"#fff",color:zoom===z?"#fff":T.text}}>{lbl}</button>)}</div></div>
      </div>
      <div className="flex border rounded-xl overflow-hidden" style={{borderColor:T.border,background:"#fff"}}>
        <div className="w-60 shrink-0 border-r" style={{borderColor:T.border}}>
          <div className="border-b flex items-center px-3 text-xs font-semibold" style={{height:AXIS_H,borderColor:T.border,color:T.textMuted}}>Nome</div>
          {rows.map(r=>{ const has=r.n.children?.length; return (
            <div key={r.n.key} className="g-row flex items-center border-b" style={{height:ROW_H,borderColor:T.border,paddingLeft:8+r.depth*14}}>
              {has?<button onClick={()=>toggle(r.n.key)} className="mr-1" style={{color:T.textMuted}}><Chev open={isOpen(r.n.key)}/></button>:<span className="inline-block w-4 mr-1"/>}
              {r.n.type==="project"?<ProjectIcon name={r.n.icon} size={14} style={{color:r.n.color}}/>:r.n.type==="phase"?<Layers size={13} style={{color:T.plumLight}}/>:r.n.type==="stage"?<GitBranch size={12} style={{color:T.textMuted}}/>:<span className="w-2 h-2 rounded-full" style={{background:STATUS[r.n.task.status].color}}/>}
              <span className={`text-xs truncate ml-1.5 ${r.n.type==="project"||r.n.type==="phase"?"font-semibold":r.n.type==="stage"?"font-medium":""}`} style={{color:T.text}}>{r.n.label}</span>
            </div>); })}
        </div>
        <div className="flex-1 overflow-x-auto">
          <div style={{width:chartW,minWidth:"100%"}}>
            <div className="relative border-b" style={{height:AXIS_H,borderColor:T.border}}>{ticks.map((t,i)=><span key={i} className="absolute top-0 h-full flex items-center text-[10px]" style={{left:t.left,color:t.major?T.text:T.textMuted,fontWeight:t.major?600:400,borderLeft:`1px solid ${t.major?T.border:"transparent"}`,paddingLeft:3}}>{t.label}</span>)}</div>
            <div className="relative" style={{height:rowsH}}>
              {ticks.map((t,i)=><div key={i} className="absolute top-0" style={{left:t.left,width:1,height:rowsH,background:t.major?T.border:"#e0e9da"}}/>)}
              {todayX!=null&&<div className="absolute top-0" style={{left:todayX,width:2,height:rowsH,background:"#d9534f",zIndex:3}}/>}
              <svg className="absolute top-0 left-0" width={chartW} height={rowsH} style={{pointerEvents:"none",zIndex:1}}>{connectors.map((c,i)=><g key={i} stroke="#a8b89f" strokeWidth="1.5" fill="none"><path d={`M ${c.x1} ${c.y1} H ${c.x1+10} V ${c.y2} H ${c.x2}`}/><circle cx={c.x2} cy={c.y2} r="2.5" fill="#a8b89f" stroke="none"/></g>)}</svg>
              {rows.map((r,idx)=>(
                <div key={r.n.key} className="g-row absolute border-b" style={{top:idx*ROW_H,height:ROW_H,left:0,width:chartW,borderColor:T.border}}>
                  {r.n.range&&r.n.type!=="task"&&<DragBar left={barX(r.n.range.start)} width={barX(r.n.range.end)+dayPx-barX(r.n.range.start)} height={GROUP_BAR_H} color={r.n.color} opacity={0.85} rounded="rounded-md" dayPx={dayPx} onDrop={days=>onShiftTasks(collectIds(r.n),days)} title={`${r.n.label} · mover grupo`}/>}
                  {r.n.range&&r.n.type==="task"&&<>
                    <DragBar left={barX(r.n.range.start)} width={barX(r.n.range.end)+dayPx-barX(r.n.range.start)} height={TASK_BAR_H} color={r.n.task.status==="done"?"#5e7a4f":r.n.color} opacity={r.n.task.status==="done"?0.5:0.95} rounded="rounded-full" dayPx={dayPx} onDrop={days=>onReschedule(r.n.task.id,shiftDate(r.n.task.startDate,days),shiftDate(r.n.task.dueDate,days))} title={`${r.n.label} · ${fmtDate(r.n.range.start)} – ${fmtDate(r.n.range.end)}`}>
                      {(barX(r.n.range.end)+dayPx-barX(r.n.range.start))>44&&<span className="text-[9px] text-white font-semibold truncate pointer-events-none">{Math.round(taskProgress(r.n.task)*100)}%</span>}
                    </DragBar>
                    <span className="absolute text-[11px] whitespace-nowrap pointer-events-none" style={{left:barX(r.n.range.end)+dayPx+8,top:ROW_H/2-8,color:T.text}}>{r.n.label}</span>
                  </>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
const taskNode=(t,color)=>({key:"t:"+t.id,type:"task",label:t.title,color,task:t});
function ProjectGantt({project,tasks,onReschedule,onShiftTasks}) {
  const roots=project.phases.map(ph=>({key:"ph:"+ph.id,type:"phase",label:ph.name,color:project.color,children:ph.stages.map(stg=>({key:"st:"+stg.id,type:"stage",label:stg.name,color:project.color,children:tasks.filter(t=>t.stageId===stg.id).map(t=>taskNode(t,project.color))}))}));
  return <GanttView roots={roots} allTasks={tasks} onReschedule={onReschedule} onShiftTasks={onShiftTasks}/>;
}
function DashboardGantt({data,onReschedule,onShiftTasks}) {
  const roots=data.projects.map(p=>({key:"p:"+p.id,type:"project",label:p.name,color:p.color,icon:p.icon,children:p.phases.map(ph=>({key:"ph:"+p.id+ph.id,type:"phase",label:ph.name,color:p.color,children:ph.stages.map(stg=>({key:"st:"+stg.id,type:"stage",label:stg.name,color:p.color,children:data.tasks.filter(t=>t.stageId===stg.id).map(t=>taskNode(t,p.color))}))}))}));
  const avul=data.tasks.filter(t=>!t.projectId);
  if(avul.length) roots.push({key:"avul",type:"project",label:"Tarefas avulsas",color:T.plumLight,icon:"folder",children:avul.map(t=>taskNode(t,T.plumLight))});
  return <GanttView roots={roots} allTasks={data.tasks} onReschedule={onReschedule} onShiftTasks={onShiftTasks}/>;
}

/* ── Weekly view ── */
function WeekView({tasks,projects}) {
  const [weekStart,setWeekStart]=useState(()=>getMondayOf(today()));
  const days=Array.from({length:7},(_,i)=>{ const d=new Date(weekStart+"T00:00:00"); d.setDate(d.getDate()+i); return d.toISOString().slice(0,10); });
  const todayStr=today();
  const projName=id=>projects.find(p=>p.id===id)?.name;
  const projColor=id=>projects.find(p=>p.id===id)?.color||T.textMuted;
  const noDue=tasks.filter(t=>!t.dueDate);
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button onClick={()=>setWeekStart(shiftDate(weekStart,-7))} className="w-8 h-8 flex items-center justify-center rounded-lg border text-lg font-bold hover:bg-white transition" style={{borderColor:T.border,color:T.text}}>‹</button>
          <span className="text-sm font-semibold" style={{color:T.text}}>{fmtDate(days[0])} – {fmtDate(days[6])}</span>
          <button onClick={()=>setWeekStart(shiftDate(weekStart,7))} className="w-8 h-8 flex items-center justify-center rounded-lg border text-lg font-bold hover:bg-white transition" style={{borderColor:T.border,color:T.text}}>›</button>
        </div>
        <button onClick={()=>setWeekStart(getMondayOf(today()))} className="text-xs px-3 py-1.5 rounded-lg border hover:bg-white transition" style={{borderColor:T.border,color:T.primaryDark}}>Semana atual</button>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((day,idx)=>{
          const dayTasks=tasks.filter(t=>t.dueDate===day);
          const isToday=day===todayStr, isPast=day<todayStr;
          const dayNum=new Date(day+"T00:00:00").getDate();
          return (
            <div key={day} className="rounded-xl border p-2 min-h-[160px] flex flex-col" style={{borderColor:isToday?T.primary:T.border,background:isToday?T.primary+"18":"#fff"}}>
              <div className="text-center mb-2 pb-2 border-b" style={{borderColor:isToday?T.primary+"44":T.border}}>
                <div className="text-[11px] font-semibold uppercase tracking-wide" style={{color:isToday?T.primaryDark:isPast?T.textMuted:T.text}}>{PT_DAYS[(idx+1)%7]}</div>
                <div className="mx-auto mt-1 w-7 h-7 flex items-center justify-center rounded-full text-sm font-bold" style={{background:isToday?T.primary:"transparent",color:isToday?"#fff":isPast?T.textMuted:T.text}}>{dayNum}</div>
              </div>
              <div className="flex-1 space-y-1.5">
                {dayTasks.map(t=>(
                  <div key={t.id} className="rounded-lg p-1.5 border" style={{background:STATUS[t.status].bg,borderColor:STATUS[t.status].bg}}>
                    <div className="flex items-start gap-1"><Flag size={10} style={{color:PRIORITY[t.priority].color,marginTop:2,flexShrink:0}}/><span className={`text-[11px] font-medium leading-tight ${t.status==="done"?"line-through opacity-60":""}`} style={{color:T.text}}>{t.title}</span></div>
                    {t.projectId&&<div className="text-[9px] mt-0.5 truncate pl-3" style={{color:projColor(t.projectId)}}>{projName(t.projectId)}</div>}
                    <div className="pl-3 mt-0.5"><KindBadge kind={t.kind}/></div>
                  </div>
                ))}
                {dayTasks.length===0&&<div className="flex items-center justify-center flex-1 pt-4"><span className="text-[11px]" style={{color:"#c5d4be"}}>—</span></div>}
              </div>
            </div>
          );
        })}
      </div>
      {noDue.length>0&&(
        <div className="mt-4 rounded-xl border p-3" style={{borderColor:T.border,background:"#fff"}}>
          <p className="text-xs font-semibold mb-2 flex items-center gap-1" style={{color:T.textMuted}}><Clock size={12}/>Sem prazo definido ({noDue.length})</p>
          <div className="flex flex-wrap gap-2">{noDue.map(t=><span key={t.id} className="text-xs px-2.5 py-1 rounded-full flex items-center gap-1" style={{background:STATUS[t.status].bg,color:STATUS[t.status].color}}><Flag size={10} style={{color:PRIORITY[t.priority].color}}/>{t.title}</span>)}</div>
        </div>
      )}
    </div>
  );
}

/* ── Login Screen ── */
function LoginScreen({onLogin,error}) {
  return (
    <div className="flex items-center justify-center min-h-screen app-root" style={{background:T.bg}}>
      <div className="bg-white rounded-2xl p-10 border text-center w-full max-w-sm shadow-sm" style={{borderColor:T.border}}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{background:T.primary}}>
          <LayoutDashboard size={28} color="#fff"/>
        </div>
        <h1 className="text-2xl font-bold mb-1" style={{color:T.text}}>Meu Gerenciador</h1>
        <p className="text-sm mb-8" style={{color:T.textMuted}}>Projetos · Tarefas · Listas</p>
        <button onClick={onLogin} className="btn-primary w-full flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-medium">
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/><path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"/><path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/><path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/></svg>
          Entrar com Google
        </button>
        {error&&<p className="text-xs mt-4 text-red-500">{error}</p>}
      </div>
    </div>
  );
}

/* ── Main App ── */
export default function App() {
  const [data,setData]=useState({projects:[],tasks:[],lists:[],tagColors:{}});
  const [loading,setLoading]=useState(true);
  const [view,setView]=useState("dashboard");
  const [selectedProjectId,setSelectedProjectId]=useState(null);
  const [projectView,setProjectView]=useState("tree");
  const [modal,setModal]=useState(null);
  const [draft,setDraft]=useState(null);
  const [user,setUser]=useState(null);
  const [authLoading,setAuthLoading]=useState(true);
  const [authError,setAuthError]=useState("");

  /* ── Auth ── */
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setAuthLoading(false);}),[]);
  const login=()=>{setAuthError("");signInWithPopup(auth,googleProvider).catch(()=>setAuthError("Falha ao entrar. Tente novamente."));};
  const logout=()=>signOut(auth);

  /* ── Firebase load ── */
  useEffect(()=>{
    if(!user) return;
    setLoading(true);
    get(ref(database,"appData"))
      .then(snapshot=>{ if(snapshot.exists()) setData(snapshot.val()); else setData(seed()); })
      .catch(()=>setData(seed()))
      .finally(()=>setLoading(false));
  },[user]);

  /* ── Firebase save (auto-save on every change) ── */
  useEffect(()=>{
    if(loading) return;
    set(ref(database,"appData"),data);
  },[data,loading]);

  const update=fn=>setData(d=>{ const n=structuredClone(d); fn(n); return n; });
  const setTagColor=(tag,color)=>update(d=>{ d.tagColors=d.tagColors||{}; d.tagColors[tag]=color; });

  const openTask=(t,kind)=>{ const ik=t?t.kind:(selectedProjectId?(data.projects.find(p=>p.id===selectedProjectId)?.kind||"work"):(kind||"work")); setDraft(t?structuredClone(t):{id:null,title:"",description:"",status:"todo",priority:"medium",kind:ik,startDate:today(),dueDate:"",tags:[],projectId:selectedProjectId,phaseId:null,stageId:null,deps:[],subtasks:[]}); setModal("task"); };
  const saveTask=()=>{ if(!draft.title.trim()) return; update(d=>{ if(draft.id){const i=d.tasks.findIndex(t=>t.id===draft.id);d.tasks[i]=draft;}else{draft.id=uid();d.tasks.push(draft);} }); setModal(null);setDraft(null); };
  const deleteTask=id=>update(d=>{ d.tasks=d.tasks.filter(t=>t.id!==id); d.tasks.forEach(t=>{if(t.deps) t.deps=t.deps.filter(x=>x!==id);}); });
  const setTaskStatus=(id,status)=>update(d=>{ const t=d.tasks.find(x=>x.id===id); if(t){t.status=status;if(status==="done") t.completedAt=today();} });
  const toggleSubtask=(taskId,subId)=>update(d=>{ const t=d.tasks.find(x=>x.id===taskId); const s=t?.subtasks.find(x=>x.id===subId); if(s) s.done=!s.done; });
  const rescheduleTask=(id,start,due)=>update(d=>{ const t=d.tasks.find(x=>x.id===id); if(t){t.startDate=start;t.dueDate=due;} });
  const shiftTasks=(ids,days)=>update(d=>{ d.tasks.forEach(t=>{ if(ids.includes(t.id)&&t.startDate&&t.dueDate){t.startDate=shiftDate(t.startDate,days);t.dueDate=shiftDate(t.dueDate,days);} }); });
  const openProject=(p,kind)=>{ setDraft(p?structuredClone(p):{id:null,name:"",description:"",color:PROJECT_COLORS[data.projects.length%PROJECT_COLORS.length],icon:"folder",kind:kind||"work",phases:[]}); setModal("project"); };
  const saveProject=()=>{ if(!draft.name.trim()) return; update(d=>{ if(draft.id){const i=d.projects.findIndex(p=>p.id===draft.id);d.projects[i]=draft;}else{draft.id=uid();d.projects.push(draft);} }); setModal(null);setDraft(null); };
  const deleteProject=id=>update(d=>{ d.projects=d.projects.filter(p=>p.id!==id); d.tasks=d.tasks.filter(t=>t.projectId!==id); });
  const openList=l=>{ setDraft(l?structuredClone(l):{id:null,name:"",description:"",tags:[],groups:[{id:uid(),name:"Itens",items:[]}]}); setModal("list"); };
  const saveList=()=>{ if(!draft.name.trim()) return; update(d=>{ if(draft.id){const i=d.lists.findIndex(l=>l.id===draft.id);d.lists[i]=draft;}else{draft.id=uid();d.lists.push(draft);} }); setModal(null);setDraft(null); };
  const deleteList=id=>update(d=>{ d.lists=d.lists.filter(l=>l.id!==id); });
  const resetData=()=>{ if(confirm("Restaurar os dados de exemplo?")) setData(seed()); };

  if(authLoading) return <div className="flex items-center justify-center min-h-screen" style={{color:T.textMuted}}><Loader className="animate-spin mr-2"/>Carregando…</div>;
  if(!user) return <LoginScreen onLogin={login} error={authError}/>;
  if(loading) return <div className="flex items-center justify-center min-h-screen" style={{color:T.textMuted}}><Loader className="animate-spin mr-2"/>Carregando…</div>;
  const selectedProject=data.projects.find(p=>p.id===selectedProjectId);

  return (
    <TagCtx.Provider value={{colors:data.tagColors||{},setColor:setTagColor}}>
      <style>{CSS}</style>
      <div className="app-root flex rounded-xl overflow-hidden border" style={{height:"100vh",minHeight:"720px",background:T.bg,color:T.text,borderColor:T.border}}>
        {/* Sidebar */}
        <aside className="sidebar w-60 shrink-0 flex flex-col" style={{height:"100%",minHeight:"720px",overflow:"hidden"}}>
          <div className="px-5 py-5 border-b shrink-0" style={{borderColor:"rgba(0,0,0,.12)"}}>
            <div className="flex items-center gap-2 font-semibold" style={{color:"#2c2329"}}>
              {user.photoURL?<img src={user.photoURL} className="w-8 h-8 rounded-full" alt=""/>:<span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0" style={{background:"#34292e",color:T.peach}}>{user.displayName?.[0]||"?"}</span>}
              <span className="text-sm truncate">{user.displayName||user.email}</span>
            </div>
            <p className="text-xs mt-1" style={{color:"#4a3c3a"}}>Projetos · Tarefas · Listas</p>
          </div>
          <nav className="flex-1 p-3 space-y-1" style={{overflow:"hidden"}}>
            {[{id:"dashboard",label:"Dashboard",icon:LayoutDashboard},{id:"projects",label:"Projetos",icon:FolderKanban},{id:"tasks",label:"Tarefas",icon:CheckSquare},{id:"lists",label:"Listas",icon:ListTodo}].map(({id,label,icon:Icon})=>(
              <button key={id} onClick={()=>{setView(id);setSelectedProjectId(null);}} className={`nav-item w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${view===id&&!selectedProjectId?"nav-active":""}`}><Icon size={17}/>{label}</button>
            ))}
            <div className="pt-3 mt-2 border-t" style={{borderColor:"rgba(0,0,0,.12)"}}>
              <p className="px-3 text-[11px] uppercase tracking-wide mb-1 font-semibold" style={{color:"#4a3c3a"}}>Meus projetos</p>
              {data.projects.map(p=>(
                <button key={p.id} onClick={()=>{setView("projects");setSelectedProjectId(p.id);}} className={`subnav w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${selectedProjectId===p.id?"subnav-active":""}`}>
                  <ProjectIcon name={p.icon} size={14} style={{color:selectedProjectId===p.id?T.peach:p.color}}/><span className="truncate">{p.name}</span>
                </button>
              ))}
              {data.projects.length===0&&<p className="px-3 text-xs" style={{color:"#4a3c3a"}}>Nenhum projeto.</p>}
            </div>
          </nav>
          <button onClick={resetData} className="mx-3 mt-3 shrink-0 flex items-center justify-center gap-2 text-xs py-2 rounded-lg nav-item" style={{color:"#4a3c3a"}}><RotateCcw size={13}/>Restaurar exemplo</button>
          <button onClick={logout} className="mx-3 mb-3 shrink-0 flex items-center justify-center gap-2 text-xs py-2 rounded-lg nav-item" style={{color:"#4a3c3a"}}><LogOut size={13}/>Sair da conta</button>
        </aside>
        {/* Main */}
        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          {view==="dashboard"&&<Dashboard data={data} onReschedule={rescheduleTask} onShiftTasks={shiftTasks}/>}
          {view==="projects"&&!selectedProject&&<ProjectsList data={data} onOpen={id=>{setSelectedProjectId(id);}} onNew={openProject} onEdit={p=>openProject(p)} onDelete={deleteProject}/>}
          {view==="projects"&&selectedProject&&(
            <ProjectDetail project={selectedProject} tasks={data.tasks.filter(t=>t.projectId===selectedProject.id)} view={projectView} setView={setProjectView} onBack={()=>setSelectedProjectId(null)} onEditProject={()=>openProject(selectedProject)} onNewTask={()=>openTask(null)} onEditTask={openTask} onStatus={setTaskStatus} onToggleSub={toggleSubtask} onReschedule={rescheduleTask} onShiftTasks={shiftTasks}
              onAddPhase={name=>update(d=>{d.projects.find(p=>p.id===selectedProject.id).phases.push({id:uid(),name,stages:[]});})}
              onAddStage={(phaseId,name)=>update(d=>{d.projects.find(p=>p.id===selectedProject.id).phases.find(ph=>ph.id===phaseId).stages.push({id:uid(),name});})}/>
          )}
          {view==="tasks"&&<TasksView data={data} onNew={kind=>{setSelectedProjectId(null);openTask(null,kind);}} onEdit={openTask} onStatus={setTaskStatus} onDelete={deleteTask}/>}
          {view==="lists"&&<ListsView data={data} update={update} onNew={()=>openList(null)} onEdit={openList} onDelete={deleteList}/>}
        </main>
        {modal==="task"&&<TaskModal draft={draft} setDraft={setDraft} projects={data.projects} allTasks={data.tasks} onSave={saveTask} onClose={()=>{setModal(null);setDraft(null);}} onDelete={draft.id?()=>{deleteTask(draft.id);setModal(null);setDraft(null);}:null}/>}
        {modal==="project"&&<ProjectModal draft={draft} setDraft={setDraft} onSave={saveProject} onClose={()=>{setModal(null);setDraft(null);}}/>}
        {modal==="list"&&<ListModal draft={draft} setDraft={setDraft} onSave={saveList} onClose={()=>{setModal(null);setDraft(null);}}/>}
      </div>
    </TagCtx.Provider>
  );
}

/* ── Dashboard ── */
function Dashboard({data,onReschedule,onShiftTasks}) {
  const [filter,setFilter]=useState("all"); const [kindF,setKindF]=useState("all");
  const byKind=x=>kindF==="all"||x.kind===kindF;
  const tasks=data.tasks.filter(t=>(filter==="all"||t.projectId===filter)&&byKind(t));
  const projectsF=data.projects.filter(byKind);
  const done=tasks.filter(t=>t.status==="done").length, pending=tasks.filter(t=>t.status!=="done").length;
  const overdue=tasks.filter(t=>t.status!=="done"&&t.dueDate&&t.dueDate<today()).length;
  const last7=tasks.filter(t=>t.completedAt&&t.completedAt>=daysAgo(7)).length;
  const statusDist=Object.keys(STATUS).map(k=>({k,n:tasks.filter(t=>t.status===k).length}));
  const prioDist=Object.keys(PRIORITY).map(k=>({k,n:tasks.filter(t=>t.priority===k&&t.status!=="done").length}));
  const maxStatus=Math.max(1,...statusDist.map(s=>s.n));
  const cards=[{label:"Concluídas",value:done,icon:CheckCircle2,color:"#5e7a4f"},{label:"Pendentes",value:pending,icon:Circle,color:"#5f7e96"},{label:"Atrasadas",value:overdue,icon:AlertTriangle,color:"#b05a4a"},{label:"Concluídas (7 dias)",value:last7,icon:TrendingUp,color:T.primaryDark}];
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-sm" style={{color:T.textMuted}}>Visão geral da sua produtividade</p></div>
        <div className="flex items-center gap-2 flex-wrap">
          <Segmented value={kindF} onChange={setKindF} options={[["all","Todos"],["work","Trabalho"],["personal","Pessoal"]]}/>
          <select value={filter} onChange={e=>setFilter(e.target.value)} className="fld text-sm border rounded-lg px-3 py-2 bg-white" style={{borderColor:T.border}}><option value="all">Todos os projetos</option>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(c=><div key={c.label} className="rounded-xl p-4 border" style={{borderColor:T.border,background:"#fff"}}><div className="flex items-center justify-between"><span className="text-sm" style={{color:T.textMuted}}>{c.label}</span><c.icon size={18} style={{color:c.color}}/></div><div className="text-3xl font-bold mt-2" style={{color:c.color}}>{c.value}</div></div>)}</div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl p-5 border" style={{borderColor:T.border,background:"#fff"}}>
          <h2 className="font-semibold mb-4 flex items-center gap-2"><BarChart3 size={18}/>Progresso dos projetos</h2>
          <div className="space-y-4">{projectsF.map(p=>{ const pt=data.tasks.filter(t=>t.projectId===p.id); const prog=groupProgress(pt); return (<div key={p.id}><div className="flex justify-between text-sm mb-1"><span className="flex items-center gap-2"><ProjectIcon name={p.icon} size={14} style={{color:p.color}}/>{p.name}<KindBadge kind={p.kind}/></span><span className="font-medium" style={{color:T.textMuted}}>{Math.round(prog*100)}%</span></div><ProgressBar value={prog} color={p.color}/><div className="text-xs mt-1" style={{color:T.textMuted}}>{pt.filter(t=>t.status==="done").length}/{pt.length} tarefas</div></div>); })}{projectsF.length===0&&<p className="text-sm" style={{color:T.textMuted}}>Nenhum projeto neste filtro.</p>}</div>
        </div>
        <div className="space-y-5">
          <div className="rounded-xl p-5 border" style={{borderColor:T.border,background:"#fff"}}><h2 className="font-semibold mb-4">Status</h2><div className="space-y-3">{statusDist.map(s=><div key={s.k}><div className="flex justify-between text-sm mb-1"><span style={{color:STATUS[s.k].color}}>{STATUS[s.k].label}</span><span style={{color:T.textMuted}}>{s.n}</span></div><div className="w-full h-2.5 rounded-full" style={{background:"#e0e0e0"}}><div className="h-full rounded-full" style={{width:`${(s.n/maxStatus)*100}%`,background:STATUS[s.k].color}}/></div></div>)}</div></div>
          <div className="rounded-xl p-5 border" style={{borderColor:T.border,background:"#fff"}}><h2 className="font-semibold mb-4">Pendentes por prioridade</h2><div className="flex gap-3">{prioDist.map(p=><div key={p.k} className="flex-1 rounded-lg p-3 text-center" style={{background:PRIORITY[p.k].bg}}><div className="text-2xl font-bold" style={{color:PRIORITY[p.k].color}}>{p.n}</div><div className="text-xs mt-1" style={{color:PRIORITY[p.k].color}}>{PRIORITY[p.k].label}</div></div>)}</div></div>
        </div>
      </div>
      <div className="rounded-xl p-5 border" style={{borderColor:T.border,background:"#fff"}}><h2 className="font-semibold mb-4 flex items-center gap-2"><GanttChartSquare size={18}/>Linha do tempo</h2><DashboardGantt data={{projects:projectsF,tasks:data.tasks.filter(byKind)}} onReschedule={onReschedule} onShiftTasks={onShiftTasks}/></div>
    </div>
  );
}

/* ── Projects List ── */
function ProjectsList({data,onOpen,onNew,onEdit,onDelete}) {
  const [kindF,setKindF]=useState("all");
  const projects=data.projects.filter(p=>kindF==="all"||p.kind===kindF);
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div><h1 className="text-2xl font-bold">Projetos</h1><p className="text-sm" style={{color:T.textMuted}}>{projects.length} projeto(s)</p></div>
        <div className="flex items-center gap-2">
          <button onClick={()=>onNew(null,"work")} className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg font-medium transition" style={{border:`1.5px solid ${KIND.work.color}`,color:KIND.work.color,background:KIND.work.color+"18"}}><Plus size={15}/>Projeto trabalho</button>
          <button onClick={()=>onNew(null,"personal")} className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg font-medium transition" style={{border:`1.5px solid ${KIND.personal.color}`,color:KIND.personal.color,background:KIND.personal.color+"18"}}><Plus size={15}/>Projeto pessoal</button>
        </div>
      </div>
      <div className="mb-5"><Segmented value={kindF} onChange={setKindF} options={[["all","Todos"],["work","Trabalho"],["personal","Pessoal"]]}/></div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map(p=>{ const pt=data.tasks.filter(t=>t.projectId===p.id); const prog=groupProgress(pt); const pc=p.phases.length,sc=p.phases.reduce((a,ph)=>a+ph.stages.length,0); return (
          <div key={p.id} className="rounded-xl border p-5 hover:shadow-md transition group" style={{borderColor:T.border,background:"#fff"}}>
            <div className="flex items-start justify-between">
              <button onClick={()=>onOpen(p.id)} className="text-left flex-1">
                <div className="flex items-center gap-2"><span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{background:p.color+"22"}}><ProjectIcon name={p.icon} size={16} style={{color:p.color}}/></span><h3 className="font-semibold">{p.name}</h3></div>
                <div className="mt-1.5"><KindBadge kind={p.kind}/></div>
                <p className="text-sm mt-1.5 line-clamp-2" style={{color:T.textMuted}}>{p.description||"Sem descrição"}</p>
              </button>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition"><button onClick={()=>onEdit(p)} className="p-1.5" style={{color:T.textMuted}}><Edit3 size={15}/></button><button onClick={()=>{if(confirm("Excluir projeto?")) onDelete(p.id);}} className="p-1.5 hover:text-red-600" style={{color:T.textMuted}}><Trash2 size={15}/></button></div>
            </div>
            <div className="mt-4"><div className="flex justify-between text-xs mb-1" style={{color:T.textMuted}}><span>Progresso</span><span>{Math.round(prog*100)}%</span></div><ProgressBar value={prog} color={p.color}/></div>
            <div className="flex gap-4 mt-3 text-xs" style={{color:T.textMuted}}><span>{pc} fases</span><span>{sc} etapas</span><span>{pt.length} tarefas</span></div>
          </div>); })}
      </div>
    </div>
  );
}

/* ── Project Detail ── */
function ProjectDetail({project,tasks,view,setView,onBack,onEditProject,onNewTask,onEditTask,onStatus,onToggleSub,onReschedule,onShiftTasks,onAddPhase,onAddStage}) {
  const prog=groupProgress(tasks);
  const views=[{id:"tree",label:"Árvore",icon:ListTree},{id:"kanban",label:"Kanban",icon:Columns3},{id:"gantt",label:"Gantt",icon:GanttChartSquare}];
  return (
    <div className="p-6">
      <button onClick={onBack} className="text-sm mb-3 flex items-center gap-1" style={{color:T.textMuted}}><ChevronRight size={14} className="rotate-180"/>Projetos</button>
      <div className="flex items-start justify-between flex-wrap gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2"><span className="w-9 h-9 rounded-lg flex items-center justify-center" style={{background:project.color+"22"}}><ProjectIcon name={project.icon} size={20} style={{color:project.color}}/></span><h1 className="text-2xl font-bold">{project.name}</h1><KindBadge kind={project.kind}/><button onClick={onEditProject} style={{color:T.textMuted}}><Edit3 size={16}/></button></div>
          <p className="text-sm mt-1 max-w-xl" style={{color:T.textMuted}}>{project.description}</p>
          <div className="flex items-center gap-3 mt-3 max-w-xs"><ProgressBar value={prog} color={project.color}/><span className="text-sm font-medium" style={{color:T.textMuted}}>{Math.round(prog*100)}%</span></div>
        </div>
        <button onClick={onNewTask} className="btn-primary flex items-center gap-2 text-sm px-4 py-2 rounded-lg"><Plus size={16}/>Nova tarefa</button>
      </div>
      <div className="flex gap-1 p-1 rounded-lg w-fit mb-5" style={{background:"#dce4d8"}}>{views.map(v=><button key={v.id} onClick={()=>setView(v.id)} className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-md transition ${view===v.id?"bg-white shadow-sm font-medium":""}`} style={{color:view===v.id?T.text:T.textMuted}}><v.icon size={15}/>{v.label}</button>)}</div>
      {view==="tree"&&<TreeView project={project} tasks={tasks} onEditTask={onEditTask} onToggleSub={onToggleSub} onAddPhase={onAddPhase} onAddStage={onAddStage}/>}
      {view==="kanban"&&<ProjectKanban project={project} tasks={tasks} onEditTask={onEditTask} onStatus={onStatus}/>}
      {view==="gantt"&&<ProjectGantt project={project} tasks={tasks} onReschedule={onReschedule} onShiftTasks={onShiftTasks}/>}
    </div>
  );
}

/* ── Project Kanban ── */
function ProjectKanban({project,tasks,onEditTask,onStatus}) {
  const [phaseFilter,setPhaseFilter]=useState("all"); const [dragId,setDragId]=useState(null);
  const filtered=phaseFilter==="all"?tasks:tasks.filter(t=>t.phaseId===phaseFilter);
  const stageName=t=>{ for(const ph of project.phases){const s=ph.stages.find(s=>s.id===t.stageId);if(s) return `${ph.name} › ${s.name}`;} return ""; };
  return (
    <div>
      <div className="flex items-center gap-2 mb-4 text-sm"><Filter size={15} style={{color:T.textMuted}}/><select value={phaseFilter} onChange={e=>setPhaseFilter(e.target.value)} className="fld border rounded-lg px-2 py-1 bg-white" style={{borderColor:T.border}}><option value="all">Todas as fases</option>{project.phases.map(ph=><option key={ph.id} value={ph.id}>{ph.name}</option>)}</select></div>
      <div className="grid grid-cols-3 gap-4">
        {Object.keys(STATUS).map(st=>{ const col=filtered.filter(t=>t.status===st); return (
          <div key={st} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(dragId){onStatus(dragId,st);setDragId(null);}}} className="rounded-xl p-3 border min-h-[200px]" style={{background:"#e8ede5",borderColor:T.border}}>
            <div className="flex items-center justify-between mb-3 px-1"><span className="text-sm font-semibold" style={{color:STATUS[st].color}}>{STATUS[st].label}</span><span className="text-xs bg-white px-2 py-0.5 rounded-full" style={{color:T.textMuted}}>{col.length}</span></div>
            <div className="space-y-2">
              {col.map(t=><div key={t.id} draggable onDragStart={()=>setDragId(t.id)} onClick={()=>onEditTask(t)} className="bg-white rounded-lg p-3 border cursor-pointer hover:shadow-sm transition" style={{borderColor:T.border}}>
                <div className="flex items-start justify-between gap-2"><span className="text-sm font-medium leading-snug">{t.title}</span><Flag size={13} style={{color:PRIORITY[t.priority].color}} className="shrink-0 mt-0.5"/></div>
                {stageName(t)&&<p className="text-[11px] mt-1" style={{color:T.textMuted}}>{stageName(t)}</p>}
                {t.tags.length>0&&<div className="flex flex-wrap gap-1 mt-2">{t.tags.map(tag=><TagPill key={tag} tag={tag}/>)}</div>}
                <div className="flex items-center justify-between mt-2 text-[11px]" style={{color:T.textMuted}}>{t.dueDate&&<span className="flex items-center gap-1" style={{color:t.dueDate<today()&&t.status!=="done"?"#b05a4a":T.textMuted}}><Calendar size={11}/>{fmtDate(t.dueDate)}</span>}{t.subtasks.length>0&&<span className="flex items-center gap-1"><CheckSquare size={11}/>{t.subtasks.filter(s=>s.done).length}/{t.subtasks.length}</span>}</div>
              </div>)}
              {col.length===0&&<p className="text-xs text-center py-4" style={{color:"#b8cbb3"}}>Arraste aqui</p>}
            </div>
          </div>); })}
      </div>
    </div>
  );
}

/* ── Tree View ── */
function TreeView({project,tasks,onEditTask,onToggleSub,onAddPhase,onAddStage}) {
  const [open,setOpen]=useState({}); const [adding,setAdding]=useState(null); const [text,setText]=useState("");
  const toggle=id=>setOpen(o=>({...o,[id]:!o[id]}));
  const stageTasks=sid=>tasks.filter(t=>t.stageId===sid);
  const AddRow=({id,placeholder,onConfirm})=>( adding===id
    ?<div className="flex gap-2 my-1"><input autoFocus value={text} onChange={e=>setText(e.target.value)} placeholder={placeholder} onKeyDown={e=>{if(e.key==="Enter"&&text.trim()){onConfirm(text.trim());setText("");setAdding(null);}}} className="fld text-xs border rounded px-2 py-1 flex-1" style={{borderColor:T.border}}/><button onClick={()=>{if(text.trim()){onConfirm(text.trim());setText("");setAdding(null);}}} className="btn-primary text-xs px-2 rounded">OK</button><button onClick={()=>{setAdding(null);setText("");}} className="text-xs px-1" style={{color:T.textMuted}}>✕</button></div>
    :<button onClick={()=>{setAdding(id);setText("");}} className="text-xs flex items-center gap-1 my-1" style={{color:T.primaryDark}}><Plus size={12}/>{placeholder}</button> );
  return (
    <div className="rounded-xl border p-4 space-y-2" style={{borderColor:T.border,background:"#fff"}}>
      {project.phases.map(ph=>(
        <div key={ph.id} className="border rounded-lg" style={{borderColor:T.border}}>
          <button onClick={()=>toggle(ph.id)} className="row-h w-full flex items-center gap-2 p-3 rounded-lg">{open[ph.id]?<ChevronDown size={16}/>:<ChevronRight size={16}/>}<Layers size={15} style={{color:T.plumLight}}/><span className="font-semibold text-sm">{ph.name}</span><div className="flex-1 max-w-[120px] ml-2"><ProgressBar value={groupProgress(tasks.filter(t=>t.phaseId===ph.id))} color={project.color} height={6}/></div><span className="text-xs" style={{color:T.textMuted}}>{Math.round(groupProgress(tasks.filter(t=>t.phaseId===ph.id))*100)}%</span></button>
          {open[ph.id]&&<div className="pl-7 pr-3 pb-3 space-y-2">{ph.stages.map(stg=>(
            <div key={stg.id} className="border-l-2 pl-3" style={{borderColor:T.border}}>
              <button onClick={()=>toggle(stg.id)} className="w-full flex items-center gap-2 py-1.5">{open[stg.id]?<ChevronDown size={14}/>:<ChevronRight size={14}/>}<GitBranch size={13} style={{color:T.textMuted}}/><span className="text-sm font-medium">{stg.name}</span><div className="flex-1 max-w-[100px] ml-2"><ProgressBar value={groupProgress(stageTasks(stg.id))} color={project.color} height={5}/></div><span className="text-[11px]" style={{color:T.textMuted}}>{stageTasks(stg.id).filter(t=>t.status==="done").length}/{stageTasks(stg.id).length}</span></button>
              {open[stg.id]&&<div className="pl-6 space-y-1.5 pb-1">{stageTasks(stg.id).map(t=>(
                <div key={t.id} className="rounded-lg p-2" style={{background:"#e8ede5"}}>
                  <div className="flex items-center gap-2 cursor-pointer" onClick={()=>onEditTask(t)}><Flag size={12} style={{color:PRIORITY[t.priority].color}}/><span className={`text-sm flex-1 ${t.status==="done"?"line-through":""}`} style={{color:t.status==="done"?T.textMuted:T.text}}>{t.title}</span>{t.tags.map(tag=><TagPill key={tag} tag={tag}/>)}<Badge color={STATUS[t.status].color} bg={STATUS[t.status].bg}>{STATUS[t.status].label}</Badge></div>
                  {t.subtasks.length>0&&<div className="mt-1.5 pl-5 space-y-1">{t.subtasks.map(s=><button key={s.id} onClick={()=>onToggleSub(t.id,s.id)} className="flex items-center gap-2 text-xs">{s.done?<CheckCircle2 size={13} style={{color:"#5e7a4f"}}/>:<Circle size={13} style={{color:"#b8cbb3"}}/>}<span className={s.done?"line-through":""} style={{color:s.done?T.textMuted:T.text}}>{s.title}</span></button>)}</div>}
                </div>
              ))}{stageTasks(stg.id).length===0&&<p className="text-xs" style={{color:"#b8cbb3"}}>Nenhuma tarefa nesta etapa.</p>}</div>}
            </div>
          ))}<AddRow id={`stage-${ph.id}`} placeholder="Adicionar etapa" onConfirm={n=>onAddStage(ph.id,n)}/></div>}
        </div>
      ))}
      <AddRow id="phase" placeholder="Adicionar fase" onConfirm={onAddPhase}/>
    </div>
  );
}

/* ── Tasks View ── */
function TasksView({data,onNew,onEdit,onStatus,onDelete}) {
  const [mode,setMode]=useState("week");
  const [q,setQ]=useState(""); const [fProj,setFProj]=useState("all"); const [fStatus,setFStatus]=useState("all"); const [fPrio,setFPrio]=useState("all"); const [fTag,setFTag]=useState("all"); const [fKind,setFKind]=useState("all");
  const [dragId,setDragId]=useState(null);
  const allTags=[...new Set(data.tasks.flatMap(t=>t.tags))].sort();
  const projName=id=>data.projects.find(p=>p.id===id)?.name;
  const projColor=id=>data.projects.find(p=>p.id===id)?.color||T.textMuted;
  const projIcon=id=>data.projects.find(p=>p.id===id)?.icon;
  const base=data.tasks.filter(t=>(q===""||t.title.toLowerCase().includes(q.toLowerCase()))&&(fProj==="all"||(fProj==="none"?!t.projectId:t.projectId===fProj))&&(fPrio==="all"||t.priority===fPrio)&&(fTag==="all"||t.tags.includes(fTag))&&(fKind==="all"||t.kind===fKind));
  const filtered=base.filter(t=>fStatus==="all"||t.status===fStatus);
  const selCls="fld text-sm border rounded-lg px-3 py-2 bg-white";
  const viewModes=[["kanban","Kanban",Columns3],["week","Semana",CalendarDays],["list","Lista",ListTree]];
  const MiniCard=({t,drg})=>(
    <div draggable={drg} onDragStart={drg?()=>setDragId(t.id):undefined} onClick={()=>onEdit(t)} className="rounded-lg p-3 border cursor-pointer hover:shadow-sm transition" style={{borderColor:T.border,background:"#fff"}}>
      <div className="flex items-start justify-between gap-2"><span className="text-sm font-medium leading-snug">{t.title}</span><Flag size={13} style={{color:PRIORITY[t.priority].color}} className="shrink-0 mt-0.5"/></div>
      <div className="flex items-center gap-1.5 mt-2 flex-wrap"><KindBadge kind={t.kind}/>{t.projectId?<span className="text-[10px] flex items-center gap-1" style={{color:projColor(t.projectId)}}><ProjectIcon name={projIcon(t.projectId)} size={10} style={{color:projColor(t.projectId)}}/>{projName(t.projectId)}</span>:<span className="text-[10px]" style={{color:T.textMuted}}>Avulsa</span>}</div>
      {t.tags.length>0&&<div className="flex flex-wrap gap-1 mt-2">{t.tags.map(tag=><TagPill key={tag} tag={tag}/>)}</div>}
      <div className="flex items-center justify-between mt-2 text-[11px]" style={{color:T.textMuted}}>{t.dueDate&&<span className="flex items-center gap-1" style={{color:t.dueDate<today()&&t.status!=="done"?"#b05a4a":T.textMuted}}><Calendar size={11}/>{fmtDate(t.dueDate)}</span>}{t.subtasks.length>0&&<span className="flex items-center gap-1"><CheckSquare size={11}/>{t.subtasks.filter(s=>s.done).length}/{t.subtasks.length}</span>}</div>
    </div>
  );
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div><h1 className="text-2xl font-bold">Tarefas</h1><p className="text-sm" style={{color:T.textMuted}}>{base.length} tarefa(s)</p></div>
        <div className="flex items-center gap-2">
          <button onClick={()=>onNew("work")} className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg font-medium transition" style={{border:`1.5px solid ${KIND.work.color}`,color:KIND.work.color,background:KIND.work.color+"18"}}><Plus size={15}/>Tarefa trabalho</button>
          <button onClick={()=>onNew("personal")} className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg font-medium transition" style={{border:`1.5px solid ${KIND.personal.color}`,color:KIND.personal.color,background:KIND.personal.color+"18"}}><Plus size={15}/>Tarefa pessoal</button>
        </div>
      </div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex gap-1 p-1 rounded-lg" style={{background:"#dce4d8"}}>{viewModes.map(([m,lbl,Icon])=><button key={m} onClick={()=>setMode(m)} className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-md transition ${mode===m?"bg-white shadow-sm font-medium":""}`} style={{color:mode===m?T.text:T.textMuted}}><Icon size={15}/>{lbl}</button>)}</div>
        <Segmented value={fKind} onChange={setFKind} options={[["all","Todos"],["work","Trabalho"],["personal","Pessoal"]]}/>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative flex-1 min-w-[160px]"><Search size={15} className="absolute left-3 top-2.5" style={{color:T.textMuted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar…" className="fld w-full text-sm border rounded-lg pl-9 pr-3 py-2 bg-white" style={{borderColor:T.border}}/></div>
        <select value={fProj} onChange={e=>setFProj(e.target.value)} className={selCls} style={{borderColor:T.border}}><option value="all">Todos projetos</option><option value="none">Avulsas</option>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        {mode==="list"&&<select value={fStatus} onChange={e=>setFStatus(e.target.value)} className={selCls} style={{borderColor:T.border}}><option value="all">Status</option>{Object.keys(STATUS).map(k=><option key={k} value={k}>{STATUS[k].label}</option>)}</select>}
        <select value={fPrio} onChange={e=>setFPrio(e.target.value)} className={selCls} style={{borderColor:T.border}}><option value="all">Prioridade</option>{Object.keys(PRIORITY).map(k=><option key={k} value={k}>{PRIORITY[k].label}</option>)}</select>
        <select value={fTag} onChange={e=>setFTag(e.target.value)} className={selCls} style={{borderColor:T.border}}><option value="all">Tags</option>{allTags.map(t=><option key={t} value={t}>{t}</option>)}</select>
      </div>
      {mode==="kanban"&&(
        <div className="grid grid-cols-3 gap-4">
          {Object.keys(STATUS).map(st=>{ const col=base.filter(t=>t.status===st); return (
            <div key={st} onDragOver={e=>e.preventDefault()} onDrop={()=>{if(dragId){onStatus(dragId,st);setDragId(null);}}} className="rounded-xl p-3 border min-h-[240px]" style={{background:"#e8ede5",borderColor:T.border}}>
              <div className="flex items-center justify-between mb-3 px-1"><span className="text-sm font-semibold" style={{color:STATUS[st].color}}>{STATUS[st].label}</span><span className="text-xs bg-white px-2 py-0.5 rounded-full" style={{color:T.textMuted}}>{col.length}</span></div>
              <div className="space-y-2">{col.map(t=><MiniCard key={t.id} t={t} drg/>)}{col.length===0&&<p className="text-xs text-center py-4" style={{color:"#b8cbb3"}}>Arraste aqui</p>}</div>
            </div>); })}
        </div>
      )}
      {mode==="week"&&<WeekView tasks={base} projects={data.projects}/>}
      {mode==="list"&&(
        <div className="rounded-xl border" style={{borderColor:T.border,background:"#fff"}}>
          {filtered.map((t,i)=>(
            <div key={t.id} className="flex items-center gap-3 p-3 row-h group" style={{borderTop:i?`1px solid ${T.border}`:"none"}}>
              <button onClick={()=>onStatus(t.id,t.status==="done"?"todo":"done")}>{t.status==="done"?<CheckCircle2 size={20} style={{color:"#5e7a4f"}}/>:<Circle size={20} style={{color:"#b8cbb3"}}/>}</button>
              <div className="flex-1 min-w-0 cursor-pointer" onClick={()=>onEdit(t)}>
                <div className="flex items-center gap-2"><span className={`text-sm font-medium ${t.status==="done"?"line-through":""}`} style={{color:t.status==="done"?T.textMuted:T.text}}>{t.title}</span><Flag size={12} style={{color:PRIORITY[t.priority].color}}/></div>
                <div className="flex items-center gap-2 mt-1 flex-wrap"><KindBadge kind={t.kind}/>{t.projectId?<span className="text-[11px] flex items-center gap-1" style={{color:projColor(t.projectId)}}><ProjectIcon name={projIcon(t.projectId)} size={11} style={{color:projColor(t.projectId)}}/>{projName(t.projectId)}</span>:<span className="text-[11px]" style={{color:T.textMuted}}>Avulsa</span>}{t.dueDate&&<span className="text-[11px] flex items-center gap-1" style={{color:t.dueDate<today()&&t.status!=="done"?"#b05a4a":T.textMuted}}><Clock size={10}/>{fmtDate(t.dueDate)}</span>}{t.tags.map(tag=><TagPill key={tag} tag={tag}/>)}</div>
              </div>
              <Badge color={STATUS[t.status].color} bg={STATUS[t.status].bg}>{STATUS[t.status].label}</Badge>
              <button onClick={()=>onDelete(t.id)} className="p-1.5 hover:text-red-500 opacity-0 group-hover:opacity-100" style={{color:"#b8cbb3"}}><Trash2 size={15}/></button>
            </div>
          ))}
          {filtered.length===0&&<p className="text-sm text-center py-8" style={{color:T.textMuted}}>Nenhuma tarefa encontrada.</p>}
        </div>
      )}
    </div>
  );
}

/* ── Lists View ── */
function ListsView({data,update,onNew,onEdit,onDelete}) {
  const [sel,setSel]=useState(data.lists[0]?.id||null);
  const list=data.lists.find(l=>l.id===sel)||data.lists[0];
  const [newItem,setNewItem]=useState({}); const [addingGroup,setAddingGroup]=useState(false); const [groupName,setGroupName]=useState("");
  const addItem=gid=>{ const text=(newItem[gid]||"").trim(); if(!text) return; update(d=>{d.lists.find(l=>l.id===list.id).groups.find(g=>g.id===gid).items.push({id:uid(),text,done:false,note:"",tags:[]});}); setNewItem(n=>({...n,[gid]:""})); };
  const toggleItem=(gid,iid)=>update(d=>{const it=d.lists.find(l=>l.id===list.id).groups.find(g=>g.id===gid).items.find(i=>i.id===iid);it.done=!it.done;});
  const delItem=(gid,iid)=>update(d=>{const g=d.lists.find(l=>l.id===list.id).groups.find(g=>g.id===gid);g.items=g.items.filter(i=>i.id!==iid);});
  const setNote=(gid,iid,note)=>update(d=>{d.lists.find(l=>l.id===list.id).groups.find(g=>g.id===gid).items.find(i=>i.id===iid).note=note;});
  const addGroup=()=>{ if(!groupName.trim()) return; update(d=>{d.lists.find(l=>l.id===list.id).groups.push({id:uid(),name:groupName.trim(),items:[]});}); setGroupName("");setAddingGroup(false); };
  const delGroup=gid=>update(d=>{const l=d.lists.find(l=>l.id===list.id);l.groups=l.groups.filter(g=>g.id!==gid);});
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5"><div><h1 className="text-2xl font-bold">Listas</h1><p className="text-sm" style={{color:T.textMuted}}>{data.lists.length} lista(s)</p></div><button onClick={onNew} className="btn-primary flex items-center gap-2 text-sm px-4 py-2 rounded-lg"><Plus size={16}/>Nova lista</button></div>
      <div className="flex gap-2 mb-5 flex-wrap">{data.lists.map(l=><button key={l.id} onClick={()=>setSel(l.id)} className={`text-sm px-3 py-1.5 rounded-lg border transition ${list?.id===l.id?"chip-active":"bg-white"}`} style={{borderColor:T.border}}>{l.name}</button>)}</div>
      {list&&(
        <div className="rounded-xl border p-5" style={{borderColor:T.border,background:"#fff"}}>
          <div className="flex items-start justify-between border-b pb-4 mb-4" style={{borderColor:T.border}}>
            <div><h2 className="text-lg font-semibold">{list.name}</h2>{list.description&&<p className="text-sm mt-0.5" style={{color:T.textMuted}}>{list.description}</p>}{list.tags.length>0&&<div className="flex gap-1 mt-2">{list.tags.map(t=><TagPill key={t} tag={t}/>)}</div>}</div>
            <div className="flex gap-1"><button onClick={()=>onEdit(list)} className="p-1.5" style={{color:T.textMuted}}><Edit3 size={16}/></button><button onClick={()=>{if(confirm("Excluir lista?")){onDelete(list.id);setSel(data.lists.find(l=>l.id!==list.id)?.id||null);}}} className="p-1.5 hover:text-red-600" style={{color:T.textMuted}}><Trash2 size={16}/></button></div>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {list.groups.map(g=>(
              <div key={g.id} className="rounded-lg p-3 border" style={{background:"#e8ede5",borderColor:T.border}}>
                <div className="flex items-center justify-between mb-2"><h3 className="text-sm font-semibold">{g.name}</h3><div className="flex items-center gap-2"><span className="text-xs" style={{color:T.textMuted}}>{g.items.filter(i=>i.done).length}/{g.items.length}</span><button onClick={()=>{if(confirm("Excluir grupo?")) delGroup(g.id);}} className="hover:text-red-500" style={{color:"#b8cbb3"}}><Trash2 size={13}/></button></div></div>
                <div className="space-y-1.5">{g.items.map(it=>(
                  <div key={it.id} className="group bg-white rounded-md p-2 border" style={{borderColor:T.border}}>
                    <div className="flex items-center gap-2"><button onClick={()=>toggleItem(g.id,it.id)}>{it.done?<CheckCircle2 size={16} style={{color:"#5e7a4f"}}/>:<Circle size={16} style={{color:"#b8cbb3"}}/>}</button><span className={`text-sm flex-1 ${it.done?"line-through":""}`} style={{color:it.done?T.textMuted:T.text}}>{it.text}</span>{it.tags.map(t=><TagPill key={t} tag={t}/>)}<button onClick={()=>delItem(g.id,it.id)} className="hover:text-red-500 opacity-0 group-hover:opacity-100" style={{color:"#b8cbb3"}}><X size={14}/></button></div>
                    <input value={it.note} onChange={e=>setNote(g.id,it.id,e.target.value)} placeholder="+ nota / avaliação" className="w-full text-xs mt-1 pl-6 bg-transparent border-none outline-none" style={{color:T.textMuted}}/>
                  </div>
                ))}</div>
                <div className="flex gap-1 mt-2"><input value={newItem[g.id]||""} onChange={e=>setNewItem(n=>({...n,[g.id]:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addItem(g.id)} placeholder="Adicionar item…" className="fld flex-1 text-xs border rounded px-2 py-1.5 bg-white" style={{borderColor:T.border}}/><button onClick={()=>addItem(g.id)} className="text-xs text-white px-2 rounded" style={{background:T.plum}}><Plus size={14}/></button></div>
              </div>
            ))}
            <div className="border-2 border-dashed rounded-lg p-3 flex items-center justify-center min-h-[120px]" style={{borderColor:T.border}}>
              {addingGroup?<div className="w-full space-y-2"><input autoFocus value={groupName} onChange={e=>setGroupName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addGroup()} placeholder="Nome do grupo" className="fld w-full text-sm border rounded px-2 py-1.5" style={{borderColor:T.border}}/><div className="flex gap-2"><button onClick={addGroup} className="btn-primary flex-1 text-xs py-1.5 rounded">Adicionar</button><button onClick={()=>setAddingGroup(false)} className="text-xs px-2" style={{color:T.textMuted}}>Cancelar</button></div></div>:<button onClick={()=>setAddingGroup(true)} className="add-tile flex flex-col items-center text-sm" style={{color:T.textMuted}}><Plus size={20}/>Novo grupo</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Modals ── */
function ModalShell({title,children,onClose,footer}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto app-root" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b sticky top-0 bg-white" style={{borderColor:T.border}}><h2 className="font-semibold">{title}</h2><button onClick={onClose} style={{color:T.textMuted}}><X size={20}/></button></div>
        <div className="p-5 space-y-4">{children}</div>
        {footer&&<div className="px-5 py-4 border-t flex justify-between sticky bottom-0 bg-white" style={{borderColor:T.border}}>{footer}</div>}
      </div>
    </div>
  );
}
const Fld=({label,children})=><div><label className="text-xs font-medium block mb-1" style={{color:T.textMuted}}>{label}</label>{children}</div>;
const inp={className:"fld w-full text-sm border rounded-lg px-3 py-2",style:{borderColor:T.border}};

function TaskModal({draft,setDraft,projects,allTasks,onSave,onClose,onDelete}) {
  const [tagText,setTagText]=useState("");
  const proj=projects.find(p=>p.id===draft.projectId);
  const set=(k,v)=>setDraft(d=>({...d,[k]:v}));
  const deps=draft.deps||[];
  const candidates=allTasks.filter(t=>t.id!==draft.id&&t.projectId===draft.projectId);
  const toggleDep=id=>set("deps",deps.includes(id)?deps.filter(x=>x!==id):[...deps,id]);
  return (
    <ModalShell title={draft.id?"Editar tarefa":"Nova tarefa"} onClose={onClose} footer={<>{onDelete?<button onClick={onDelete} className="text-sm text-red-600 flex items-center gap-1"><Trash2 size={15}/>Excluir</button>:<span/>}<button onClick={onSave} className="btn-primary text-sm px-5 py-2 rounded-lg">Salvar</button></>}>
      <Fld label="Título"><input {...inp} value={draft.title} onChange={e=>set("title",e.target.value)} autoFocus/></Fld>
      <Fld label="Tipo"><KindToggle value={draft.kind} onChange={k=>set("kind",k)}/></Fld>
      <Fld label="Descrição"><textarea {...inp} rows={2} value={draft.description} onChange={e=>set("description",e.target.value)}/></Fld>
      <div className="grid grid-cols-2 gap-3">
        <Fld label="Status"><select {...inp} value={draft.status} onChange={e=>set("status",e.target.value)}>{Object.keys(STATUS).map(k=><option key={k} value={k}>{STATUS[k].label}</option>)}</select></Fld>
        <Fld label="Prioridade"><select {...inp} value={draft.priority} onChange={e=>set("priority",e.target.value)}>{Object.keys(PRIORITY).map(k=><option key={k} value={k}>{PRIORITY[k].label}</option>)}</select></Fld>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Fld label="Início"><input type="date" {...inp} value={draft.startDate||""} onChange={e=>set("startDate",e.target.value)}/></Fld>
        <Fld label="Prazo"><input type="date" {...inp} value={draft.dueDate||""} onChange={e=>set("dueDate",e.target.value)}/></Fld>
      </div>
      <Fld label="Projeto"><select {...inp} value={draft.projectId||""} onChange={e=>{const pid=e.target.value||null;const pk=projects.find(p=>p.id===pid)?.kind;setDraft(d=>({...d,projectId:pid,phaseId:null,stageId:null,deps:[],kind:pk||d.kind}));}}><option value="">Avulsa (sem projeto)</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Fld>
      {proj&&<div className="grid grid-cols-2 gap-3">
        <Fld label="Fase"><select {...inp} value={draft.phaseId||""} onChange={e=>setDraft(d=>({...d,phaseId:e.target.value||null,stageId:null}))}><option value="">—</option>{proj.phases.map(ph=><option key={ph.id} value={ph.id}>{ph.name}</option>)}</select></Fld>
        <Fld label="Etapa"><select {...inp} value={draft.stageId||""} onChange={e=>set("stageId",e.target.value||null)} disabled={!draft.phaseId}><option value="">—</option>{proj.phases.find(ph=>ph.id===draft.phaseId)?.stages.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></Fld>
      </div>}
      {proj&&candidates.length>0&&<Fld label="Depende de (ligações no Gantt)"><div className="border rounded-lg p-2 max-h-32 overflow-y-auto space-y-1" style={{borderColor:T.border}}>{candidates.map(c=><label key={c.id} className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={deps.includes(c.id)} onChange={()=>toggleDep(c.id)} style={{accentColor:T.primaryDark}}/>{c.title}</label>)}</div></Fld>}
      <Fld label="Tags (clique no ponto colorido para mudar a cor)"><div className="flex flex-wrap gap-1.5 mb-2">{draft.tags.map(t=><TagPill key={t} tag={t} editable onRemove={()=>set("tags",draft.tags.filter(x=>x!==t))}/>)}</div><input {...inp} value={tagText} placeholder="Digite e pressione Enter" onChange={e=>setTagText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&tagText.trim()){if(!draft.tags.includes(tagText.trim())) set("tags",[...draft.tags,tagText.trim()]);setTagText("");}}}/></Fld>
      <Fld label="Subtarefas"><div className="space-y-1.5">{draft.subtasks.map(s=><div key={s.id} className="flex items-center gap-2"><button onClick={()=>set("subtasks",draft.subtasks.map(x=>x.id===s.id?{...x,done:!x.done}:x))}>{s.done?<CheckCircle2 size={16} style={{color:"#5e7a4f"}}/>:<Circle size={16} style={{color:"#b8cbb3"}}/>}</button><input className="flex-1 text-sm border rounded px-2 py-1 fld" style={{borderColor:T.border}} value={s.title} onChange={e=>set("subtasks",draft.subtasks.map(x=>x.id===s.id?{...x,title:e.target.value}:x))}/><button onClick={()=>set("subtasks",draft.subtasks.filter(x=>x.id!==s.id))} className="hover:text-red-500" style={{color:"#b8cbb3"}}><X size={15}/></button></div>)}<button onClick={()=>set("subtasks",[...draft.subtasks,{id:uid(),title:"Nova subtarefa",done:false}])} className="text-xs flex items-center gap-1" style={{color:T.primaryDark}}><Plus size={13}/>Adicionar subtarefa</button></div></Fld>
    </ModalShell>
  );
}
function ProjectModal({draft,setDraft,onSave,onClose}) {
  const set=(k,v)=>setDraft(d=>({...d,[k]:v}));
  return (
    <ModalShell title={draft.id?"Editar projeto":"Novo projeto"} onClose={onClose} footer={<><span/><button onClick={onSave} className="btn-primary text-sm px-5 py-2 rounded-lg">Salvar</button></>}>
      <Fld label="Nome"><input {...inp} value={draft.name} onChange={e=>set("name",e.target.value)} autoFocus/></Fld>
      <Fld label="Tipo"><KindToggle value={draft.kind} onChange={k=>set("kind",k)}/></Fld>
      <Fld label="Descrição"><textarea {...inp} rows={2} value={draft.description} onChange={e=>set("description",e.target.value)}/></Fld>
      <Fld label="Cor"><div className="flex gap-2 flex-wrap">{PROJECT_COLORS.map(c=><button key={c} onClick={()=>set("color",c)} className="w-7 h-7 rounded-full transition" style={{background:c,outline:draft.color===c?`2px solid ${T.plum}`:"none",outlineOffset:2}}/>)}</div></Fld>
      <Fld label="Ícone"><div className="flex gap-2 flex-wrap">{Object.keys(PROJECT_ICONS).map(name=>{const I=PROJECT_ICONS[name];return <button key={name} onClick={()=>set("icon",name)} className="w-9 h-9 rounded-lg flex items-center justify-center transition" style={{background:draft.icon===name?draft.color+"22":"#e8ede5",outline:draft.icon===name?`2px solid ${draft.color}`:"none"}}><I size={17} style={{color:draft.icon===name?draft.color:T.textMuted}}/></button>;})}</div></Fld>
    </ModalShell>
  );
}
function ListModal({draft,setDraft,onSave,onClose}) {
  const [tagText,setTagText]=useState(""); const set=(k,v)=>setDraft(d=>({...d,[k]:v}));
  return (
    <ModalShell title={draft.id?"Editar lista":"Nova lista"} onClose={onClose} footer={<><span/><button onClick={onSave} className="btn-primary text-sm px-5 py-2 rounded-lg">Salvar</button></>}>
      <Fld label="Nome"><input {...inp} value={draft.name} onChange={e=>set("name",e.target.value)} autoFocus/></Fld>
      <Fld label="Descrição"><textarea {...inp} rows={2} value={draft.description} onChange={e=>set("description",e.target.value)}/></Fld>
      <Fld label="Tags"><div className="flex flex-wrap gap-1.5 mb-2">{draft.tags.map(t=><TagPill key={t} tag={t} editable onRemove={()=>set("tags",draft.tags.filter(x=>x!==t))}/>)}</div><input {...inp} value={tagText} placeholder="Digite e pressione Enter" onChange={e=>setTagText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&tagText.trim()){if(!draft.tags.includes(tagText.trim())) set("tags",[...draft.tags,tagText.trim()]);setTagText("");}}}/></Fld>
    </ModalShell>
  );
}