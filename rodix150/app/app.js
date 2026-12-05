/* 로딕스 렌탈 — 고객 화면 (사전예약 우선 / 출시 후 견적·계약·서명) */
(function () {
  'use strict';

  var S = window.RodixStore;
  var P = S.PRODUCT;
  var CFG = window.RODIX_CONFIG || { form: {} };
  var brandUrl = 'http://www.wellcoprobotics.com/';
  var view = document.getElementById('view');
  var lastSend = { tried: false, ok: false };

  function formReady() {
    var f = CFG.form || {};
    var e = f.entries || {};
    return !!(f.id && e.name && e.phone && e.region && e.target);
  }

  /* 구글 폼으로 접수 전송 (no-cors: 응답 본문은 읽을 수 없다) */
  var TARGET_MAP = {
    '아파트·주거단지': '아파트',
    '학교·교육기관': '학교',
    '공공기관·지자체': '공공기관',
    '상가·상업시설': '상가·공장',
    '공장·물류센터': '상가·공장',
    '기타': '기타'
  };
  function qtyLabel(n) {
    if (n <= 5) return n + '대';
    if (n <= 10) return '6~10대';
    return '10대 이상';
  }
  function postToForm(rec) {
    var f = CFG.form, e = f.entries || {};
    var p = new URLSearchParams();
    function put(k, v) { if (e[k]) p.append('entry.' + e[k], v === null || v === undefined ? '' : String(v)); }
    put('name', rec.name);
    put('phone', rec.phone);
    put('region', rec.region + (rec.dong ? ' ' + rec.dong : ''));
    put('target', TARGET_MAP[rec.target] || '기타');
    put('qty', qtyLabel(parseInt(rec.qty, 10) || 1));
    var msg = rec.message || '';
    if (rec.installPeriod && rec.installPeriod !== '미정') {
      msg = (msg ? msg + '\n\n' : '') + '[설치 희망 시기] ' + rec.installPeriod;
    }
    put('message', msg);
    put('consent', f.consentValue || '동의합니다');
    if (rec.benefitOptIn) put('messageOptIn', f.consentValue || '동의합니다');
    put('source', rec.source || '');

    var url = 'https://docs.google.com/forms/d/e/' + encodeURIComponent(f.id) + '/formResponse';
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 9000);
    return fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: p.toString(),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function () {
      clearTimeout(to);
      return true;
    }).catch(function () {
      clearTimeout(to);
      return false;
    });
  }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function setTitle(t) { document.title = t ? t + ' | 로딕스 렌탈' : '로딕스 렌탈 | 웰캅로보틱스'; }

  function sourceInfo() {
    try {
      var p = new URLSearchParams(location.search);
      var src = p.get('utm_source') || p.get('ref') || '';
      var med = p.get('utm_medium') || '';
      var camp = p.get('utm_campaign') || '';
      return [src, med, camp].filter(Boolean).join(' / ');
    } catch (e) { return ''; }
  }

  function notFound(msg) {
    view.innerHTML = '<div class="wrap"><div class="done-hero">' +
      '<h2>문서를 찾을 수 없습니다</h2>' +
      '<p style="color:#5d7285">' + esc(msg || '링크가 만료되었거나 이 브라우저에 자료가 없습니다. 담당자(1661-4112)에게 다시 링크를 요청해 주세요.') + '</p>' +
      '<p><a class="btn ghost" href="index.html">처음으로</a></p>' +
      '</div></div>';
  }

  /* ---------------- 랜딩 (사전예약) ---------------- */
  function renderLanding() {
    setTitle('RODIX 150 사전예약');
    view.innerHTML =
      '<div class="hero"><div class="wrap"><div class="hero-grid">' +
        '<div class="hero-copy">' +
        '<span class="kicker">' + S.LAUNCH.label + ' 출시 예정 · 사전예약 접수 중 · 무료</span>' +
        '<h1><span class="en">RODIX 150</span>보도·도로 낙엽 청소,<br>사전예약으로 준비하세요</h1>' +
        '<p class="lead">낙엽·담배꽁초·전단지를 걸으며 빨아들이는 <b>보행식 진공 흡입 청소기</b>입니다.<br>' +
        '지금은 <b>출시 전 사전예약</b> 단계입니다. 접수는 무료이고, 출시 전 담당자가 순서대로 연락드립니다.</p>' +
        '<div class="hero-facts">' +
          '<div><b>150 L</b><span>수거함</span></div>' +
          '<div><b>73 kg</b><span>1인 이동</span></div>' +
          '<div><b>3.5 시간</b><span>1회 충전 작업</span></div>' +
        '</div>' +
        '<div class="btn-row" style="margin-top:16px">' +
          '<a class="btn" href="#preorder" data-scroll="preorder">사전예약 신청 (무료)</a>' +
          '<a class="btn ghost" href="' + brandUrl + '" target="_blank" rel="noopener">웰캅로보틱스 전체 제품 보기</a>' +
        '</div>' +
        '<p style="font-size:12.5px;color:#5d7285;margin-top:10px">모델·사양은 <a href="https://sk01075577171-ctrl.github.io/rodix150/" target="_blank" rel="noopener">RODIX 150 제품 안내</a>에서 자세히 볼 수 있습니다.</p>' +
        '</div>' +
        '<div class="hero-shot"><img src="https://sk01075577171-ctrl.github.io/rodix150/assets/rodix150-hero.png" alt="RODIX 150 보행식 진공 흡입 청소기"></div>' +
        '</div></div></div>' +

      '<section class="section alt" id="pricing"><div class="wrap">' +
        '<h2>출시 확정가</h2>' +
        '<p class="sub">2026-12-06 대표 확정 조건입니다. 모두 부가세 포함 금액입니다.</p>' +
        '<div class="price-grid">' +
          '<div class="price-card featured">' +
            '<span class="flag">기본 · 렌탈</span>' +
            '<h3>36개월 렌탈</h3>' +
            '<div class="amount">월 ' + S.won(P.rental.monthly).replace('원', '') + '<small>원</small></div>' +
            '<p class="cond">36개월 · 월 렌탈료 (부가세 포함)<br>3년 총 ' + S.won(P.rental.monthly * 36) + '</p>' +
            '<ul>' +
              '<li>초기 구매 부담 없이 월 단위로 사용</li>' +
              '<li>계약 종료 시 기기 회수·교체 상담</li>' +
              '<li>출시 후 상담으로 조건 확정</li>' +
            '</ul>' +
            '<a class="btn wide" href="#preorder" data-scroll="preorder" data-method="rental">렌탈로 사전예약</a>' +
          '</div>' +
          '<div class="price-card">' +
            '<h3>일시불 구매</h3>' +
            '<div class="amount">' + S.won(P.purchase.price).replace('원', '') + '<small>원</small></div>' +
            '<p class="cond">1대 기준 (부가세 포함)<br>예산 편성이 가능한 기관·기업용</p>' +
            '<ul>' +
              '<li>구매 후 기기 소유</li>' +
              '<li>나라장터 물품식별번호 ' + P.naraId + '</li>' +
              '<li>출시 후 상담으로 조건 확정</li>' +
            '</ul>' +
            '<a class="btn wide line" href="#preorder" data-scroll="preorder" data-method="purchase">구매로 사전예약</a>' +
          '</div>' +
        '</div>' +
        '<div class="notice ok" style="margin-top:14px">사전예약은 <b>무료</b>입니다. 예약금·결제·카드 정보를 받지 않습니다. 출시 전 담당자가 연락해 설치 지역과 조건을 확인합니다.</div>' +
        '<p class="mini-note" style="margin-top:8px">설치·배송비, 무상 A/S 범위, 배터리 교체 조건, 중도해지 기준은 출시 후 계약 시 확정합니다.</p>' +
      '</div></section>' +

      '<section class="section" id="benefit"><div class="wrap">' +
        '<h2>사전예약 혜택</h2>' +
        '<p class="sub">지금 사전예약하신 분께 드리는 현물 증정입니다.</p>' +
        '<div class="benefit">' +
          '<div class="benefit-top">' +
            '<span class="badge-free">무료 증정</span>' +
            '<span class="benefit-amount">필터 <b>5장</b> + 호스 <b>1개</b></span>' +
          '</div>' +
          '<p class="benefit-desc">사전예약 1대당 <b>필터 5장과 호스 1개를 추가로 제공</b>합니다. <b>출시 후에는 제공되지 않는 사전예약 전용 혜택</b>입니다.</p>' +
          '<ul class="benefit-list">' +
            '<li>제품 가격과 별개인 <b>현물 증정</b>입니다. (금액 환산 없음)</li>' +
            '<li>설치 시 함께 전달되며, 별도 비용을 받지 않습니다.</li>' +
            '<li>선착순 수량 한정으로 조기 마감될 수 있습니다.</li>' +
          '</ul>' +
        '</div>' +
        '<p class="mini-note" style="margin-top:10px">필터는 교체용 필터 카트리지를 말합니다. 제품명·구성 표기는 출시 전 최종 확인 후 안내드립니다.</p>' +
      '</div></section>' +

      '<section class="section"><div class="wrap">' +
        '<h2>사전예약하면</h2>' +
        '<p class="sub">출시(2027년 3월) 전에 미리 자리를 잡아 두는 단계입니다.</p>' +
        '<div class="cards3">' +
          '<div class="card"><h3>비용 없음</h3><p>지금은 접수만 받습니다. 예약금도, 결제도 없습니다.</p></div>' +
          '<div class="card"><h3>출시 전 연락</h3><p>담당자가 순서대로 연락해 설치 지역·대수·조건을 확인합니다.</p></div>' +
          '<div class="card"><h3>물량·배송 계획 반영</h3><p>접수된 지역과 대수는 출시 물량과 지역별 배송 계획에 반영됩니다.</p></div>' +
        '</div>' +
      '</div></section>' +

      '<section class="section alt"><div class="wrap">' +
        '<h2>진행 순서</h2>' +
        '<div class="steps">' +
          '<div class="step"><b>사전예약 접수</b><span>지역·대수만 남겨 주세요. 무료입니다.</span></div>' +
          '<div class="step"><b>출시 전 연락</b><span>담당자가 순서대로 연락해 조건을 확인합니다.</span></div>' +
          '<div class="step"><b>출시·시연</b><span>2027년 3월 출시 후 현장 시연을 진행합니다.</span></div>' +
          '<div class="step"><b>견적·계약</b><span>출시 후 견적서와 계약서로 진행합니다.</span></div>' +
        '</div>' +
      '</div></section>' +

      '<section class="section" id="preorder"><div class="wrap">' +
        '<h2>사전예약 신청</h2>' +
        '<p class="sub">무료 접수입니다. 출시 전 담당자가 순서대로 연락드립니다.</p>' +
        '<form class="form-card" id="preForm" novalidate>' +
          '<div class="form-grid">' +
            '<div class="field"><label for="name">이름 <span class="req">*</span></label>' +
              '<input type="text" id="name" name="name" autocomplete="name" placeholder="예) 홍길동" required></div>' +
            '<div class="field"><label for="phone">연락처 <span class="req">*</span></label>' +
              '<input type="tel" id="phone" name="phone" inputmode="tel" autocomplete="tel" placeholder="010-0000-0000" required></div>' +
            '<div class="field"><label for="region">설치 희망 지역 (시·군) <span class="req">*</span></label>' +
              '<input type="text" id="region" name="region" placeholder="예) 경남 양산시" required></div>' +
            '<div class="field"><label for="dong">읍·면·동</label>' +
              '<input type="text" id="dong" name="dong" placeholder="예) 물금읍"></div>' +
            '<div class="field"><label for="target">설치 대상 <span class="req">*</span></label>' +
              '<select id="target" name="target" required>' +
                '<option value="">선택해 주세요</option>' +
                S.TARGETS.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') +
              '</select></div>' +
            '<div class="field"><label for="qty">희망 수량 <span class="req">*</span></label>' +
              '<select id="qty" name="qty" required>' +
                [1,2,3,4,5,6,8,10,15,20].map(function (n) { return '<option value="' + n + '">' + n + '대</option>'; }).join('') +
              '</select></div>' +
            '<div class="field"><label for="installPeriod">설치 희망 시기</label>' +
              '<select id="installPeriod" name="installPeriod">' +
                S.INSTALL_PERIODS.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') +
              '</select></div>' +
            '<div class="field full"><label for="message">문의 내용</label>' +
              '<textarea id="message" name="message" placeholder="청소 구역, 현재 인원, 도입 시기 등 알고 싶은 점을 적어 주세요."></textarea></div>' +
            '<div class="field full">' +
              '<div class="consent-box"><b>개인정보 수집·이용 동의</b><br>' +
              '수집 항목: 이름, 연락처, 설치 희망 지역, 설치 대상, 희망 수량, 문의 내용<br>' +
              '이용 목적: 사전예약 접수·상담, 출시·설치 일정 안내<br>' +
              '보유 기간: 출시 후 1년 (계약 체결 시 계약 관련 법정 보존 기간)<br>' +
              '동의를 거부할 수 있으며, 이 경우 사전예약 접수가 어렵습니다.</div>' +
              '<label class="check" style="margin-top:9px"><input type="checkbox" id="consent" name="consent">' +
              '<span>위 개인정보 수집·이용에 동의합니다. <span class="req">*</span></span></label>' +
              '<label class="check" style="margin-top:8px"><input type="checkbox" id="benefitOptIn" name="benefitOptIn">' +
              '<span>카카오톡·문자로 사전예약 확정·출시·설치 일정 안내를 받는 데 동의합니다. <span style="color:#5d7285">(선택 · 사전예약 혜택 안내 포함)</span></span></label>' +
            '</div>' +
          '</div>' +
          '<div class="err" id="formErr"></div>' +
          '<div style="margin-top:14px"><button type="submit" class="btn wide">무료로 사전예약 신청</button></div>' +
          '<p class="mini-note" style="text-align:center">접수 후 출시 전 담당자가 순서대로 연락드립니다. 급한 문의는 1661-4112 (3번 로보틱스).</p>' +
        '</form>' +
      '</div></section>' +

      '<section class="section alt" style="border-bottom:0"><div class="wrap" style="text-align:center">' +
        '<p class="mini-note" style="margin:0">출시 후의 견적·계약서·서명 절차는 <a href="#/after">출시 후 단계 안내</a>에서 미리 볼 수 있습니다.</p>' +
      '</div></section>';

    var form = $('#preForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#formErr');
      var fd = new FormData(form);
      var name = (fd.get('name') || '').trim();
      var phone = (fd.get('phone') || '').trim();
      var region = (fd.get('region') || '').trim();
      var target = fd.get('target');
      var qty = parseInt(fd.get('qty'), 10) || 1;
      var consent = fd.get('consent');

      var problems = [];
      if (!name) problems.push('이름');
      if (!phone || phone.replace(/[^0-9]/g, '').length < 9) problems.push('연락처');
      if (!region) problems.push('설치 희망 지역');
      if (!target) problems.push('설치 대상');
      if (!consent) problems.push('개인정보 수집·이용 동의');
      if (problems.length) {
        err.textContent = '확인이 필요합니다: ' + problems.join(', ');
        err.className = 'err show';
        err.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      var rec = S.createReservation({
        name: name,
        phone: phone,
        region: region,
        dong: (fd.get('dong') || '').trim(),
        target: target,
        qty: qty,
        installPeriod: (fd.get('installPeriod') || '').trim(),
        benefitOptIn: !!fd.get('benefitOptIn'),
        message: (fd.get('message') || '').trim(),
        source: sourceInfo()
      });

      function go() {
        location.hash = '#/reserved/' + rec.id + '/' + rec.token;
        window.scrollTo(0, 0);
      }

      if (formReady()) {
        var btn = form.querySelector('button[type=submit]');
        if (btn) { btn.disabled = true; btn.textContent = '전송 중…'; }
        postToForm(rec).then(function (ok) {
          lastSend = { tried: true, ok: ok };
          go();
        });
        return;
      }
      lastSend = { tried: false, ok: false };
      go();
    });

    $$('[data-scroll]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var id = a.getAttribute('data-scroll');
        var el = document.getElementById(id);
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 58, behavior: 'smooth' });
        if (history.replaceState) history.replaceState(null, '', '#/');
      });
    });
  }

  /* ---------------- 사전예약 완료 ---------------- */
  function renderReserved(rec) {
    setTitle('사전예약 접수 완료');
    var sent = lastSend.tried && lastSend.ok;
    var failed = lastSend.tried && !lastSend.ok;
    view.innerHTML = '<div class="wrap"><div class="done-hero">' +
      '<div class="tick">✓</div>' +
      '<h2>' + (sent ? '사전예약이 접수되었습니다' : '사전예약이 접수되었습니다') + '</h2>' +
      '<p style="color:#5d7285">비용은 없습니다. 출시 전 담당자가 순서대로 연락드립니다.</p>' +
      '<div class="receipt">접수번호 ' + esc(rec.no) + '</div>' +
      '<dl class="kv" style="max-width:460px;margin:14px auto 0;text-align:left">' +
        '<dt>이름</dt><dd>' + esc(rec.name) + '</dd>' +
        '<dt>연락처</dt><dd>' + esc(rec.phone) + '</dd>' +
        '<dt>설치 지역</dt><dd>' + esc(rec.region) + (rec.dong ? ' ' + esc(rec.dong) : '') + '</dd>' +
        '<dt>설치 대상</dt><dd>' + esc(rec.target) + '</dd>' +
        '<dt>희망 수량</dt><dd>' + rec.qty + '대</dd>' +
        (rec.installPeriod ? '<dt>설치 시기</dt><dd>' + esc(rec.installPeriod) + '</dd>' : '') +
        '<dt>출시 예정</dt><dd>' + S.LAUNCH.label + '</dd>' +
        '<dt>접수 일시</dt><dd>' + S.fmtDateTime(rec.createdAt) + '</dd>' +
      '</dl>' +
      '<div class="notice ok" style="max-width:480px;margin:16px auto 0;text-align:left">' +
        '<b>2027년 3월 출시 예정</b>입니다. 출시 전에 담당자가 순서대로 연락해 설치 지역과 조건을 확인합니다.<br>' +
        '<b>사전예약 혜택</b>: 필터 5장 + 호스 1개를 추가로 드립니다. (현물 증정 · 별도 비용 없음)' +
      '</div>' +
      '<div style="max-width:480px;margin:12px auto 0">' +
        (sent
          ? '<div class="notice ok"><b>접수 내용이 담당자에게 전송되었습니다.</b> 출시 전에 연락드립니다. 접수번호 ' + esc(rec.no) + '를 보관해 주세요.</div>'
          : failed
            ? '<div class="notice" style="background:#fdecea;border-color:#f3c3be;color:#8c2f28"><b>전송에 실패했습니다.</b> 잠시 후 다시 신청하시거나 <b>1661-4112 (3번)</b>로 전화 주시면 접수해 드립니다. 접수번호 ' + esc(rec.no) + '</div>'
            : '<div class="notice"><b>체험판 안내.</b> 지금은 접수 서버가 연결되기 전이라 입력한 내용이 이 브라우저에만 저장되고 담당자에게 전달되지 않습니다. 실제 접수는 1661-4112 (3번)로 전화해 주세요.</div>') +
      '</div>' +
      '<div class="btn-row" style="justify-content:center;margin-top:16px">' +
        '<a class="btn ghost" href="admin.html">관리자 화면에서 보기</a>' +
        '<a class="btn line" href="index.html">처음으로</a>' +
      '</div>' +
      '</div></div>';
  }

  /* ---------------- 출시 후 단계 안내 ---------------- */
  function renderAfter() {
    setTitle('출시 후 단계 안내');
    var demo = null;
    var db = S.load();
    for (var i = 0; i < db.inquiries.length; i++) {
      if (db.inquiries[i].contract) { demo = db.inquiries[i]; break; }
    }
    view.innerHTML = '<div class="wrap" style="padding-top:24px">' +
      '<h2 style="margin:0 0 4px">출시 후 단계 (2027년 3월~)</h2>' +
      '<p style="color:#5d7285;margin:0 0 16px">사전예약은 무료 접수입니다. 출시 후 확정된 고객부터 아래 순서로 진행합니다.</p>' +
      '<div class="steps">' +
        '<div class="step"><b>상담·현장 확인</b><span>담당자가 연락해 구역 규모와 조건을 확인합니다.</span></div>' +
        '<div class="step"><b>견적서</b><span>렌탈 36개월 월 200,000원 / 구매 5,280,000원 기준으로 발행합니다.</span></div>' +
        '<div class="step"><b>계약서</b><span>조건을 확정해 계약서를 발송합니다.</span></div>' +
        '<div class="step"><b>서명</b><span>고객이 손가락으로 서명하면 계약 완료입니다.</span></div>' +
      '</div>' +
      (demo ? '<div class="doc-toolbar" style="margin-top:18px"><a class="btn small" href="#/quote/' + demo.id + '/' + demo.token + '">예시 견적서 보기</a>' +
        '<a class="btn small ghost" href="#/contract/' + demo.id + '/' + demo.token + '">예시 계약서 보기</a></div>' +
        '<p class="mini-note">예시 문서는 가상 고객(새들초등학교) 자료입니다.</p>' : '') +
      '<p style="margin-top:18px"><a href="#/">← 사전예약으로 돌아가기</a></p>' +
      '</div>';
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
      '<p class="mini-note" style="margin-top:12px">이 화면은 체험판입니다. 실제 운영에서는 서명본이 담당자에게 전달되고, 본인확인 기록과 함께 보관됩니다.</p>' +
      '</div></div>';
  }

  /* ---------------- 라우터 ---------------- */
  function router() {
    var h = location.hash || '';
    if (!h || h === '#') { renderLanding(); return; }
    if (h.charAt(0) !== '#') return;
    if (h.indexOf('#/') !== 0) return;
    var parts = h.slice(2).split('/').filter(Boolean);
    var route = parts[0] || '';
    var id = parts[1] || '';
    var tok = parts[2] || '';
    var print = parts.indexOf('print') > -1;

    if (!route) { renderLanding(); return; }
    if (route === 'reserved') {
      var r = S.getReservation(id);
      if (!r || r.token !== tok) return notFound();
      renderReserved(r);
      return;
    }
    if (route === 'after') { renderAfter(); return; }
    if (route === 'done' || route === 'quote' || route === 'contract' || route === 'signed') {
      var rec = S.get(id);
      if (!rec || rec.token !== tok) return notFound();
      if (route === 'done') return renderReservedInquiry(rec);
      if (route === 'quote') return renderQuote(rec, print);
      if (route === 'contract') return renderContract(rec, print);
      return renderSigned(rec);
    }
    renderLanding();
  }

  /* 출시 후 정식 문의의 접수 화면 (기존 흐름 유지) */
  function renderReservedInquiry(rec) {
    setTitle('문의 접수 완료');
    view.innerHTML = '<div class="wrap"><div class="done-hero">' +
      '<div class="tick">✓</div>' +
      '<h2>문의가 접수되었습니다</h2>' +
      '<p style="color:#5d7285">담당자가 확인 후 연락드립니다.</p>' +
      '<div class="receipt">접수번호 ' + esc(rec.no) + '</div>' +
      '<p style="margin-top:14px"><a class="btn ghost" href="index.html">처음으로</a></p>' +
      '</div></div>';
  }

  window.addEventListener('hashchange', router);
  router();

  var x = document.getElementById('demoClose');
  if (x) x.addEventListener('click', function () {
    var b = document.getElementById('demoBar');
    if (b) b.style.display = 'none';
  });

  var dt = document.getElementById('demoText');
  if (dt && formReady()) {
    dt.innerHTML = '<b>무료 사전예약.</b> 입력하신 내용은 담당자에게 전달됩니다. (예약금·결제 없음) — 문의 1661-4112 (3번)';
  }
})();
