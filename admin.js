const SUPABASE_URL =
  "https://pgeyoytjazxbfebygeld.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_T2HgbIxSKoTjZ52Yefxn4g_3H2Hdv9R";

let accessToken = null;

const login = document.getElementById("login");
const app = document.getElementById("app");
const list = document.getElementById("list");
const message = document.getElementById("loginMessage");


async function api(path, options = {}) {

  const headers = {
    "apikey": SUPABASE_KEY,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (accessToken) {
    headers.Authorization = "Bearer " + accessToken;
  }

  const response = await fetch(
    SUPABASE_URL + path,
    {
      ...options,
      headers
    }
  );

  const text = await response.text();

  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.error_description ||
      data?.hint ||
      "خطای Supabase"
    );
  }

  return data;
}


/* LOGIN */

document.getElementById("loginBtn").onclick =
  async function () {

    const email =
      document.getElementById("email").value.trim();

    const password =
      document.getElementById("password").value;

    if (!email || !password) {

      message.textContent =
        "ایمیل و رمز عبور را وارد کنید.";

      return;
    }

    message.textContent =
      "در حال ورود...";

    try {

      const result = await api(
        "/auth/v1/token?grant_type=password",
        {
          method: "POST",
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      accessToken =
        result.access_token;

      sessionStorage.setItem(
        "goodarzi_token",
        accessToken
      );

      openApp();

    } catch (error) {

      console.error(error);

      message.textContent =
        "ورود ناموفق بود: " +
        error.message;
    }
  };


/* START */

function start() {

  accessToken =
    sessionStorage.getItem(
      "goodarzi_token"
    );

  if (accessToken) {
    openApp();
  }
}


function openApp() {

  login.style.display = "none";

  app.classList.add("show");

  loadCarpets();
  loadSettings();
}


/* LOGOUT */

document.getElementById("logout").onclick =
  function () {

    sessionStorage.removeItem(
      "goodarzi_token"
    );

    accessToken = null;

    location.reload();
  };


/* CARPETS */

async function loadCarpets() {

  list.innerHTML =
    "<p>در حال بارگذاری...</p>";

  try {

    const data = await api(
      "/rest/v1/carpets?select=*&order=created_at.desc"
    );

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
              onclick="deleteCarpet('${x.id}')">
              حذف
            </button>

          </div>

        </div>

      `).join("");

  } catch (error) {

    console.error(error);

    list.innerHTML =
      "<p>خطا در دریافت اطلاعات.</p>";
  }
}


/* ADD */

document.getElementById("new").onclick =
  async function () {

    const name =
      prompt("نام فرش:");

    if (!name) return;

    const price =
      prompt(
        "قیمت:",
        "برای استعلام"
      );

    try {

      await api(
        "/rest/v1/carpets",
        {
          method: "POST",
          headers: {
            "Prefer": "return=minimal"
          },
          body: JSON.stringify({
            name,
            price:
              price || "برای استعلام",
            status: "available"
          })
        }
      );

      loadCarpets();

    } catch (error) {

      console.error(error);

      alert(
        "افزودن فرش انجام نشد."
      );
    }
  };


/* EDIT */

window.editCarpet =
  async function (id) {

    try {

      const data =
        await api(
          "/rest/v1/carpets?id=eq." +
          encodeURIComponent(id) +
          "&select=*"
        );

      if (!data.length) return;

      const carpet = data[0];

      const name =
        prompt(
          "نام فرش:",
          carpet.name || ""
        );

      if (name === null) return;

      const price =
        prompt(
          "قیمت:",
          carpet.price || ""
        );

      if (price === null) return;

      const status =
        prompt(
          "وضعیت: available یا sold",
          carpet.status || "available"
        );

      if (status === null) return;

      await api(
        "/rest/v1/carpets?id=eq." +
        encodeURIComponent(id),
        {
          method: "PATCH",
          body: JSON.stringify({
            name,
            price,
            status
          })
        }
      );

      loadCarpets();

    } catch (error) {

      console.error(error);

      alert(
        "ویرایش انجام نشد."
      );
    }
  };


/* DELETE */

window.deleteCarpet =
  async function (id) {

    if (
      !confirm(
        "این فرش حذف شود؟"
      )
    ) {
      return;
    }

    try {

      await api(
        "/rest/v1/carpets?id=eq." +
        encodeURIComponent(id),
        {
          method: "DELETE"
        }
      );

      loadCarpets();

    } catch (error) {

      console.error(error);

      alert(
        "حذف انجام نشد."
      );
    }
  };


/* SETTINGS */

async function loadSettings() {

  try {

    const data =
      await api(
        "/rest/v1/site_settings?select=*"
      );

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

  } catch (error) {

    console.error(error);
  }
}


/* SAVE SETTINGS */

document.getElementById(
  "saveContent"
).onclick =
  async function () {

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

    try {

      for (const key in values) {

        await api(
          "/rest/v1/site_settings?on_conflict=key",
          {
            method: "POST",
            headers: {
              "Prefer":
                "resolution=merge-duplicates"
            },
            body: JSON.stringify({
              key,
              value: values[key]
            })
          }
        );
      }

      alert(
        "اطلاعات با موفقیت ذخیره شد."
      );

    } catch (error) {

      console.error(error);

      alert(
        "ذخیره اطلاعات انجام نشد."
      );
    }
  };


/* MENU */

document
  .querySelectorAll("[data-view]")
  .forEach(button => {

    button.onclick = function () {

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
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


start();
