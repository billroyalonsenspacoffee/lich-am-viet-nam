// Đối chiếu với các ví dụ có lời giải trong sách Meeus.
import assert from 'node:assert/strict';
import { ngayJulius, tuNgayJulius, trangMoiJDE, kinhDoMatTroi } from '../src/thien-van.js';
// Ví dụ 7.a: 4/10/1957 lúc 19h21 → JD 2436116.31
assert.equal(+ngayJulius(1957, 10, 4.81).toFixed(2), 2436116.31);
// Ví dụ 7.c: JD 2436116.31 → 4,81 tháng 10 năm 1957
const d = tuNgayJulius(2436116.31); assert.deepEqual([d.nam, d.thang, +d.ngay.toFixed(2)], [1957, 10, 4.81]);
// Ví dụ 49.a: trăng mới tháng 2/1977, k = −283 → JDE 2443192.65118
assert.ok(Math.abs(trangMoiJDE(-283) - 2443192.65118) < 0.00005, 'trăng mới 1977: ' + trangMoiJDE(-283));
// Ví dụ 25.a: 13/10/1992 0h TD (JDE 2448908.5) → kinh độ biểu kiến 199,90895° (độ chính xác thấp)
assert.ok(Math.abs(kinhDoMatTroi(2448908.5) - 199.90895) < 0.0002, 'kinh độ Mặt Trời: ' + kinhDoMatTroi(2448908.5));
console.log('ok  công thức Meeus khớp các ví dụ trong sách (7.a, 7.c, 25.a, 49.a)');
