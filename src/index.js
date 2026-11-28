// Lịch âm Việt Nam (âm dương lịch), tính theo thiên văn, mặc định múi giờ Việt Nam UTC+7.
// Quy tắc lịch (theo cách Việt Nam dùng từ năm 1968, múi giờ UTC+7):
//   1. Ngày đầu tháng âm (mùng 1) là ngày có thời điểm trăng mới, tính theo giờ địa phương.
//   2. Tháng có ngày Đông chí (Mặt Trời ở kinh độ 270°) là tháng Mười Một.
//   3. Từ tháng Mười Một năm trước đến tháng Mười Một năm sau có 13 tháng thì năm đó có tháng nhuận:
//      tháng nhuận là tháng đầu tiên trong khoảng ấy không chứa trung khí (Mặt Trời không đi qua bội số của 30°).
// Thiên văn: xem thien-van.js (công thức Meeus). Mọi phép tính dùng số ngày Julius (JDN) nên không phụ thuộc múi giờ máy.
import { ngayJulius, tuNgayJulius, trangMoiUT, kGanNhat, kinhDoMatTroiUT, thoiDiemKinhDo } from './thien-van.js';

export const MUI_GIO_VN = 7;
export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const TEN_THANG = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Chạp'];
/** 24 tiết khí, bắt đầu từ Xuân phân (kinh độ Mặt Trời 0°), mỗi tiết 15°. */
export const TIET_KHI = ['Xuân phân', 'Thanh minh', 'Cốc vũ', 'Lập hạ', 'Tiểu mãn', 'Mang chủng', 'Hạ chí', 'Tiểu thử',
  'Đại thử', 'Lập thu', 'Xử thử', 'Bạch lộ', 'Thu phân', 'Hàn lộ', 'Sương giáng', 'Lập đông', 'Tiểu tuyết', 'Đại tuyết',
  'Đông chí', 'Tiểu hàn', 'Đại hàn', 'Lập xuân', 'Vũ thủy', 'Kinh trập'];

/** Số ngày Julius (JDN, số nguyên) của ngày dương lịch. */
export const jdn = (ngay, thang, nam) => ngayJulius(nam, thang, ngay) + 0.5;
/** Ngày dương lịch từ JDN: { ngay, thang, nam }. */
export function tuJdn(n) { const d = tuNgayJulius(n); return { ngay: Math.floor(d.ngay), thang: d.thang, nam: d.nam }; }

// JD (UT) của thời điểm 0h giờ địa phương đầu ngày JDN `n`
const dauNgay = (n, tz) => n - 0.5 - tz / 24;
// JDN của ngày địa phương chứa thời điểm JD (UT)
const ngayDiaPhuong = (jd, tz) => Math.floor(jd + 0.5 + tz / 24);

/** JDN của ngày có trăng mới thứ k (giờ địa phương). */
export const ngayTrangMoi = (k, tz = MUI_GIO_VN) => ngayDiaPhuong(trangMoiUT(k), tz);

// Bộ nhớ đệm theo múi giờ: mùng 1 tháng Mười Một (JDN và chỉ số k) của từng năm dương lịch
const DEM = new Map();
/** Mùng 1 của tháng âm chứa ngày Đông chí trong năm dương lịch `nam`: { n: JDN, k }. */
export function thangMuoiMot(nam, tz = MUI_GIO_VN) {
  const khoa = nam + '@' + tz;
  if (DEM.has(khoa)) return DEM.get(khoa);
  const dongChi = thoiDiemKinhDo(270, ngayJulius(nam, 12, 21.5));
  const ngayDC = ngayDiaPhuong(dongChi, tz);
  let k = kGanNhat(dongChi);
  while (ngayTrangMoi(k, tz) > ngayDC) k--;
  while (ngayTrangMoi(k + 1, tz) <= ngayDC) k++;
  const r = { n: ngayTrangMoi(k, tz), k };
  DEM.set(khoa, r);
  return r;
}

// Cung trung khí (0–11) của Mặt Trời lúc 0h đầu ngày JDN `n`
const cungTrungKhi = (n, tz) => Math.floor(kinhDoMatTroiUT(dauNgay(n, tz)) / 30);

/**
 * Các tháng của năm âm lịch bắt đầu từ tháng Mười Một năm trước (tức `namAm - 1`) tới trước tháng Mười Một năm `namAm`:
 * mảng { n: JDN mùng 1, thang, nhuan, namAm } theo thứ tự thời gian. Tháng Mười Một, Chạp thuộc năm âm `namAm - 1`.
 */
export function cacThang(namAm, tz = MUI_GIO_VN) {
  const a = thangMuoiMot(namAm - 1, tz), b = thangMuoiMot(namAm, tz);
  const soThang = b.k - a.k; // 12 hoặc 13
  let viTriNhuan = -1;
  if (soThang === 13) {
    for (let i = 1; i < 13; i++) {
      if (cungTrungKhi(ngayTrangMoi(a.k + i, tz), tz) === cungTrungKhi(ngayTrangMoi(a.k + i + 1, tz), tz)) { viTriNhuan = i; break; }
    }
  }
  const out = [];
  let thang = 11;
  for (let i = 0; i < soThang; i++) {
    const nhuan = i === viTriNhuan;
    if (i > 0 && !nhuan) thang = thang === 12 ? 1 : thang + 1;
    out.push({ n: ngayTrangMoi(a.k + i, tz), thang, nhuan });
  }
  // Các tháng trước tháng Giêng (Mười Một, Chạp và tháng nhuận nếu rơi vào đó) thuộc năm âm trước
  const gieng = out.findIndex((t) => t.thang === 1 && !t.nhuan);
  out.forEach((t, i) => { t.namAm = i < gieng ? namAm - 1 : namAm; });
  return out;
}

// Danh sách đủ các tháng có thể chứa ngày thuộc năm âm `namAm` (từ tháng Mười Một năm trước tới hết tháng Chạp)
const thangCuaNam = (namAm, tz) => [...cacThang(namAm, tz), ...cacThang(namAm + 1, tz)].filter((t) => t.namAm === namAm);

/** Đổi dương lịch → âm lịch. Trả về { ngay, thang, nam, nhuan } (nhuan: true nếu tháng nhuận). */
export function duongSangAm(ngay, thang, nam, tz = MUI_GIO_VN) {
  const n = jdn(ngay, thang, nam);
  // Ngày từ mùng 1 tháng Mười Một năm `nam` trở đi nằm trong danh sách tháng của năm âm `nam + 1`
  const ds = cacThang(n >= thangMuoiMot(nam, tz).n ? nam + 1 : nam, tz);
  let i = ds.length - 1;
  while (i > 0 && ds[i].n > n) i--;
  const t = ds[i];
  return { ngay: n - t.n + 1, thang: t.thang, nam: t.namAm, nhuan: t.nhuan };
}

/** Đổi âm lịch → dương lịch. Trả về { ngay, thang, nam } hoặc null nếu tháng (nhuận) đó không có trong năm. */
export function amSangDuong(ngayAm, thangAm, namAm, nhuan = false, tz = MUI_GIO_VN) {
  const t = thangCuaNam(namAm, tz).find((x) => x.thang === thangAm && x.nhuan === !!nhuan);
  if (!t) return null;
  return tuJdn(t.n + ngayAm - 1);
}

/** Tháng nhuận của năm âm lịch (1–12), 0 nếu năm không nhuận. */
export function thangNhuan(namAm, tz = MUI_GIO_VN) {
  const t = thangCuaNam(namAm, tz).find((x) => x.nhuan);
  return t ? t.thang : 0;
}

/** Số ngày của một tháng âm lịch (29 hoặc 30), null nếu tháng không tồn tại. */
export function soNgayThang(thangAm, namAm, nhuan = false, tz = MUI_GIO_VN) {
  const a = amSangDuong(1, thangAm, namAm, nhuan, tz);
  if (!a) return null;
  const n = jdn(a.ngay, a.thang, a.nam);
  // mùng 1 tháng sau là lần trăng mới kế tiếp
  let k = kGanNhat(dauNgay(n, tz) + 1);
  while (ngayTrangMoi(k, tz) <= n) k++;
  while (ngayTrangMoi(k - 1, tz) > n) k--;
  return ngayTrangMoi(k, tz) - n;
}

// ---- Can chi (hệ đếm 60) ----
/** Can chi của năm âm lịch: { can, chi, ten }. Năm 4 (công nguyên) là Giáp Tý. */
export function canChiNam(namAm) { const can = ((namAm + 6) % 10 + 10) % 10, chi = ((namAm + 8) % 12 + 12) % 12; return { can, chi, ten: `${CAN[can]} ${CHI[chi]}` }; }
/** Can chi của tháng âm: tháng Giêng là tháng Dần; can tháng Giêng theo can năm (Giáp, Kỷ → Bính Dần…). Tháng nhuận dùng can chi của tháng chính. */
export function canChiThang(thangAm, namAm) {
  const canNam = canChiNam(namAm).can;
  const can = ((canNam % 5) * 2 + 2 + thangAm - 1) % 10, chi = (thangAm + 1) % 12;
  return { can, chi, ten: `${CAN[can]} ${CHI[chi]}` };
}
/** Can chi của ngày theo JDN (JDN 0 ứng với ngày Giáp Dần trong chu kỳ 60 theo cách đếm liên tục). */
export function canChiNgay(ngay, thang, nam) { const n = jdn(ngay, thang, nam); const can = (n + 9) % 10, chi = (n + 1) % 12; return { can, chi, ten: `${CAN[can]} ${CHI[chi]}` }; }

// ---- Tiết khí ----
/**
 * Tiết khí của ngày (giờ địa phương), theo quy ước lịch Việt: ngày có thời điểm giao tiết thuộc về tiết mới,
 * nên xét kinh độ Mặt Trời lúc hết ngày (24h). Trả về { chiSo, ten, kinhDo, giaoTiet } (giaoTiet: ngày bắt đầu tiết).
 */
export function tietKhi(ngay, thang, nam, tz = MUI_GIO_VN) {
  const n = jdn(ngay, thang, nam);
  const cuoi = kinhDoMatTroiUT(dauNgay(n + 1, tz)), dau = kinhDoMatTroiUT(dauNgay(n, tz));
  const i = Math.floor(cuoi / 15);
  return { chiSo: i, ten: TIET_KHI[i], kinhDo: cuoi, giaoTiet: Math.floor(dau / 15) !== i };
}
/** Thời điểm bắt đầu tiết khí thứ i (0 = Xuân phân) gần ngày dương lịch cho trước, trả về JD (UT). */
export const batDauTietKhi = (i, ngay, thang, nam) => thoiDiemKinhDo(i * 15, ngayJulius(nam, thang, ngay));
