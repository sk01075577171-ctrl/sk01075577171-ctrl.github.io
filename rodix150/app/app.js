/* 로딕스 렌탈 — 고객 화면 (문의 → 견적 확인 → 계약서 서명) */
(function () {
  'use strict';

  var S = window.RodixStore;
  var P = S.PRODUCT;
  var brandUrl = 'http://www.wellcoprobotics.com/';
  var view = document.getElementById('view');

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function setTitle(t) { document.title = t ? t + ' | 로딕스 렌탈' : '로딕스 렌탈 | 웰캅로보틱스'; }

  function notFound(msg) {
    view.innerHTML = '<div class="wrap"><div class="done-hero">' +
      '<h2>문서를 찾을 수 없습니다</h2>' +
      '<p class="muted" style="color:#5d7285">' + esc(msg || '링크가 만료되었거나 이 브라우저에 자료가 없습니다. 담당자(1661-4112)에게 다시 링크를 요청해 주세요.') + '</p>' +
      '<p><a class="btn ghost" href="index.html">처음으로</a></p>' +
      '</div></div>';
  }

  /* ---------------- 랜딩 ---------------- */
  function renderLanding() {
    setTitle('RODIX 150 렌탈 문의·견적·계약');
    view.innerHTML =
      '<div class="hero"><div class="wrap"><div class="hero-grid">' +
        '<div class="hero-copy">' +
        '<span class="kicker">웰캅로보틱스 · RODIX 150 렌탈</span>' +
        '<h1><span class="en">RODIX 150</span>보도·도로 낙엽 청소,<br>3년 렌탈로 시작하세요</h1>' +
        '<p class="lead">낙엽·담배꽁초·전단지를 걸으며 빨아들이는 <b>보행식 진공 흡입 청소기</b>입니다.<br>' +
        '문의부터 견적, 계약서 서명까지 이 화면에서 한 번에 진행합니다.</p>' +
        '<div class="hero-facts">' +
          '<div><b>150 L</b><span>수거함</span></div>' +
          '<div><b>73 kg</b><span>1인 이동</span></div>' +
          '<div><b>3.5 시간</b><span>1회 충전 작업</span></div>' +
        '</div>' +
        '<div class="btn-row" style="margin-top:16px">' +
          '<a class="btn" href="#inquiry" data-scroll="inquiry">렌탈 문의하기</a>' +
          '<a class="btn ghost" href="' + brandUrl + '" target="_blank" rel="noopener">웰캅로보틱스 전체 제품 보기</a>' +
        '</div>' +
        '<p style="font-size:12.5px;color:#5d7285;margin-top:10px">모델·사양은 <a href="https://sk01075577171-ctrl.github.io/rodix150/" target="_blank" rel="noopener">RODIX 150 제품 안내</a>에서 자세히 볼 수 있습니다.</p>' +
        '</div>' +
        '<div class="hero-shot"><img src="https://sk01075577171-ctrl.github.io/rodix150/assets/rodix150-hero.png" alt="RODIX 150 보행식 진공 흡입 청소기" loading="eager"></div>' +
        '</div></div></div>' +

      '<section class="section alt" id="pricing"><div class="wrap">' +
        '<h2>요금</h2>' +
        '<p class="sub">고객이 보는 금액은 아래 두 가지입니다. 모두 부가세 포함 금액입니다.</p>' +
        '<div class="price-grid">' +
          '<div class="price-card featured">' +
            '<span class="flag">기본 · 렌탈</span>' +
            '<h3>36개월 렌탈</h3>' +
            '<div class="amount">월 ' + S.won(P.rental.monthly).replace('원', '') + '<small>원</small></div>' +
            '<p class="cond">36개월 · 월 렌탈료 (부가세 포함)<br>3년 총 ' + S.won(P.rental.monthly * 36) + '</p>' +
            '<ul>' +
              '<li>초기 구매 부담 없이 월 단위로 사용</li>' +
              '<li>계약 종료 시 기기 회수·교체 상담</li>' +
              '<li>설치 장소·대수에 맞춰 견적</li>' +
            '</ul>' +
            '<a class="btn wide" href="#inquiry" data-scroll="inquiry" data-method="rental">렌탈로 문의하기</a>' +
          '</div>' +
          '<div class="price-card">' +
            '<h3>일시불 구매</h3>' +
            '<div class="amount">' + S.won(P.purchase.price).replace('원', '') + '<small>원</small></div>' +
            '<p class="cond">1대 기준 (부가세 포함)<br>예산 편성이 가능한 기관·기업용</p>' +
            '<ul>' +
              '<li>구매 후 기기 소유</li>' +
              '<li>나라장터 물품식별번호 ' + P.naraId + '</li>' +
              '<li>대수·납품 조건에 맞춰 견적</li>' +
            '</ul>' +
            '<a class="btn wide line" href="#inquiry" data-scroll="inquiry" data-method="purchase">구매로 문의하기</a>' +
          '</div>' +
        '</div>' +
        '<p class="mini-note" style="margin-top:12px">설치·배송비, 무상 A/S 범위, 배터리 교체 조건, 중도해지 기준은 상담 시 확정해 계약서에 적습니다.</p>' +
      '</div></section>' +

      '<section class="section"><div class="wrap">' +
        '<h2>진행 순서</h2>' +
        '<p class="sub">문의 한 건이 계약서 서명까지 이어집니다.</p>' +
        '<div class="steps">' +
          '<div class="step"><b>문의 접수</b><span>현장 규모와 희망 방식을 남겨 주세요.</span></div>' +
          '<div class="step"><b>상담·현장 확인</b><span>담당자가 연락해 시연 일정을 잡습니다.</span></div>' +
          '<div class="step"><b>견적 확인</b><span>링크로 견적서를 확인합니다.</span></div>' +
          '<div class="step"><b>계약·서명</b><span>계약서를 읽고 손가락으로 서명합니다.</span></div>' +
        '</div>' +
      '</div></section>' +

      '<section class="section alt" id="inquiry"><div class="wrap">' +
        '<h2>렌탈·구매 문의</h2>' +
        '<p class="sub">아래 내용을 남겨 주시면 담당자가 확인 후 연락드립니다.</p>' +
        '<form class="form-card" id="inqForm" novalidate>' +
          '<div class="form-grid">' +
            '<div class="field full"><label for="company">회사·건물명 <span class="req">*</span></label>' +
              '<input type="text" id="company" name="company" autocomplete="organization" placeholder="예) ○○아파트 관리사무소" required></div>' +
            '<div class="field"><label for="person">담당자 성함 <span class="req">*</span></label>' +
              '<input type="text" id="person" name="person" autocomplete="name" placeholder="예) 홍길동" required></div>' +
            '<div class="field"><label for="title">직위</label>' +
              '<input type="text" id="title" name="title" placeholder="예) 시설팀장"></div>' +
            '<div class="field"><label for="phone">연락처 <span class="req">*</span></label>' +
              '<input type="tel" id="phone" name="phone" inputmode="tel" autocomplete="tel" placeholder="010-0000-0000" required></div>' +
            '<div class="field"><label for="email">이메일</label>' +
              '<input type="email" id="email" name="email" autocomplete="email" placeholder="견적서를 메일로도 받으시려면"></div>' +
            '<div class="field"><label for="useType">건물 용도 <span class="req">*</span></label>' +
              '<select id="useType" name="useType" required>' +
                '<option value="">선택해 주세요</option>' +
                S.USE_TYPES.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') +
              '</select></div>' +
            '<div class="field"><label for="scale">규모·작업 구역</label>' +
              '<input type="text" id="scale" name="scale" placeholder="예) 12개 동 / 보도 1.2km"></div>' +
            '<div class="field"><label for="method">희망 방식 <span class="req">*</span></label>' +
              '<select id="method" name="method" required>' +
                '<option value="rental">렌탈 — 36개월 · 월 200,000원</option>' +
                '<option value="purchase">구매 — 5,280,000원 (일시불)</option>' +
                '<option value="undecided">상담 후 결정</option>' +
              '</select></div>' +
            '<div class="field"><label for="qty">희망 대수 <span class="req">*</span></label>' +
              '<select id="qty" name="qty" required>' +
                [1,2,3,4,5,6,8,10].map(function (n) { return '<option value="' + n + '">' + n + '대</option>'; }).join('') +
              '</select></div>' +
            '<div class="field full"><label for="message">문의 내용</label>' +
              '<textarea id="message" name="message" placeholder="작업 구역, 현재 청소 인원·방식, 도입 시기, 궁금한 점을 적어 주세요."></textarea></div>' +
            '<div class="field full">' +
              '<div class="consent-box"><b>개인정보 수집·이용 안내</b><br>' +
              '수집 항목: 회사·건물명, 담당자 성함·직위, 연락처, 이메일, 건물 용도·규모, 문의 내용<br>' +
              '이용 목적: 상담, 견적서·계약서 발송, 계약 이행<br>' +
              '보유 기간: 상담 종료 후 1년 (계약 체결 시 계약 관련 법정 보존 기간)<br>' +
              '동의를 거부할 수 있으며, 이 경우 문의 접수가 어렵습니다.</div>' +
              '<label class="check" style="margin-top:9px"><input type="checkbox" id="consent" name="consent">' +
              '<span>위 개인정보 수집·이용에 동의합니다. <span class="req">*</span></span></label>' +
            '</div>' +
          '</div>' +
          '<div class="err" id="formErr"></div>' +
          '<div style="margin-top:14px"><button type="submit" class="btn wide">문의 접수하기</button></div>' +
          '<p class="mini-note" style="text-align:center">접수 후 담당자가 영업일 기준 1일 안에 연락드립니다. 급한 문의는 1661-4112 (3번 로보틱스).</p>' +
        '</form>' +
      '</div></section>';

    var form = $('#inqForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#formErr');
      var fd = new FormData(form);
      var company = (fd.get('company') || '').trim();
      var person = (fd.get('person') || '').trim();
      var phone = (fd.get('phone') || '').trim();
      var useType = fd.get('useType');
      var method = fd.get('method');
      var qty = parseInt(fd.get('qty'), 10) || 1;
      var consent = fd.get('consent');

      var problems = [];
      if (!company) problems.push('회사·건물명');
      if (!person) problems.push('담당자 성함');
      if (!phone || phone.replace(/[^0-9]/g, '').length < 9) problems.push('연락처');
      if (!useType) problems.push('건물 용도');
      if (!consent) problems.push('개인정보 수집·이용 동의');
      if (problems.length) {
        err.textContent = '확인이 필요합니다: ' + problems.join(', ');
        err.className = 'err show';
        err.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      var rec = S.createInquiry({
        company: company,
        person: person,
        title: (fd.get('title') || '').trim(),
        phone: phone,
        email: (fd.get('email') || '').trim(),
        useType: useType,
        scale: (fd.get('scale') || '').trim(),
        method: method === 'purchase' ? 'purchase' : (method === 'undecided' ? 'undecided' : 'rental'),
        qty: qty,
        message: (fd.get('message') || '').trim()
      });
      location.hash = '#/done/' + rec.id + '/' + rec.token;
      window.scrollTo(0, 0);
    });

    $$('[data-scroll]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var id = a.getAttribute('data-scroll');
        var m = a.getAttribute('data-method');
        if (m) { var sel = $('#method'); if (sel) sel.value = m; }
        var el = document.getElementById(id);
        if (el) {
          window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 58, behavior: 'smooth' });
        }
        if (history.replaceState) history.replaceState(null, '', '#/');
      });
    });
  }

  /* ---------------- 접수 완료 ---------------- */
  function renderDone(rec) {
    setTitle('문의 접수 완료');
    var methodText = rec.method === 'purchase' ? '일시불 구매' : (rec.method === 'undecided' ? '상담 후 결정' : '렌탈 36개월');
    view.innerHTML = '<div class="wrap"><div class="done-hero">' +
      '<div class="tick">✓</div>' +
      '<h2>문의가 접수되었습니다</h2>' +
      '<p style="color:#5d7285">담당자가 내용을 확인한 뒤 연락드립니다.</p>' +
      '<div class="receipt">접수번호 ' + esc(rec.no) + '</div>' +
      '<dl class="kv" style="max-width:420px;margin:14px auto 0;text-align:left">' +
        '<dt>회사·건물</dt><dd>' + esc(rec.company) + '</dd>' +
        '<dt>담당자</dt><dd>' + esc(rec.person) + (rec.title ? ' ' + esc(rec.title) : '') + '</dd>' +
        '<dt>희망 방식</dt><dd>' + esc(methodText) + ' · ' + rec.qty + '대</dd>' +
        '<dt>접수 일시</dt><dd>' + S.fmtDateTime(rec.createdAt) + '</dd>' +
      '</dl>' +
      '<div style="max-width:460px;margin:16px auto 0"><div class="notice">' +
        '이 화면은 <b>체험용 데모</b>입니다. 지금 입력한 내용은 이 브라우저에만 저장되며 실제 담당자에게 전달되지 않습니다. ' +
        '관리자 화면에서 견적서와 계약서를 만들어 흐름을 확인할 수 있습니다.' +
      '</div></div>' +
      '<div class="btn-row" style="justify-content:center;margin-top:16px">' +
        '<a class="btn ghost" href="admin.html">관리자 화면에서 이어 보기</a>' +
        '<a class="btn line" href="index.html">처음으로</a>' +
      '</div>' +
      '<p class="mini-note" style="margin-top:12px">견적서가 발행되면 문자·이메일로 확인 링크를 보내드립니다.</p>' +
      '</div></div>';
  }

  /* ---------------- 견적서 ---------------- */
  function docHead(title, docNo, date, valid, receiver) {
    return '<div class="doc-head">' +
      '<div><h1>' + esc(title) + '</h1><div style="font-size:11.5px;color:#5d7285">RODIX 150 · 보행식 진공 흡입 청소기</div></div>' +
      '<div class="issuer"><b>피제이컴퍼니</b><br>대표 박재필<br>경상남도 양산시 물금읍 증산역로 162, 304호<br>1661-4112 · well4112@naver.com</div>' +
      '</div>' +
      '<dl class="doc-meta">' +
        '<div><dt>문서번호</dt><dd>' + esc(docNo) + '</dd></div>' +
        '<div><dt>발행일</dt><dd>' + esc(date) + '</dd></div>' +
        '<div><dt>수신</dt><dd>' + esc(receiver) + '</dd></div>' +
        '<div><dt>유효기간</dt><dd>' + esc(valid) + '</dd></div>' +
      '</dl>';
  }

  function renderQuote(rec, print) {
    if (!rec.quote) {
      setTitle('견적서');
      view.innerHTML = '<div class="wrap"><div class="done-hero">' +
        '<h2>견적서가 아직 발행되지 않았습니다</h2>' +
        '<p style="color:#5d7285">담당자가 상담 후 견적서를 보내드립니다. 문의번호 ' + esc(rec.no) + '</p>' +
        '<p><a class="btn ghost" href="index.html">처음으로</a></p></div></div>';
      return;
    }
    var q = rec.quote;
    setTitle('견적서 ' + q.no);
    var isRental = q.method === 'rental';
    var created = new Date(q.createdAt);
    var validUntil = new Date(created.getTime() + (q.validDays || 14) * 86400000);
    var validText = S.ymd(validUntil).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3') + '까지';
    var monthlyTotal = isRental ? q.unitPrice * q.qty : 0;

    var rows = '';
    if (isRental) {
      rows =
        '<tr><td>RODIX 150 렌탈</td><td>보행식 진공 흡입 청소기<br>150L · 73kg · LFP 배터리 3.5시간</td>' +
        '<td class="num">' + q.qty + '대</td><td class="num">' + S.won(q.unitPrice) + '<br><span style="font-size:10.5px;color:#5d7285">월 렌탈료</span></td>' +
        '<td class="num">' + S.won(monthlyTotal) + '<br><span style="font-size:10.5px;color:#5d7285">월 합계</span></td></tr>' +
        '<tr><td>렌탈 기간</td><td>36개월 (납품일로부터)</td><td class="num">36</td><td class="num">—</td><td class="num">—</td></tr>';
    } else {
      rows =
        '<tr><td>RODIX 150</td><td>보행식 진공 흡입 청소기<br>150L · 73kg · LFP 배터리 3.5시간<br>나라장터 물품식별번호 ' + P.naraId + '</td>' +
        '<td class="num">' + q.qty + '대</td><td class="num">' + S.won(q.unitPrice) + '</td>' +
        '<td class="num">' + S.won(q.unitPrice * q.qty) + '</td></tr>';
    }

    var sumRow = isRental
      ? '<tr class="total-row"><td colspan="4">월 렌탈료 합계 (부가세 포함)</td><td class="num">' + S.won(monthlyTotal) + '</td></tr>' +
        '<tr class="total-row"><td colspan="4">계약 총액 (' + q.months + '개월, 부가세 포함)</td><td class="num">' + S.won(q.total) + '</td></tr>'
      : '<tr class="total-row"><td colspan="4">합계 (부가세 포함)</td><td class="num">' + S.won(q.total) + '</td></tr>';

    var terms = isRental
      ? ['렌탈료는 부가세 포함 금액이며, 세금계산서는 월 렌탈료 기준으로 발행합니다.',
         '렌탈료 납입일, 보증금, 설치·배송비는 계약 시 확정합니다.',
         '계약기간 중 유지보수·A/S 범위와 배터리 교체 조건은 계약서에 명시합니다.',
         '견적 유효기간 이후에는 가격이 변경될 수 있습니다.']
      : ['금액은 부가세 포함 금액입니다.',
         '납품·설치 일정과 대금 지급 조건은 계약 시 확정합니다.',
         '보증은 구매일로부터 1년(주요 부품·배터리), 소모품과 사용자 과실은 제외합니다.',
         '견적 유효기간 이후에는 가격이 변경될 수 있습니다.'];

    view.innerHTML = '<div class="wrap">' +
      '<div class="doc-toolbar no-print">' +
        '<a class="btn small line" href="index.html">처음으로</a>' +
        (rec.contract ? '<a class="btn small" href="#/contract/' + rec.id + '/' + rec.token + '">계약서 확인·서명</a>'
                      : '<span class="chip quote">상담 후 계약서가 발송됩니다</span>') +
        '<button class="btn small ghost" id="printBtn">인쇄 · PDF 저장</button>' +
      '</div>' +
      '<div class="doc" id="docBody">' +
        docHead('견 적 서', q.no, S.ymd(new Date(q.createdAt)).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'), validText, rec.company + ' ' + rec.person + (rec.title ? ' ' + rec.title : '')) +
        '<h2>견적 내역</h2>' +
        '<div class="table-scroll"><table>' +
          '<thead><tr><th>품명</th><th>규격 · 조건</th><th class="num">수량</th><th class="num">단가</th><th class="num">금액</th></tr></thead>' +
          '<tbody>' + rows + sumRow + '</tbody>' +
        '</table></div>' +
        '<h2>거래 조건</h2>' +
        '<div class="clause"><ol>' + terms.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
        (q.note ? '<p style="margin-top:6px">비고: ' + esc(q.note) + '</p>' : '') + '</div>' +
        '<h2>문의·계약</h2>' +
        '<div class="party">' +
          '<div><b>공급자</b>피제이컴퍼니<br>대표 박재필<br>1661-4112 (3번 로보틱스)<br>well4112@naver.com</div>' +
          '<div><b>수신</b>' + esc(rec.company) + '<br>' + esc(rec.person) + (rec.title ? ' ' + esc(rec.title) : '') + '<br>' + esc(rec.phone) + (rec.email ? '<br>' + esc(rec.email) : '') + '</div>' +
        '</div>' +
        '<p class="fine" style="margin-top:12px">본 견적서는 상담을 위한 자료이며, 계약은 계약서 서명으로 성립합니다. 웰캅로보틱스 제품 문의 1661-4112.</p>' +
      '</div>' +
      '<div class="doc-toolbar no-print"><button class="btn ghost" id="printBtn2">인쇄 · PDF 저장</button></div>' +
    '</div>';

    $('#printBtn').addEventListener('click', function () { window.print(); });
    $('#printBtn2').addEventListener('click', function () { window.print(); });
    if (print) setTimeout(function () { window.print(); }, 400);
  }

  /* ---------------- 계약서 ---------------- */
  function contractClauses(rec) {
    var c = rec.contract;
    var q = c.quote;
    var t = c.terms;
    var isRental = q.method === 'rental';
    var list = [];
    list.push('임대인(이하 "갑")은 ' + P.fullName + ' ' + q.qty + '대를 임차인(이하 "을")에게 ' +
      (isRental ? '렌탈하고, "을"은 이를 사용한다.' : '판매하고, "을"은 대금을 지급한다.'));
    list.push('설치 장소: ' + (c.site || '(계약 시 기재)'));
    list.push('계약 기간: ' + (isRental ? q.months + '개월, 목적물 인도일로부터' : '해당 없음(일시불 구매)'));
    if (isRental) {
      list.push('렌탈료: 월 ' + S.won(q.unitPrice * q.qty) + '(부가세 포함). 납입 방법: ' + t.payDay + '.');
      list.push('보증금: ' + t.deposit + '.');
    } else {
      list.push('대금: ' + S.won(q.total) + '(부가세 포함). 지급 시기와 방법은 별도 협의한다.');
    }
    list.push('설치·배송: ' + t.install + '.');
    list.push('유지보수·A/S: ' + t.service + '.');
    list.push('배터리: ' + t.battery + '.');
    if (isRental) {
      list.push('목적물의 소유권은 "갑"에게 있으며, "을"은 선량한 관리자의 주의로 사용하고 "갑"의 동의 없이 처분·전대·담보 제공을 하지 않는다.');
      list.push('계약 종료 시 "을"은 목적물을 "갑"에게 반환한다. 통상 사용으로 생긴 마모는 제외한다.');
      list.push('중도해지: ' + t.earlyExit + '.');
    }
    list.push('"을"의 고의 또는 과실, 설명서를 벗어난 사용으로 발생한 손해는 "을"이 부담한다.');
    list.push('개인정보: "갑"은 계약 이행 목적으로만 "을"의 담당자 정보를 이용하고, 계약 종료 후 관련 법령이 정한 기간 동안 보관한다.');
    list.push('전자계약: 양 당사자는 본 계약을 전자문서로 체결하며 전자서명에 동의한다. "을"의 서명이 완료된 시점에 효력이 발생한다.');
    list.push('본 계약에 없는 사항은 관계 법령과 상관례에 따르며, 분쟁은 민사소송법이 정한 관할법원에 제기한다.');
    if (t.extra) list.push('기타: ' + t.extra);
    return list;
  }

  function renderContract(rec, print) {
    setTitle('계약서 ' + (rec.contract ? rec.contract.no : ''));
    if (!rec.contract) {
      view.innerHTML = '<div class="wrap"><div class="done-hero">' +
        '<h2>계약서가 아직 발행되지 않았습니다</h2>' +
        '<p style="color:#5d7285">상담 후 계약 조건이 확정되면 계약서 링크를 보내드립니다.</p>' +
        '<p><a class="btn ghost" href="index.html">처음으로</a></p></div></div>';
      return;
    }
    var c = rec.contract;
    var q = c.quote;
    var signed = c.status === 'signed';
    var clauses = contractClauses(rec);
    var issueDate = S.ymd(new Date(c.createdAt)).replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');

    var signBlock = '<div class="sign-area">' +
      '<div class="sign-box"><span class="lbl">임대인 (갑)</span><span class="name">피제이컴퍼니 대표 박재필</span>' +
        '<div style="margin-top:26px;border-top:1px solid #c9d6e2;padding-top:4px;font-size:11px;color:#5d7285">서명 · 직인</div></div>' +
      '<div class="sign-box"><span class="lbl">임차인 (을)</span><span class="name">' + esc(c.signerName || rec.person) + (c.signerTitle ? ' ' + esc(c.signerTitle) : '') + '</span>' +
        (signed && c.signature ? '<img src="' + c.signature + '" alt="서명">' : '<div style="margin-top:26px;border-top:1px solid #c9d6e2;padding-top:4px;font-size:11px;color:#5d7285">서명</div>') +
      '</div>' +
    '</div>';

    view.innerHTML = '<div class="wrap">' +
      '<div class="doc-toolbar no-print">' +
        '<a class="btn small line" href="#/quote/' + rec.id + '/' + rec.token + '">견적서 보기</a>' +
        '<button class="btn small ghost" id="printBtn">인쇄 · PDF 저장</button>' +
        (signed ? '<span class="chip signed">서명 완료</span>' : '<span class="chip contract">서명 대기</span>') +
      '</div>' +
      '<div class="doc" id="docBody">' +
        docHead('계 약 서', c.no, issueDate, '서명 완료 시', rec.company + ' ' + rec.person + (rec.title ? ' ' + rec.title : '')) +
        '<h2>계약 당사자</h2>' +
        '<div class="party">' +
          '<div><b>임대인 (갑)</b>피제이컴퍼니<br>대표 박재필<br>경상남도 양산시 물금읍 증산역로 162, 304호<br>1661-4112</div>' +
          '<div><b>임차인 (을)</b>' + esc(rec.company) + '<br>' + esc(rec.person) + (rec.title ? ' ' + esc(rec.title) : '') + '<br>' + esc(rec.phone) + (rec.email ? '<br>' + esc(rec.email) : '') + '</div>' +
        '</div>' +
        '<h2>목적물</h2>' +
        '<div class="table-scroll"><table><tbody>' +
          '<tr><th style="width:28%">품명</th><td>' + P.fullName + ' · ' + q.qty + '대</td></tr>' +
          '<tr><th>제조사</th><td>' + P.maker + '</td></tr>' +
          '<tr><th>사양</th><td>' + P.spec + '</td></tr>' +
          '<tr><th>설치 장소</th><td>' + esc(c.site || '(계약 시 기재)') + '</td></tr>' +
          '<tr><th>' + (q.method === 'rental' ? '렌탈료' : '대금') + '</th><td><b>' +
            (q.method === 'rental' ? '월 ' + S.won(q.unitPrice * q.qty) + ' (부가세 포함) / ' + q.months + '개월' : S.won(q.total) + ' (부가세 포함)') +
          '</b></td></tr>' +
        '</tbody></table></div>' +
        '<h2>계약 조항</h2>' +
        '<div class="clause"><ol>' + clauses.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>' +
        (c.special ? '<h2>특약</h2><div class="clause">' + esc(c.special) + '</div>' : '') +
        '<div class="sign-section">' +
        '<h2>서명</h2>' +
        signBlock +
        '<p class="fine" style="margin-top:10px">문서 확인값 ' + esc(c.docHash || '-') + (signed ? ' · 서명 ' + S.fmtDateTime(c.signedAt) : '') + '</p>' +
        '</div>' +
      '</div>' +

      (signed
        ? '<div class="doc-toolbar no-print"><span class="chip signed">서명이 완료된 계약서입니다</span><button class="btn ghost" id="printBtn2">인쇄 · PDF 저장</button></div>'
        : '<form class="form-card no-print" id="signForm" style="max-width:820px;margin:0 auto 40px">' +
            '<h2 style="margin:0 0 4px;font-size:18px">계약서 서명</h2>' +
            '<p class="sub" style="font-size:13.5px;color:#5d7285;margin:0 0 14px">위 계약서를 모두 읽은 뒤 서명해 주세요.</p>' +
            '<div class="two">' +
              '<div class="field"><label for="signerName">서명자 성함 <span class="req">*</span></label>' +
                '<input type="text" id="signerName" value="' + esc(c.signerName || rec.person) + '" autocomplete="name"></div>' +
              '<div class="field"><label for="signerTitle">직위</label>' +
                '<input type="text" id="signerTitle" value="' + esc(c.signerTitle || rec.title || '') + '"></div>' +
            '</div>' +
            '<div class="field" style="margin-top:12px"><label>손가락 또는 마우스로 서명해 주세요 <span class="req">*</span></label>' +
              '<div class="sign-pad-wrap" id="padWrap">' +
                '<canvas id="signPad" aria-label="서명 입력란"></canvas>' +
                '<div class="sign-hint">여기에 서명</div>' +
              '</div>' +
              '<div class="sign-tools"><span class="meta" id="padState">아직 서명하지 않았습니다</span>' +
                '<button type="button" class="btn small line" id="clearPad">다시 쓰기</button></div>' +
            '</div>' +
            '<label class="check" style="margin-top:12px"><input type="checkbox" id="agreeRead"><span>계약서의 내용을 모두 읽고 확인했습니다. <span class="req">*</span></span></label>' +
            '<label class="check" style="margin-top:8px"><input type="checkbox" id="agreeSign"><span>전자서명으로 계약을 체결하는 데 동의합니다. <span class="req">*</span></span></label>' +
            '<label class="check" style="margin-top:8px"><input type="checkbox" id="agreePrivacy"><span>계약 이행을 위한 개인정보 수집·이용에 동의합니다. <span class="req">*</span></span></label>' +
            '<div class="notice info" style="margin-top:12px">서명하면 서명 이미지와 서명 시각, 계약서 확인값이 이 계약서에 기록됩니다.</div>' +
            '<div class="err" id="signErr"></div>' +
            '<div style="margin-top:14px"><button type="submit" class="btn wide">서명하고 계약 완료</button></div>' +
          '</form>')
      +
    '</div>';

    $('#printBtn').addEventListener('click', function () { window.print(); });
    if ($('#printBtn2')) $('#printBtn2').addEventListener('click', function () { window.print(); });
    if (print) setTimeout(function () { window.print(); }, 400);

    if (!signed) initSignForm(rec);
  }

  function initSignForm(rec) {
    var canvas = $('#signPad');
    var wrap = $('#padWrap');
    var state = $('#padState');
    var ctx = canvas.getContext('2d');
    var hasInk = false;
    var drawing = false;
    var last = null;

    function sizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      var prev = null;
      if (hasInk) { try { prev = canvas.toDataURL('image/png'); } catch (e) { prev = null; } }
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#15283a';
      if (prev) {
        var img = new Image();
        img.onload = function () { ctx.drawImage(img, 0, 0, rect.width, rect.height); };
        img.src = prev;
      }
    }
    sizeCanvas();

    function pos(e) {
      var rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function down(e) {
      e.preventDefault();
      drawing = true;
      if (canvas.setPointerCapture && e.pointerId !== undefined) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      }
      last = pos(e);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(last.x + 0.1, last.y + 0.1);
      ctx.stroke();
      markInk();
    }
    function move(e) {
      if (!drawing) return;
      e.preventDefault();
      var p = pos(e);
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    }
    function up() { drawing = false; last = null; }

    function markInk() {
      if (!hasInk) {
        hasInk = true;
        wrap.classList.add('dirty');
        state.textContent = '서명이 입력되었습니다';
      }
    }

    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', up);

    $('#clearPad').addEventListener('click', function () {
      var rect = canvas.getBoundingClientRect();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, rect.width, rect.height);
      hasInk = false;
      wrap.classList.remove('dirty');
      state.textContent = '아직 서명하지 않았습니다';
    });

    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(sizeCanvas, 150);
    });

    $('#signForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#signErr');
      var problems = [];
      var name = ($('#signerName').value || '').trim();
      if (!name) problems.push('서명자 성함');
      if (!hasInk) problems.push('서명');
      if (!$('#agreeRead').checked) problems.push('계약서 확인');
      if (!$('#agreeSign').checked) problems.push('전자서명 동의');
      if (!$('#agreePrivacy').checked) problems.push('개인정보 동의');
      if (problems.length) {
        err.textContent = '확인이 필요합니다: ' + problems.join(', ');
        err.className = 'err show';
        return;
      }
      var dataUrl = canvas.toDataURL('image/png');
      S.signContract(rec.id, {
        name: name,
        title: ($('#signerTitle').value || '').trim(),
        signature: dataUrl
      });
      location.hash = '#/signed/' + rec.id + '/' + rec.token;
      window.scrollTo(0, 0);
    });
  }

  /* ---------------- 서명 완료 ---------------- */
  function renderSigned(rec) {
    setTitle('계약 완료');
    var c = rec.contract;
    if (!c || c.status !== 'signed') { notFound('서명된 계약서가 없습니다.'); return; }
    view.innerHTML = '<div class="wrap"><div class="done-hero">' +
      '<div class="tick">✓</div>' +
      '<h2>계약서 서명이 완료되었습니다</h2>' +
      '<p style="color:#5d7285">계약이 체결되었습니다. 담당자가 확인 후 납품 일정을 안내드립니다.</p>' +
      '<div class="receipt">계약번호 ' + esc(c.no) + '</div>' +
      '<dl class="kv" style="max-width:480px;margin:14px auto 0;text-align:left">' +
        '<dt>계약자</dt><dd>' + esc(c.signedBy || c.signerName) + (c.signerTitle ? ' ' + esc(c.signerTitle) : '') + '</dd>' +
        '<dt>회사·건물</dt><dd>' + esc(rec.company) + '</dd>' +
        '<dt>조건</dt><dd>' + (c.quote.method === 'rental' ? '렌탈 36개월 · 월 ' + S.won(c.quote.unitPrice * c.quote.qty) : '구매 ' + S.won(c.quote.total)) + ' (부가세 포함)</dd>' +
        '<dt>계약번호</dt><dd>' + esc(c.no) + '</dd>' +
        '<dt>서명 일시</dt><dd>' + S.fmtDateTime(c.signedAt) + '</dd>' +
        '<dt>확인값</dt><dd style="font-size:12px">' + esc(c.docHash) + '</dd>' +
      '</dl>' +
      '<div class="signed-preview" style="max-width:340px;margin:16px auto 0">' +
        '<div style="font-size:11.5px;color:#5d7285;margin-bottom:4px">서명</div>' +
        '<img src="' + c.signature + '" alt="서명 이미지">' +
      '</div>' +
      '<div class="btn-row" style="justify-content:center;margin-top:18px">' +
        '<a class="btn ghost" href="#/contract/' + rec.id + '/' + rec.token + '">계약서 보기·인쇄</a>' +
        '<a class="btn line" href="index.html">처음으로</a>' +
      '</div>' +
      '<p class="mini-note" style="margin-top:12px">이 화면은 체험용입니다. 실제 운영에서는 서명본이 담당자에게 전달되고, 본인확인 기록과 함께 보관됩니다.</p>' +
      '</div></div>';
  }

  /* ---------------- 라우터 ---------------- */
  function router() {
    var h = location.hash || '';
    if (!h || h === '#') { renderLanding(); return; }
    if (h.charAt(0) !== '#') return;
    if (h.indexOf('#/') !== 0) {
      /* 구역 이동용 앵커(#inquiry 등)는 화면을 다시 그리지 않는다 */
      return;
    }
    var parts = h.slice(2).split('/').filter(Boolean);
    var route = parts[0] || '';
    var id = parts[1] || '';
    var tok = parts[2] || '';
    var print = parts.indexOf('print') > -1;

    if (!route) { renderLanding(); return; }

    if (route === 'done') {
      var r1 = S.get(id);
      if (!r1 || r1.token !== tok) return notFound();
      renderDone(r1);
      return;
    }
    if (route === 'quote') {
      var r2 = S.get(id);
      if (!r2 || r2.token !== tok) return notFound();
      renderQuote(r2, print);
      return;
    }
    if (route === 'contract') {
      var r3 = S.get(id);
      if (!r3 || r3.token !== tok) return notFound();
      renderContract(r3, print);
      return;
    }
    if (route === 'signed') {
      var r4 = S.get(id);
      if (!r4 || r4.token !== tok) return notFound();
      renderSigned(r4);
      return;
    }
    renderLanding();
  }

  window.addEventListener('hashchange', router);
  router();

  var x = document.getElementById('demoClose');
  if (x) x.addEventListener('click', function () {
    var b = document.getElementById('demoBar');
    if (b) b.style.display = 'none';
  });
})();
