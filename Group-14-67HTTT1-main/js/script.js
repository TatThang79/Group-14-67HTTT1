
const resources = [
  { id: 1, name: "Sân cầu lông 1", type: "Sân thể thao", price: 80000, image: "assets/images/caulong1.jpg" },
  { id: 2, name: "Sân cầu lông 2", type: "Sân thể thao", price: 80000, image: "assets/images/caulong2.png" },
  { id: 3, name: "Sân bóng mini", type: "Sân thể thao", price: 300000, image: "assets/images/bongmini.jpg" },
  { id: 4, name: "Phòng học A101", type: "Phòng học", price: 0, image: "assets/images/phonghoc1.jpg" },
  { id: 5, name: "Phòng học A102", type: "Phòng học", price: 0, image: "assets/images/phonghoc2.jpg" }
];

const hours = Array.from({ length: 15 }, (_, i) => i + 7);
const KEY = "slothub-bookings";
const $ = (id) => document.getElementById(id);

let bookings = [];

try {
  const data = JSON.parse(localStorage.getItem(KEY));
  if (Array.isArray(data)) bookings = data;
} catch {}

let selected = null;

function save() {
  localStorage.setItem(KEY, JSON.stringify(bookings));
}

const today = () => {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0")
  ].join("-");
};

const isPast = (date, hour) =>
  new Date(`${date}T${String(hour).padStart(2, "0")}:00`) <= new Date();

const find = (rid, date, hour) =>
  bookings.find(b => b.rid === rid && b.date === date && b.hour === hour);

function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderGrid() {
  const date = $("date").value;
  const type = $("type").value;
  const grid = $("grid");

  grid.replaceChildren();

  const head = grid.insertRow();
  head.append(el("th", "Sân / Phòng"), ...hours.map(h => el("th", h + "h")));

  resources.filter(r => !type || r.type === type).forEach(r => {
    const row = grid.insertRow();

    const title = el("th");
    title.className = "resource-cell";

    const img = el("img");
    img.src = r.image;
    img.alt = r.name;
    img.onerror = () => {
      img.onerror = null;
      img.src = "https://placehold.co/110x75?text=No+Image";
    };

    const info = el("div");
    info.className = "resource-info";
    info.append(el("strong", r.name));
    info.append(el("small", r.price ? r.price.toLocaleString("vi-VN") + "đ/giờ" : "Miễn phí"));

    title.append(img, info);
    row.append(title);

    hours.forEach(h => {
      const busy = find(r.id, date, h);
      const past = isPast(date, h);

      const btn = el("button", busy ? "Kín" : past ? "–" : "Trống");
      btn.disabled = Boolean(busy) || past;

      if (busy) btn.className = "busy";

      btn.setAttribute("aria-label", `${r.name}, ${h} giờ, ${btn.textContent}`);

      btn.onclick = () => {
        selected = { rid: r.id, date, hour: h };

        $("slot").textContent =
          `${r.name}, ${h}h–${h + 1}h, ngày ${date.split("-").reverse().join("/")}`;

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
    list.append(el("li", "Chưa có lịch nào. Bấm vào một ô Trống để đặt."));
    return;
  }

  [...bookings]
    .sort((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour)
    .forEach(b => {
      const r = resources.find(x => x.id === b.rid);
      if (!r) return;

      const item = el("li");

      item.append(el("span",
        `${r.name}, ${b.hour}h ngày ${b.date.split("-").reverse().join("/")} (${b.name})`
      ));

      const cancel = el("button", "Hủy lịch");
      cancel.className = "ghost";

      cancel.onclick = () => {
        if (!confirm("Bạn muốn hủy lịch này?")) return;

        bookings = bookings.filter(x => x !== b);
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

$("form").onsubmit = (e) => {
  if (!selected) {
    e.preventDefault();
    alert("Vui lòng chọn khung giờ trước.");
    return;
  }

  const { rid, date, hour } = selected;

  if (find(rid, date, hour) || isPast(date, hour)) {
    e.preventDefault();
    alert("Khung giờ này không còn đặt được.");
    return;
  }

  const name = $("name").value.trim();
  const phone = $("phone").value.trim();

  if (!name || !/^0[0-9]{9}$/.test(phone)) {
    e.preventDefault();
    alert("Vui lòng nhập họ tên và số điện thoại hợp lệ.");
    return;
  }

  bookings.push({ ...selected, name, phone });
  save();
  selected = null;
  render();
};

$("close").onclick = () => {
  $("dialog").close();
  selected = null;
};

$("date").value = $("date").min = today();

$("date").onchange = () => {
  if (!$("date").value) $("date").value = today();
  render();
};

$("type").onchange = render;

render();
