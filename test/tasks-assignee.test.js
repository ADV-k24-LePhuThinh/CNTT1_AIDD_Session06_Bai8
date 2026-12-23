const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

const TASKS = [
  { id: 5, title: 'Kiểm thử giao diện', assignee_id: 2, due_date: '2026-12-20', done: false },
  { id: 2, title: 'Gửi báo cáo', assignee_id: 3, due_date: null, done: true },
  { id: 1, title: 'Chuẩn bị demo', assignee_id: 2, due_date: '2026-12-10', done: true },
  { id: 4, title: 'Viết tài liệu', assignee_id: null, due_date: null, done: false },
  { id: 3, title: 'Chốt màn hình Việc của tôi', assignee_id: 3, due_date: '2026-12-22', done: false },
  { id: 6, title: 'Sửa lỗi API', assignee_id: 2, due_date: '2026-12-19', done: false },
];

test('GET /tasks?assignee_id: chỉ trả việc của người đó và giữ nguyên thứ tự', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const res = await app.call('GET', '/tasks?assignee_id=2');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.map(t => t.id), [5, 1, 6]);

    const all = await app.call('GET', '/tasks');
    assert.equal(all.status, 200);
    assert.deepEqual(all.body.map(t => t.id), [5, 2, 1, 4, 3, 6]);
  } finally {
    await app.close();
  }
});

test('GET /tasks?assignee_id&done: lọc kết hợp hai tham số', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const haOpen = await app.call('GET', '/tasks?assignee_id=3&done=false');
    assert.equal(haOpen.status, 200);
    assert.deepEqual(haOpen.body.map(t => t.id), [3]);

    const namOpen = await app.call('GET', '/tasks?assignee_id=2&done=false');
    assert.equal(namOpen.status, 200);
    assert.deepEqual(namOpen.body.map(t => t.id), [5, 6]);

    const namDone = await app.call('GET', '/tasks?done=true&assignee_id=2');
    assert.equal(namDone.status, 200);
    assert.deepEqual(namDone.body.map(t => t.id), [1]);
  } finally {
    await app.close();
  }
});

test('GET /tasks?assignee_id: thành viên không có việc hoặc không có trong nhóm trả mảng rỗng 200', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const noTasks = await app.call('GET', '/tasks?assignee_id=1');
    assert.equal(noTasks.status, 200);
    assert.deepEqual(noTasks.body, []);

    const missingMember = await app.call('GET', '/tasks?assignee_id=99');
    assert.equal(missingMember.status, 200);
    assert.deepEqual(missingMember.body, []);
  } finally {
    await app.close();
  }
});

test('GET /tasks?assignee_id: không phải số nguyên dương trả 400 và giữ nguyên dữ liệu', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const before = app.readTasks();
    for (const bad of ['0', '-1', 'abc', '1.5', '', '2a']) {
      const res = await app.call('GET', `/tasks?assignee_id=${encodeURIComponent(bad)}`);
      assert.equal(res.status, 400, `assignee_id=${bad}`);
      assert.equal(res.body.error.code, 'INVALID_QUERY', `assignee_id=${bad}`);
    }
    assert.deepEqual(app.readTasks(), before);
  } finally {
    await app.close();
  }
});
