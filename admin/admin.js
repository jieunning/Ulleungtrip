/* 울릉트립 관리자 데모 공통 스크립트 */
function toast(msg) {
  var t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._tm);
  t._tm = setTimeout(function () { t.classList.remove('show'); }, 2200);
}
function demoSave() { toast('저장되었습니다. (데모 — 실제 저장은 되지 않아요)'); }

/* 사이드바 렌더 */
function sidebar(active) {
  var items = [
    ['dash', '🏠 대시보드'],
    ['data', '🗂️ 데이터 관리', 1],
    ['stay', '🏨 숙박 관리', 1],
    ['spot', '🏔️ 관광지 관리'],
    ['food', '🍽️ 음식점 관리'],
    ['park', '🅿️ 공영주차장 관리'],
    ['traffic', '🚌 교통 정보 관리'],
    ['ship', '⛴️ 배편 관리'],
    ['review', '⭐ 리뷰 관리'],
    ['link', '🔗 예약/링크 관리', 1],
    ['stats', '📊 통계/분석', 1],
    ['notice', '📢 공지 관리'],
    ['adm', '👤 관리자 관리', 1],
    ['sys', '⚙️ 시스템 설정', 1]
  ];
  var html = '';
  items.forEach(function (it) {
    var on = it[0] === 'stay';
    html += '<div class="grp"><a href="#" class="' + (on ? 'on' : '') + '" onclick="return false">' + it[1] + (it[2] ? '<span class="caret">' + (on ? '▲' : '▼') + '</span>' : '') + '</a>';
    if (on) {
      // 회의 결정: '숙소 등록' 서브메뉴 삭제 → 목록/등록·수정 2개만 유지
      html += '<a href="index.html" class="sub ' + (active === 'list' ? 'on' : '') + '">숙소 목록</a>';
      html += '<a href="stay-edit.html" class="sub ' + (active === 'edit' ? 'on' : '') + '">숙소 등록/수정</a>';
    }
    html += '</div>';
  });
  document.querySelector('.sb nav').innerHTML = html;
}

/* 사진 드래그 정렬 (기본정보 탭) */
function initPhotoDrag() {
  var wrap = document.getElementById('addPhotos');
  if (!wrap) return;
  var dragged = null;
  function renum() {
    wrap.querySelectorAll('.ph').forEach(function (p, i) { p.querySelector('i').textContent = i + 1; });
  }
  wrap.querySelectorAll('.ph').forEach(function (p) {
    p.draggable = true;
    p.addEventListener('dragstart', function () { dragged = p; p.classList.add('dragging'); });
    p.addEventListener('dragend', function () { p.classList.remove('dragging'); wrap.querySelectorAll('.ph').forEach(function (x) { x.classList.remove('dragover'); }); renum(); toast('사진 순서가 변경되었습니다'); });
    p.addEventListener('dragover', function (e) { e.preventDefault(); if (p !== dragged) p.classList.add('dragover'); });
    p.addEventListener('dragleave', function () { p.classList.remove('dragover'); });
    p.addEventListener('drop', function (e) {
      e.preventDefault();
      if (p === dragged) return;
      var kids = Array.prototype.slice.call(wrap.querySelectorAll('.ph'));
      var from = kids.indexOf(dragged), to = kids.indexOf(p);
      if (from < to) p.after(dragged); else p.before(dragged);
    });
  });
  renum();
}

/* 별점 입력 (AI 큐레이션): 별 클릭으로 1~5점 입력 */
function initStars() {
  document.querySelectorAll('.starpick[data-v]').forEach(function (el) {
    function draw() {
      var v = parseInt(el.dataset.v, 10) || 0, html = '';
      for (var i = 1; i <= 5; i++) html += '<b data-s="' + i + '" class="' + (i <= v ? 'f' : 'e') + '">★</b>';
      el.innerHTML = html;
    }
    el.addEventListener('click', function (e) {
      var s = e.target.dataset && e.target.dataset.s;
      if (!s) return;
      el.dataset.v = (el.dataset.v === s) ? String(parseInt(s, 10) - 1) : s;
      draw();
      toast(el.dataset.v + '점으로 설정되었습니다 (데모)');
    });
    draw();
  });
}

/* 직접 추가 모달 (기타정보: 관광지/음식점) */
var _amType = 'spot';
var AM_CATS = {
  spot: ['자연/지질', '전망대', '해변', '항구/포구', '산/등산', '체험/관광', '등대', '역사/문화', '기타'],
  food: ['한식', '해산물', '분식/간식', '카페', '일식/돈까스', '중식', '기타']
};
function openAddModal(type) {
  _amType = type;
  var isSpot = type === 'spot';
  document.getElementById('amTitle').textContent = isSpot ? '관광지 직접 추가' : '음식점 직접 추가';
  document.getElementById('amNameL').innerHTML = (isSpot ? '관광지명' : '음식점명') + '<em>*</em>';
  document.getElementById('amCatL').innerHTML = (isSpot ? '카테고리' : '음식 종류') + '<em>*</em>';
  document.getElementById('amName').value = '';
  document.getElementById('amDist').value = '';
  document.getElementById('amImg').value = '';
  document.getElementById('amCat').innerHTML = AM_CATS[type].map(function (c) { return '<option>' + c + '</option>'; }).join('');
  document.getElementById('addModal').style.display = 'flex';
  document.getElementById('amName').focus();
}
function closeAddModal() { document.getElementById('addModal').style.display = 'none'; }
function submitAddModal() {
  var name = document.getElementById('amName').value.trim();
  var dist = document.getElementById('amDist').value.trim();
  var cat = document.getElementById('amCat').value;
  if (!name) { toast('명칭을 입력해 주세요'); return; }
  if (!dist) { toast('거리를 입력해 주세요'); return; }
  var tbl = document.getElementById(_amType === 'spot' ? 'spotTbl' : 'foodTbl').querySelector('tbody');
  var n = tbl.querySelectorAll('tr').length + 1;
  var tr = document.createElement('tr');
  tr.innerHTML = '<td><input type="checkbox" checked></td><td>' + n + '</td>'
    + '<td><span style="display:inline-flex;width:44px;height:32px;border-radius:6px;background:#e8eef7;align-items:center;justify-content:center">📍</span> ' + name
    + ' <span class="badge-cat" style="background:#fff7e8;border-color:#f0ddb0;color:#b45309">직접 추가</span></td>'
    + '<td>' + parseFloat(dist).toFixed(1) + 'km</td>'
    + '<td><span class="badge-cat">' + cat + '</span></td>'
    + '<td><button class="btn-danger-o" onclick="this.closest(&quot;tr&quot;).remove();toast(&quot;삭제되었습니다 (데모)&quot;)">삭제</button></td>';
  tbl.appendChild(tr);
  closeAddModal();
  toast('"' + name + '" 항목이 추가되었습니다 (체크된 상태)');
}
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeAddModal();
});
