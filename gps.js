// GPS recording: browser geolocation + OpenStreetMap
state.runs = state.runs || [];
let gpsWatch=null,gpsMap=null,gpsLine=null,gpsMarker=null,gpsPoints=[],gpsMeters=0,gpsStartAt=0,gpsElapsedBefore=0,gpsTick=null,gpsMode="idle",gpsLastSpeed=0;
const gpsRad=x=>x*Math.PI/180;
function gpsBetween(a,b){const R=6371000,d1=gpsRad(b.lat-a.lat),d2=gpsRad(b.lng-a.lng),v=Math.sin(d1/2)**2+Math.cos(gpsRad(a.lat))*Math.cos(gpsRad(b.lat))*Math.sin(d2/2)**2;return 2*R*Math.asin(Math.sqrt(v))}
function gpsElapsed(){return gpsElapsedBefore+(gpsMode==="recording"?Math.floor((Date.now()-gpsStartAt)/1000):0)}
function gpsFmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function gpsStats(){const sec=gpsElapsed(),km=gpsMeters/1000,pace=km>.03?sec/60/km:0;gpsDistance.textContent=km.toFixed(2);gpsDuration.textContent=gpsFmt(sec);gpsPace.textContent=pace?`${Math.floor(pace)}:${String(Math.floor(pace%1*60)).padStart(2,"0")}`:"—";gpsSpeed.textContent=gpsLastSpeed.toFixed(1)}
function gpsMapInit(){if(gpsMap||!window.L)return;gpsMap=L.map("map").setView([-6.2,106.816],13);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap"}).addTo(gpsMap);gpsLine=L.polyline([],{color:"#16834b",weight:5}).addTo(gpsMap)}
function gpsDraw(){if(!gpsMap)return;const ll=gpsPoints.map(p=>[p.lat,p.lng]);gpsLine.setLatLngs(ll);if(ll.length){if(!gpsMarker)gpsMarker=L.circleMarker(ll.at(-1),{radius:7,color:"#fff",weight:3,fillColor:"#16834b",fillOpacity:1}).addTo(gpsMap);else gpsMarker.setLatLng(ll.at(-1));if(ll.length===1)gpsMap.setView(ll[0],16);else gpsMap.fitBounds(gpsLine.getBounds(),{padding:[25,25]})}}
async function gpsStopWatch(){if(gpsWatch!==null){if(window.RWJGeo){try{await window.RWJGeo.clearWatch({id:gpsWatch})}catch(e){}}else if(navigator.geolocation){navigator.geolocation.clearWatch(gpsWatch)}gpsWatch=null}}
async function gpsStart(){
 const nativeGeo=!!window.RWJGeo;
 if(!nativeGeo&&!navigator.geolocation){gpsMessage.textContent="Perangkat ini tidak mendukung GPS.";return}
 if(!nativeGeo&&!window.isSecureContext){gpsMessage.textContent="GPS membutuhkan koneksi HTTPS.";return}
 if(nativeGeo){try{const perm=await window.RWJGeo.requestPermissions();if(perm.location!=="granted" && perm.coarseLocation!=="granted"){gpsMessage.textContent="Izin lokasi belum diberikan. Aktifkan izin lokasi aplikasi.";return}}catch(e){gpsMessage.textContent="Tidak dapat meminta izin lokasi: "+(e.message||e);return}}
 gpsMapInit();if(gpsMap)setTimeout(()=>gpsMap.invalidateSize(),150);
 if(gpsMode==="idle"||gpsMode==="finished"){gpsPoints=[];gpsMeters=0;gpsElapsedBefore=0;gpsLastSpeed=0;if(gpsLine)gpsLine.setLatLngs([]);if(gpsMarker){gpsMap.removeLayer(gpsMarker);gpsMarker=null}}
 gpsMode="recording";gpsStartAt=Date.now();gpsStatus.textContent="SEDANG MEREKAM";gpsStart.disabled=true;gpsPause.disabled=false;gpsFinish.disabled=false;gpsMessage.textContent="Mencari sinyal GPS… izinkan akses lokasi.";
 if(gpsTick)clearInterval(gpsTick);gpsTick=setInterval(gpsStats,1000);
 gpsWatch=navigator.geolocation.watchPosition(pos=>{const c={lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:pos.coords.accuracy,time:pos.timestamp};if(c.accuracy>45){gpsMessage.textContent=`Akurasi GPS ${Math.round(c.accuracy)} m. Menunggu sinyal lebih baik.`;return}
 if(gpsPoints.length){const d=gpsBetween(gpsPoints[gpsPoints.length-1],c);if(d<3)return;if(d>100&&pos.coords.speed==null)return;gpsMeters+=d}
 gpsPoints.push(c);if(gpsPoints.length>1500)gpsPoints=gpsPoints.filter((_,i)=>i%2===0);gpsLastSpeed=pos.coords.speed!=null?Math.max(0,pos.coords.speed*3.6):(gpsMeters/Math.max(1,gpsElapsed()))*3.6;gpsDraw();gpsStats();gpsMessage.textContent=`GPS aktif · akurasi sekitar ${Math.round(c.accuracy)} m`;
 },err=>{gpsMessage.textContent=({1:"Izin lokasi ditolak. Aktifkan izin lokasi browser.",2:"Sinyal lokasi tidak tersedia. Coba area terbuka.",3:"GPS terlalu lama merespons. Coba lagi."})[err.code]||"Gagal membaca GPS.";gpsStopWatch();gpsMode="paused";gpsStatus.textContent="GPS TERHENTI";gpsStart.disabled=false;gpsPause.disabled=true},{enableHighAccuracy:true,maximumAge:1000,timeout:20000})
}
function gpsPauseRun(){if(gpsMode!=="recording")return;gpsElapsedBefore=gpsElapsed();gpsStopWatch();gpsMode="paused";gpsStatus.textContent="DIJEDA";gpsStart.disabled=false;gpsStart.textContent="Lanjutkan";gpsPause.disabled=true;gpsMessage.textContent="Rekaman dijeda.";gpsStats()}
function gpsFinishRun(){if(gpsMode==="recording")gpsElapsedBefore=gpsElapsed();gpsStopWatch();if(gpsTick)clearInterval(gpsTick);gpsTick=null;const sec=gpsElapsedBefore,km=gpsMeters/1000;if(gpsPoints.length){state.runs.push({date:new Date().toLocaleString("id-ID"),km,seconds:sec,pace:km?sec/60/km:0,points:gpsPoints});save();gpsRenderHistory();gpsMessage.textContent=`Sesi disimpan: ${km.toFixed(2)} km · ${gpsFmt(sec)}.`}else gpsMessage.textContent="Belum ada titik GPS. Sesi tidak disimpan.";gpsMode="finished";gpsStatus.textContent="SESI SELESAI";gpsStart.disabled=false;gpsStart.textContent="Mulai lagi";gpsPause.disabled=true;gpsFinish.disabled=true;gpsStats()}
function gpsRenderHistory(){if(!gpsHistory)return;gpsHistory.innerHTML=state.runs.length?state.runs.slice().reverse().map(r=>`<div class="history-item"><strong>${escapeHtml(r.date)}</strong>${r.km.toFixed(2)} km · ${gpsFmt(r.seconds)} · Pace ${r.pace?`${Math.floor(r.pace)}:${String(Math.floor(r.pace%1*60)).padStart(2,"0")}`:"—"} min/km</div>`).join(""):'<p class="muted">Belum ada rekaman GPS.</p>'}
gpsStart.addEventListener("click",gpsStart);gpsPause.addEventListener("click",gpsPauseRun);gpsFinish.addEventListener("click",gpsFinishRun);
document.querySelectorAll(".tab").forEach(b=>{if(b.dataset.tab==="gps")b.addEventListener("click",()=>{gpsMapInit();if(gpsMap)setTimeout(()=>gpsMap.invalidateSize(),180);gpsRenderHistory()})});gpsRenderHistory();
