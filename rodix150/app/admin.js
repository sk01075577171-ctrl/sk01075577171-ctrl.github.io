/* 로딕스 렌탈 — 관리자 화면 */
(function () {
  'use strict';
  var S = window.RodixStore;
  var root = document.getElementById('adminView');
  var state = { filter: 'all', q: '', id: null };

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, r) { return (r || document).querySelector(sel); }
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = '복사됨';
      setTimeout(function () { btn.textContent = old; }, 1400);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function customerBase() {
    return location.href.replace(/admin\.html.*$/, 'index.html');
  }
  function link(kind, rec, print) {
    return customerBase() + '#/' + kind + '/' + rec.id + '/' + rec.token + (print ? '/print' : '');
  }

  function methodText(m) {
    return m === 'purchase' ? '구매' : (m === 'undecided' ? '상담 후 결정' : '렌탈 36개월');
  }

  function filtered() {
    var db = S.load();
    var list = db.inquiries.slice().sort(function (a, b) {
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
    if (state.filter !== 'all') list = list.filter(function (r) { return r.status === state.filter; });
    if (state.q) {
      var q = state.q.toLowerCase();
      list = list.filter(function (r) {
        return (r.company + ' ' + r.person + ' ' + r.no + ' ' + r.phone).toLowerCase().indexOf(q) > -1;
      });
    }
    return list;
  }

  function render() {
    var db = S.load();
    var st = S.stats(db);
    var list = filtered();
    var cur = state.id ? S.get(state.id) : null;

    root.innerHTML =
      '<div class="admin-stats">' +
        '<div class="stat"><b>' + st.total + '</b><span>전체 문의</span></div>' +
        '<div class="stat"><b>' + st.new + '</b><span>신규·상담중</span></div>' +
        '<div class="stat"><b>' + st.quote + '</b><span>견적발송</span></div>' +
        '<div class="stat"><b>' + st.signed + '</b><span>서명완료</span></div>' +
      '</div>' +

      '<div class="admin-grid">' +
        '<section class="panel">' +
          '<div class="panel-head"><h2>문의 목록</h2><span class="tag">' + list.length + '건</span></div>' +
          '<div class="filters">' +
            '<button data-filter="all" class="' + (state.filter === 'all' ? 'on' : '') + '">전체</button>' +
            S.STATUS.map(function (s) {
              return '<button data-filter="' + s.key + '" class="' + (state.filter === s.key ? 'on' : '') + '">' + s.label + '</button>';
            }).join('') +
          '</div>' +
          '<div class="panel-body" style="padding:10px 12px"><input type="text" id="search" placeholder="회사명·담당자·접수번호 검색" value="' + esc(state.q) + '" style="min-height:40px;font-size:14px"></div>' +
          '<div class="list">' +
            (list.length ? list.map(function (r) {
              return '<button class="item ' + (state.id === r.id ? 'on' : '') + '" data-id="' + r.id + '">' +
                '<div class="r1"><span class="co">' + esc(r.company) + '</span><span class="chip ' + r.status + '">' + S.STATUS_LABEL[r.status] + '</span></div>' +
                '<div class="r2"><span>' + esc(r.person) + '</span><span>' + methodText(r.method) + ' ' + r.qty + '대</span><span>' + S.fmtDateTime(r.createdAt) + '</span></div>' +
                '<div class="no">' + esc(r.no) + '</div>' +
              '</button>';
            }).join('') : '<div class="empty">조건에 맞는 문의가 없습니다.</div>') +
          '</div>' +
        '</section>' +

        '<section class="panel">' +
          (cur ? detailHtml(cur) : '<div class="detail-empty">왼쪽에서 문의를 선택하세요.<br><span style="font-size:12px">샘플 3건이 들어 있습니다.</span></div>') +
        '</section>' +
      '</div>' +

      settingsHtml(db) +
      dataHtml();

    bind(cur);
  }

  function detailHtml(r) {
    var q = r.quote;
    var c = r.contract;
    var statusBtns = S.STATUS.map(function (s) {
      return '<button data-status="' + s.key + '" class="' + (r.status === s.key ? 'on' : '') + '">' + s.label + '</button>';
    }).join('');

    return '<div class="panel-head"><h2>문의 상세</h2><span class="chip ' + r.status + '">' + S.STATUS_LABEL[r.status] + '</span></div>' +
      '<div class="panel-body">' +
        '<div class="d-head">' +
          '<div><h3>' + esc(r.company) + '</h3><div class="d-sub">' + esc(r.no) + ' · 접수 ' + S.fmtDateTime(r.createdAt) + '</div></div>' +
          '<div class="btn-row">' +
            '<a class="btn small line" href="' + link('done', r) + '" target="_blank" rel="noopener">접수 화면</a>' +
          '</div>' +
        '</div>' +

        '<div class="d-sec"><h4>의뢰 내용</h4>' +
          '<dl class="info-grid">' +
            '<dt>담당자</dt><dd>' + esc(r.person) + (r.title ? ' ' + esc(r.title) : '') + '</dd>' +
            '<dt>연락처</dt><dd><a href="tel:' + esc(r.phone.replace(/[^0-9+]/g, '')) + '">' + esc(r.phone) + '</a></dd>' +
            (r.email ? '<dt>이메일</dt><dd>' + esc(r.email) + '</dd>' : '') +
            '<dt>용도</dt><dd>' + esc(r.useType) + '</dd>' +
            (r.scale ? '<dt>규모</dt><dd>' + esc(r.scale) + '</dd>' : '') +
            '<dt>희망</dt><dd>' + methodText(r.method) + ' · ' + r.qty + '대</dd>' +
            '<dt>동의</dt><dd>' + (r.consent && r.consent.agreed ? '수집·이용 동의 (' + S.fmtDateTime(r.consent.at) + ')' : '없음') + '</dd>' +
          '</dl>' +
          (r.message ? '<div class="msg">' + esc(r.message) + '</div>' : '') +
        '</div>' +

        '<div class="d-sec"><h4>진행 상태</h4>' +
          '<div class="status-row">' + statusBtns + '</div>' +
        '</div>' +

        '<div class="d-sec"><h4>메모 <span class="mini-note" id="memoState" style="margin:0"></span></h4>' +
          '<textarea id="memo" placeholder="상담 내용, 방문 일정, 특이사항">' + esc(r.memo || '') + '</textarea>' +
        '</div>' +

        '<div class="d-sec"><h4>견적서 <span class="n">' + (q ? q.no : '미발행') + '</span></h4>' +
          (q ? quoteSummary(r) : '') +
          '<details class="set" ' + (q ? '' : 'open') + '><summary>견적서 ' + (q ? '다시 발행' : '발행') + '</summary><div class="inner">' +
            '<div class="small-grid">' +
              '<div class="field"><label>방식</label><select id="qMethod">' +
                '<option value="rental"' + ((r.method !== 'purchase') ? ' selected' : '') + '>렌탈 36개월 · 월 200,000원</option>' +
                '<option value="purchase"' + (r.method === 'purchase' ? ' selected' : '') + '>구매 · 5,280,000원</option>' +
              '</select></div>' +
              '<div class="field"><label>수량</label><select id="qQty">' +
                [1,2,3,4,5,6,8,10,15,20].map(function (n) { return '<option value="' + n + '"' + (r.qty === n ? ' selected' : '') + '>' + n + '대</option>'; }).join('') +
              '</select></div>' +
              '<div class="field"><label>유효기간</label><select id="qValid">' +
                [7,14,30].map(function (n) { return '<option value="' + n + '"' + (n === 14 ? ' selected' : '') + '>' + n + '일</option>'; }).join('') +
              '</select></div>' +
              '<div class="field"><label>비고</label><input type="text" id="qNote" placeholder="예) 설치비 별도, 12월 납품"></div>' +
            '</div>' +
            '<div class="btn-row" style="margin-top:10px"><button class="btn small" id="makeQuote">견적서 발행</button></div>' +
            '<p class="mini-note">금액은 확정 조건(렌탈 월 20만 원 / 구매 528만 원, 부가세 포함)으로 자동 계산됩니다.</p>' +
          '</div></details>' +
          (q ? '<div class="link-box"><input type="text" readonly value="' + esc(link('quote', r)) + '">' +
            '<button class="btn small line" data-copy="' + esc(link('quote', r)) + '">링크 복사</button>' +
            '<a class="btn small line" href="' + link('quote', r, true) + '" target="_blank" rel="noopener">인쇄</a></div>' +
            '<p class="mini-note">프로토타입에서는 이 브라우저에서만 링크가 열립니다. 실제 발송에는 문자·메일 발송 기능이 필요합니다.</p>' : '') +
        '</div>' +

        '<div class="d-sec"><h4>계약서 <span class="n">' + (c ? c.no : '미발행') + '</span></h4>' +
          (c ? contractSummary(r) : '<p class="mini-note" style="margin-top:0">견적서를 발행한 뒤 계약서를 만들 수 있습니다.</p>') +
          (q ? '<details class="set"><summary>' + (c ? '계약서 다시 발행' : '계약서 발행') + '</summary><div class="inner">' +
            '<div class="small-grid">' +
              '<div class="field"><label>서명자 성함</label><input type="text" id="cName" value="' + esc(c ? c.signerName : r.person) + '"></div>' +
              '<div class="field"><label>직위</label><input type="text" id="cTitle" value="' + esc(c ? c.signerTitle : (r.title || '')) + '"></div>' +
              '<div class="field" style="grid-column:1/-1"><label>설치 장소</label><input type="text" id="cSite" value="' + esc(c ? c.site : '') + '" placeholder="예) ○○아파트 단지 내 보행로"></div>' +
              '<div class="field" style="grid-column:1/-1"><label>특약</label><textarea id="cSpecial" placeholder="예) 여름방학 기간 장비 보관">' + esc(c ? c.special : '') + '</textarea></div>' +
            '</div>' +
            '<div class="btn-row" style="margin-top:10px"><button class="btn small" id="makeContract">계약서 발행 (서명 요청)</button></div>' +
            '<p class="mini-note">계약 조건(보증금·설치비·A/S·배터리·중도해지)은 아래 ‘계약 조건’에서 정한 값이 그대로 들어갑니다.</p>' +
          '</div></details>' : '') +
          (c ? '<div class="link-box"><input type="text" readonly value="' + esc(link('contract', r)) + '">' +
            '<button class="btn small line" data-copy="' + esc(link('contract', r)) + '">링크 복사</button>' +
            '<a class="btn small line" href="' + link('contract', r, true) + '" target="_blank" rel="noopener">인쇄</a></div>' : '') +
          (c && c.status === 'signed' ? '<p class="mini-note">서명 완료 ' + S.fmtDateTime(c.signedAt) + ' · 서명자 ' + esc(c.signedBy) + '</p>' : '') +
        '</div>' +

        '<div class="d-sec"><h4>기록</h4>' +
          '<div class="tag-line">' + (r.history || []).slice().reverse().map(function (h) { return '<span class="tag">' + esc(S.fmtDateTime(h.at)) + ' ' + esc(h.text) + '</span>'; }).join('') + '</div>' +
        '</div>' +
      '</div>';
  }

  function quoteSummary(r) {
    var q = r.quote;
    return '<dl class="info-grid">' +
      '<dt>번호</dt><dd>' + esc(q.no) + ' · ' + S.fmtDateTime(q.createdAt) + '</dd>' +
      '<dt>조건</dt><dd>' + (q.method === 'rental' ? '렌탈 36개월 · 월 ' + S.won(q.unitPrice * q.qty) + ' (총 ' + S.won(q.total) + ')' : '구매 ' + q.qty + '대 · ' + S.won(q.total)) + '</dd>' +
      '<dt>유효</dt><dd>' + q.validDays + '일</dd>' +
      (q.note ? '<dt>비고</dt><dd>' + esc(q.note) + '</dd>' : '') +
    '</dl>';
  }

  function contractSummary(r) {
    var c = r.contract;
    return '<dl class="info-grid">' +
      '<dt>번호</dt><dd>' + esc(c.no) + ' · ' + S.fmtDateTime(c.createdAt) + '</dd>' +
      '<dt>서명자</dt><dd>' + esc(c.signerName) + (c.signerTitle ? ' ' + esc(c.signerTitle) : '') + '</dd>' +
      '<dt>상태</dt><dd>' + (c.status === 'signed' ? '서명 완료 (' + S.fmtDateTime(c.signedAt) + ')' : '서명 대기') + '</dd>' +
      '<dt>확인값</dt><dd style="font-size:12px">' + esc(c.docHash) + '</dd>' +
    '</dl>';
  }

  function settingsHtml(db) {
    var t = db.settings.terms;
    return '<details class="set" id="termsSet"><summary>계약 조건 — 확정하지 않은 항목 (계약서에 그대로 들어갑니다)</summary>' +
      '<div class="inner">' +
        '<div class="warnbox">아래 값은 아직 대표가 확정하지 않은 항목입니다. ‘별도 협의’로 두면 계약서에 그대로 표시됩니다. 확정 후 값을 바꾸면 <b>새로 만드는 계약서</b>부터 적용됩니다.</div>' +
        '<div class="small-grid">' +
          '<div class="field"><label>보증금</label><input type="text" id="tDeposit" value="' + esc(t.deposit) + '"></div>' +
          '<div class="field"><label>설치·배송비</label><input type="text" id="tInstall" value="' + esc(t.install) + '"></div>' +
          '<div class="field"><label>유지보수·A/S</label><input type="text" id="tService" value="' + esc(t.service) + '"></div>' +
          '<div class="field"><label>배터리</label><input type="text" id="tBattery" value="' + esc(t.battery) + '"></div>' +
          '<div class="field"><label>중도해지</label><input type="text" id="tEarly" value="' + esc(t.earlyExit) + '"></div>' +
          '<div class="field"><label>렌탈료 납입</label><input type="text" id="tPay" value="' + esc(t.payDay) + '"></div>' +
          '<div class="field" style="grid-column:1/-1"><label>기타</label><input type="text" id="tExtra" value="' + esc(t.extra) + '"></div>' +
        '</div>' +
        '<div class="btn-row" style="margin-top:10px"><button class="btn small" id="saveTerms">계약 조건 저장</button></div>' +
      '</div></details>';
  }

  function dataHtml() {
    return '<details class="set" id="dataSet"><summary>자료 백업 · 가져오기</summary>' +
      '<div class="inner">' +
        '<p class="mini-note" style="margin-top:10px">브라우저를 바꾸거나 캐시를 지우면 자료가 사라집니다. 중요한 문의는 JSON으로 내려받아 보관하세요.</p>' +
        '<div class="btn-row">' +
          '<button class="btn small line" id="exportJson">JSON 내려받기</button>' +
          '<label class="btn small line" style="cursor:pointer">JSON 가져오기<input type="file" id="importFile" accept="application/json,.json" style="display:none"></label>' +
          '<button class="btn small line" id="resetDemo">샘플로 초기화</button>' +
        '</div>' +
      '</div></details>';
  }

  function bind(cur) {
    root.querySelectorAll('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () { state.filter = b.getAttribute('data-filter'); render(); });
    });
    var search = $('#search');
    if (search) {
      search.addEventListener('input', function () {
        state.q = search.value;
        var pos = search.selectionStart;
        render();
        var s2 = $('#search');
        if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
      });
    }
    root.querySelectorAll('[data-id]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.id = b.getAttribute('data-id');
        render();
        var d = $('.panel:nth-child(2)');
        if (window.innerWidth < 960 && d) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    root.querySelectorAll('[data-status]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.setStatus(cur.id, b.getAttribute('data-status'));
        render();
      });
    });
    root.querySelectorAll('[data-copy]').forEach(function (b) {
      b.addEventListener('click', function () { copyText(b.getAttribute('data-copy'), b); });
    });

    var memo = $('#memo');
    if (memo) {
      var timer;
      memo.addEventListener('input', function () {
        var box = $('#memoState');
        if (box) box.textContent = '저장 중…';
        clearTimeout(timer);
        timer = setTimeout(function () {
          S.setMemo(cur.id, memo.value);
          if (box) box.textContent = '저장됨';
        }, 600);
      });
    }

    var mq = $('#makeQuote');
    if (mq) mq.addEventListener('click', function () {
      S.createQuote(cur.id, {
        method: $('#qMethod').value,
        qty: $('#qQty').value,
        validDays: $('#qValid').value,
        note: $('#qNote').value.trim()
      });
      render();
    });

    var mc = $('#makeContract');
    if (mc) mc.addEventListener('click', function () {
      if (cur.contract && cur.contract.status === 'signed' &&
          !confirm('서명이 완료된 계약서가 있습니다. 새로 발행하면 기존 서명본을 덮어씁니다. 계속할까요?')) return;
      var db = S.load();
      S.createContract(cur.id, {
        signerName: $('#cName').value.trim(),
        signerTitle: $('#cTitle').value.trim(),
        site: $('#cSite').value.trim(),
        special: $('#cSpecial').value.trim()
      }, db.settings.terms);
      render();
    });

    var saveT = $('#saveTerms');
    if (saveT) saveT.addEventListener('click', function () {
      S.setTerms({
        deposit: $('#tDeposit').value,
        install: $('#tInstall').value,
        service: $('#tService').value,
        battery: $('#tBattery').value,
        earlyExit: $('#tEarly').value,
        payDay: $('#tPay').value,
        extra: $('#tExtra').value
      });
      saveT.textContent = '저장됨';
      setTimeout(function () { saveT.textContent = '계약 조건 저장'; }, 1400);
    });

    var ex = $('#exportJson');
    if (ex) ex.addEventListener('click', function () {
      var blob = new Blob([S.exportJson()], { type: 'application/json' });
      var a = document.createElement('a');
      var d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = 'rodix150_inquiries_' + S.ymd(d) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    });

    var imp = $('#importFile');
    if (imp) imp.addEventListener('change', function () {
      var f = imp.files && imp.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          S.importJson(String(reader.result));
          state.id = null;
          render();
          alert('가져왔습니다.');
        } catch (e) {
          alert('가져오지 못했습니다: ' + e.message);
        }
      };
      reader.readAsText(f);
    });

    var rs = $('#resetDemo');
    if (rs) rs.addEventListener('click', function () {
      if (!confirm('이 브라우저의 문의 자료를 모두 지우고 샘플 3건으로 되돌립니다. 계속할까요?')) return;
      S.resetDemo();
      state.id = null;
      state.filter = 'all';
      state.q = '';
      render();
    });
  }

  render();
})();
