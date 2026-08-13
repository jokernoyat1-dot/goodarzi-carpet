const SUPABASE_URL = "https://pgeyoytjazxbfebygeld.supabase.co";
const SUPABASE_KEY = "sb_publishable_T2HgbIxSKoTjZ52Yefxn4g_3H2Hdv9R";

const grid = document.querySelector("#grid");
const search = document.querySelector("#search");
const filter = document.querySelector("#filter");
const empty = document.querySelector("#empty");

let carpets = [];

async function loadCarpets(){

try{

const res = await fetch(
`${SUPABASE_URL}/rest/v1/carpets?select=*`,
{
headers:{
apikey:SUPABASE_KEY,
Authorization:`Bearer ${SUPABASE_KEY}`
}
});

if(!res.ok) throw new Error();

const data = await res.json();

carpets = data.map(c=>({

id:c.id,

title:c.name,

image:c.image_url || "images/no-image.jpg",

status:c.status || "available",

price:c.price || "برای استعلام",

size:c.size || "—",

row:c.density || "—",

material:c.material || "—",

color:c.color || "—",

dye:c.dye_type || "—",

design:c.design || "—",

description:c.description || "اطلاعاتی ثبت نشده است"

}));

render();

}catch(e){

console.log(e);

grid.innerHTML="<h3>خطا در دریافت اطلاعات</h3>";

}

}


function render(){

let q=search.value.toLowerCase();
let f=filter.value;


let list=carpets.filter(c=>

(f==="all" || c.status===f)

&&

`${c.title}${c.color}${c.material}${c.design}`
.toLowerCase()
.includes(q)

);


grid.innerHTML=list.map(c=>`

<article class="card" data-id="${c.id}">

<div class="card-img"
style="background-image:url('${c.image}')">

<span class="status">
${c.status==="sold"?"فروخته شده":"موجود"}
</span>

</div>

<div class="card-body">

<h3>${c.title}</h3>

<div class="card-meta">
<span>${c.size}</span>
<span>${c.row} رج</span>
</div>

<div class="price">
${c.price}
</div>

</div>

</article>

`).join("");


empty.hidden=list.length>0;


document.querySelectorAll(".card")
.forEach(x=>x.onclick=()=>openModal(x.dataset.id));

}



function openModal(id){

let c=carpets.find(x=>x.id==id);

if(!c)return;


document.querySelector("#mimg").src=c.image;
document.querySelector("#mcode").textContent=c.id;
document.querySelector("#mtitle").textContent=c.title;
document.querySelector("#mdesc").textContent=c.description;
document.querySelector("#mprice").textContent=c.price;


document.querySelector("#mspecs").innerHTML=`

<div><b>ابعاد</b>${c.size}</div>
<div><b>رج</b>${c.row}</div>
<div><b>جنس</b>${c.material}</div>
<div><b>رنگ</b>${c.color}</div>
<div><b>طرح</b>${c.design}</div>
<div><b>رنگرزی</b>${c.dye}</div>

`;


document.querySelector("#modal")
.classList.add("show");

}



function closeModal(){

document.querySelector("#modal")
.classList.remove("show");

}


document.querySelector("#close").onclick=closeModal;
document.querySelector(".backdrop").onclick=closeModal;

search.oninput=render;
filter.onchange=render;

document.querySelector("#year").textContent=
new Date().getFullYear();


loadCarpets();
