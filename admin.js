const SUPABASE_URL = "https://pgeyoytjazxbfebygeld.supabase.co";
const SUPABASE_KEY = "sb_publishable_T2HgbIxSKoTjZ52Yefxn4g_3H2Hdv9R";

const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const login = document.getElementById("login");
const app = document.getElementById("app");
const list = document.getElementById("list");
const message = document.getElementById("loginMessage");

async function start() {
  const { data } = await supabase.auth.getSession();

  if (data.session) {
    openApp();
  }
}

function openApp() {
  login.style.display = "none";
  app.classList.add("show");
  loadCarpets();
  loadSettings();
}

document.getElementById("loginBtn").onclick = async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    message.textContent = "ایمیل و رمز عبور را وارد کنید.";
    return;
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    message.textContent = "ایمیل یا رمز عبور اشتباه است.";
    return;
  }

  openApp();
};

document.getElementById("logout").onclick = async () => {
  await supabase.auth.signOut();
  location.reload();
};


/* فرش ها */

async function loadCarpets() {

  list.innerHTML = "<p>در حال بارگذاری...</p>";

  const { data, error } = await supabase
    .from("carpets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    list.innerHTML = "<p>خطا در دریافت فرش‌ها.</p>";
    return;
  }

  if (!data.length) {
    list.innerHTML = `
      <div class="item">
        <div>
          <b>هنوز فرشی ثبت نشده است.</b>
          <div class="muted">
            از دکمه افزودن فرش استفاده کنید.
          </div>
        </div>
      </div>
    `;
    return;
  }

  list.innerHTML = data.map(x => `
    <div class="item">

      <div>
        <b>${safe(x.name || "بدون نام")}</b>
        <div class="muted">
          ${safe(x.price || "برای استعلام")}
          ·
          ${x.status === "sold" ? "فروخته شده" : "موجود"}
        </div>
      </div>

      <div>
        <button onclick="editCarpet('${x.id}')">ویرایش</button>
        <button class="delete" onclick="deleteCarpet('${x.id}')">حذف</button>
      </div>

    </div>
  `).join("");
}


/* افزودن */

document.getElementById("new").onclick = async () => {

  const name = prompt("نام فرش:");

  if (!name) return;

  const price = prompt("قیمت:", "برای استعلام");

  const { error } = await supabase
    .from("carpets")
    .insert({
      name: name,
      price: price || "برای استعلام",
      status: "available"
    });

  if (error) {
    console.error(error);
    alert("افزودن فرش انجام نشد.");
    return;
  }

  loadCarpets();
};


/* ویرایش */

window.editCarpet = async function(id) {

  const { data, error } = await supabase
    .from("carpets")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    alert("خطا در دریافت فرش.");
    return;
  }

  const name = prompt("نام فرش:", data.name || "");
  if (name === null) return;

  const price = prompt("قیمت:", data.price || "");
  if (price === null) return;

  const status = prompt(
    "وضعیت را وارد کنید: available یا sold",
    data.status || "available"
  );

  if (status === null) return;

  const { error: updateError } = await supabase
    .from("carpets")
    .update({
      name,
      price,
      status
    })
    .eq("id", id);

  if (updateError) {
    alert("ویرایش انجام نشد.");
    console.error(updateError);
    return;
  }

  loadCarpets();
};


/* حذف */

window.deleteCarpet = async function(id) {

  if (!confirm("این فرش حذف شود؟")) return;

  const { error } = await supabase
    .from("carpets")
    .delete()
    .eq("id", id);

  if (error) {
    alert("حذف انجام نشد.");
    console.error(error);
    return;
  }

  loadCarpets();
};


/* اطلاعات سایت */

async function loadSettings() {

  const { data, error } = await supabase
    .from("site_settings")
    .select("*");

  if (error) {
    console.error(error);
    return;
  }

  const s = {};

  data.forEach(x => {
    s[x.key] = x.value;
  });

  document.getElementById("aboutText").value = s.about || "";
  document.getElementById("doctorText").value = s.doctor || "";
  document.getElementById("phone").value = s.phone || "";
  document.getElementById("contactEmail").value = s.email || "";
  document.getElementById("telegram").value = s.telegram || "";
  document.getElementById("instagram").value = s.instagram || "";
}


document.getElementById("saveContent").onclick = async () => {

  const values = {
    about: document.getElementById("aboutText").value,
    doctor: document.getElementById("doctorText").value,
    phone: document.getElementById("phone").value,
    email: document.getElementById("contactEmail").value,
    telegram: document.getElementById("telegram").value,
    instagram: document.getElementById("instagram").value
  };

  for (const key in values) {

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          key,
          value: values[key]
        },
        {
          onConflict: "key"
        }
      );

    if (error) {
      console.error(error);
      alert("ذخیره اطلاعات انجام نشد.");
      return;
    }
  }

  alert("اطلاعات با موفقیت ذخیره شد.");
};


/* منوی پنل */

document.querySelectorAll("[data-view]").forEach(button => {

  button.onclick = () => {

    const view = button.dataset.view;

    document.getElementById("carpetsView").style.display =
      view === "carpets" ? "block" : "none";

    document.getElementById("contentView").style.display =
      view === "content" ? "block" : "none";

    document.getElementById("viewTitle").textContent =
      view === "carpets" ? "فرش‌ها" : "اطلاعات سایت";

    document.getElementById("viewSubtitle").textContent =
      view === "carpets"
        ? "مدیریت مجموعه فرش‌های گودرزی"
        : "مدیریت اطلاعات و راه‌های ارتباطی";
  };
});


function safe(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

start();
