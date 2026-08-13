const SUPABASE_URL = "https://pgeyoytjazxbfebygeld.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_T2HgbIxSKoTjZ52Yefxn4g_3H2Hdv9R";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const login = document.getElementById("login");
const app = document.getElementById("app");
const list = document.getElementById("list");
const message = document.getElementById("loginMessage");


async function start() {

  const { data } = await client.auth.getSession();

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

  const email =
    document.getElementById("email").value.trim();

  const password =
    document.getElementById("password").value;

  if (!email || !password) {

    message.textContent =
      "ایمیل و رمز عبور را وارد کنید.";

    return;
  }

  message.textContent = "در حال ورود...";

  const { error } =
    await client.auth.signInWithPassword({
      email,
      password
    });

  if (error) {

    console.error(error);

    message.textContent =
      "ورود ناموفق بود.";

    return;
  }

  openApp();
};


document.getElementById("logout").onclick =
  async () => {

    await client.auth.signOut();

    location.reload();
  };


/* =========================
   CARPETS
========================= */

async function loadCarpets() {

  list.innerHTML =
    "<p>در حال بارگذاری...</p>";

  const { data, error } =
    await client
      .from("carpets")
      .select("*")
      .order("created_at", {
        ascending: false
      });

  if (error) {

    console.error(error);

    list.innerHTML =
      "<p>خطا در دریافت فرش‌ها.</p>";

    return;
  }

  if (!data || data.length === 0) {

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

  list.innerHTML =
    data.map(x => `

      <div class="item">

        <div>

          <b>
            ${safe(x.name || "بدون نام")}
          </b>

          <div class="muted">

            ${safe(
              x.price || "برای استعلام"
            )}

            ·

            ${
              x.status === "sold"
                ? "فروخته شده"
                : "موجود"
            }

          </div>

        </div>

        <div>

          <button
            onclick="editCarpet('${x.id}')">
            ویرایش
          </button>

          <button
            class="delete"
            onclick="deleteCarpet('${x.id}')">
            حذف
          </button>

        </div>

      </div>

    `).join("");
}


/* =========================
   ADD
========================= */

document.getElementById("new").onclick =
  async () => {

    const name = prompt("نام فرش:");

    if (!name) return;

    const price =
      prompt(
        "قیمت:",
        "برای استعلام"
      );

    const { error } =
      await client
        .from("carpets")
        .insert({

          name: name,

          price:
            price || "برای استعلام",

          status:
            "available"
        });

    if (error) {

      console.error(error);

      alert(
        "افزودن فرش انجام نشد."
      );

      return;
    }

    loadCarpets();
  };


/* =========================
   EDIT
========================= */

window.editCarpet =
  async function(id) {

    const { data, error } =
      await client
        .from("carpets")
        .select("*")
        .eq("id", id)
        .single();

    if (error) {

      alert(
        "خطا در دریافت فرش."
      );

      return;
    }

    const name =
      prompt(
        "نام فرش:",
        data.name || ""
      );

    if (name === null) return;

    const price =
      prompt(
        "قیمت:",
        data.price || ""
      );

    if (price === null) return;

    const status =
      prompt(
        "وضعیت: available یا sold",
        data.status || "available"
      );

    if (status === null) return;

    const { error: updateError } =
      await client
        .from("carpets")
        .update({

          name: name,

          price: price,

          status: status

        })
        .eq("id", id);

    if (updateError) {

      console.error(updateError);

      alert(
        "ویرایش انجام نشد."
      );

      return;
    }

    loadCarpets();
  };


/* =========================
   DELETE
========================= */

window.deleteCarpet =
  async function(id) {

    if (
      !confirm(
        "این فرش حذف شود؟"
      )
    ) {
      return;
    }

    const { error } =
      await client
        .from("carpets")
        .delete()
        .eq("id", id);

    if (error) {

      console.error(error);

      alert(
        "حذف انجام نشد."
      );

      return;
    }

    loadCarpets();
  };


/* =========================
   SETTINGS
========================= */

async function loadSettings() {

  const { data, error } =
    await client
      .from("site_settings")
      .select("*");

  if (error) {

    console.error(error);

    return;
  }

  const settings = {};

  (data || []).forEach(item => {

    settings[item.key] =
      item.value;

  });

  document.getElementById(
    "aboutText"
  ).value =
    settings.about || "";

  document.getElementById(
    "doctorText"
  ).value =
    settings.doctor || "";

  document.getElementById(
    "phone"
  ).value =
    settings.phone || "";

  document.getElementById(
    "contactEmail"
  ).value =
    settings.email || "";

  document.getElementById(
    "telegram"
  ).value =
    settings.telegram || "";

  document.getElementById(
    "instagram"
  ).value =
    settings.instagram || "";
}


/* =========================
   SAVE SETTINGS
========================= */

document.getElementById(
  "saveContent"
).onclick = async () => {

  const values = {

    about:
      document.getElementById(
        "aboutText"
      ).value,

    doctor:
      document.getElementById(
        "doctorText"
      ).value,

    phone:
      document.getElementById(
        "phone"
      ).value,

    email:
      document.getElementById(
        "contactEmail"
      ).value,

    telegram:
      document.getElementById(
        "telegram"
      ).value,

    instagram:
      document.getElementById(
        "instagram"
      ).value
  };


  for (const key in values) {

    const { error } =
      await client
        .from("site_settings")
        .upsert(
          {
            key: key,
            value: values[key]
          },
          {
            onConflict: "key"
          }
        );

    if (error) {

      console.error(error);

      alert(
        "ذخیره اطلاعات انجام نشد."
      );

      return;
    }
  }

  alert(
    "اطلاعات با موفقیت ذخیره شد."
  );
};


/* =========================
   MENU
========================= */

document
  .querySelectorAll("[data-view]")
  .forEach(button => {

    button.onclick = () => {

      const view =
        button.dataset.view;

      document.getElementById(
        "carpetsView"
      ).style.display =
        view === "carpets"
          ? "block"
          : "none";

      document.getElementById(
        "contentView"
      ).style.display =
        view === "content"
          ? "block"
          : "none";

      document.getElementById(
        "viewTitle"
      ).textContent =
        view === "carpets"
          ? "فرش‌ها"
          : "اطلاعات سایت";

      document.getElementById(
        "viewSubtitle"
      ).textContent =
        view === "carpets"
          ? "مدیریت مجموعه فرش‌های گودرزی"
          : "مدیریت اطلاعات و راه‌های ارتباطی";
    };
  });


function safe(value) {

  return String(value)

    .replaceAll(
      "&",
      "&amp;"
    )

    .replaceAll(
      "<",
      "&lt;"
    )

    .replaceAll(
      ">",
      "&gt;"
    )

    .replaceAll(
      '"',
      "&quot;"
    )

    .replaceAll(
      "'",
      "&#039;"
    );
}


start();
