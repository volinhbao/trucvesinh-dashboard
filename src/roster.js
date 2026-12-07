// Danh sách thành viên + các việc xoay vòng theo nhóm (áp dụng từ thứ Hai 07/12/2026).
// Sửa danh sách ở đây là lịch tuần sau tự theo.
const DAY = 864e5;
export const BASE_MONDAY = Date.UTC(2026, 11, 7); // tuần gốc để tính vòng xoay

// 13 thành viên (tên như trong sheet). Thứ tự này cũng là thứ tự xoay vòng đổ rác.
export const MEMBERS = ["Hậu", "Thảo", "Thiên Nhân", "Hào", "Q.Anh", "Đăng", "Hoàng", "An", "Bảo", "Khải", "Linh Nhân", "Hùng", "Thi Ân"];

const CACH_NGAY = [2, 4, 6];           // trực cách ngày: thứ 2, 4, 6 (nghỉ Chủ nhật)
const MOI_NGAY = [2, 3, 4, 5, 6, 7, 8]; // 8 = Chủ nhật

// offset: lệch vòng xoay để ít ai bị 2 việc trùng 1 ngày (đã tính sẵn)
// Việc phòng ngủ / WC: mỗi lần trực 1 người, xoay lần lượt trong nhóm. bu: "homsau" = xin trực bù thì bù vào hôm sau
export const GROUP_TASKS = [
  { name: "Phòng 1", days: CACH_NGAY, people: ["Q.Anh", "Thảo", "An"], bu: "homsau" },
  { name: "Phòng 2", offset: 2, days: CACH_NGAY, people: ["Thiên Nhân", "Đăng", "Hùng"], bu: "homsau" },
  { name: "Phòng 3", offset: 1, days: CACH_NGAY, people: ["Thi Ân", "Linh Nhân", "Bảo"], bu: "homsau" },
  { name: "Phòng 4", offset: 3, days: MOI_NGAY, people: ["Hậu", "Khải", "Hào", "Hoàng"], bu: "homsau" },
  { name: "WC 1", days: CACH_NGAY, people: ["Q.Anh", "Thảo"], bu: "homsau" },
  { name: "WC 2", days: CACH_NGAY, people: ["Đăng", "Hùng", "An", "Thi Ân", "Linh Nhân"], bu: "homsau" },
  { name: "WC 3", offset: 4, days: MOI_NGAY, people: ["Hậu", "Khải", "Hào", "Hoàng", "Thiên Nhân", "Bảo"], bu: "homsau" },
];
// Đổ rác: mỗi ngày 2 người (Đổ rác 1, Đổ rác 2), xoay vòng cả 13 người
export const TRASH = { names: ["Đổ rác 1", "Đổ rác 2"], days: MOI_NGAY, people: MEMBERS };

export const NEXT_DAY_MAKEUP = new Set(GROUP_TASKS.filter((g) => g.bu === "homsau").map((g) => g.name));
export const isNextDayMakeup = (taskName) => NEXT_DAY_MAKEUP.has(String(taskName).trim());

const DAY_LABEL = { 2: "Thứ 2", 3: "Thứ 3", 4: "Thứ 4", 5: "Thứ 5", 6: "Thứ 6", 7: "Thứ 7", 8: "Chủ nhật" };
export const weekIndex = (monday) => Math.round((monday.getTime() - BASE_MONDAY) / (7 * DAY));

// Người trực lần thứ i trong tuần k của 1 nhóm n người, D lần/tuần.
// Đếm nối tiếp qua các tuần; nếu D chia hết cho n thì lệch thêm k để không ai bị dính cố định 1 ngày.
function pick(people, D, k, i, offset = 0) {
  const n = people.length;
  const idx = k * D + i + (D % n === 0 ? k : 0) + offset;
  return people[((idx % n) + n) % n];
}

/** Các dòng việc theo nhóm cho tuần bắt đầu `monday`: [{ task, freq, who, day }] */
export function groupRows(monday) {
  const k = weekIndex(monday);
  const rows = [];
  // Đổ rác: ngày d (0..6), người j (0,1) -> vị trí k*14 + d*2 + j trên vòng 13 người
  const tr = [];
  TRASH.days.forEach((day, d) => TRASH.names.forEach((name, j) => tr.push({ task: name, freq: DAY_LABEL[day], day, who: pick(TRASH.people, TRASH.days.length * 2, k, d * 2 + j) })));
  rows.push(...tr.filter((r) => r.task === TRASH.names[0]), ...tr.filter((r) => r.task === TRASH.names[1]));
  for (const g of GROUP_TASKS) g.days.forEach((day, i) => rows.push({ task: g.name, freq: DAY_LABEL[day], day, who: pick(g.people, g.days.length, k, i, g.offset || 0) }));
  return rows;
}
