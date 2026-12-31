
const resources = [
  {
    id: 1,
    name: "Sân cầu lông 1",
    type: "Sân thể thao",
    price: 80000,
    image: "assets/images/caulong1.jpg"
  },
  {
    id: 2,
    name: "Sân cầu lông 2",
    type: "Sân thể thao",
    price: 80000,
    image: "assets/images/caulong2.png"
  },
  {
    id: 3,
    name: "Sân bóng mini",
    type: "Sân thể thao",
    price: 300000,
    image: "assets/images/bongmini.jpg"
  },
  {
    id: 4,
    name: "Phòng học A101",
    type: "Phòng học",
    price: 0,
    image: "assets/images/phonghoc1.jpg"
  },
  {
    id: 5,
    name: "Phòng học A102",
    type: "Phòng học",
    price: 0,
    image: "assets/images/phonghoc2.jpg"
  }
];

const hours = Array.from({ length: 15 }, (_, i) => i + 7);
const KEY = "slothub-bookings";
const $ = (id) => document.getElementById(id);

let bookings = [];

try {
  bookings = JSON.parse(localStorage.getItem(KEY)) || [];
} catch {}

let selected = null;

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(bookings));
  } catch {}
}

// Ngày theo giờ máy, dạng YYYY-MM-DD
const today = () => new Date().toLocaleDateString("en-CA");

const isPast = (date, hour) =>
  new Date(`${date}T${String(hour).padStart(2, "0")}:00`) <= new Date();

const find = (rid, date, hour) =>
  bookings.find(
    (b) => b.rid === rid && b.date === date && b.hour === hour
  );

function el(tag, text) {
  const node = document.createElement(tag);

  if (text !== undefined) {
    node.textContent = text;
  }

  return node;
}

function renderGrid() {
  const date = $("date").value;
  const type = $("type").value;
  const grid = $("grid");

  grid.replaceChildren();

  const head = grid.insertRow();

  head.append(
    el("th", "Sân / Phòng"),
    ...hours.map((h) => el("th", h + "h"))
  );

  resources
    .filter((r) => !type || r.type === type)
    .forEach((r) => {
      const row = grid.insertRow();

      const title = el("th");
      title.className = "resource-cell";

      const img = el("img");
      img.src = r.image;
      img.alt = r.name;

      const info = el("div");
      info.className = "resource-info";

      info.append(el("strong", r.name));

      info.append(
        el(
          "small",
          r.price
            ? r.price.toLocaleString("vi-VN") + "đ/giờ"
            : "Miễn phí"
        )
      );

      title.append(img, info);
      row.append(title);

      hours.forEach((h) => {
        const busy = find(r.id, date, h);

        const btn = el(
          "button",
          busy ? "Kín" : isPast(date, h) ? "–" : "Trống"
        );

        btn.disabled = Boolean(busy) || isPast(date, h);

        if (busy) {
          btn.className = "busy";
        }

        btn.setAttribute(
          "aria-label",
          `${r.name}, ${h} giờ, ${btn.textContent}`
        );

        btn.onclick = () => {
          selected = {
            rid: r.id,
            date,
            hour: h
          };

          $("slot").textContent =
            `${r.name}, ${h}h–${h + 1}h, ngày ${date
              .split("-")
              .reverse()
              .join("/")}`;

          $("dialog").showModal();
        };

        row.insertCell().append(btn);
      });
    });
}

function renderList() {
  const list = $("list");

  list.replaceChildren();

  if (!bookings.length) {
    list.append(
      el("li", "Chưa có lịch nào. Bấm vào một ô Trống để đặt.")
    );

    return;
  }

  [...bookings]
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || a.hour - b.hour
    )
    .forEach((b) => {
      const r = resources.find((x) => x.id === b.rid);
      const item = el("li");

      item.append(
        el(
          "span",
          `${r.name}, ${b.hour}h ngày ${b.date
            .split("-")
            .reverse()
            .join("/")} (${b.name})`
        )
      );

      const cancel = el("button", "Hủy lịch");
      cancel.className = "ghost";

      cancel.onclick = () => {
        if (!confirm("Bạn muốn hủy lịch này?")) {
          return;
        }

        bookings = bookings.filter((x) => x !== b);

        save();
        render();
      };

      item.append(cancel);
      list.append(item);
    });
}

function render() {
  renderGrid();
  renderList();
}

$("form").onsubmit = () => {
  const { rid, date, hour } = selected;

  if (find(rid, date, hour) || isPast(date, hour)) {
    alert("Khung giờ này không còn đặt được.");
  } else {
    bookings.push({
      ...selected,
      name: $("name").value.trim(),
      phone: $("phone").value
    });

    save();
  }

  $("form").reset();
  render();
};

$("close").onclick = () => $("dialog").close();

$("date").value = $("date").min = today();

$("date").onchange = () => {
  if (!$("date").value) {
    $("date").value = today();
  }

  render();
};

$("type").onchange = render;

render();
