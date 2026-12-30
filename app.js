// @ts-nocheck
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, serverTimestamp, doc, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAFLsdbSha7C6lgQhhuGDc45gPqUOwhJmk",
  authDomain: "classroom-x7.firebaseapp.com",
  projectId: "classroom-x7",
  storageBucket: "classroom-x7.firebasestorage.app",
  messagingSenderId: "969139343228",
  appId: "1:969139343228:web:d043cb6d58a6c21f1f1ef9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUser = null;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(Number(n)||0);
function toast(m){const el=$("#toast");el.textContent=m;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600);}
function refreshIcons(){if(window.lucide)window.lucide.createIcons();}
function formatDate(v){if(!v)return"Belum ditentukan";const d=new Date(v+"T00:00:00");return isNaN(d)?"Belum ditentukan":new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"long",year:"numeric"}).format(d);}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

// ================= DATA SISWA =================
const demoMembers = [
["AISSA SYAHIRAH",1,"Anggota"],["ALDRIGE MEYAZFAR PRIBADI",2,"Anggota"],["ALYA ZAFIRA",3,"Anggota"],
["CLARISSA NOVA AMMARULLAH",4,"Sekretaris 2"],["DAFFA ALFARO",5,"Anggota"],["DIAN APRILIA",6,"Ketua Kelas"],
["FAUZAN NAUFAL MAKARIM",7,"Anggota"],["HANIFAH AULIA YASMINE",8,"Anggota"],["HIRZAN ZAKY AGASTYA",9,"Anggota"],
["KAYYASAH NAYLA FANANI",10,"Anggota"],["KEENAN DIO ALFARO",11,"Keamanan 2"],["KEIRA CALISTA",12,"Bendahara 2"],
["KENZIE NARARYA TRIADI",13,"Anggota"],["KIRANA LATUSIFA NOVITA SARI",14,"Anggota"],["MAHESWARI BUDI LESTARI",15,"Kebersihan 1"],
["MEYDIANI NAFISA SALSABILA HANDOKO",16,"Anggota"],["MOHAMAD BADA'I ALHARIRI",17,"Sekretaris 1"],["MOHAMAD FAIZ PAMUNGKAS",18,"Anggota"],
["MUHAMMAD RAYHAN FAYYADH",19,"Kebersihan 2"],["NADIVA SALSABILA FIRDAUS RAMADHANI",20,"Anggota"],["NAILA KHANZA",21,"Keamanan 1"],
["NAJWA AULIA PUTRI",22,"Anggota"],["NASYA AMALIA MAJID",23,"Anggota"],["NIZMA KAYYILA ANTAGINA",24,"Anggota"],
["QUEENESIA ASYABANEY",25,"Bendahara 1"],["ROIHANATUL QONITAH",26,"Anggota"],["SALSABILA AYATULHUSNA",27,"Anggota"],
["SULTAN AKBAR GEMILANG",28,"Anggota"],["SYAHMI KHAIRY NASYWAN",29,"Anggota"],["SYAMMA ZALFA",30,"Anggota"],
["ZAHRA AL SABILA",31,"Anggota"],["ZAVIER GIBRAN ALFAREZEEL",32,"Wakil Ketua"]
];

const structure = [
{role:"Ketua",name:"Dian Aprilia",phone:"089528611231"},
{role:"Wakil",name:"Zavier Gibran Alfarezel",phone:"081312112010"},
{role:"Sekretaris 1",name:"Mohamad Bada'i Alhariri",phone:"083159660822"},
{role:"Sekretaris 2",name:"Clarissa Nova Ammarullah",phone:"088901427615"},
{role:"Bendahara 1",name:"Queenesia Asyabaney",phone:"087730490298"},
{role:"Bendahara 2",name:"Keira Calista",phone:"087876750748"},
{role:"Kebersihan 1",name:"Maheswari Budi Lestari",phone:"087854421290"},
{role:"Kebersihan 2",name:"Muhammad Rayhan Fayyadh",phone:"081573697793"},
{role:"Keamanan 1",name:"Naila Khanza",phone:"081999230311"},
{role:"Keamanan 2",name:"Keenan Dio Alfaro",phone:"082126610311"}
];

const subjectPics = [
{subject:"PAI",names:"Aissa Syahirah & Syahmi Khairy Nasywan",phone:"+62 815-1004-1554 / +62 812-2473-1360"},
{subject:"PKn",names:"Fauzan Naufal Makarim",phone:"+62 852-2103-0009"},
{subject:"B. Indonesia",names:"Nadiva Salsabila Firdaus Ramadhani",phone:"+62 822-9534-9964"},
{subject:"B. Inggris",names:"Nasya Amalia Majid",phone:"+62 877-6541-0529"},
{subject:"Matematika",names:"Syamma Zalfa",phone:"+62 813-2070-9577"},
{subject:"Kimia",names:"Hirzan Zaky Agastya",phone:"+62 821-1667-1764"},
{subject:"Fisika",names:"Najwa Aulia Putri",phone:"+62 821-1982-9686"},
{subject:"Biologi",names:"Kirana Latusifa Novita Sari",phone:"+62 821-3228-9922"},
{subject:"Sejarah",names:"Alya Zafira",phone:"+62 896-7669-4487"},
{subject:"Geografi",names:"Kayyasah Nayla Fanani",phone:"+62 823-2811-3927"},
{subject:"Sosiologi",names:"Kenzie Nararya Triadi",phone:"08112018084"},
{subject:"Ekonomi",names:"Hanifah Aulia Yasmine",phone:"+62 815-2593-5525"},
{subject:"B. Sunda",names:"Meydiani Nafisa Salsabila Handoko",phone:"+62 815-9996-511"},
{subject:"Olahraga",names:"Aldrige Meyazfar Pribadi",phone:"+62 896-5269-5641"},
{subject:"Prakarya",names:"Naila Khanza",phone:"+62 819-9923-0311"},
{subject:"TIK",names:"Daffa Alfaro",phone:"+62 851-3647-6538"}
];

let tasks = [];
let announcements = [
{title:"Selamat datang di Classroom X - 7!",body:"Website kelas sudah tersedia. Gunakan halaman ini untuk melihat informasi dan dokumentasi kelas.",date:"24 November 2026",tag:"INFORMASI"},
{title:"Cek informasi tugas secara berkala",body:"Jangan lupa periksa daftar tugas dan deadline agar tidak ada tugas yang terlewat.",date:"24 November 2026",tag:"PENGINGAT"}
];

let schedule = [];
let duties = [];

// ================= KAS MINGGUAN + POEIBU =================
const KAS_PER_WEEK = 5000;
const POEIBU_PER_DAY = 1000;
let cashMonthly = {};
let poeibuMonthly = {};
let manualCashRecords = [];
let selectedMonth = new Date().getMonth()+1;
let selectedYear = new Date().getFullYear();
let selectedPoeibuMonth = new Date().getMonth()+1;
let selectedPoeibuYear = new Date().getFullYear();
let selectedPoeibuWeek = 1;

function monthKey(y,m){return `${y}-${String(m).padStart(2,"0")}`;}
function poeibuKey(y,m,w){return `${y}-${String(m).padStart(2,"0")}-W${w}`;}
function getMonthData(y,m){const k=monthKey(y,m);if(!cashMonthly[k])cashMonthly[k]={};return cashMonthly[k];}
function getPoeibuData(y,m,w){const k=poeibuKey(y,m,w);if(!poeibuMonthly[k])poeibuMonthly[k]={};return poeibuMonthly[k];}

function initCashSelectors(){
  const months=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  const nowY=new Date().getFullYear();
  const years=[nowY-2,nowY-1,nowY,nowY+1];

  const mSel=$("#cashMonth"),ySel=$("#cashYear");
  mSel.innerHTML=months.map((n,i)=>`<option value="${i+1}" ${i+1===selectedMonth?"selected":""}>${n}</option>`).join("");
  ySel.innerHTML=years.map(y=>`<option value="${y}" ${y===selectedYear?"selected":""}>${y}</option>`).join("");
  mSel.addEventListener("change",e=>{selectedMonth=Number(e.target.value);renderCashTable();});
  ySel.addEventListener("change",e=>{selectedYear=Number(e.target.value);renderCashTable();});

  const pmSel=$("#poeibuMonth"),pySel=$("#poeibuYear"),pwSel=$("#poeibuWeek");
  pmSel.innerHTML=months.map((n,i)=>`<option value="${i+1}" ${i+1===selectedPoeibuMonth?"selected":""}>${n}</option>`).join("");
  pySel.innerHTML=years.map(y=>`<option value="${y}" ${y===selectedPoeibuYear?"selected":""}>${y}</option>`).join("");
  pmSel.addEventListener("change",e=>{selectedPoeibuMonth=Number(e.target.value);renderPoeibuTable();});
  pySel.addEventListener("change",e=>{selectedPoeibuYear=Number(e.target.value);renderPoeibuTable();});
  pwSel.addEventListener("change",e=>{selectedPoeibuWeek=Number(e.target.value);renderPoeibuTable();});
}

// ---- KAS MINGGUAN ----
function renderCashTable(){
  const body=$("#cashTableBody");
  if(!body) return;
  const data=getMonthData(selectedYear,selectedMonth);
  body.innerHTML=demoMembers.map(([name,absen])=>{
    const arr=data[absen]||[false,false,false,false];
    const cells=[1,2,3,4].map(w=>{
      const lunas=arr[w-1];
      return `<td><button class="cash-cell ${lunas?"lunas":"belum"}" data-absen="${absen}" data-week="${w}" ${!currentUser?"disabled":""}>${w}</button></td>`;
    }).join("");
    return `<tr><td>${escapeHTML(name)}</td><td>${absen}</td>${cells}</tr>`;
  }).join("");

  let totalLunas=0, totalCells=demoMembers.length*4;
  demoMembers.forEach(([,absen])=>{
    const arr=data[absen]||[];
    arr.forEach(v=>{if(v)totalLunas++;});
  });
  const totalWeekly=totalLunas*KAS_PER_WEEK;
  const pct=Math.round((totalLunas/totalCells)*100);

  const manualInThisMonth = manualCashRecords
    .filter(r => {
      if(!r.date) return false;
      const d = new Date(r.date + "T00:00:00");
      if(isNaN(d)) return false;
      return d.getFullYear() === selectedYear && (d.getMonth()+1) === selectedMonth;
    })
    .reduce((sum, r) => sum + (Number(r.amount) > 0 ? Number(r.amount) : 0), 0);

  $("#incomeTotal").textContent=money(totalWeekly + manualInThisMonth);
  $("#transactionCount").textContent=totalLunas;
  $("#progressPct").textContent=pct+"%";
  $("#progressBar").style.width=pct+"%";

  const lg=$("#legendMode");
  if(lg) lg.textContent = currentUser ? "Mode admin — klik sel untuk toggle" : "Mode lihat (read-only) — login untuk edit";

  $$("#cashTableBody .cash-cell").forEach(btn=>{
    if(!currentUser) return;
    btn.addEventListener("click",()=>toggleCash(Number(btn.dataset.absen),Number(btn.dataset.week)));
  });
  updateHomeCashSummary();
}

async function toggleCash(absen,week){
  if(!currentUser){toast("Login dulu untuk edit");return;}
  const data=getMonthData(selectedYear,selectedMonth);
  if(!data[absen]) data[absen]=[false,false,false,false];
  data[absen][week-1]=!data[absen][week-1];
  renderCashTable();
  try{
    const ref=doc(db,"classCashWeekly",monthKey(selectedYear,selectedMonth));
    await setDoc(ref,{data,updatedAt:serverTimestamp(),updatedBy:currentUser.uid},{merge:true});
    toast(`Minggu ${week} - ${demoMembers.find(m=>m[1]===absen)[0]} ${data[absen][week-1]?"LUNAS":"BELUM"}`);
  }catch(err){console.error(err);toast("Gagal simpan ke Firestore");}
}

// ---- POEIBU HARIAN ----
function renderPoeibuTable(){
  const body=$("#poeibuTableBody");
  if(!body) return;
  const data=getPoeibuData(selectedPoeibuYear,selectedPoeibuMonth,selectedPoeibuWeek);
  body.innerHTML=demoMembers.map(([name,absen])=>{
    const arr=data[absen]||[false,false,false,false,false];
    const cells=[1,2,3,4,5].map(d=>{
      const lunas=arr[d-1];
      return `<td><button class="cash-cell ${lunas?"lunas":"belum"}" data-poeibu-absen="${absen}" data-poeibu-day="${d}" ${!currentUser?"disabled":""}>${d}</button></td>`;
    }).join("");
    return `<tr><td>${escapeHTML(name)}</td><td>${absen}</td>${cells}</tr>`;
  }).join("");

  let totalLunas=0, totalCells=demoMembers.length*5*4;
  for(let w=1; w<=4; w++){
    const wData = poeibuMonthly[poeibuKey(selectedPoeibuYear,selectedPoeibuMonth,w)] || {};
    demoMembers.forEach(([,absen])=>{
      const arr = wData[absen] || [];
      arr.forEach(v=>{ if(v) totalLunas++; });
    });
  }
  const totalRp = totalLunas * POEIBU_PER_DAY;
  const pct = Math.round((totalLunas / totalCells) * 100);

  $("#poeibuIncomeTotal").textContent=money(totalRp);
  $("#poeibuTransactionCount").textContent=totalLunas;
  $("#poeibuProgressPct").textContent=pct+"%";
  $("#poeibuProgressBar").style.width=pct+"%";

  const lg=$("#poeibuLegendMode");
  if(lg) lg.textContent = currentUser ? "Mode admin — klik sel untuk toggle" : "Mode lihat (read-only) — login untuk edit";

  $$("#poeibuTableBody .cash-cell").forEach(btn=>{
    if(!currentUser) return;
    btn.addEventListener("click",()=>togglePoeibu(Number(btn.dataset.poeibuAbsen),Number(btn.dataset.poeibuDay)));
  });
  updateHomeCashSummary();
}

async function togglePoeibu(absen,day){
  if(!currentUser){toast("Login dulu untuk edit");return;}
  const data=getPoeibuData(selectedPoeibuYear,selectedPoeibuMonth,selectedPoeibuWeek);
  if(!data[absen]) data[absen]=[false,false,false,false,false];
  data[absen][day-1]=!data[absen][day-1];
  renderPoeibuTable();
  try{
    const ref=doc(db,"poeibuWeekly",poeibuKey(selectedPoeibuYear,selectedPoeibuMonth,selectedPoeibuWeek));
    await setDoc(ref,{data,updatedAt:serverTimestamp(),updatedBy:currentUser.uid},{merge:true});
    const dayNames=["Senin","Selasa","Rabu","Kamis","Jumat"];
    toast(`${dayNames[day-1]} - ${demoMembers.find(m=>m[1]===absen)[0]} ${data[absen][day-1]?"LUNAS":"BELUM"}`);
  }catch(err){console.error(err);toast("Gagal simpan ke Firestore");}
}

async function loadCashMonthly(){
  try{
    const snap=await getDocs(collection(db,"classCashWeekly"));
    snap.forEach(d=>{cashMonthly[d.id]=d.data().data||{};});
    const snapManual = await getDocs(collection(db,"classCash"));
    manualCashRecords = snapManual.docs.map(d => d.data());
    renderCashTable();
    updateHomeCashSummary();
  }catch(err){console.error("Load kas:",err);renderCashTable();}
}

async function loadPoeibuMonthly(){
  try{
    const snap=await getDocs(collection(db,"poeibuWeekly"));
    snap.forEach(d=>{poeibuMonthly[d.id]=d.data().data||{};});
    renderPoeibuTable();
    updateHomeCashSummary();
  }catch(err){console.error("Load poeibu:",err);renderPoeibuTable();}
}

// ================= REKAP =================
function getMonthlyRecap(){
  const map = {};
  Object.entries(cashMonthly).forEach(([key, monthData])=>{
    let lunasCount = 0;
    Object.values(monthData).forEach(arr=>{
      if(Array.isArray(arr)) arr.forEach(v=>{ if(v) lunasCount++; });
    });
    if(!map[key]) map[key] = {in:0, out:0, inItems:[], outItems:[]};
    map[key].in += lunasCount * KAS_PER_WEEK;
    if(lunasCount > 0){
      map[key].inItems.push({
        title: "Kas mingguan",
        note: `${lunasCount} minggu lunas × Rp5.000`,
        amount: lunasCount * KAS_PER_WEEK,
        date: key
      });
    }
  });

  manualCashRecords.forEach(r=>{
    const d = r.date ? new Date(r.date+"T00:00:00") : null;
    if(!d || isNaN(d)) return;
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    if(!map[key]) map[key] = {in:0, out:0, inItems:[], outItems:[]};
    const amt = Number(r.amount) || 0;
    if(amt >= 0){
      map[key].in += amt;
      map[key].inItems.push({
        title: r.title || "Pemasukan manual",
        note: r.note || "",
        amount: amt,
        date: r.date
      });
    }else{
      map[key].out += Math.abs(amt);
      map[key].outItems.push({
        title: r.title || "Pengeluaran",
        note: r.note || "",
        amount: Math.abs(amt),
        date: r.date
      });
    }
  });
  return map;
}

function getPoeibuRecap(){
  const map = {};
  Object.entries(poeibuMonthly).forEach(([key, weekData])=>{
    const monthPart = key.split("-W")[0];
    let lunasCount = 0;
    Object.values(weekData).forEach(arr=>{
      if(Array.isArray(arr)) arr.forEach(v=>{ if(v) lunasCount++; });
    });
    if(!map[monthPart]) map[monthPart] = {in:0};
    map[monthPart].in += lunasCount * POEIBU_PER_DAY;
  });
  return map;
}

function updateHomeCashSummary(){
  const activeTab = document.querySelector("#homeCashTabs .cash-tab.active")?.dataset.cashtab || "kas";
  const saldoLabel = $("#cashTotalLabel");

  if(activeTab === "poeibu"){
    const recap = getPoeibuRecap();
    let totalIn = 0;
    Object.values(recap).forEach(m => totalIn += m.in);

    $("#totalInAll").textContent = money(totalIn);
    $("#totalOutAll").textContent = money(0);
    $("#cashTotal").textContent = money(totalIn);
    if(saldoLabel) saldoLabel.textContent = "Saldo poeibu";
  } else {
    const recap = getMonthlyRecap();
    let totalIn = 0, totalOut = 0;
    Object.values(recap).forEach(m=>{
      totalIn += m.in;
      totalOut += m.out;
    });
    const net = totalIn - totalOut;

    $("#totalInAll").textContent = money(totalIn);
    $("#totalOutAll").textContent = money(totalOut);
    $("#cashTotal").textContent = money(net);
    if(saldoLabel) saldoLabel.textContent = "Saldo kas bersih";
  }
}

const MONTHS_NAME = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

function openRecapInModal(){
  const activeTab = document.querySelector("#homeCashTabs .cash-tab.active")?.dataset.cashtab || "kas";

  if(activeTab === "poeibu"){
    const recap = getPoeibuRecap();
    const keys = Object.keys(recap).sort().reverse();
    let totalIn = 0;
    const rows = keys.map(k=>{
      const [y,m] = k.split("-");
      const label = `${MONTHS_NAME[Number(m)-1]} ${y}`;
      const mData = recap[k];
      totalIn += mData.in;
      return `<div class="recap-row"><b>${label}</b><div class="meta"><span class="in">Poeibu: ${money(mData.in)}</span></div></div>`;
    }).join("");
    $("#recapEyebrow").textContent = "POEIBU RECAP";
    $("#recapTitle").textContent = "Rincian poeibu";
    $("#recapContent").innerHTML = `
      <div class="recap-summary" style="grid-template-columns:1fr">
        <div class="in"><small>Total Poeibu</small><strong>${money(totalIn)}</strong></div>
      </div>
      <div class="recap-list">${rows || '<p class="tiny-note" style="text-align:center">Belum ada poeibu.</p>'}</div>
    `;
    $("#recapDialog").showModal();
    refreshIcons();
    return;
  }

  const recap = getMonthlyRecap();
  const keys = Object.keys(recap).sort().reverse();
  let totalIn = 0;
  const rows = keys.map(k=>{
    const [y,m] = k.split("-");
    const label = `${MONTHS_NAME[Number(m)-1]} ${y}`;
    const mData = recap[k];
    if(!mData.in || !mData.inItems.length) return "";
    totalIn += mData.in;
    const items = mData.inItems.map(it=>`
      <div class="recap-out-item">
        <div class="info">
          <b>${escapeHTML(it.title)}</b>
          <small>${it.note ? escapeHTML(it.note) : "Tanpa catatan"} · ${it.date || "-"}</small>
        </div>
        <div class="amount" style="color:#2E7D32">+ ${money(it.amount)}</div>
      </div>
    `).join("");
    return `<div class="recap-month-title">${label} · Total masuk ${money(mData.in)}</div>${items}`;
  }).filter(Boolean).join("");

  $("#recapEyebrow").textContent = "INCOME RECAP";
  $("#recapTitle").textContent = "Rincian pemasukan";
  $("#recapContent").innerHTML = `
    <div class="recap-summary" style="grid-template-columns:1fr">
      <div class="in"><small>Total Pemasukan</small><strong>${money(totalIn)}</strong></div>
    </div>
    <div class="recap-list">${rows || '<p class="tiny-note" style="text-align:center">Belum ada pemasukan.</p>'}</div>
  `;
  $("#recapDialog").showModal();
  refreshIcons();
}

function openRecapOutModal(){
  const recap = getMonthlyRecap();
  const keys = Object.keys(recap).sort().reverse();
  let totalOut = 0;
  const rows = keys.map(k=>{
    const [y,m] = k.split("-");
    const label = `${MONTHS_NAME[Number(m)-1]} ${y}`;
    const mData = recap[k];
    if(!mData.out || !mData.outItems.length) return "";
    totalOut += mData.out;
    const items = mData.outItems.map(it=>`
      <div class="recap-out-item">
        <div class="info">
          <b>${escapeHTML(it.title)}</b>
          <small>${it.note ? escapeHTML(it.note) : "Tanpa catatan"} · ${it.date || "-"}</small>
        </div>
        <div class="amount">− ${money(it.amount)}</div>
      </div>
    `).join("");
    return `<div class="recap-month-title">${label} · Total keluar ${money(mData.out)}</div>${items}`;
  }).filter(Boolean).join("");

  $("#recapEyebrow").textContent = "EXPENSE RECAP";
  $("#recapTitle").textContent = "Daftar pengeluaran";
  $("#recapContent").innerHTML = `
    <div class="recap-summary" style="grid-template-columns:1fr">
      <div class="out"><small>Total Pengeluaran</small><strong>${money(totalOut)}</strong></div>
    </div>
    <div class="recap-list">${rows || '<p class="tiny-note" style="text-align:center">Belum ada pengeluaran.</p>'}</div>
  `;
  $("#recapDialog").showModal();
  refreshIcons();
}

$("#openRecapInBtn").addEventListener("click", openRecapInModal);
$("#openRecapOutBtn").addEventListener("click", openRecapOutModal);
$("#recapCloseBtn").addEventListener("click", ()=> $("#recapDialog").close());

// ================= TAB SWITCH =================
function initCashTabSwitchers(){
  $$("#homeCashTabs .cash-tab").forEach(btn=>{
    btn.addEventListener("click",()=>{
      $$("#homeCashTabs .cash-tab").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      updateHomeCashSummary();
    });
  });
  $$("#cashPageTabs .cash-tab").forEach(btn=>{
    btn.addEventListener("click",()=>{
      $$("#cashPageTabs .cash-tab").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.cashtab;
      $$(".cash-pane").forEach(p=>p.classList.toggle("active", p.dataset.pane === target));
    });
  });
}

// ================= GALERI =================
let galleryItems = [];
let currentLightboxItem = null;

function renderGallery() {
  const grid = $("#galleryGrid");
  if (!grid) return;

  if (!galleryItems.length) {
    grid.innerHTML = `<div class="gallery-empty">Belum ada kenangan. Tekan <b>Tambah Foto</b> untuk membagikan momen pertama!</div>`;
    return;
  }

  grid.innerHTML = galleryItems.map((g, i) => `
    <figure class="gallery-item ${i === 0 ? "large" : ""}" data-idx="${i}">
      <img src="${escapeHTML(g.url)}" alt="${escapeHTML(g.title)}" loading="lazy"
           onerror="this.src='https://via.placeholder.com/800x500?text=Foto+tidak+tersedia'">
      <figcaption class="gallery-info">
        <b>${escapeHTML(g.title)}</b>
        <small>${escapeHTML(g.caption || "")}</small>
      </figcaption>
    </figure>
  `).join("");

  grid.querySelectorAll(".gallery-item").forEach(el => {
    el.addEventListener("click", () => {
      const idx = Number(el.dataset.idx);
      openLightbox(galleryItems[idx]);
    });
  });
}

function openLightbox(item) {
  if (!item) return;
  currentLightboxItem = item;
  $("#lightboxImg").src = item.url;
  $("#lightboxImg").alt = item.title || "";
  $("#lightboxTitle").textContent = item.title || "";
  $("#lightboxCaption").textContent = item.caption || "";
  const frame = $("#lightboxFrame");
  if(frame){
    frame.style.animation = 'none';
    frame.offsetHeight;
    frame.style.animation = null;
  }
  const delBtn = $("#lightboxDelete");
  if(delBtn) delBtn.classList.toggle("hidden", !currentUser);

  $("#lightbox").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  refreshIcons();
}

function closeLightbox() {
  const lb = $("#lightbox");
  if (!lb) return;
  lb.classList.add("hidden");
  document.body.style.overflow = "";
  $("#lightboxImg").src = "";
  currentLightboxItem = null;
}

async function loadGallery() {
  try {
    const snap = await getDocs(collection(db, "gallery"));
    galleryItems = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    galleryItems.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() || 0;
      const tb = b.createdAt?.toMillis?.() || 0;
      return tb - ta;
    });
    renderGallery();
  } catch (err) {
    console.error("Load gallery:", err);
    const grid = $("#galleryGrid");
    if (grid) grid.innerHTML = `<div class="gallery-empty">Gagal memuat galeri. Periksa Firestore Rules.</div>`;
  }
}

$("#addGalleryBtn").addEventListener("click", () => {
  openForm("Tambah kenangan", "gallery", [
    { name: "url", label: "URL Foto (Catbox / Cloudinary)", type: "url", placeholder: "https://files.catbox.moe/xxxxx.jpg", required: true },
    { name: "title", label: "Judul kenangan", placeholder: "Contoh: Kebersamaan di kelas", required: true },
    { name: "caption", label: "Keterangan", type: "textarea", placeholder: "Ceritakan momennya..." }
  ]);
});

$("#lightboxClose").addEventListener("click", closeLightbox);
$("#lightboxShare").addEventListener("click", () => { toast("Fitur share belum tersedia"); });
$("#lightboxDownload").addEventListener("click", () => { toast("Fitur download belum tersedia"); });

$("#lightboxDelete").addEventListener("click", async () => {
  if(!currentUser){ toast("Login dulu sebagai bendahara"); return; }
  if(!currentLightboxItem){ return; }
  if(!confirm(`Hapus foto "${currentLightboxItem.title}"?`)) return;

  try {
    const { deleteDoc, doc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
    await deleteDoc(doc(db, "gallery", currentLightboxItem.id));
    galleryItems = galleryItems.filter(x => x.id !== currentLightboxItem.id);
    closeLightbox();
    renderGallery();
    toast("Foto dihapus");
  } catch (err) {
    console.error("Gagal hapus galeri:", err);
    toast("Gagal hapus. Periksa Security Rules.");
  }
});

$("#lightbox").addEventListener("click", (e) => {
  if (!e.target.closest(".frame") && !e.target.closest(".tombol")) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#lightbox").classList.contains("hidden")) closeLightbox();
});

// ================= TUTORIAL UPLOAD =================
$("#tutorialUploadBtn").addEventListener("click", () => {
  $("#tutorialDialog").showModal();
  refreshIcons();
});
$("#tutorialCloseBtn").addEventListener("click", () => {
  $("#tutorialDialog").close();
});
$("#tutorialDialog").addEventListener("click", (e) => {
  if (e.target.id === "tutorialDialog") $("#tutorialDialog").close();
});

// ================= TUGAS (PUBLIK) =================
async function loadTasks() {
  try {
    const snap = await getDocs(collection(db, "tasks"));
    tasks = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    tasks.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() || 0;
      const tb = b.createdAt?.toMillis?.() || 0;
      return tb - ta;
    });
    renderTasks();
    $("#taskCount").textContent = tasks.length;
  } catch (err) {
    console.error("Load tasks:", err);
    renderTasks();
  }
}

function renderTasks(){
  const el = $("#taskList");
  if(!el) return;
  if(!tasks.length){
    el.innerHTML = '<p class="tiny-note">Belum ada tugas.</p>';
    return;
  }
  el.innerHTML = tasks.map(t => `
    <article class="list-card">
      <span class="list-symbol"><i data-lucide="book-open"></i></span>
      <div class="list-content">
        <b>${escapeHTML(t.subject || "")} — ${escapeHTML(t.title || "")}</b>
        <p>${escapeHTML(t.note || "Belum ada catatan tambahan.")}</p>
        <div class="list-meta">Deadline: ${formatDate(t.due)}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px">
        <button class="btn btn-outline small" data-task-edit="${escapeHTML(t.id)}">Edit</button>
        <button class="btn btn-danger small" data-task-delete="${escapeHTML(t.id)}">Hapus</button>
      </div>
    </article>
  `).join("");
  el.querySelectorAll("[data-task-edit]").forEach(btn => {
    btn.addEventListener("click", () => editTask(btn.dataset.taskEdit));
  });
  el.querySelectorAll("[data-task-delete]").forEach(btn => {
    btn.addEventListener("click", () => deleteTask(btn.dataset.taskDelete));
  });
  refreshIcons();
}

function editTask(id) {
  const item = tasks.find(x => x.id === id);
  if(!item) return;
  openForm("Edit tugas", "tasks", [
    { name: "subject", label: "Mata pelajaran", required: true },
    { name: "title", label: "Nama tugas", required: true },
    { name: "due", label: "Deadline", type: "date", required: true },
    { name: "note", label: "Catatan", type: "textarea" }
  ]);
  setTimeout(() => {
    const f = $("#dynamicForm");
    f.subject.value = item.subject || "";
    f.title.value = item.title || "";
    f.due.value = item.due || "";
    f.note.value = item.note || "";
    f.dataset.editId = id;
  }, 30);
}

async function deleteTask(id) {
  if(!confirm("Hapus tugas ini?")) return;
  try {
    const { deleteDoc, doc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
    await deleteDoc(doc(db, "tasks", id));
    tasks = tasks.filter(x => x.id !== id);
    renderTasks();
    $("#taskCount").textContent = tasks.length;
    toast("Tugas dihapus");
  } catch (err) {
    console.error(err);
    toast("Gagal hapus. Periksa Security Rules.");
  }
}

$("#addTaskBtn").addEventListener("click", () => {
  openForm("Tambah tugas","tasks",[
    {name:"subject",label:"Mata pelajaran",required:true},
    {name:"title",label:"Nama tugas",required:true},
    {name:"due",label:"Deadline",type:"date",required:true},
    {name:"note",label:"Catatan",type:"textarea"}
  ]);
  setTimeout(() => { $("#dynamicForm").dataset.editId = ""; }, 30);
});

// ================= JADWAL & PIKET =================
async function loadScheduleData(){
  try{
    const snap = await getDocs(collection(db, "scheduleData"));
    schedule = [];
    duties = [];
    snap.forEach(d => {
      const data = d.data();
      if(d.id === "schedule") schedule = data.items || [];
      if(d.id === "duty") duties = data.items || [];
    });
    renderSchedule();
  }catch(err){console.error("Load schedule:",err);renderSchedule();}
}

async function saveScheduleItems(items){
  const { setDoc, doc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
  await setDoc(doc(db,"scheduleData","schedule"), { type:"schedule", items, updatedAt: serverTimestamp() });
  schedule = items;
  renderSchedule();
  toast("Jadwal pelajaran disimpan");
}

async function saveDutyItems(items){
  const { setDoc, doc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
  await setDoc(doc(db,"scheduleData","duty"), { type:"duty", items, updatedAt: serverTimestamp() });
  duties = items;
  renderSchedule();
  toast("Jadwal piket disimpan");
}

$("#editScheduleBtn").addEventListener("click", () => {
  if(!currentUser){ toast("Login dulu sebagai bendahara"); return; }
  const current = schedule.map(s => `${s[0]} | ${s[1]}`).join("\n");
  const input = prompt("Edit jadwal (format: Hari | Pelajaran1 • Pelajaran2):", current);
  if(input === null) return;
  const items = input.split("\n").filter(Boolean).map(line => {
    const parts = line.split("|");
    return [parts[0].trim(), parts.slice(1).join("|").trim()];
  });
  saveScheduleItems(items);
});

$("#editDutyBtn").addEventListener("click", () => {
  if(!currentUser){ toast("Login dulu sebagai bendahara"); return; }
  const current = duties.map(s => `${s[0]} | ${s[1]}`).join("\n");
  const input = prompt("Edit piket (format: Hari | Nama1, Nama2, ...):", current);
  if(input === null) return;
  const items = input.split("\n").filter(Boolean).map(line => {
    const parts = line.split("|");
    return [parts[0].trim(), parts.slice(1).join("|").trim()];
  });
  saveDutyItems(items);
});

// ================= INFO KELAS (PUBLIK) =================
let infoItems = [];

function renderInfoList() {
  const el = $("#infoList");
  if (!el) return;

  if (!infoItems.length) {
    el.innerHTML = `<div class="info-empty">Belum ada info kelas. Tekan <b>Tambah Info</b> untuk membuat.</div>`;
    return;
  }

  el.innerHTML = infoItems.map(item => `
    <article class="info-card" data-id="${escapeHTML(item.id)}">
      ${item.imageUrl ? `<img class="info-card-img" src="${escapeHTML(item.imageUrl)}" alt="${escapeHTML(item.title)}" loading="lazy" onerror="this.style.display='none'">` : ""}
      <div class="info-card-body">
        ${item.category ? `<span class="info-card-cat">${escapeHTML(item.category)}</span>` : ""}
        <b>${escapeHTML(item.title)}</b>
        <p>${escapeHTML(item.desc || "")}</p>
      </div>
      <div class="info-card-actions">
        <button class="btn btn-outline small" data-info-edit="${escapeHTML(item.id)}">Edit</button>
        <button class="btn btn-danger small" data-info-delete="${escapeHTML(item.id)}">Hapus</button>
      </div>
    </article>
  `).join("");

  el.querySelectorAll("[data-info-edit]").forEach(btn => {
    btn.addEventListener("click", () => editInfo(btn.dataset.infoEdit));
  });
  el.querySelectorAll("[data-info-delete]").forEach(btn => {
    btn.addEventListener("click", () => deleteInfo(btn.dataset.infoDelete));
  });
}

async function loadInfoItems() {
  try {
    const snap = await getDocs(collection(db, "infoItems"));
    infoItems = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    infoItems.sort((a, b) => {
      const ta = a.createdAt?.toMillis?.() || 0;
      const tb = b.createdAt?.toMillis?.() || 0;
      return tb - ta;
    });
    renderInfoList();
  } catch (err) {
    console.error("Load info:", err);
    const el = $("#infoList");
    if (el) el.innerHTML = `<div class="info-empty">Gagal memuat info. Periksa Firestore Rules.</div>`;
  }
}

function editInfo(id) {
  const item = infoItems.find(x => x.id === id);
  if (!item) return;
  openForm("Edit info kelas", "infoItems", [
    { name: "title", label: "Judul", placeholder: "Contoh: Jadwal Piket Baru", required: true },
    { name: "desc", label: "Isi / Keterangan", type: "textarea", placeholder: "Tulis detail info di sini...", required: true },
    { name: "imageUrl", label: "URL Foto (opsional)", type: "url", placeholder: "https://files.catbox.moe/xxx.jpg" },
    { name: "category", label: "Kategori (opsional)", placeholder: "JADWAL / TUGAS / PENGUMUMAN" }
  ]);
  setTimeout(() => {
    const form = $("#dynamicForm");
    form.title.value = item.title || "";
    form.desc.value = item.desc || "";
    form.imageUrl.value = item.imageUrl || "";
    form.category.value = item.category || "";
    form.dataset.editId = id;
  }, 30);
}

async function deleteInfo(id) {
  if (!confirm("Hapus info ini?")) return;
  try {
    const { deleteDoc, doc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
    await deleteDoc(doc(db, "infoItems", id));
    infoItems = infoItems.filter(x => x.id !== id);
    renderInfoList();
    toast("Info dihapus");
  } catch (err) {
    console.error(err);
    toast("Gagal hapus. Periksa Security Rules.");
  }
}

$("#addInfoBtn").addEventListener("click", () => {
  openForm("Tambah info kelas", "infoItems", [
    { name: "title", label: "Judul", placeholder: "Contoh: Jadwal Piket Baru", required: true },
    { name: "desc", label: "Isi / Keterangan", type: "textarea", placeholder: "Tulis detail info di sini...", required: true },
    { name: "imageUrl", label: "URL Foto (opsional)", type: "url", placeholder: "https://files.catbox.moe/xxx.jpg" },
    { name: "category", label: "Kategori (opsional)", placeholder: "JADWAL / TUGAS / PENGUMUMAN" }
  ]);
  setTimeout(() => { $("#dynamicForm").dataset.editId = ""; }, 30);
});

// ================= NAVIGASI =================
function go(page){
  $$(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${page}`));
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  window.scrollTo({top:0,behavior:"smooth"});
  if(page==="cash") renderCashAccess();
  if(page==="tasks") loadTasks();
  if(page==="announcements") renderAnnouncements();
  if(page==="members"){renderMembers();renderStructure();renderSubjectPics();}
  if(page==="gallery") loadGallery();
  if(page==="info") loadInfoItems();
  if(page==="schedule") loadScheduleData();
  if(page==="home") updateHomeCashSummary();
  refreshIcons();
}
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-page]");
  if(t){e.preventDefault();go(t.dataset.page);}
});

// ================= TANGGAL + JAM REALTIME =================
function updateTodayLabel() {
  const el = $("#todayLabel");
  if (!el) return;
  el.textContent = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date());
}
updateTodayLabel();
setInterval(updateTodayLabel, 1000);

$("#memberCount").textContent=demoMembers.length;

// ================= DARK MODE =================
$("#themeToggle").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("classroom-theme",document.body.classList.contains("dark")?"dark":"light");
  $("#themeToggle").innerHTML=document.body.classList.contains("dark")?'<i data-lucide="sun"></i>':'<i data-lucide="moon"></i>';
  refreshIcons();
});
if(localStorage.getItem("classroom-theme")==="dark"){
  document.body.classList.add("dark");
  $("#themeToggle").innerHTML='<i data-lucide="sun"></i>';
}
$("#menuToggle").addEventListener("click",()=>go("info"));

// ================= RENDER =================
function renderMembers(filter=""){
  const list=demoMembers.filter(m=>`${m[0]} ${m[1]} ${m[2]}`.toLowerCase().includes(filter.toLowerCase()));
  $("#memberLabel").textContent=`${list.length} siswa`;
  $("#memberList").innerHTML=list.map(m=>`
    <article class="member-card">
      <div class="avatar">${m[0].split(" ").map(x=>x[0]).slice(0,2).join("")}</div>
      <div><b>${m[1]}. ${m[0]}</b><small>${m[2]}</small></div>
    </article>
  `).join("")||'<p class="tiny-note">Nama tidak ditemukan.</p>';
}

function renderStructure(){
  const el=$("#structureList");if(!el)return;
  el.innerHTML=structure.map(s=>`
    <article class="list-card">
      <span class="list-symbol"><i data-lucide="user-round"></i></span>
      <div class="list-content"><b>${s.role}</b><p>${s.name}</p><div class="list-meta">📞 ${s.phone}</div></div>
    </article>`).join("");
  refreshIcons();
}

function renderSubjectPics(){
  const el=$("#subjectPicList");if(!el)return;
  el.innerHTML=subjectPics.map(s=>`
    <article class="list-card">
      <span class="list-symbol"><i data-lucide="book-open"></i></span>
      <div class="list-content"><b>${s.subject}</b><p>${s.names}</p><div class="list-meta">📞 ${s.phone}</div></div>
    </article>`).join("");
  refreshIcons();
}
$("#memberSearch").addEventListener("input",e=>renderMembers(e.target.value));

function renderAnnouncements(){
  $("#announcementList").innerHTML=announcements.map(a=>`
    <article class="list-card">
      <span class="list-symbol"><i data-lucide="megaphone"></i></span>
      <div class="list-content"><b>${escapeHTML(a.title)}</b><p>${escapeHTML(a.body)}</p><div class="list-meta">${escapeHTML(a.tag||"INFO")} · ${escapeHTML(a.date||"")}</div></div>
    </article>`).join("");
  refreshIcons();
}

function renderHomeAnnouncements(){
  $("#homeAnnouncements").innerHTML=announcements.slice(0,2).map(a=>`
    <article class="list-card">
      <span class="list-symbol"><i data-lucide="bell"></i></span>
      <div class="list-content"><b>${escapeHTML(a.title)}</b><p>${escapeHTML(a.body)}</p><div class="list-meta">${escapeHTML(a.date||"")}</div></div>
    </article>`).join("");
  refreshIcons();
}

function renderSchedule(){
  const sEl = $("#scheduleList");
  const dEl = $("#dutyList");
  if(sEl){
    sEl.innerHTML = schedule.length ? schedule.map(s=>`
      <div class="schedule-day"><span class="day-pill">${escapeHTML(s[0])}</span><p><b>Agenda pelajaran</b><br>${escapeHTML(s[1])}</p></div>`).join("")
      : '<p class="tiny-note">Belum ada jadwal.</p>';
  }
  if(dEl){
    dEl.innerHTML = duties.length ? duties.map(d=>`
      <div class="duty-card"><b>${escapeHTML(d[0])}</b><p>${escapeHTML(d[1])}</p></div>`).join("")
      : '<p class="tiny-note">Belum ada jadwal piket.</p>';
  }
  refreshIcons();
}

// ================= AUTH =================
function renderCashAccess(){
  const guestBanner = $("#cashBannerGuest");
  const userBanner = $("#cashBannerUser");
  const loginForm = $("#cashLoggedOut");
  const addBtn = $("#addCashBtn");

  if(currentUser){
    guestBanner.classList.add("hidden");
    userBanner.classList.remove("hidden");
    loginForm.classList.add("hidden");
    addBtn.classList.remove("hidden");
  }else{
    guestBanner.classList.remove("hidden");
    userBanner.classList.add("hidden");
    addBtn.classList.add("hidden");
  }
  loadCashMonthly();
  loadPoeibuMonthly();
}

$("#showLoginBtn").addEventListener("click",()=>{
  $("#cashLoggedOut").classList.remove("hidden");
  $("#cashBannerGuest").classList.add("hidden");
});
$("#closeLoginBtn").addEventListener("click",()=>{
  $("#cashLoggedOut").classList.add("hidden");
  $("#cashBannerGuest").classList.remove("hidden");
});

function setLoginMessage(m){$("#loginMessage").textContent=m;}
$("#togglePassword").addEventListener("click",()=>{
  const p=$("#loginPassword");p.type=p.type==="password"?"text":"password";
});

$("#loginForm").addEventListener("submit",async e=>{
  e.preventDefault();setLoginMessage("");
  try{
    await signInWithEmailAndPassword(auth,$("#loginEmail").value.trim(),$("#loginPassword").value);
    $("#loginPassword").value="";
    toast("Berhasil masuk");
  }catch(err){setLoginMessage(authError(err.code));}
});

function authError(code){
  const map={
    "auth/invalid-credential":"Email atau password tidak sesuai.",
    "auth/user-not-found":"Akun tidak ditemukan.",
    "auth/wrong-password":"Email atau password tidak sesuai.",
    "auth/too-many-requests":"Terlalu banyak percobaan. Coba lagi nanti.",
    "auth/invalid-email":"Format email tidak valid."
  };
  return map[code]||"Login gagal. Periksa koneksi dan akun Firebase.";
}

$("#logoutBtn").addEventListener("click", async ()=>{
  try{
    await signOut(auth);
    toast("Kamu sudah keluar");
  }catch(err){
    console.error(err);
    toast("Gagal keluar");
  }
});

onAuthStateChanged(auth,user=>{
  currentUser=user;
  renderCashAccess();
  const btnS = $("#editScheduleBtn");
  const btnD = $("#editDutyBtn");
  if(btnS) btnS.classList.toggle("hidden", !user);
  if(btnD) btnD.classList.toggle("hidden", !user);
  const delBtn = $("#lightboxDelete");
  if(delBtn) delBtn.classList.toggle("hidden", !user);
  if(user){$("#cashUserName").textContent=(user.email||"anggota").split("@")[0];}
});

// ================= MODAL FORM =================
$("#addCashBtn").addEventListener("click",()=>openForm("Tambah catatan kas manual","classCash",[
  {name:"type",label:"Jenis",type:"radio",options:[
    {value:"in",label:"Pemasukan (+)"},
    {value:"out",label:"Pengeluaran (−)"}
  ],required:true},
  {name:"title",label:"Keterangan",placeholder:"Contoh: Kas mingguan / Beli spidol",required:true},
  {name:"amount",label:"Jumlah (rupiah)",type:"number",placeholder:"5000",required:true},
  {name:"date",label:"Tanggal",type:"date",required:true},
  {name:"note",label:"Catatan",type:"textarea",placeholder:"Catatan tambahan (opsional)"}
]));

$("#addAnnouncementBtn").addEventListener("click",()=>openForm("Tambah pengumuman","announcements",[
  {name:"title",label:"Judul pengumuman",required:true},
  {name:"body",label:"Isi pengumuman",type:"textarea",required:true},
  {name:"tag",label:"Kategori",placeholder:"INFORMASI"}
]));

// ================= OPEN FORM =================
let activeCollection="";
let _openFormBusy = false;

function openForm(title,collectionName,fields){
  if(_openFormBusy) return;
  if(collectionName==="classCash"&&!currentUser){toast("Masuk dulu sebagai pengurus");return;}
  _openFormBusy = true;
  try {
    activeCollection=collectionName;
    $("#modalTitle").textContent=title;
    $("#modalFields").innerHTML=fields.map(f=>{
      if(f.type==="radio"){
        return `<label>${f.label}<div class="radio-group">
          ${(f.options||[]).map((o, i)=>`
            <label class="radio-item">
              <input type="radio" name="${f.name}" value="${o.value}" ${i === 0 ? "checked" : ""}>
              <span>${o.label}</span>
            </label>
          `).join("")}
        </div></label>`;
      }
      if(f.type==="textarea"){
        return `<label>${f.label}<textarea name="${f.name}" rows="3" placeholder="${f.placeholder||""}" ${f.required?"required":""}></textarea></label>`;
      }
      return `<label>${f.label}<input name="${f.name}" type="${f.type||"text"}" placeholder="${f.placeholder||""}" ${f.required?"required":""}></label>`;
    }).join("");
    $("#dynamicForm").setAttribute("novalidate","novalidate");
    $("#dynamicForm").dataset.editId = "";
    $("#formDialog").showModal();
    refreshIcons();
  } finally {
    _openFormBusy = false;
  }
}

$("#formCloseBtn").addEventListener("click", () => {
  $("#formDialog").close();
  $("#dynamicForm").reset();
});
$("#formCancelBtn").addEventListener("click", () => {
  $("#formDialog").close();
  $("#dynamicForm").reset();
});

// ================= SUBMIT FORM =================
$("#dynamicForm").addEventListener("submit", async e=>{
  e.preventDefault();

  const form = e.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());

  const required = {
    classCash: ["title","amount","date"],
    gallery: ["url","title"],
    tasks: ["subject","title","due"],
    announcements: ["title","body"],
    infoItems: ["title","desc"]
  }[activeCollection] || [];
  for (const field of required) {
    if (!data[field] || !String(data[field]).trim()) {
      toast("Harap isi semua kolom wajib");
      return;
    }
  }

  if(activeCollection==="classCash"){
    const amount = Math.abs(Number(data.amount));
    const type = data.type || "in";
    const finalAmount = type === "out" ? -amount : amount;

    const newRecord = {
      title: data.title,
      amount: finalAmount,
      date: data.date,
      note: data.note || "",
      createdAt: { toMillis: () => Date.now() },
      createdBy: currentUser?.uid || ""
    };
    manualCashRecords.unshift(newRecord);
    updateHomeCashSummary();
    renderCashTable();

    $("#formDialog").close();
    form.reset();
    const radio = form.querySelector(`input[name="type"][value="${type}"]`);
    if(radio) radio.checked = true;

    toast(`${type === "out" ? "Pengeluaran" : "Pemasukan"} ${money(Math.abs(finalAmount))} tersimpan — ${data.title}`);

    try{
      await addDoc(collection(db,"classCash"),{
        title: newRecord.title,
        amount: newRecord.amount,
        date: newRecord.date,
        note: newRecord.note,
        createdAt: serverTimestamp(),
        createdBy: currentUser?.uid || ""
      });
      setTimeout(async ()=>{
        try{
          const snapManual = await getDocs(collection(db,"classCash"));
          manualCashRecords = snapManual.docs.map(d => d.data());
          updateHomeCashSummary();
          renderCashTable();
        }catch(err){ console.error("Sync manual cash:", err); }
      }, 1500);
    }catch(err){
      console.error("Gagal simpan kas:", err);
      manualCashRecords.shift();
      updateHomeCashSummary();
      renderCashTable();
      toast("Gagal menyimpan. Periksa Security Rules.");
    }
    return;
  }

  if(activeCollection==="gallery"){
    const newItem = {
      url: data.url.trim(),
      title: data.title.trim(),
      caption: (data.caption||"").trim(),
      createdAt: { toMillis: () => Date.now() }
    };
    galleryItems.unshift(newItem);
    renderGallery();
    $("#formDialog").close();
    form.reset();
    toast("Kenangan berhasil ditambahkan!");
    try{
      await addDoc(collection(db,"gallery"),{
        url: newItem.url,
        title: newItem.title,
        caption: newItem.caption,
        createdAt: serverTimestamp()
      });
      setTimeout(() => loadGallery(), 1500);
    }catch(err){
      console.error("Gagal simpan galeri:", err);
      galleryItems.shift();
      renderGallery();
      toast("Gagal menyimpan. Periksa Security Rules.");
    }
    return;
  }

  if(activeCollection==="infoItems"){
    const isEdit = form.dataset.editId;
    const payload = {
      title: (data.title||"").trim(),
      desc: (data.desc||"").trim(),
      imageUrl: (data.imageUrl||"").trim(),
      category: (data.category||"").trim(),
      updatedAt: serverTimestamp()
    };

    if (isEdit) {
      try {
        const { updateDoc, doc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
        await updateDoc(doc(db, "infoItems", isEdit), payload);
        const idx = infoItems.findIndex(x => x.id === isEdit);
        if (idx >= 0) infoItems[idx] = { ...infoItems[idx], ...payload };
        infoItems.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() || 0;
          const tb = b.createdAt?.toMillis?.() || 0;
          return tb - ta;
        });
        renderInfoList();
        $("#formDialog").close();
        form.reset();
        form.dataset.editId = "";
        toast("Info diperbarui");
      } catch (err) {
        console.error(err);
        toast("Gagal update. Periksa Security Rules.");
      }
    } else {
      try {
        await addDoc(collection(db, "infoItems"), {
          ...payload,
          createdAt: serverTimestamp()
        });
        $("#formDialog").close();
        form.reset();
        toast("Info ditambahkan");
        setTimeout(() => loadInfoItems(), 1000);
      } catch (err) {
        console.error(err);
        toast("Gagal simpan. Periksa Security Rules.");
      }
    }
    return;
  }

  if(activeCollection==="tasks"){
    const isEdit = form.dataset.editId;
    const payload = {
      subject: (data.subject||"").trim(),
      title: (data.title||"").trim(),
      due: (data.due||"").trim(),
      note: (data.note||"").trim()
    };

    if(isEdit){
      const idx = tasks.findIndex(x => x.id === isEdit);
      const oldItem = idx >= 0 ? { ...tasks[idx] } : null;
      if(idx >= 0) tasks[idx] = { ...tasks[idx], ...payload };
      renderTasks();

      $("#formDialog").close();
      form.reset();
      form.dataset.editId = "";
      toast("Tugas diperbarui");

      try{
        const { updateDoc, doc } = await import("https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js");
        await updateDoc(doc(db, "tasks", isEdit), payload);
      }catch(err){
        console.error("Gagal update tugas:", err);
        if(oldItem && idx >= 0) tasks[idx] = oldItem;
        renderTasks();
        toast("Gagal update. Periksa Security Rules.");
      }
    } else {
      const newItem = {
        id: "tmp-" + Date.now(),
        ...payload,
        createdAt: { toMillis: () => Date.now() }
      };
      tasks.unshift(newItem);
      renderTasks();
      $("#taskCount").textContent = tasks.length;

      $("#formDialog").close();
      form.reset();
      toast("Tugas ditambahkan");

      try{
        await addDoc(collection(db,"tasks"), { ...payload, createdAt: serverTimestamp() });
        setTimeout(() => loadTasks(), 1500);
      }catch(err){
        console.error("Gagal simpan tugas:", err);
        tasks.shift();
        renderTasks();
        $("#taskCount").textContent = tasks.length;
        toast("Gagal simpan. Periksa Security Rules.");
      }
    }
    return;
  }

  if(activeCollection==="announcements"){
    data.date=new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"long",year:"numeric"}).format(new Date());
    announcements.unshift(data);renderAnnouncements();renderHomeAnnouncements();
  }
  $("#formDialog").close();form.reset();
  toast("Data ditambahkan untuk sesi ini");
});

// ================= MODAL ESC & KLIK LUAR =================
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const dlg = $("#formDialog");
    if (dlg && dlg.open) dlg.close();
    const rec = $("#recapDialog");
    if (rec && rec.open) rec.close();
    const tut = $("#tutorialDialog");
    if (tut && tut.open) tut.close();
  }
});

$("#formDialog").addEventListener("click", (e) => {
  const rect = e.target.getBoundingClientRect();
  const inDialog = e.clientX >= rect.left && e.clientX <= rect.right &&
                   e.clientY >= rect.top && e.clientY <= rect.bottom;
  if (!inDialog) $("#formDialog").close();
});

$("#recapDialog").addEventListener("click", (e) => {
  if (e.target.id === "recapDialog") $("#recapDialog").close();
});

// ================= INIT =================
renderMembers();
renderStructure();
renderSubjectPics();
renderAnnouncements();
renderHomeAnnouncements();
initCashSelectors();
initCashTabSwitchers();
renderCashTable();
renderPoeibuTable();
renderCashAccess();
loadGallery();
loadInfoItems();
loadTasks();
loadScheduleData();
updateHomeCashSummary();
refreshIcons();
