const plans=[
["1 menit lari + 2 menit jalan","6 putaran"],["90 detik lari + 2 menit jalan","6 putaran"],["2 menit lari + 2 menit jalan","6 putaran"],["3 menit lari + 2 menit jalan","5 putaran"],["5 menit lari + 2 menit jalan","4 putaran"],["8 menit lari + 2 menit jalan","3 putaran"],["10 menit lari + 2 menit jalan","3 putaran"],["15 menit lari + 2 menit jalan","2 putaran"]];
const days=["Senin","Rabu","Jumat"];let state=JSON.parse(localStorage.getItem("rwj-state")||'{"checks":{},"notes":[]}');let week=1;let timer=null,remaining=0,segments=[],segIndex=0,paused=true;
const $=id=>document.getElementById(id);const save=()=>localStorage.setItem("rwj-state",JSON.stringify(state));const key=(w,i)=>w+"-"+i;
function count(){return Object.values(state.checks).filter(Boolean).length}
function render(){
 $("totalSessions").textContent=count();$("journalTotal").textContent=count();$("currentWeek").textContent=Math.min(8,Math.floor(count()/3)+1)+"/8";$("streak").textContent=new Set(Object.keys(state.checks).filter(k=>state.checks[k]).map(k=>k.split("-")[0])).size;
 $("weekTag").textContent="MINGGU "+week;$("weekProgress").textContent=days.filter((_,i)=>state.checks[key(week,i)]).length+"/3";
 $("homeWorkout").textContent=plans[week-1][0];$("homeReps").textContent=plans[week-1][1]+" · 3 sesi per minggu";
 $("homeChecklist").innerHTML=days.map((d,i)=>checkHtml(d,i)).join("");
 $("weekPicker").innerHTML=plans.map((p,i)=>`<button class="week ${week===i+1?'selected':''}" data-week="${i+1}">Minggu ${i+1}</button>`).join("");
 $("programTag").textContent="MINGGU "+week;$("programWorkout").textContent=plans[week-1][0];$("programReps").textContent="Ulangi "+plans[week-1][1];
 $("journalWeeks").textContent=new Set(Object.keys(state.checks).filter(k=>state.checks[k]).map(k=>k.split("-")[0])).size;
 $("history").innerHTML=state.notes.length?state.notes.slice().reverse().map(n=>`<div class="history-item"><strong>${escapeHtml(n.date)}</strong>${escapeHtml(n.text)}</div>`).join(""):'<p class="muted">Belum ada catatan. Setiap langkah layak dicatat.</p>';
 document.querySelectorAll("[data-week]").forEach(b=>b.onclick=()=>{week=+b.dataset.week;render()});
 document.querySelectorAll("[data-check]").forEach(c=>c.onchange=()=>{state.checks[c.dataset.check]=c.checked;save();render()});
}
function checkHtml(d,i){let k=key(week,i),v=!!state.checks[k];return `<label class="check ${v?'done':''}"><input type="checkbox" data-check="${k}" ${v?'checked':''}>${d} — Sesi latihan</label>`}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
$("prevWeek").onclick=()=>{week=Math.max(1,week-1);render()};$("nextWeek").onclick=()=>{week=Math.min(8,week+1);render()};
$("journalDate").value=new Date().toISOString().slice(0,10);
$("saveNote").onclick=()=>{let text=$("journalNote").value.trim();if(!text){$("saveStatus").textContent="Tulis catatan terlebih dahulu.";return}state.notes.push({date:$("journalDate").value,text});save();$("journalNote").value="";$("saveStatus").textContent="Catatan tersimpan di perangkat ini.";render()};
$("exportData").onclick=()=>{let blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="jurnal-run-with-jerry.json";a.click();URL.revokeObjectURL(a.href)};
function buildSegments(){let r=Math.max(1,+$("runMins").value||1)*60,w=Math.max(1,+$("walkMins").value||2)*60,n=Math.max(1,Math.min(12,+$("rounds").value||6));segments=[];for(let i=0;i<n;i++){segments.push({name:"JOGGING",duration:r});segments.push({name:"JALAN",duration:w})}segIndex=0;remaining=segments[0].duration;showTimer()}
function showTimer(){$("phase").textContent=segments[segIndex]?.name||"SIAP MEMULAI";$("clock").textContent=fmt(remaining);$("timerDetail").textContent=segments.length?`Putaran ${Math.floor(segIndex/2)+1} dari ${segments.length/2}`:"Atur interval lalu mulai."}
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function tick(){if(remaining>0){remaining--;showTimer();return}segIndex++;if(segIndex>=segments.length){clearInterval(timer);timer=null;paused=true;$("phase").textContent="SESI SELESAI";$("timerDetail").textContent="Bagus! Lakukan pendinginan jalan santai.";return}remaining=segments[segIndex].duration;showTimer();if("vibrate" in navigator)navigator.vibrate(180)}
$("startTimer").onclick=()=>{if(!segments.length)buildSegments();if(timer)return;paused=false;timer=setInterval(tick,1000)};
$("pauseTimer").onclick=()=>{if(timer){clearInterval(timer);timer=null;paused=true}};
$("resetTimer").onclick=()=>{if(timer)clearInterval(timer);timer=null;buildSegments()};
buildSegments();render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));