// Kiểm tra độc lập (không cần bộ lịch khác): các mốc lịch Việt Nam đã công bố và tính nhất quán.
import assert from 'node:assert/strict';
import * as L from '../src/index.js';
// Mùng 1 Tết Nguyên Đán (lịch Việt Nam, UTC+7)
const TET = { 2020: [25, 1], 2021: [12, 2], 2022: [1, 2], 2023: [22, 1], 2024: [10, 2], 2025: [29, 1], 2026: [17, 2], 2027: [6, 2], 2028: [26, 1], 2029: [13, 2], 2030: [2, 2] }; // 2030: Việt Nam 2/2, Trung Quốc 3/2 (trăng mới 23h07 giờ Việt Nam)
for (const [y, [d, m]] of Object.entries(TET)) assert.deepEqual(L.amSangDuong(1, 1, +y), { ngay: d, thang: m, nam: +y }, 'Tết ' + y);
// Tết 1985 Việt Nam sớm hơn Trung Quốc một tháng (21/1/1985) vì lịch Việt tính theo UTC+7
assert.deepEqual(L.amSangDuong(1, 1, 1985), { ngay: 21, thang: 1, nam: 1985 });
// Tháng nhuận: 2020 nhuận tháng 4, 2023 nhuận tháng 2, 2025 nhuận tháng 6, 2028 nhuận tháng 5
for (const [y, t] of [[2020, 4], [2023, 2], [2025, 6], [2028, 5], [2026, 0], [2027, 0]]) assert.equal(L.thangNhuan(y), t, 'nhuận ' + y);
// Can chi
assert.equal(L.canChiNam(2027).ten, 'Đinh Mùi');
assert.equal(L.canChiNgay(6, 2, 2027).ten, 'Bính Thìn');
assert.equal(L.canChiThang(1, 2027).ten, 'Nhâm Dần');
// Đổi đi đổi lại khớp nhau cho mọi ngày 2000–2050, mỗi tháng âm có 29 hoặc 30 ngày
for (let n = L.jdn(1, 1, 2000); n <= L.jdn(31, 12, 2050); n++) {
  const d = L.tuJdn(n), a = L.duongSangAm(d.ngay, d.thang, d.nam);
  assert.deepEqual(L.amSangDuong(a.ngay, a.thang, a.nam, a.nhuan), d);
  assert.ok(a.ngay >= 1 && a.ngay <= 30);
}
for (let y = 2000; y <= 2050; y++) for (let m = 1; m <= 12; m++) assert.ok([29, 30].includes(L.soNgayThang(m, y)), `${m}/${y}`);
// Tiết khí: Đông chí 2026 rơi vào 22/12/2026, Lập xuân 2027 vào 4/2/2027 (giờ Việt Nam)
assert.equal(L.tietKhi(22, 12, 2026).ten, 'Đông chí'); assert.ok(L.tietKhi(22, 12, 2026).giaoTiet);
assert.equal(L.tietKhi(4, 2, 2027).ten, 'Lập xuân'); assert.ok(L.tietKhi(4, 2, 2027).giaoTiet);
console.log('ok  Tết 2020–2030, Tết 1985, tháng nhuận, can chi, tiết khí, đổi qua lại 18.627 ngày');
