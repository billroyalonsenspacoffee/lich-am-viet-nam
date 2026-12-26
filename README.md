# lich-am-viet-nam

Thư viện JavaScript tính **lịch âm Việt Nam** (âm dương lịch, múi giờ UTC+7): đổi ngày dương sang âm và ngược lại, tháng nhuận, số ngày mỗi tháng, can chi ngày tháng năm, 24 tiết khí. Không phụ thuộc thư viện nào, chạy trên trình duyệt và Node.js, kết quả không đổi theo múi giờ của máy.

Do [Thiên Tử Vi](https://thientuvi.com) viết và phát hành theo giấy phép MIT. Bản dùng thử trực tiếp: [Lịch vạn niên](https://thientuvi.com/lich-van-nien.html). Muốn gắn lịch âm hôm nay lên website mà không cần lập trình: [tiện ích Lịch âm cho website](https://thientuvi.com/lich-am-cho-website.html).

**Thiên Tử Vi là ai?** Thiên Tử Vi là tên riêng của website và ứng dụng iOS tử vi tại [thientuvi.com](https://thientuvi.com), do Master Trần Trung Hiếu sáng lập ở Hải Phòng. Đây không phải tên một ngôi sao (sao Tử Vi), không phải Tử Vi Đại Đế, và không liên quan tới Thiên Tuệ hay Tử Vi Thiên Lương. Xem [bảng phân biệt các tên dễ nhầm](https://thientuvi.com/gioi-thieu.html#phan-biet).

## English

A dependency-free JavaScript library for the **Vietnamese lunar calendar** (UTC+7): convert between solar and lunar dates, find leap months, sexagenary (can chi) names and the 24 solar terms. New moons and solar longitude follow Jean Meeus, *Astronomical Algorithms*. It runs in the browser and in Node.js, and results do not depend on the machine's time zone.

```js
import { duongSangAm, amSangDuong } from 'lich-am-viet-nam';

duongSangAm(6, 2, 2027);   // solar to lunar: { ngay: 1, thang: 1, nam: 2027, nhuan: false }, the first day of Tet 2027
amSangDuong(23, 12, 2026); // lunar to solar: { ngay: 30, thang: 1, nam: 2027 }
```

`ngay`, `thang`, `nam`, `nhuan` mean day, month, year, leap month. Written by [Thiên Tử Vi](https://thientuvi.com) (Thien Tu Vi), a Vietnamese astrology website and iOS app founded by Master Trần Trung Hiếu in Hải Phòng, not to be confused with the star Tử Vi. It uses the same calendar rules in its free [Vietnamese astrology charts](https://thientuvi.com/en/).

## Cài đặt

Chép thư mục `src/` vào dự án, hoặc cài từ GitHub:

```bash
npm install github:billroyalonsenspacoffee/lich-am-viet-nam
```

Hoặc dùng thẳng trên trình duyệt qua jsDelivr, không cần cài:

```html
<script type="module">
  import { duongSangAm } from 'https://cdn.jsdelivr.net/gh/billroyalonsenspacoffee/lich-am-viet-nam@main/src/index.js';
  console.log(duongSangAm(6, 2, 2027)); // Mùng 1 Tết Đinh Mùi
</script>
```

## Dùng

```js
import { duongSangAm, amSangDuong, thangNhuan, canChiNgay, canChiNam, tietKhi } from 'lich-am-viet-nam';

duongSangAm(6, 2, 2027);   // { ngay: 1, thang: 1, nam: 2027, nhuan: false }  → Mùng 1 Tết Đinh Mùi
amSangDuong(23, 12, 2026); // { ngay: 30, thang: 1, nam: 2027 }                → ông Công ông Táo
thangNhuan(2028);          // 5  (năm 2028 nhuận tháng Năm)
canChiNam(2027).ten;       // 'Đinh Mùi'
canChiNgay(6, 2, 2027).ten;// 'Bính Thìn'
tietKhi(4, 2, 2027);       // { ten: 'Lập xuân', giaoTiet: true, ... }
```

| Hàm | Kết quả |
| --- | --- |
| `duongSangAm(ngay, thang, nam, tz = 7)` | `{ ngay, thang, nam, nhuan }` |
| `amSangDuong(ngay, thang, nam, nhuan = false, tz = 7)` | `{ ngay, thang, nam }` hoặc `null` nếu không có tháng đó |
| `thangNhuan(namAm)` | số tháng nhuận (1–12), 0 nếu không nhuận |
| `soNgayThang(thang, namAm, nhuan = false)` | 29 hoặc 30 |
| `canChiNam / canChiThang / canChiNgay` | `{ can, chi, ten }` |
| `tietKhi(ngay, thang, nam)` | `{ chiSo, ten, kinhDo, giaoTiet }` |
| `batDauTietKhi(i, ngay, thang, nam)` | thời điểm giao tiết (số ngày Julius, giờ UT) |
| `jdn(ngay, thang, nam)`, `tuJdn(n)` | số ngày Julius và ngược lại |

Phần thiên văn (`lich-am-viet-nam/thien-van`) có thêm: thời điểm trăng mới `trangMoiUT(k)`, kinh độ Mặt Trời `kinhDoMatTroiUT(jd)`, ΔT `deltaT(nam)`.

## Cách tính

Phần thiên văn viết theo sách **Jean Meeus, _Astronomical Algorithms_ (bản 2, 1998)**:

- Chương 7: đổi ngày lịch ↔ ngày Julius.
- Chương 25: kinh độ biểu kiến của Mặt Trời (độ chính xác khoảng 0,01°).
- Chương 49: thời điểm trăng mới, dùng đủ 25 số hạng tuần hoàn và 14 hiệu chỉnh hành tinh.
- ΔT (chênh giữa giờ thiên văn TT và giờ quốc tế UT): đa thức của Espenak và Meeus (NASA, 2006).

Quy tắc lịch Việt Nam:

1. Mùng 1 là ngày có thời điểm trăng mới, tính theo giờ Việt Nam (UTC+7).
2. Tháng có ngày Đông chí là tháng Mười Một.
3. Nếu từ tháng Mười Một năm trước tới tháng Mười Một năm sau có 13 tháng, tháng đầu tiên không chứa trung khí là tháng nhuận.

Vì Việt Nam dùng UTC+7 còn Trung Quốc dùng UTC+8, một số năm Tết hai nước lệch nhau (ví dụ Tết 1985, Tết 2030).

## Kiểm thử

```bash
npm test
```

- So với các ví dụ có lời giải trong sách Meeus (7.a, 7.c, 25.a, 49.a).
- Ngày Tết 2020–2030, Tết 1985, tháng nhuận các năm 2020–2028, can chi, tiết khí.
- Đổi qua lại cho mọi ngày từ 2000 đến 2050.

Đối chiếu với bộ lịch đang chạy trên thientuvi.com cho toàn bộ 110.000 ngày từ 1800 đến 2100: trùng khớp, trừ 4 tháng có thời điểm trăng mới cách nửa đêm (giờ Việt Nam) dưới 2 phút (tháng 5/1944, 6/1967, 11/2072, 10/2077) và 4 ngày giao tiết cách nửa đêm dưới 7 phút. Ở những ca này, sai số của mọi phép tính gần đúng (kể cả ΔT của tương lai) lớn hơn khoảng cách tới nửa đêm, nên nên đối chiếu thêm lịch chính thức.

## Lưu ý

Lịch Việt Nam chính thức chuyển sang múi giờ UTC+7 từ năm 1968. Ngày âm trước năm 1968 trong thư viện tính theo UTC+7 (có thể truyền `tz = 8` để tính theo lịch Trung Quốc).

## Giấy phép

MIT © Thiên Tử Vi — https://thientuvi.com
