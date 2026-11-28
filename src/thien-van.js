// Thiên văn cơ bản cho lịch âm, viết theo công thức trong sách
// Jean Meeus, "Astronomical Algorithms", 2nd ed. (Willmann-Bell, 1998):
//   - Chương 7: ngày Julius (JD) ↔ lịch Gregory.
//   - Chương 25: tọa độ Mặt Trời, độ chính xác thấp (khoảng 0,01°).
//   - Chương 49: thời điểm các pha Mặt Trăng (trăng mới), kể cả 14 số hạng hiệu chỉnh hành tinh.
// ΔT (TT − UT): đa thức Espenak & Meeus (2006), dùng trong "Five Millennium Canon of Solar Eclipses" (NASA).
// Tất cả hàm thuần, không phụ thuộc múi giờ của máy chạy.

const RAD = Math.PI / 180;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);
const chuanHoa = (d) => ((d % 360) + 360) % 360;

/** Ngày Julius (JD, lúc 0h UT là x.5) của ngày lịch Gregory (Meeus ch. 7). Ngày có thể lẻ. */
export function ngayJulius(nam, thang, ngay) {
  let y = nam, m = thang;
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + ngay + b - 1524.5;
}

/** Ngày lịch Gregory từ JD (Meeus ch. 7). Trả về { nam, thang, ngay } với ngày có phần lẻ. */
export function tuNgayJulius(jd) {
  const z = Math.floor(jd + 0.5), f = jd + 0.5 - z;
  const alpha = Math.floor((z - 1867216.25) / 36524.25);
  const a = z + 1 + alpha - Math.floor(alpha / 4);
  const b = a + 1524, c = Math.floor((b - 122.1) / 365.25), d = Math.floor(365.25 * c), e = Math.floor((b - d) / 30.6001);
  const ngay = b - d - Math.floor(30.6001 * e) + f;
  const thang = e < 14 ? e - 1 : e - 13;
  const nam = thang > 2 ? c - 4716 : c - 4715;
  return { nam, thang, ngay };
}

/** ΔT = TT − UT tính bằng giây cho năm thập phân y (Espenak & Meeus 2006). */
export function deltaT(y) {
  let t;
  if (y < 1860) { t = y - 1800; return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3 - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7; }
  if (y < 1900) { t = y - 1860; return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174; }
  if (y < 1920) { t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
  if (y < 1941) { t = y - 1920; return 21.20 + 0.84493 * t - 0.076100 * t ** 2 + 0.0020936 * t ** 3; }
  if (y < 1961) { t = y - 1950; return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547; }
  if (y < 1986) { t = y - 1975; return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718; }
  if (y < 2005) { t = y - 2000; return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
  if (y < 2050) { t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t ** 2; }
  if (y < 2150) return -20 + 32 * ((y - 1820) / 100) ** 2 - 0.5628 * (2150 - y);
  return -20 + 32 * ((y - 1820) / 100) ** 2;
}

const namThapPhan = (jd) => 2000 + (jd - 2451545.0) / 365.25;
/** Đổi JDE (giờ thiên văn TT) sang JD theo giờ quốc tế UT. */
export const tt2ut = (jde) => jde - deltaT(namThapPhan(jde)) / 86400;
/** Đổi JD (UT) sang JDE (TT). */
export const ut2tt = (jd) => jd + deltaT(namThapPhan(jd)) / 86400;

/** Kinh độ biểu kiến của Mặt Trời (độ, 0–360) tại thời điểm JDE (Meeus ch. 25, độ chính xác thấp). */
export function kinhDoMatTroi(jde) {
  const T = (jde - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M)
    + (0.019993 - 0.000101 * T) * sin(2 * M)
    + 0.000289 * sin(3 * M);
  const omega = 125.04 - 1934.136 * T;
  return chuanHoa(L0 + C - 0.00569 - 0.00478 * sin(omega));
}

/** Kinh độ biểu kiến của Mặt Trời tại thời điểm JD theo giờ UT. */
export const kinhDoMatTroiUT = (jd) => kinhDoMatTroi(ut2tt(jd));

/**
 * Thời điểm (JD, UT) Mặt Trời đạt kinh độ `goc` độ, tìm quanh JD gần đúng `jdGanDung` (lệch tối đa vài ngày).
 * Lặp Newton với tốc độ trung bình 360/365.2422 độ mỗi ngày (Meeus ch. 27 dùng cách tương tự).
 */
export function thoiDiemKinhDo(goc, jdGanDung) {
  let jd = jdGanDung;
  for (let i = 0; i < 50; i++) {
    let lech = goc - kinhDoMatTroiUT(jd);
    lech = ((lech + 540) % 360) - 180;
    jd += lech * 365.2422 / 360;
    if (Math.abs(lech) < 1e-7) break;
  }
  return jd;
}

/**
 * Thời điểm trăng mới thứ k (k = 0 ứng với trăng mới ngày 6/1/2000), trả về JDE (TT).
 * Meeus ch. 49: công thức (49.1), các góc M, M', F, Ω, E, bảng số hạng cho trăng mới và 14 hiệu chỉnh A1–A14.
 */
export function trangMoiJDE(k) {
  const T = k / 1236.85;
  const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.000000150 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = 2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3;
  const Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
  const F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
  const Om = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;
  jde += -0.40720 * sin(Mp)
    + 0.17241 * E * sin(M)
    + 0.01608 * sin(2 * Mp)
    + 0.01039 * sin(2 * F)
    + 0.00739 * E * sin(Mp - M)
    - 0.00514 * E * sin(Mp + M)
    + 0.00208 * E * E * sin(2 * M)
    - 0.00111 * sin(Mp - 2 * F)
    - 0.00057 * sin(Mp + 2 * F)
    + 0.00056 * E * sin(2 * Mp + M)
    - 0.00042 * sin(3 * Mp)
    + 0.00042 * E * sin(M + 2 * F)
    + 0.00038 * E * sin(M - 2 * F)
    - 0.00024 * E * sin(2 * Mp - M)
    - 0.00017 * sin(Om)
    - 0.00007 * sin(Mp + 2 * M)
    + 0.00004 * sin(2 * Mp - 2 * F)
    + 0.00004 * sin(3 * M)
    + 0.00003 * sin(Mp + M - 2 * F)
    + 0.00003 * sin(2 * Mp + 2 * F)
    - 0.00003 * sin(Mp + M + 2 * F)
    + 0.00003 * sin(Mp - M + 2 * F)
    - 0.00002 * sin(Mp - M - 2 * F)
    - 0.00002 * sin(3 * Mp + M)
    + 0.00002 * sin(4 * Mp);
  const A = [
    [0.000325, 299.77 + 0.107408 * k - 0.009173 * T2],
    [0.000165, 251.88 + 0.016321 * k],
    [0.000164, 251.83 + 26.651886 * k],
    [0.000126, 349.42 + 36.412478 * k],
    [0.000110, 84.66 + 18.206239 * k],
    [0.000062, 141.74 + 53.303771 * k],
    [0.000060, 207.14 + 2.453732 * k],
    [0.000056, 154.84 + 7.306860 * k],
    [0.000047, 34.52 + 27.261239 * k],
    [0.000042, 207.19 + 0.121824 * k],
    [0.000040, 291.34 + 1.844379 * k],
    [0.000037, 161.72 + 24.198154 * k],
    [0.000035, 239.56 + 25.513099 * k],
    [0.000023, 331.55 + 3.592518 * k],
  ];
  for (const [h, g] of A) jde += h * sin(g);
  return jde;
}

/** Thời điểm trăng mới thứ k theo giờ UT (JD). */
export const trangMoiUT = (k) => tt2ut(trangMoiJDE(k));
/** Chỉ số k của lần trăng mới gần thời điểm JD nhất (ước lượng, sai tối đa ±1). */
export const kGanNhat = (jd) => Math.round((jd - 2451550.09766) / 29.530588861);
