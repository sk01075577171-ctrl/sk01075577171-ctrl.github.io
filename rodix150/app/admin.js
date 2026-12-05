/* 로딕스 렌탈 — 관리자 화면 (사전예약 대시보드 + 출시 후 정식계약) */
(function () {
  'use strict';
  var S = window.RodixStore;
  var CFG = window.RODIX_CONFIG || { form: {} };
  var root = document.getElementById('adminView');
  var state = { tab: 'res', resFilter: 'all', resQ: '', resId: null, filter: 'all', q: '', id: null };

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, r) { return (r || document).querySelector(sel); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }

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

  /* ---------------- 공통 ---------------- */
  function tabsHtml() {
    return '<div class="filters" style="background:#fff;border:1px solid var(--line);border-radius:12px;margin:0 0 12px">' +
      '<button data-tab="res" class="' + (state.tab === 'res' ? 'on' : '') + '">사전예약 (2027년 3월 출시 전)</button>' +
      '<button data-tab="inq" class="' + (state.tab === 'inq' ? 'on' : '') + '">출시 후 정식계약 (견적·계약·서명)</button>' +
      '</div>';
  }

  function render() {
    root.innerHTML = tabsHtml() + (state.tab === 'res' ? resTabHtml() : inqTabHtml());
    bind();
  }

  /* ---------------- 사전예약 탭 ---------------- */
  function resTabHtml() {
    var db = S.load();
    var st = S.reservationStats(db);
    var list = resFiltered();
    var cur = state.resId ? S.getReservation(state.resId) : null;

    var maxDay = 1;
    st.days.forEach(function (d) { if (d.count > maxDay) maxDay = d.count; });
    var bars = st.days.map(function (d) {
      var h = Math.round(d.count / maxDay * 100);
      return '<div class="col' + (d.count ? ' hot' : '') + '" title="' + d.date + ' · ' + d.count + '건">' +
        '<b>' + (d.count || '') + '</b>' +
        '<i style="height:' + (d.count ? Math.max(6, Math.round(d.count / maxDay * 74)) : 2) + 'px"></i>' +
        '<span>' + d.date.slice(6) + '</span></div>';
    }).join('');

    var total = st.total || 1;
    var statusRows = S.RES_STATUS.map(function (s) {
      var n = st.byStatus[s.key] || 0;
      return '<div class="rank-row"><span class="name">' + s.label + '</span><span class="val">' + n + '건 · ' + pct(n, st.total) + '%</span>' +
        '<span class="bar-bg"><i style="width:' + pct(n, total) + '%"></i></span></div>';
    }).join('');

    var regionMax = st.byRegion.length ? st.byRegion[0].qty : 1;
    var regionRows = st.byRegion.slice(0, 8).map(function (r) {
      return '<div class="rank-row"><span class="name">' + esc(r.region) + '</span><span class="val">' + r.qty + '대 <em style="font-style:normal;color:#5d7285;font-weight:600">(' + r.count + '건)</em></span>' +
        '<span class="bar-bg"><i style="width:' + Math.round(r.qty / (regionMax || 1) * 100) + '%"></i></span></div>';
    }).join('') || '<div class="mini-note">아직 접수가 없습니다.</div>';

    var targetRows = st.byTarget.map(function (t) {
      return '<tr><td>' + esc(t.target) + '</td><td class="num">' + t.count + '건</td><td class="num">' + t.qty + '대</td></tr>';
    }).join('') || '<tr><td colspan="3" class="mini-note">없음</td></tr>';

    var sourceRows = st.bySource.map(function (s) {
      return '<tr><td>' + esc(s.source) + '</td><td class="num">' + s.count + '건</td><td class="num">' + s.qty + '대</td></tr>';
    }).join('') || '<tr><td colspan="3" class="mini-note">없음</td></tr>';

    var b = st.benefit;
    var sheetNote = CFG.sheetUrl
      ? '<div class="btn-row" style="margin:0 0 12px"><a class="btn small line" href="' + esc(CFG.sheetUrl) + '" target="_blank" rel="noopener">구글 폼 응답 시트에서 보기</a>' +
        '<span class="mini-note" style="margin:0;align-self:center">아래 집계는 <b>이 브라우저에 저장된 접수</b> 기준입니다. 실제 전체 접수는 시트가 원본입니다.</span></div>'
      : '<div class="warnbox" style="margin:0 0 12px">아래 집계는 <b>이 브라우저에 저장된 접수</b> 기준입니다. 구글 폼 연결 전이라 실제 방문자 접수는 시트에만 쌓입니다 — 폼이 연결되면 여기에 ‘시트에서 보기’ 링크가 생깁니다.</div>';
    var limitNote = b.limit > 0
      ? '선착순 <b>' + b.limit + '대</b> 한정 · 현재 혜택 대상 <b>' + b.used + '대</b> 사용'
      : '선착순 제한 없음 (설정에서 대수 지정 가능)';

    var listHtml = list.length ? list.map(function (r) {
      var elig = b.map[r.id];
      return '<button class="item ' + (state.resId === r.id ? 'on' : '') + '" data-rid="' + r.id + '">' +
        '<div class="r1"><span class="co">' + esc(r.region) + (r.dong ? ' ' + esc(r.dong) : '') + ' · ' + esc(r.name) + '</span>' +
        '<span class="chip ' + (r.status === 'confirmed' ? 'signed' : r.status === 'contacted' ? 'consult' : r.status === 'canceled' ? 'new' : 'quote') + '">' + S.RES_LABEL[r.status] + '</span></div>' +
        '<div class="r2"><span>' + esc(r.target) + '</span><span>' + r.qty + '대</span>' + (elig ? '<span>혜택 대상</span>' : '') + '<span>' + S.fmtDateTime(r.createdAt) + '</span></div>' +
        '<div class="no">' + esc(r.no) + (r.source ? ' · ' + esc(r.source) : '') + '</div>' +
      '</button>';
    }).join('') : '<div class="empty">조건에 맞는 사전예약이 없습니다.</div>';

    return '<div class="dash">' +
        '<div class="metric"><span>총 접수</span><b>' + st.total + ' <em>건</em></b></div>' +
        '<div class="metric"><span>총 예약 대수 (취소 제외)</span><b>' + st.qty + ' <em>대</em></b></div>' +
        '<div class="metric"><span>오늘 신규</span><b>' + st.today + ' <em>건</em></b></div>' +
        '<div class="metric"><span>이번 주 신규 (7일)</span><b>' + st.week + ' <em>건</em></b></div>' +
      '</div>' +
      sheetNote +

      '<div class="dash-two">' +
        '<section class="panel"><div class="panel-head"><h2>일자별 접수 추이 (14일)</h2><span class="tag">막대 = 건수</span></div>' +
          '<div class="panel-body"><div class="bars">' + bars + '</div><div class="legend"><span>14일 전</span><span>오늘</span></div></div></section>' +

        '<section class="panel"><div class="panel-head"><h2>상태별 전환</h2><span class="tag">확정률 ' + pct(st.byStatus.confirmed || 0, st.total) + '%</span></div>' +
          '<div class="panel-body"><div class="rank">' + statusRows + '</div>' +
          '<p class="mini-note">확정률 = 확정 ÷ 총 접수. 연락이 닿지 않은 건은 ‘신규’로 남습니다.</p></div></section>' +
      '</div>' +

      '<div class="dash-two" style="margin-top:12px">' +
        '<section class="panel"><div class="panel-head"><h2>지역별 수요 순위</h2><span class="tag">대수 기준</span></div>' +
          '<div class="panel-body"><div class="rank">' + regionRows + '</div></div></section>' +

        '<section class="panel"><div class="panel-head"><h2>설치 대상 분포</h2></div>' +
          '<div class="panel-body"><div class="table-scroll"><table><thead><tr><th>대상</th><th class="num">건</th><th class="num">대수</th></tr></thead><tbody>' + targetRows + '</tbody></table></div></div></section>' +
      '</div>' +

      '<section class="panel" style="margin-top:12px"><div class="panel-head"><h2>유입 경로</h2><span class="tag">?utm_source= · ?ref=</span></div>' +
        '<div class="panel-body"><div class="table-scroll"><table><thead><tr><th>경로</th><th class="num">건</th><th class="num">대수</th></tr></thead><tbody>' + sourceRows + '</tbody></table></div>' +
        '<p class="mini-note">링크에 붙인 utm_source / ref 값이 그대로 쌓입니다. 어떤 링크로 홍보했는지 비교하는 값입니다.</p></div></section>' +

      '<section class="panel" style="margin-top:12px"><div class="panel-head"><h2>사전예약 혜택 — 출시 때 준비할 수량</h2><span class="tag">필터 5장 + 호스 1개 / 1대</span></div>' +
        '<div class="panel-body">' +
          '<div class="dash" style="grid-template-columns:repeat(2,1fr);margin-bottom:10px">' +
            '<div class="metric"><span>혜택 대상 예약</span><b>' + b.eligibleCount + ' <em>건 / ' + b.eligibleQty + '대</em></b></div>' +
            '<div class="metric"><span>준비 수량 (대상 전체)</span><b>필터 ' + b.filters + ' <em>장</em> · 호스 ' + b.hose + ' <em>개</em></b></div>' +
            '<div class="metric"><span>확정 기준</span><b>' + b.confirmedQty + ' <em>대</em></b></div>' +
            '<div class="metric"><span>확정 기준 준비</span><b>필터 ' + b.confirmedFilters + ' <em>장</em> · 호스 ' + b.confirmedHose + ' <em>개</em></b></div>' +
          '</div>' +
          '<p class="mini-note" style="margin:0 0 8px">' + limitNote + '</p>' +
          '<div class="btn-row"><input type="number" id="benefitLimit" min="0" step="1" value="' + (b.limit || 0) + '" style="max-width:140px;min-height:38px" placeholder="0">' +
          '<button class="btn small line" id="saveLimit">선착순 제한 저장 (0 = 제한 없음)</button></div>' +
        '</div></section>' +

      '<div class="admin-grid" style="margin-top:12px">' +
        '<section class="panel">' +
          '<div class="panel-head"><h2>사전예약 목록</h2><span class="tag">' + list.length + '건</span></div>' +
          '<div class="filters">' +
            '<button data-rfilter="all" class="' + (state.resFilter === 'all' ? 'on' : '') + '">전체</button>' +
            S.RES_STATUS.map(function (s) {
              return '<button data-rfilter="' + s.key + '" class="' + (state.resFilter === s.key ? 'on' : '') + '">' + s.label + '</button>';
            }).join('') +
          '</div>' +
          '<div class="panel-body" style="padding:10px 12px"><input type="text" id="rsearch" placeholder="지역·이름·접수번호 검색" value="' + esc(state.resQ) + '" style="min-height:40px;font-size:14px"></div>' +
          '<div class="list">' + listHtml + '</div>' +
        '</section>' +

        '<section class="panel">' + (cur ? resDetailHtml(cur, st) : '<div class="detail-empty">왼쪽에서 사전예약을 선택하세요.</div>') + '</section>' +
      '</div>';
  }

  function resFiltered() {
    var db = S.load();
    var list = (db.reservations || []).slice().sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
    if (state.resFilter !== 'all') list = list.filter(function (r) { return r.status === state.resFilter; });
    if (state.resQ) {
      var q = state.resQ.toLowerCase();
      list = list.filter(function (r) {
        return (r.region + ' ' + (r.dong || '') + ' ' + r.name + ' ' + r.no + ' ' + r.phone + ' ' + (r.source || '')).toLowerCase().indexOf(q) > -1;
      });
    }
    return list;
  }

  function resDetailHtml(r, st) {
    var elig = st.benefit.map[r.id];
    var statusBtns = S.RES_STATUS.map(function (s) {
      return '<button data-rstatus="' + s.key + '" class="' + (r.status === s.key ? 'on' : '') + '">' + s.label + '</button>';
    }).join('');
    var bqty = r.qty * S.BENEFIT.filters;
    var hqty = r.qty * S.BENEFIT.hose;

    return '<div class="panel-head"><h2>사전예약 상세</h2><span class="chip ' + (r.status === 'confirmed' ? 'signed' : r.status === 'contacted' ? 'consult' : r.status === 'canceled' ? 'new' : 'quote') + '">' + S.RES_LABEL[r.status] + '</span></div>' +
      '<div class="panel-body">' +
        '<div class="d-head"><div><h3>' + esc(r.name) + '</h3><div class="d-sub">' + esc(r.no) + ' · 접수 ' + S.fmtDateTime(r.createdAt) + '</div></div>' +
          '<span class="chip ' + (elig ? 'signed' : 'new') + '">' + (elig ? '혜택 대상' : '혜택 대상 아님') + '</span></div>' +

        '<dl class="info-grid" style="margin-top:10px">' +
          '<dt>연락처</dt><dd><a href="tel:' + esc(String(r.phone).replace(/[^0-9+]/g, '')) + '">' + esc(r.phone) + '</a></dd>' +
          '<dt>지역</dt><dd>' + esc(r.region) + (r.dong ? ' ' + esc(r.dong) : '') + '</dd>' +
          '<dt>설치 대상</dt><dd>' + esc(r.target) + '</dd>' +
          '<dt>희망 수량</dt><dd><b>' + r.qty + '대</b></dd>' +
          (r.installPeriod ? '<dt>설치 시기</dt><dd>' + esc(r.installPeriod) + '</dd>' : '') +
          '<dt>혜택</dt><dd>' + (r.benefitOptIn ? '안내 동의 (선택)' : '미동의') + ' · 필터 ' + bqty + '장 + 호스 ' + hqty + '개</dd>' +
          '<dt>유입</dt><dd>' + esc(r.source || '(직접 입력) 없음') + '</dd>' +
          '<dt>동의</dt><dd>' + (r.consent && r.consent.agreed ? '개인정보 동의 (' + S.fmtDateTime(r.consent.at) + ')' : '없음') + '</dd>' +
        '</dl>' +
        (r.message ? '<div class="msg">' + esc(r.message) + '</div>' : '') +

        '<div class="d-sec"><h4>진행 상태</h4><div class="status-row">' + statusBtns + '</div></div>' +

        '<div class="d-sec"><h4>메모 <span class="mini-note" id="rmemoState" style="margin:0"></span></h4>' +
          '<textarea id="rmemo" placeholder="통화 내용, 출시 후 방문 일정">' + esc(r.memo || '') + '</textarea></div>' +

        '<div class="d-sec"><h4>연결</h4>' +
          '<div class="btn-row">' +
            '<button class="btn small line" id="toInquiry">출시 후 정식 문의로 전환</button>' +
          '</div>' +
          '<p class="mini-note">출시 후 견적·계약서를 만들 때 이 예약의 담당자·연락처·대수로 문의를 만듭니다.</p></div>' +

        '<div class="d-sec"><h4>기록</h4><div class="tag-line">' +
          (r.history || []).slice().reverse().map(function (h) { return '<span class="tag">' + esc(S.fmtDateTime(h.at)) + ' ' + esc(h.text) + '</span>'; }).join('') +
        '</div></div>' +
      '</div>';
  }

  /* ---------------- 출시 후 정식계약 탭 ---------------- */
  function inqFiltered() {
    var db = S.load();
    var list = db.inquiries.slice().sort(function (a, b) {
      return String(b.createdAt).localeCompare(String(a.createdAt));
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

  function inqTabHtml() {
    var db = S.load();
    var st = S.stats(db);
    var list = inqFiltered();
    var cur = state.id ? S.get(state.id) : null;

    return '<div class="warnbox" style="margin-bottom:12px">출시 후(2027년 3월~) 단계입니다. 지금은 화면·서명 흐름을 확인하는 용도이고, 실제 고객에게는 출시 후 사용합니다.</div>' +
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
            '<button data-ifilter="all" class="' + (state.filter === 'all' ? 'on' : '') + '">전체</button>' +
            S.STATUS.map(function (s) {
              return '<button data-ifilter="' + s.key + '" class="' + (state.filter === s.key ? 'on' : '') + '">' + s.label + '</button>';
            }).join('') +
          '</div>' +
          '<div class="panel-body" style="padding:10px 12px"><input type="text" id="isearch" placeholder="회사명·담당자·접수번호 검색" value="' + esc(state.q) + '" style="min-height:40px;font-size:14px"></div>' +
          '<div class="list">' +
            (list.length ? list.map(function (r) {
              return '<button class="item ' + (state.id === r.id ? 'on' : '') + '" data-iid="' + r.id + '">' +
                '<div class="r1"><span class="co">' + esc(r.company) + '</span><span class="chip ' + r.status + '">' + S.STATUS_LABEL[r.status] + '</span></div>' +
                '<div class="r2"><span>' + esc(r.person) + '</span><span>' + methodText(r.method) + ' ' + r.qty + '대</span><span>' + S.fmtDateTime(r.createdAt) + '</span></div>' +
                '<div class="no">' + esc(r.no) + '</div></button>';
            }).join('') : '<div class="empty">조건에 맞는 문의가 없습니다.</div>') +
          '</div>' +
        '</section>' +
        '<section class="panel">' + (cur ? detailHtml(cur) : '<div class="detail-empty">왼쪽에서 문의를 선택하세요.</div>') + '</section>' +
      '</div>' +
      settingsHtml(db) + dataHtml();
  }

  function detailHtml(r) {
    var q = r.quote;
    var c = r.contract;
    var statusBtns = S.STATUS.map(function (s) {
      return '<button data-status="' + s.key + '" class="' + (r.status === s.key ? 'on' : '') + '">' + s.label + '</button>';
    }).join('');

    return '<div class="panel-head"><h2>문의 상세</h2><span class="chip ' + r.status + '">' + S.STATUS_LABEL[r.status] + '</span></div>' +
      '<div class="panel-body">' +
        '<div class="d-head"><div><h3>' + esc(r.company) + '</h3><div class="d-sub">' + esc(r.no) + ' · 접수 ' + S.fmtDateTime(r.createdAt) + '</div></div>' +
          '<a class="btn small line" href="' + link('done', r) + '" target="_blank" rel="noopener">접수 화면</a></div>' +

        '<div class="d-sec" style="margin-top:10px"><h4>의뢰 내용</h4>' +
          '<dl class="info-grid">' +
            '<dt>담당자</dt><dd>' + esc(r.person) + (r.title ? ' ' + esc(r.title) : '') + '</dd>' +
            '<dt>연락처</dt><dd><a href="tel:' + esc(r.phone.replace(/[^0-9+]/g, '')) + '">' + esc(r.phone) + '</a></dd>' +
            (r.email ? '<dt>이메일</dt><dd>' + esc(r.email) + '</dd>' : '') +
            '<dt>용도</dt><dd>' + esc(r.useType) + '</dd>' +
            (r.scale ? '<dt>규모</dt><dd>' + esc(r.scale) + '</dd>' : '') +
            '<dt>희망</dt><dd>' + methodText(r.method) + ' · ' + r.qty + '대</dd>' +
          '</dl>' +
          (r.message ? '<div class="msg">' + esc(r.message) + '</div>' : '') +
        '</div>' +

        '<div class="d-sec"><h4>진행 상태</h4><div class="status-row">' + statusBtns + '</div></div>' +

        '<div class="d-sec"><h4>메모 <span class="mini-note" id="memoState" style="margin:0"></span></h4>' +
          '<textarea id="memo" placeholder="상담 내용, 방문 일정, 특이사항">' + esc(r.memo || '') + '</textarea></div>' +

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
              '<div class="field"><label>비고</label><input type="text" id="qNote" placeholder="예) 설치비 별도, 3월 납품"></div>' +
            '</div>' +
            '<div class="btn-row" style="margin-top:10px"><button class="btn small" id="makeQuote">견적서 발행</button></div>' +
            '<p class="mini-note">금액은 확정 조건(렌탈 월 20만 원 / 구매 528만 원, 부가세 포함)으로 자동 계산됩니다.</p>' +
          '</div></details>' +
          (q ? '<div class="link-box"><input type="text" readonly value="' + esc(link('quote', r)) + '">' +
            '<button class="btn small line" data-copy="' + esc(link('quote', r)) + '">링크 복사</button>' +
            '<a class="btn small line" href="' + link('quote', r, true) + '" target="_blank" rel="noopener">인쇄</a></div>' : '') +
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
          '</div></details>' : '') +
          (c ? '<div class="link-box"><input type="text" readonly value="' + esc(link('contract', r)) + '">' +
            '<button class="btn small line" data-copy="' + esc(link('contract', r)) + '">링크 복사</button>' +
            '<a class="btn small line" href="' + link('contract', r, true) + '" target="_blank" rel="noopener">인쇄</a></div>' : '') +
          (c && c.status === 'signed' ? '<p class="mini-note">서명 완료 ' + S.fmtDateTime(c.signedAt) + ' · 서명자 ' + esc(c.signedBy) + '</p>' : '') +
        '</div>' +

        '<div class="d-sec"><h4>기록</h4><div class="tag-line">' +
          (r.history || []).slice().reverse().map(function (h) { return '<span class="tag">' + esc(S.fmtDateTime(h.at)) + ' ' + esc(h.text) + '</span>'; }).join('') +
        '</div></div>' +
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
        '<p class="mini-note" style="margin-top:10px">브라우저를 바꾸거나 캐시를 지우면 자료가 사라집니다. 사전예약·문의는 JSON으로 내려받아 보관하세요.</p>' +
        '<div class="btn-row">' +
          '<button class="btn small line" id="exportJson">JSON 내려받기</button>' +
          '<label class="btn small line" style="cursor:pointer">JSON 가져오기<input type="file" id="importFile" accept="application/json,.json" style="display:none"></label>' +
          '<button class="btn small line" id="resetDemo">샘플로 초기화</button>' +
        '</div>' +
      '</div></details>';
  }

  /* ---------------- 이벤트 ---------------- */
  function bind() {
    root.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.tab = b.getAttribute('data-tab'); render(); });
    });

    /* 사전예약 */
    root.querySelectorAll('[data-rfilter]').forEach(function (b) {
      b.addEventListener('click', function () { state.resFilter = b.getAttribute('data-rfilter'); render(); });
    });
    var rs = $('#rsearch');
    if (rs) rs.addEventListener('input', function () {
      state.resQ = rs.value;
      var pos = rs.selectionStart;
      render();
      var s2 = $('#rsearch');
      if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
    });
    root.querySelectorAll('[data-rid]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.resId = b.getAttribute('data-rid');
        render();
        if (window.innerWidth < 960) {
          var d = root.querySelectorAll('.panel');
          if (d.length) d[d.length - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
    var cur = state.resId ? S.getReservation(state.resId) : null;
    root.querySelectorAll('[data-rstatus]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.setResStatus(cur.id, b.getAttribute('data-rstatus'));
        render();
      });
    });
    var rmemo = $('#rmemo');
    if (rmemo) {
      var rt;
      rmemo.addEventListener('input', function () {
        var box = $('#rmemoState');
        if (box) box.textContent = '저장 중…';
        clearTimeout(rt);
        rt = setTimeout(function () {
          S.setResMemo(cur.id, rmemo.value);
          if (box) box.textContent = '저장됨';
        }, 600);
      });
    }
    var sl = $('#saveLimit');
    if (sl) sl.addEventListener('click', function () {
      S.setBenefitLimit($('#benefitLimit').value);
      sl.textContent = '저장됨';
      render();
    });
    var ti = $('#toInquiry');
    if (ti) ti.addEventListener('click', function () {
      if (!confirm('이 사전예약을 출시 후 정식 문의로 전환할까요?')) return;
      var rec = S.createInquiry({
        company: cur.region + (cur.dong ? ' ' + cur.dong : '') + ' · ' + cur.target,
        person: cur.name,
        title: '',
        phone: cur.phone,
        email: '',
        useType: cur.target,
        scale: '',
        method: 'rental',
        qty: cur.qty,
        message: cur.message || ('사전예약 ' + cur.no + '에서 전환')
      });
      state.tab = 'inq';
      state.id = rec.id;
      state.resId = null;
      render();
    });

    /* 출시 후 문의 */
    root.querySelectorAll('[data-ifilter]').forEach(function (b) {
      b.addEventListener('click', function () { state.filter = b.getAttribute('data-ifilter'); render(); });
    });
    var is = $('#isearch');
    if (is) is.addEventListener('input', function () {
      state.q = is.value;
      var pos = is.selectionStart;
      render();
      var s2 = $('#isearch');
      if (s2) { s2.focus(); try { s2.setSelectionRange(pos, pos); } catch (e) {} }
    });
    root.querySelectorAll('[data-iid]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.id = b.getAttribute('data-iid');
        render();
        if (window.innerWidth < 960) {
          var d = root.querySelectorAll('.panel');
          if (d.length) d[d.length - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    var iq = state.id ? S.get(state.id) : null;
    root.querySelectorAll('[data-status]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.setStatus(iq.id, b.getAttribute('data-status'));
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
          S.setMemo(iq.id, memo.value);
          if (box) box.textContent = '저장됨';
        }, 600);
      });
    }

    var mq = $('#makeQuote');
    if (mq) mq.addEventListener('click', function () {
      S.createQuote(iq.id, {
        method: $('#qMethod').value,
        qty: $('#qQty').value,
        validDays: $('#qValid').value,
        note: $('#qNote').value.trim()
      });
      render();
    });

    var mc = $('#makeContract');
    if (mc) mc.addEventListener('click', function () {
      if (iq.contract && iq.contract.status === 'signed' &&
          !confirm('서명이 완료된 계약서가 있습니다. 새로 발행하면 기존 서명본을 덮어씁니다. 계속할까요?')) return;
      var db = S.load();
      S.createContract(iq.id, {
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
      a.download = 'rodix150_data_' + S.ymd(d) + '.json';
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
          state.id = null; state.resId = null;
          render();
          alert('가져왔습니다.');
        } catch (e) {
          alert('가져오지 못했습니다: ' + e.message);
        }
      };
      reader.readAsText(f);
    });

    var rst = $('#resetDemo');
    if (rst) rst.addEventListener('click', function () {
      if (!confirm('이 브라우저의 사전예약·문의 자료를 모두 지우고 샘플로 되돌립니다. 계속할까요?')) return;
      S.resetDemo();
      state.id = null; state.resId = null; state.filter = 'all'; state.resFilter = 'all'; state.q = ''; state.resQ = '';
      render();
    });
  }

  render();

  var adt = document.getElementById('adminDemoText');
  var af = CFG.form || {};
  var ae = af.entries || {};
  if (adt && af.id && ae.name && ae.phone) {
    adt.innerHTML = '<b>사전예약은 구글 폼으로 접수됩니다.</b> 아래 목록·집계는 이 브라우저에 저장된 자료이고, 전체 접수는 응답 시트가 원본입니다. 로그인 기능은 아직 없습니다.';
  }
})();
