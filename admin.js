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
