# MVTC AI

<img src="brand/logo.svg" alt="Logo MVTC AI" width="96">

Trợ lý nghiên cứu tài liệu kiểu sổ tay AI: tải PDF, Word, PowerPoint hay văn bản lên, hỏi đáp có trích dẫn, tạo tóm tắt, FAQ, sơ đồ tư duy, trắc nghiệm, podcast và bài trình chiếu.

Đây là trang web tĩnh (HTML, CSS, JS), không cần cài đặt hay build.

## Bản bảo mật: máy chủ chạy trên máy của bạn

Không cần cài thêm gì, chỉ cần Windows 10/11.

1. Đặt cả thư mục app ở một nơi cố định, không nằm trong OneDrive hay Google Drive.
2. Nhấp đúp `1-MO-MVTC-AI.cmd`. Trình duyệt mở `http://localhost:7788`.
3. Lần đầu: đặt mật khẩu từ 12 ký tự, chép mã khôi phục ra giấy.

| File | Việc |
|---|---|
| `1-MO-MVTC-AI.cmd` | Bật máy chủ (chạy ngầm) và mở app |
| `2-TAT-MAY-CHU.cmd` | Tắt máy chủ |
| `3-TU-CHAY-CUNG-WINDOWS.cmd` | Cho máy chủ tự chạy mỗi khi đăng nhập Windows |
| `4-BO-TU-CHAY.cmd` | Bỏ tự chạy |

Mục **Bảo mật** ở thanh bên: khoá ngay, hẹn giờ tự khoá, bật/tắt AI, đổi mật khẩu, tạo mã khôi phục mới, xem nhật ký.

### Được bảo vệ thế nào

- Tài liệu (cả bản gốc), ảnh, nhạc, sổ tay và API key được mã hoá AES-256-GCM trong trình duyệt rồi mới gửi cho máy chủ. Thư mục `dulieu` chỉ chứa dữ liệu đã mã hoá, tên ô lưu cũng là mã băm.
- Khoá kho là 256 bit ngẫu nhiên, được bọc bằng khoá sinh từ mật khẩu (PBKDF2-SHA-512, 600.000 vòng). Máy chủ không nhận được mật khẩu.
- Dữ liệu bị sửa hoặc tráo từ bên ngoài sẽ bị phát hiện và từ chối.
- Sai mật khẩu 5 lần thì khoá tạm 30 giây, rồi tăng gấp đôi tới tối đa 1 giờ.
- Máy chủ chỉ nhận kết nối từ chính máy này; máy khác trong mạng và trang web lạ đều bị từ chối.
- Trình duyệt chặn app gửi dữ liệu tới AI cho tới khi bạn bật. Thư viện đọc PDF, Word, PowerPoint được kiểm tra mã băm, bị sửa là không chạy.
- Bật "Cho phép dùng AI qua mạng" phải nhập lại mật khẩu, máy chủ tự kiểm tra. Phiên đăng nhập bị lấy cắp hay mã độc chèn vào trang không tự mở được đường gửi dữ liệu ra ngoài. Nhập sai ở đây cũng tính vào số lần sai.
- Máy chủ ghi mã băm SHA-256 của mọi tệp app. Tệp nào bị thêm, sửa hay xoá kể từ lần mở khoá trước thì màn hình khoá báo rõ tên tệp, và kho chỉ mở khi bạn đánh dấu "Tôi vừa cập nhật app".
- Sau mỗi lần mở khoá, app báo lần mở khoá trước lúc nào và có bao nhiêu lần nhập sai mật khẩu kể từ đó. Có lần sai mà không phải bạn thì hãy đổi mật khẩu.
- Nhật ký ghi cả các lần trang web lạ hoặc máy khác thử gọi vào máy chủ ("CHAN truy cap la"), mỗi loại tối đa một dòng một phút.
- Thêm các lệnh chặn cho trình duyệt: không cho trang dùng camera, micro, vị trí, USB, cổng serial, Bluetooth, chụp màn hình, đọc clipboard; tắt dò tên miền trước; tách tiến trình trang.
- Sao lưu sổ tay mặc định ra file `.mvtc` mã hoá AES-256 bằng mật khẩu riêng (PBKDF2-SHA-512, 600.000 vòng), cả ở bản GitHub. Bản `.json` không mã hoá chỉ khi bạn tự chọn.
- Phím tắt **Ctrl+Shift+L** khoá ngay.

### Không bảo vệ được trước

- Kẻ đã chiếm được quyền trên máy: có thể sửa cả máy chủ lẫn màn hình khoá, nên cảnh báo mã nguồn thay đổi chỉ bắt được sửa đổi thông thường, không chống được người đó.
- Phần mềm độc hại hoặc người ngồi vào máy **khi kho đang mở**. Rời máy thì bấm Khoá ngay và khoá Windows (Win+L).
- Mất cả mật khẩu lẫn mã khôi phục: dữ liệu mất hẳn.
- Nội dung đã gửi cho AI khi bạn cho phép dùng AI, nội dung gửi sang Canva, và các file bạn xuất ra hoặc tải về (PPTX, JSON, bản gốc): chúng nằm ngoài kho, không được mã hoá.
- Người xoá thư mục `dulieu`. Hãy chép thư mục này ra USB định kỳ; bản chép vẫn được mã hoá.

App chưa được đơn vị độc lập nào kiểm định. Không dùng cho tài liệu thuộc bí mật nhà nước: loại này phải theo quy định riêng về máy và phần mềm được phép.

Thư viện và phông chữ vẫn tải từ mạng (cdnjs, jsDelivr, Google Fonts), nên cần Internet để nạp PDF, Word, PowerPoint. Các nơi này không nhận được nội dung tài liệu.

Chuyển sổ tay từ bản cũ: ở bản cũ chọn “Sao lưu sổ tay”, ở bản bảo mật chọn “Mở bản sao lưu” (nhận cả `.mvtc` và `.json`), rồi xoá file sao lưu cũ nếu là `.json`.

Mã nguồn: `maychu/server.cs` (máy chủ), `maychu/maychu.ps1` (bật, tắt), `js/core/khoa.js` (mã hoá, màn hình khoá). Bản trên GitHub Pages và trong Claude không dùng các file này, dữ liệu ở đó nằm trong trình duyệt và không có lớp mã hoá này.
## Cấu trúc

```
index.html             trang chính
brand/logo.svg         logo
css/app.css            giao diện app
css/slide.css          kiểu trình bày của slide
js/core/core.js        lưu trữ, đọc file, kết nối AI
js/core/seed.js        sổ tay mẫu
js/slide/deck.js       tạo, chỉnh, trình chiếu slide, xuất PowerPoint
js/slide/troly.js      Sao, trợ lý trò chuyện để sửa slide
js/slide/verify.js     kiểm tra slide và câu trả lời với tài liệu gốc
js/slide/vanphong.js   văn phong chính luận
js/slide/hinhanh.js    kho ảnh, chọn hình cho slide, lấy ảnh trong Word/PowerPoint
js/slide/minhhoa.js    19 hình vẽ minh hoạ, tự đổi màu theo giao diện slide
js/slide/quandoi.js    hình quân nhân, cờ, hoa sen…; nền trang Nghị quyết, Nhà nước
js/slide/mau.js        dạng bài, dàn ý, phối màu, kiểm tra định dạng
js/slide/phantich.js   phân tích tài liệu, kiểm tra logic bài, đọc mong muốn thiết kế
js/slide/thuphong.js   thu phóng khi trình chiếu và trong file PowerPoint
js/slide/dienanh.js    nền lụa đỏ, máy quay lia, mở màn ngôi sao, số chạy, ảnh nhiều điểm
js/tools/canva.js      gửi sang Canva
js/tools/suno.js       nhạc Suno
js/ui/app.js           điều khiển màn hình, hỏi đáp
js/ui/studio.js        tóm tắt, đề cương, trắc nghiệm, podcast…
```

## Giao diện và phông chữ

Thanh bên có 5 mục: Trang chủ, Tài liệu, Hỏi AI, Tạo nội dung, Slide. Toàn bộ giao diện dùng một phông Inter (đủ chữ tiếng Việt). Không dùng Urbanist và Georgia vì thiếu chữ có dấu, trình duyệt phải ghép phông khác vào làm chữ lệch nhau.

## Hỏi AI: Nhanh và Kỹ

- **Nhanh**: tài liệu ngắn thì đọc hết, dài thì tìm đoạn liên quan rồi trả lời.
- **Kỹ** (mặc định): dùng mức model mạnh nhất mà Claude cho phép trong app, đọc toàn bộ tài liệu nếu vừa phải, tài liệu dài thì tách câu hỏi thành nhiều truy vấn. Trả lời xong, app đối chiếu mã trích dẫn và con số với tài liệu; có chỗ sai thì yêu cầu AI viết lại.

## Mọi slide đều có hình

Thứ tự chọn: ảnh của bạn hoặc ảnh lấy từ file Word/PowerPoint khớp nội dung slide → Quốc kỳ, cờ Đảng, sao vàng, trống đồng (chỉ cho bìa bài chính trị, quân đội, lịch sử) → hình vẽ minh hoạ theo chủ đề. Trong mục "Hình ảnh" của từng slide có thể đổi hình, tải ảnh lên, hoặc tả hình rồi bấm "AI vẽ hình" (cần đội AI).

Cách AI vẽ theo lời tả: liệt kê từng vật, số lượng, màu, chữ cần có → vẽ → app đếm lại trong bản vẽ → AI nhìn hình và chấm → còn sai thì vẽ lại, tối đa 3 lần, giữ bản ít lỗi nhất. Kết quả ghi ngay dưới ô tả hình; còn chỗ chưa đúng thì app nêu ra. AI nào không xem được ảnh thì chỉ có bước đếm. Khi dùng khoá ChatGPT, app gọi model tạo ảnh của OpenAI cho hình không có chữ, không có quân nhân, cờ (tính phí theo tài khoản OpenAI); các hình còn lại vẽ bằng SVG. Không vẽ bản đồ Việt Nam, Quốc huy, chân dung lãnh đạo.

## Thiết kế theo ý bạn

Ô "Mong muốn thiết kế" khi tạo bài nhận lời tả thường: màu nền, màu chính, kiểu chữ, kiểu và nhịp chuyển cảnh, hình muốn có ở slide nào. Ví dụ: "nền trắng, xanh than và vàng, chữ không chân, chuyển cảnh mờ dần chậm rãi". Màu khó đọc được chỉnh độ đậm cho rõ chữ. Chưa nối AI, app vẫn hiểu màu, kiểu chữ, chuyển cảnh; yêu cầu vẽ hình thì cần AI.

## Phân tích và logic bài giảng (js/slide/phantich.js)

Công cụ → "Phân tích và logic bài":

- **Kiểm tra logic** (không cần AI): mở đầu, kết cấu, độ cân đối các phần, dẫn chứng, căn cứ, trình tự so với tài liệu, lời giảng, câu chuyển ý, liên hệ, kết luận, trùng ý, thời gian (ước khoảng 150 tiếng mỗi phút). Bấm số slide để tới chỗ cần sửa.
- **Phân tích chuyên sâu** (cần AI): luận đề, từng luận điểm kèm căn cứ, lý giải, ý nghĩa; chỗ khó và cách giảng; tài liệu còn thiếu gì; câu người nghe có thể hỏi. Luận điểm không có căn cứ trong tài liệu bị loại. Khi AI dựng bài, bước này chạy trước rồi mới lập dàn ý.

## Thu phóng chi tiết (js/slide/thuphong.js)

- Khi trình chiếu: phím Z hoặc nút "Thu phóng" để tới từng ý; bấm vào một thẻ, lăn chuột hoặc chụm hai ngón để phóng to, kéo để di chuyển; `+` `-` `0` để chỉnh, Esc để thu về.
- Đặt sẵn cho từng slide: Sửa tay → "Thu phóng lần lượt từng ý khi trình chiếu". Phím Sau sẽ tới từng ý, thu về toàn cảnh rồi mới sang slide. App tự bật cho tối đa 2 slide hợp nhất mỗi bài.
- Trong PowerPoint: mỗi ý thành một slide phụ nối bằng Morph nên file có nhiều slide hơn trên app. Cần PowerPoint 2019 trở lên, bản cũ hiện thành mờ dần. Biểu đồ và slide số liệu chỉ phóng được trong app.

## Kiểu điện ảnh: lụa đỏ, ánh kim (js/slide/dienanh.js)

- **Giao diện "Lụa đỏ – ánh kim"**: nền lụa đỏ, chữ và viền chuyển sắc vàng, khung cắt góc. Chọn giao diện này thì app đặt luôn hai mục dưới; đổi lại được.
- **Chuyển cảnh "Máy quay lia"**: nền đứng yên, nội dung trượt ngang hai lần rồi dọc một lần, nhoè theo hướng chạy. Dùng được với mọi giao diện. Trong PowerPoint là hiệu ứng Pan, không có vệt nhoè; bản PowerPoint không có Pan thì đẩy cả trang.
- **Mở màn ngôi sao vàng**: Sửa tay của slide 1. Bấm phím Sau để bỏ qua. File PowerPoint có thêm một trang mở màn, tự sang trang bìa sau 3,5 giây.
- **Con số**: khi trình chiếu, số chạy tới giá trị. Điền "Con số trước đó" để có dạng "95% → 98%"; số này cũng bị đối chiếu với tài liệu. Trong PowerPoint số đứng yên.
- **Bản đồ, ảnh nhiều điểm**: bố cục riêng ở Sửa tay. Tải ảnh lên, bấm lên ảnh để đặt điểm, phím Sau cho máy quay bay tới từng điểm rồi về toàn cảnh. Trong PowerPoint mỗi điểm là một trang nối bằng Morph. App không vẽ bản đồ; bản đồ Việt Nam bạn đưa vào phải có đủ quần đảo Hoàng Sa và quần đảo Trường Sa.
- **Giao diện "Giấy kem trên nền đỏ – chính luận"**: trang nội dung là tờ giấy kem đặt giữa nền lụa đỏ, tiêu đề đỏ in hoa căn giữa, gạch đầu dòng hình thoi, ảnh viền đỏ, hoa sen ở góc. Bìa có búa liềm, ngôi sao vàng, mặt trống đồng mờ. Hợp với bài chính luận, phân tích phương hướng. Chọn giao diện này thì chuyển cảnh đặt sẵn là Lụa phủ.
- **Chuyển cảnh "Lụa phủ"**: tấm lụa đỏ quét ngang, phủ trang cũ rồi mở ra trang mới. Trong PowerPoint là hiệu ứng Curtains (Rèm).
- **Chuyển cảnh "Cánh cửa mở"**: trang cũ tách đôi, hai cánh mở vào trong. Trong PowerPoint là Doors.
- **Chuyển cảnh "Lật trang"**: trang cũ lật sang trái như trang sách; lùi lại thì trang lật về. Trong PowerPoint là Peel Off (bóc trang).
- **Mở cửa đầu bài, khép cửa cuối bài**: ô "Mở đầu bài" ở Sửa tay của slide 1. Khi trình chiếu, hai cánh cửa sơn đỏ viền vàng mở ra vào trang bìa; ở slide cuối bấm Sau thì cửa khép lại, bấm Trước để mở ra. File PowerPoint có thêm trang cửa ở đầu và ở cuối.
- **Khung giáo trình** (giao diện "Ô liu – vàng" và "Đỏ đô – kem"): tiêu đề nằm trong thẻ màu ở góc trái, có vạch mảnh chạy sang phải. Góc phải có chấm mục lục I, II, III, phần đang giảng sáng màu. Chân trang có số trang. Trang chương có số La Mã lớn, chữ "PHẦN", tên phần trong khung sáng. Thẻ nội dung xen kẽ sáng tối. Hợp với bài lý luận, triết học nhiều phần.
- **Bố cục "Tháp bậc"**: 3-5 tầng, tầng trên hẹp là cốt lõi, tầng dưới rộng dần, lời giải thích nằm ngang hàng bên phải, các tầng hiện lần lượt.
- **Trống đồng xoay, nền tách đôi**: một lựa chọn ở ô "Mở đầu bài". Mặt trống xoay vào giữa rồi phóng to tan đi, nền đỏ có tia sáng tách làm hai để lộ trang bìa; cuối bài khép lại. File PowerPoint có trang trống đồng ở đầu (mở bằng hiệu ứng tách đôi) và ở cuối.
- Rèm và bóc trang cần PowerPoint 2013 trở lên, cửa cần 2010 trở lên; bản cũ hơn tự thay bằng mờ dần hoặc mở từ giữa.
- Máy đặt chế độ giảm chuyển động thì app bỏ mở màn, cửa, lia máy, lụa phủ, lật trang và số chạy.

## Sao, trợ lý thiết kế slide (js/slide/troly.js)

Mở một bài trình chiếu, khung bên phải là chỗ nói chuyện với Sao. Cách làm việc giống Cora của Canva, nhưng là trợ lý riêng của MVTC AI, chạy bằng AI bạn đã bật.

- Nói điều muốn đổi, Sao sửa thẳng trên bài: chữ, bố cục, hình, biểu đồ, màu, giao diện, chuyển cảnh, thứ tự, lời giảng.
- Bấm vào chữ hoặc hình trên slide để chỉ đúng chỗ cần sửa.
- Từng bước hiện ra khi Sao làm. Bấm Dừng để ngắt, hoặc gửi câu mới để đổi hướng.
- "Hoàn tác lượt này" trả bài về đúng trước câu vừa nhờ.
- Xin phương án thì Sao cho xem trước 2-4 bản, bấm chọn mới áp dụng.
- Nút + để đính kèm tài liệu, tệp CSV hoặc ảnh.
- Mỗi lần sửa đều qua kiểm định với tài liệu; lỗi được trả lại để Sao sửa tiếp.

Chưa nối AI thì Sao chỉ đổi giao diện, chuyển cảnh, xoá hoặc chuyển slide, nêu dàn ý mẫu, kiểm tra định dạng và kiểm tra với tài liệu.

## Dạng bài, màu sắc, chuyển cảnh (js/slide/mau.js)

- 5 dạng bài, tự nhận ra từ tài liệu hoặc chọn ở "Dạng bài": quán triệt nghị quyết; bài giảng chính trị; tuyên truyền pháp luật, bầu cử; chương trình hành động, kế hoạch; sơ kết, tổng kết. Mỗi dạng có trình tự phần và giao diện riêng.
- Giao diện `nghiquyet` (kem, đỏ sẫm, vàng; cờ Đảng bên trái, Quốc kỳ bên phải) và `hoinghi` (kem, xanh than, đỏ). Mỗi bài một màu chủ đạo, một màu phụ, một màu nhấn.
- Chuyển cảnh: cả bài một kiểu. "Biến hình" là Morph trong PowerPoint 2019 trở lên, bản cũ tự thành Mờ dần. "Lau ngang" hợp với nội dung đi từng bước. Có thêm "Trượt đè lớp", "Mở màn từ giữa", ba nhịp chậm, vừa, nhanh, và chuyển cảnh riêng cho từng slide ở mục Sửa tay.
- Kiểm tra định dạng không cần AI: tự sửa khoảng trắng, dấu câu, kiểu ngày; báo slide nhiều chữ, viết tắt, số phần và "Một là, Hai là" không liền mạch, trùng tiêu đề, lặp bố cục.

## Hình quân nhân (js/slide/quandoi.js)

Vẽ theo Nghị định 82/2016/NĐ-CP (quân hiệu, cấp hiệu, phù hiệu, trang phục) và động tác chào trong điều lệnh. Đây là hình giản lược: cấp hiệu không thể hiện cấp bậc cụ thể, phù hiệu chỉ có màu nền. Chưa vẽ mẫu lễ phục mới theo Nghị định 22/2024/NĐ-CP. Các hình này chỉ tự xuất hiện trong bài về quân đội, Đảng, Nhà nước, lịch sử.

## Agent kiểm định slide

Mỗi bước dựng slide đều được đối chiếu với tài liệu gốc:

- Ghi chép ý: ý nào không khớp đoạn nguồn (hoặc có con số không có trong nguồn) bị loại.
- Dàn ý: kiểm tra đủ các phần của tài liệu và đúng trình tự.
- Từng slide: mã trích dẫn phải có thật, số liệu và năm phải có trong đoạn được trích, lời trích phải đúng nguyên văn, câu chữ phải bám tài liệu, không có ký tự lỗi phông (tự chuẩn hoá Unicode NFC, cảnh báo file mã TCVN3/VNI).
- Chữ tràn khung: tự thu nhỏ, vẫn tràn thì báo.
- Có AI: chỗ sai được viết lại theo câu chữ nguồn (tối đa 3 vòng). Kết quả xem ở nút "Báo cáo".

Mỗi slide có dòng "Nguồn: tên tài liệu (tr. N)". File .pptx mặc định dùng phông có sẵn trong Office (Cambria, Arial) để mở máy nào cũng đúng dấu tiếng Việt.

## Bài giảng chính trị – quân đội

Thể loại "Giáo dục chính trị – quân đội" (`GENRES.military` trong js/slide/verify.js) được rút ra từ các bộ bài giảng chính trị và thi báo cáo viên mẫu (chỉ lấy cấu trúc, không lấy tên người hay đơn vị trong mẫu):

- Cấu trúc: bìa "BÀI GIẢNG CHÍNH TRỊ" → Ý định bài giảng (chỉ các mục có trong tài liệu) → Nội dung bài giảng I, II, III → mỗi phần mở bằng slide chương có số La Mã → luận điểm "Một là, Hai là…" → slide hỏi – đáp → phần Trách nhiệm đánh số 1, 2, 3 → Kết luận.
- Bố cục mới: `parts` (danh mục đánh số La Mã hoặc 1, 2, 3), `point` (khung đỏ chứa luận điểm, bên phải là "* Cơ sở xuất phát / * Nội dung"), `qa` (câu hỏi "Đồng chí hãy cho biết…?", câu trả lời hiện sau và phải lấy từ tài liệu).
- Giao diện: `army` (nền xanh quân đội, chữ vàng kim, sao vàng viền đỏ) và `armylight` (nền giấy kem). Tiêu đề dùng phông chữ đứng hẹp Oswald trên web, Arial Narrow khi xuất .pptx an toàn.
- Hộp thoại tạo slide có thêm ô "Đơn vị" và "Người thực hiện" để ghi lên bìa; app không tự điền các thông tin này.

## Văn phong chính luận (js/slide/vanphong.js)

Rút ra từ cách trình bày các bài chính luận trên báo Quân đội nhân dân (học cấu trúc, cách lập luận; không sao chép câu chữ):

- Ô "Văn phong chính luận" trong hộp thoại tạo slide (bật sẵn cho thể loại quân đội, tư tưởng, lịch sử, triết học) đưa vào AI các quy tắc: tiêu đề nêu luận đề; lập luận nhận diện → nguyên nhân → tác hại, ý nghĩa → giải pháp, trách nhiệm; luận điểm trước, dẫn chứng cụ thể sau; văn kiện ghi đủ số hiệu, ngày, cơ quan ban hành nếu tài liệu có; trích nguyên văn; không khẩu ngữ, cảm thán, ngôi "tôi".
- Tự chuẩn hoá viết hoa theo Nghị định 30/2020/NĐ-CP (Đảng Cộng sản Việt Nam, Bộ Chính trị, Tổ quốc, Quân đội nhân dân Việt Nam, Đoàn Thanh niên Cộng sản Hồ Chí Minh, chủ nghĩa Mác - Lênin, Cách mạng tháng Tám…). Chỉ đổi chữ hoa/thường; lời trích nguyên văn giữ đúng như tài liệu.
- Agent kiểm định nhắc khi slide có khẩu ngữ, dấu cảm thán lặp, ngôi "tôi" hay viết hoa sai.

## Kho hình ảnh (js/slide/hinhanh.js)

- Biểu tượng vẽ sẵn bằng SVG: Quốc kỳ, cờ Đảng, quân hiệu, hoa văn trống đồng.
- "Lấy ảnh từ bài có sẵn": chọn file PowerPoint, Word để lấy ảnh vào kho; không đưa chữ trong bài đó vào tài liệu.
- Ảnh của người dùng theo 5 chủ đề (Đảng, Quân đội, Chủ tịch Hồ Chí Minh, Đoàn Thanh niên, truyền thống dựng nước và giữ nước), có ô ghi nguồn ảnh; ảnh lớn được thu về 1920px.
- Nút mở trang tìm ảnh ở Wikimedia Commons, báo Quân đội nhân dân, báo Đảng, cổng thông tin về Chủ tịch Hồ Chí Minh, Đoàn Thanh niên. App không tự tải ảnh báo chí (có bản quyền).
- Mỗi slide chọn được hình ở mục "Hình ảnh": ảnh nền mờ (bìa, chương, kết luận) hoặc ảnh bên phải; "Chọn lại hình cho cả bộ" chọn hình theo chủ đề của từng slide. Hình được nhúng vào file .pptx, có dòng ghi nguồn ảnh.
- **Tìm ảnh thật** (js/slide/anhthat.js): ô tìm trong Kho hình ảnh, hoặc nút "Tìm ảnh thật" ở Sửa tay của từng slide. App tìm trên Wikimedia Commons và chỉ hiện ảnh dùng lại được (CC0, phạm vi công cộng, CC BY, CC BY-SA), bỏ ảnh do AI tạo. Bấm "Dùng cho slide" là ảnh vào kho và vào slide, tên tác giả và giấy phép tự ghi dưới ảnh, cả ảnh nền, trong app và trong file .pptx. Chỉ từ khoá được gửi tới Wikimedia; khi Bảo mật tắt gửi ra mạng thì không tìm. Tìm tiếng Việt không ra thì app nhờ AI đổi sang từ khoá tiếng Anh. Ảnh có người, có quân hiệu thì hiện lưu ý của Commons.
- **Khung ảnh** (ảnh bên phải slide), học từ các bài mẫu: lục giác viền vàng, bo góc viền mảnh, tách nền mờ dần vào slide. Chọn ở ô "Khung ảnh"; file .pptx nhận đúng khung (vẽ sẵn thành ảnh PNG trong suốt).
- **Kiểu vẽ "Tranh chân thực"**: như ảnh báo chí, ánh sáng ấm một phía, nền có chiều sâu, tông theo giao diện; vẽ được bộ đội, công an, dân quân chung chung theo đúng điều lệnh quân phục, không vẽ người có thật. Cần khoá ChatGPT có model tạo ảnh; khung "tách nền" thì xin nền trong suốt. Tranh này ghi "Tranh minh hoạ do AI tạo" dưới ảnh để người xem không nhầm với ảnh chụp.
- Nói với Sao: "tìm ảnh thật về duyệt binh cho slide 3", "đặt khung lục giác cho ảnh slide 2", "vẽ tranh chân thực chiến sĩ đứng gác cho slide 4". Sao báo tên ảnh, tác giả, giấy phép để bạn xem lại.

## Nhạc Suno cho bài báo cáo (js/tools/suno.js)

Suno chưa có API công khai và chưa có kết nối trong Claude, nên nút "Nhạc Suno" trong Slide Studio làm theo 3 bước:

1. AI đọc tài liệu và bộ slide, viết tên bài, phong cách nhạc (ô Style of Music, tối đa 200 ký tự, không dùng tên nghệ sĩ có thật) và lời tiếng Việt có thẻ [Verse], [Chorus]… Có 4 loại: bài hát chủ đề, nhạc hiệu mở đầu, nhạc nền không lời, nhạc kết thúc. Lời là sáng tác, nhưng tên, mốc, con số phải có trong tài liệu; con số lạ bị đánh dấu đỏ. Không có AI thì lời ghép nguyên văn từ tiêu đề và câu chốt của slide.
2. "Chép lời + mở Suno": dán vào Suno (chế độ Custom), tạo bài, tải bản MP3.
3. Gắn file nhạc vào sổ tay (lưu trong IndexedDB của trình duyệt). Nhạc tự phát khi bấm Trình chiếu (có nút bật/tắt) và được nhúng vào file .pptx: tự phát ở slide 1, lặp lại, chạy suốt bài, biểu tượng loa ẩn khi trình chiếu.

## Gửi sang Canva (js/tools/canva.js)

Khi mở MVTC AI trong Claude (claude.ai hoặc ứng dụng Claude) và tài khoản đã kết nối Canva, nút "Gửi sang Canva" trong Slide Studio gửi dàn ý đã kiểm định (nguyên văn câu chữ, số liệu, dòng nguồn) để Canva dựng bài thuyết trình chỉnh sửa được, có thể chọn bộ nhận diện thương hiệu. App gọi kết nối Canva của chính người xem qua `window.claude.use("mcp")`, không lưu mật khẩu hay mã truy cập. Chạy ngoài Claude (vd. GitHub Pages) thì dùng "Tải .pptx" rồi nhập vào Canva.

## Cảm hứng thiết kế và Canva

Nút "Cảm hứng thiết kế" mở trang tìm kiếm Pinterest, Dribbble, Canva, Behance theo phong cách của thể loại tài liệu (chỉ gửi từ khoá phong cách, không gửi nội dung tài liệu), và xuất .pptx để nhập vào Canva (Tạo thiết kế → Nhập tệp). Trang tĩnh không gọi trực tiếp API của các dịch vụ này.

## Đưa lên GitHub Pages

1. Tạo repository mới trên GitHub (ví dụ `mvtc-ai`).
2. Tải toàn bộ nội dung thư mục này lên repository (giữ nguyên các thư mục `brand`, `css`, `js`). Nếu đã có bản cũ, xoá các file `.js` nằm ngay trong `js/` vì chúng đã chuyển vào thư mục con.
3. Vào **Settings → Pages**, ở mục **Source** chọn **Deploy from a branch**, chọn nhánh `main` và thư mục `/ (root)`, bấm **Save**.
4. Sau 1–2 phút, app chạy tại `https://<tên-tài-khoản>.github.io/mvtc-ai/`.

## Đội AI: Claude, ChatGPT, Gemini cùng làm

Bấm **Đội AI** ở cuối thanh bên, dán khoá của từng hãng, bấm **Kiểm tra và dùng**. Chưa dán khoá mà giao việc cho AI thì màn hình này tự mở, dán xong app làm tiếp việc đang dở.

Cách phối hợp (`js/core/core.js`, `AI.council` và `AI.relay`):

- **Hỏi AI, chế độ Kỹ** và các bản viết trong mục Tạo: các AI viết nháp độc lập cùng lúc → trưởng nhóm đối chiếu nháp với tài liệu, viết bản cuối → AI khác sửa chỗ chưa khớp tài liệu.
- **Chế độ Nhanh**: một AI trả lời.
- **Tạo slide**: chia nhau đọc tài liệu → một AI phân tích phản biện → cả nhóm lên dàn ý → trưởng nhóm viết → AI khác biên tập.
- **Sao**: việc cho cả bài thì cả nhóm góp ý, sửa nhỏ thì một AI làm. AI duyệt hình khác với AI vẽ.
- Trưởng nhóm là Claude, rồi tới ChatGPT, Gemini. AI nào lỗi (hết tiền, quá lượt, mất mạng) thì nghỉ 3 phút, AI còn lại làm tiếp.

Model mặc định: Claude Opus mới nhất mà khoá gọi được, `gpt-6.3-astra`, Gemini Pro mới nhất. Đổi ở mục "Chọn model".

- Khoá chỉ lưu trong trình duyệt của người dùng và gửi thẳng tới hãng tương ứng. Gói tháng của Claude, ChatGPT, Gemini không thay được khoá API.
- Đừng ghi khoá vào mã nguồn: ai mở trang cũng đọc được và tiêu tiền của bạn.
- Mỗi hãng tính tiền riêng. Chế độ Kỹ gọi cả ba nên tốn hơn chế độ Nhanh.
- Mở trong Claude thì chỉ có Claude, vì trang ở đó không gọi được máy chủ khác.
- Chưa có khoá, app vẫn quản lý tài liệu, trích nguyên văn và dựng slide cơ bản.

## Chạy thử trên máy

Mở thư mục này bằng một máy chủ tĩnh bất kỳ, ví dụ:

```
npx serve .
```

rồi mở địa chỉ nó in ra. Mở thẳng `index.html` bằng cách nhấp đúp có thể làm một số trình duyệt chặn file JS.
