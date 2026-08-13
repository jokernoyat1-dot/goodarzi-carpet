const SUPABASE_URL = "https://pgeyoytjazxbfebygeld.supabase.co";
const SUPABASE_KEY = "sb_publishable_T2HgbIxSKoTjZ52Yefxn4g_3H2Hdv9R";

const grid = document.querySelector("#grid");
const search = document.querySelector("#search");
const filter = document.querySelector("#filter");
const empty = document.querySelector("#empty");

let carpets = [];

async function loadCarpets() {
  grid.innerHTML = `
    <div style="padding:30px;text-align:center">
      در حال بارگذاری مجموعه...
    </div>
  `;

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/carpets?select=*`,
      {
        method: "GET",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("خطا در دریافت اطلاعات فرش‌ها");
    }

    const data = await response.json();

    carpets = data.map((c, index) => ({
      id: c.id || `G-${String(index + 1).padStart(2, "0")}`,
      title: c.title || c.name || `فرش شماره ${String(index + 1).padStart(2, "0")}`,
      image: c.image || c.image_url || `images/carpet-${String(index + 1).padStart(2, "0")}.jpg`,
      status: c.status || "available",
      price: c.price || "برای استعلام",
      size: c.size || "—",
      row: c.row || c.reg || "—",
      material: c.material || "—",
      color: c.color || "—",
      dye: c.dye || "—",
      description:
        c.description ||
        "اطلاعات این فرش هنوز وارد نشده است."
    }));

    render();

  } catch (error) {

    console.error(error);

    grid.innerHTML = `
      <div style="padding:30px;text-align:center">
        <h3>امکان دریافت مجموعه وجود ندارد</h3>
        <p>لطفاً اتصال اینترنت را بررسی کنید.</p>
      </div>
    `;

    empty.hidden = true;
  }
}


function render() {

  const q = search.value.trim().toLowerCase();
  const f = filter.value;

  const results = carpets.filter(c => {

    const matchesFilter =
      f === "all" || c.status === f;

    const text = `
      ${c.title}
      ${c.id}
      ${c.color}
      ${c.material}
      ${c.description}
    `.toLowerCase();

    return matchesFilter && text.includes(q);
  });


  grid.innerHTML = results.map(c => `

    <article
      class="card"
      data-id="${escapeHtml(c.id)}"
    >

      <div
        class="card-img"
        style="background-image:url('${escapeHtml(c.image)}')"
      >

        <span class="status">
          ${
            c.status === "sold"
              ? "فروخته شده"
              : "موجود"
          }
        </span>

      </div>

      <div class="card-body">

        <h3>
          ${escapeHtml(c.title)}
        </h3>

        <div class="card-meta">

          <span>
            ${escapeHtml(c.size)}
          </span>

          <span>
            ${escapeHtml(c.row)}
          </span>

        </div>

        <div class="price">
          ${escapeHtml(c.price)}
        </div>

      </div>

    </article>

  `).join("");


  empty.hidden = results.length > 0;


  document
    .querySelectorAll(".card")
    .forEach(card => {

      card.onclick = () =>
        openModal(card.dataset.id);

    });
}


function openModal(id) {

  const c = carpets.find(
    item => String(item.id) === String(id)
  );

  if (!c) return;


  const image = document.querySelector("#mimg");

  image.src = c.image;

  image.onerror = () => {
    image.style.display = "none";
  };

  image.onload = () => {
    image.style.display = "block";
  };


  document.querySelector("#mcode").textContent =
    c.id;

  document.querySelector("#mtitle").textContent =
    c.title;

  document.querySelector("#mdesc").textContent =
    c.description;

  document.querySelector("#mprice").textContent =
    c.price;


  document.querySelector("#mspecs").innerHTML = [

    ["ابعاد", c.size],

    ["رج", c.row],

    ["جنس", c.material],

    ["رنگ", c.color],

    ["رنگرزی", c.dye]

  ].map(x => `

    <div>
      <b>${escapeHtml(x[0])}</b>
      ${escapeHtml(x[1])}
    </div>

  `).join("");


  document
    .querySelector("#modal")
    .classList.add("show");
}


function closeModal() {

  document
    .querySelector("#modal")
    .classList.remove("show");
}


function escapeHtml(value) {

  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


/* رویدادها */

document
  .querySelector("#close")
  .onclick = closeModal;

document
  .querySelector(".backdrop")
  .onclick = closeModal;

search.oninput = render;

filter.onchange = render;

document
  .querySelector("#year")
  .textContent = new Date().getFullYear();


/* شروع */

loadCarpets();
