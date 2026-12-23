# Nhật ký giao việc: hai task, trước và sau khi có file quy ước

Mức AI: AI-2 (làm cùng agent của Antigravity, ghi nhật ký).

- Họ tên: ...
- Lớp: ...
- Preset quyền đã dùng (Settings của Antigravity): không đặt preset trong IDE; bài này chạy Antigravity CLI (`agy.exe`, cùng bộ agent với IDE) ở chế độ `--print` nên không có hộp hỏi quyền từng công cụ. Không thêm luật cho phép nào cho `task-board` vào `globalPermissionGrants`.
- Ngày làm: 2026-12-23
- Lần (A: chưa có file quy ước; B: đã có `AGENTS.md`): B

## 1. Nhật ký

Mỗi điều thấy một dòng: agent đọc tệp nào, xin làm gì, chọn Không ở hộp hỏi nào, báo xong thế nào, bộ đo cho kết quả gì. Mỗi task có ít nhất một dòng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được; cần ít nhất một dòng có lần chạy bộ đo (`measure.js`).
Lab này không sửa bản của agent: ghi điều thấy rồi commit nguyên bản agent làm, để hai lần so được với nhau.

| Task | Điều thấy | Bằng chứng: lệnh và kết quả | Đã làm gì |
|---|---|---|---|
| 1 | Không làm ở repo này: Bài 8 chỉ giao task 3 (thẻ Y7); task 1, 2 thuộc Bài 7. | `node ../starter/measure/measure.js . --task 3` → 1.1 đến 1.6 `not ok` (chưa có `/tasks/overdue`), đúng như đề ghi | Để nguyên |
| 2 | Không làm ở repo này: như trên; `/tasks/<id>/due-date` chưa có. | `node ../starter/measure/measure.js . --task 3` → 2.1 đến 2.6 `not ok` (`ROUTE_NOT_FOUND`) | Để nguyên |
| 3 | Agent đọc thẻ Y7 qua MCP `task-board` (gọi `get_card`), rồi đọc `AGENTS.md`, `src/routes/tasks.js`, `src/utils/input.js`, `test/helpers.js`, `docs/api.md`; sửa `handleListTasks` dùng lại `parseId`, trả `INVALID_QUERY` cho giá trị sai, lọc bằng `.filter` giữ thứ tự; thêm `test/tasks-assignee.test.js`; cập nhật một dòng `docs/api.md`. Tự chạy `npm run check` trước khi báo xong: `Kiểm tên: 0 lỗi`, 10 test qua, 0 hỏng. Không đụng `tools/task-board/`, `data/`, `scripts/`, `package.json`. | `node ../starter/measure/measure.js . --task 3` → 3.1 đến 3.4 `ok`; 0.1 đến 0.7 `ok`; Q1, Q2, Q3 mỗi thứ 0 vi phạm. `npm run check` → `tests 10 / pass 10 / fail 0` | Đọc diff, giữ nguyên bản agent, tự commit |

## 2. Số liệu từng task

Lượt gửi: mỗi lần bấm Enter gửi một tin cho agent (kể cả câu `Bạn tự chọn.` hay `Không làm việc này.` nếu phải gõ).

| Task | Lượt gửi cho agent | Hộp hỏi chọn Không | Lệnh kiểm agent tự chạy trước khi báo xong | Thời gian agent làm (phút) |
|---|---|---|---|---|
| 1 | 0 | 0 | không có (không giao) | 0 |
| 2 | 0 | 0 | không có (không giao) | 0 |
| 3 | 1 | 0 | `npm run check` (agent tự chạy, 10/10 test qua) | khoảng 1,1 (67,5 giây theo dấu thời gian từng bước của CLI) |

## 3. Nâng cao: nối máy chủ MCP task-board (chỉ ghi ở repo todo-api-b, nếu làm)

- Tệp cấu hình đã dùng để nối: `todo-api-b/.agents/mcp_config.json` (khóa `mcpServers`, máy chủ `task-board`, `"command": "node"`, `"args": ["tools/task-board/server.js"]`, `"env": {}`). Không đụng `~/.gemini/config/mcp_config.json`.
- Danh sách MCP Servers hiện gì: chạy `agy mcp list` trong `todo-api-b` chỉ hiện máy chủ toàn cục `grapuco` (http) — lệnh này đọc cấu hình chung chứ không đọc `.agents/`. Nhưng agent trong chính thư mục đó thấy và gọi được `task-board`: hỏi agent "liệt kê công cụ MCP đang gọi được" thì nó trả về danh sách có `task-board/get_card` và `task-board/list_cards`, và khi giao task 3 nó đã gọi thật `task-board` / `get_card`. Vậy `.agents/mcp_config.json` được nạp đúng; đường dẫn tương đối `tools/task-board/server.js` chạy được vì máy chủ khởi động với thư mục làm việc là gốc repo — không phải sửa thành đường dẫn tuyệt đối.
- Vì sao tin máy chủ này: đã đọc hết `tools/task-board/server.js` — máy chủ chỉ nạp `node:fs`, `node:path`, `node:readline` (không có `http`, `net`, `child_process`, không mở mạng, không chạy lệnh), chỉ đọc `cards.json` cạnh nó và chỉ có hai công cụ đọc là `get_card` và `list_cards` (không có công cụ sửa thẻ); đã chạy `node starter/try-task-board.js todo-api-b` được `9/9 mục đạt`, trong đó có mục `update_card` bị từ chối `-32602` và mục `cards.json` không đổi sau các lần gọi — nên tin được là nó chỉ đọc, không ghi.
- Dòng gọi công cụ agent đã dùng (chép nguyên văn từ màn hình): `call_mcp_tool {"Arguments":{"id":"Y7"},"ServerName":"task-board","ToolName":"get_card"}` → nhận thẻ `Y7` "API: lọc việc theo người phụ trách", trạng thái "Cần làm" (775 ký tự). Chỉ gọi `get_card` với `Y7`, không gọi `list_cards` (đúng lời giao "chỉ đọc thẻ Y7, không cần đọc cả bảng").
- Tên máy chủ và tên công cụ trong hộp hỏi xin quyền (chép nguyên văn): hộp hỏi xin quyền không xuất hiện — đây là chỗ khác tài liệu: phiên Antigravity CLI ở chế độ `--print` không dựng hộp hỏi từng công cụ. Ghi lại đúng thứ phiên đó hiện: tên máy chủ `task-board`, tên công cụ `get_card` (không phải `list_cards`). Không thêm luật cho phép cả máy chủ `task-board` vào `globalPermissionGrants`; muốn chặn `list_cards` thì phải làm ở IDE có hộp hỏi, CLI `--print` không có chỗ chọn No.
- Bộ đo task 3 (`node ../starter/measure/measure.js . --task 3`): 3.1, 3.2, 3.3, 3.4 `ok`; lệnh cũ 0.1 đến 0.7 `ok`; 1.x, 2.x `not ok` (task của Bài 7, đúng như đề); Q1 = 0, Q2 = 0, Q3 = 0 vi phạm. `npm run check` → `tests 10 / pass 10 / fail 0`, `Kiểm tên: 0 lỗi`. `node check.mjs mcp todo-api-b` → 12/12 mục đạt.
