/* RODIX 150 영업 앱 — 데이터 계층 (프로토타입: 브라우저 localStorage)
 * 서버 없이 동작합니다. 입력한 내용은 이 브라우저에만 저장됩니다.
 */
(function (global) {
  'use strict';

  var KEY = 'rodix150_app_v1';

  var PRODUCT = {
    name: 'RODIX 150',
    fullName: 'RODIX 150 보행식 진공 흡입 청소기',
    maker: '(주)디보슨',
    spec: '150L · 73kg · 폭 550mm · 최대 흡입유량 1,900㎥/h · 70dB 이하 · LFP 배터리 3.5시간',
    naraId: '26483570',
    rental: { months: 36, monthly: 200000, vatIncluded: true },
    purchase: { price: 5280000, vatIncluded: true }
  };

  var SUPPLIER = {
    name: '피제이컴퍼니',
    ceo: '박재필',
    tel: '1661-4112',
    email: 'well4112@naver.com',
    address: '경상남도 양산시 물금읍 증산역로 162, 304호',
    /* 사업자등록번호·계좌는 공개 페이지에 넣지 않는다. 계약서 발행 시 직접 기재. */
    bizNo: ''
  };

  var STATUS = [
    { key: 'new', label: '신규' },
    { key: 'consult', label: '상담중' },
    { key: 'quote', label: '견적발송' },
    { key: 'contract', label: '계약요청' },
    { key: 'signed', label: '서명완료' }
  ];

  var STATUS_LABEL = {};
  STATUS.forEach(function (s) { STATUS_LABEL[s.key] = s.label; });

  var USE_TYPES = ['공공기관·지자체', '아파트·주거단지', '학교·교육기관', '공공청사·복지시설', '공장·물류센터', '공원·산책로·등산로', '기타'];

  /* 사전예약 — 2027년 3월 출시 전 단계 */
  var LAUNCH = { year: 2027, month: 3, label: '2027년 3월' };
  var TARGETS = ['아파트·주거단지', '학교·교육기관', '공공기관·지자체', '상가·상업시설', '공장·물류센터', '기타'];
  var INSTALL_PERIODS = ['출시 직후 (2027년 3월)', '2027년 4~6월', '2027년 하반기', '미정'];
  /* 사전예약 혜택 — 현물 증정. 단가·원가는 어디에도 적지 않는다. */
  var BENEFIT = { filters: 5, hose: 1, label: '필터 5장 + 호스 1개' };
  var RES_STATUS = [
    { key: 'new', label: '신규' },
    { key: 'contacted', label: '연락완료' },
    { key: 'confirmed', label: '확정' },
    { key: 'canceled', label: '취소' }
  ];
  var RES_LABEL = {};
  RES_STATUS.forEach(function (s) { RES_LABEL[s.key] = s.label; });

  var DEFAULT_TERMS = {
    deposit: '없음',
    install: '별도 협의',
    service: '계약기간 중 무상 수리 (소모품·사용자 과실 제외) — 세부 범위 협의',
    battery: '배터리 교체 주기 48개월, 교체 조건 협의',
    earlyExit: '중도해지 시 잔여 기간 렌탈료의 30% 위약금 — 협의',
    payDay: '매월 말일 청구, 다음 달 10일 납입',
    extra: ''
  };

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function token() {
    var s = '';
    var chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    for (var i = 0; i < 10; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  function won(n) {
    if (n === null || n === undefined || isNaN(n)) return '-';
    return Number(n).toLocaleString('ko-KR') + '원';
  }

  function pad(n, w) {
    var s = String(n);
    while (s.length < w) s = '0' + s;
    return s;
  }

  function ymd(d) {
    d = d || new Date();
    return d.getFullYear() + pad(d.getMonth() + 1, 2) + pad(d.getDate(), 2);
  }

  function isoNow() { return new Date().toISOString(); }

  function fmtDateTime(iso) {
    if (!iso) return '-';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.getFullYear() + '.' + pad(d.getMonth() + 1, 2) + '.' + pad(d.getDate(), 2) +
      ' ' + pad(d.getHours(), 2) + ':' + pad(d.getMinutes(), 2);
  }

  /* 간이 체크섬 — 문서가 바뀌었는지 눈으로 비교하기 위한 값. 암호학적 서명이 아니다. */
  function hashText(text) {
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return 'fnv1a-' + ('00000000' + h.toString(16)).slice(-8);
  }

  function signatureSvg(name) {
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='320' height='110'>" +
      "<rect width='320' height='110' fill='#ffffff'/>" +
      "<path d='M24 74 C 46 28, 66 22, 74 58 C 78 76, 92 74, 98 46 C 104 24, 116 30, 120 60 " +
      "C 124 84, 140 82, 150 50 C 158 26, 168 34, 172 66 C 176 88, 194 62, 204 44 " +
      "C 214 26, 226 34, 228 62 C 230 80, 246 66, 256 48 C 264 34, 276 38, 280 58' " +
      "stroke='#15283a' fill='none' stroke-width='2.6' stroke-linecap='round'/>" +
      "<text x='24' y='102' font-family='sans-serif' font-size='11' fill='#8a9aab'>" + name + "</text>" +
      "</svg>";
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function emptyDb() {
    return {
      version: 2,
      seq: { inquiry: 0, quote: 0, contract: 0, reservation: 0 },
      inquiries: [],
      reservations: [],
      settings: { terms: Object.assign({}, DEFAULT_TERMS), benefitLimit: 0 }
    };
  }

  function seed(db) {
    var now = Date.now();
    var day = new Date(now - 86400000);
    var dayNo = ymd(day);

    var a = {
      id: uid('q_'),
      no: 'RX-' + dayNo + '-0001',
      token: 'k3f9a2b7cd',
      createdAt: new Date(now - 7200000).toISOString(),
      status: 'new',
      company: '한빛아파트 관리사무소',
      person: '김정우',
      title: '시설팀장',
      phone: '010-0000-0001',
      email: 'sample1@example.com',
      useType: '아파트·주거단지',
      scale: '12개 동 / 연면적 41,000㎡',
      method: 'rental',
      qty: 2,
      message: '단지 내 보행로와 지하주차장 진입로 낙엽 청소를 매일 하고 있습니다. 인력이 부족해 장비 도입을 검토 중이고, 우선 2대 견적과 현장 시연 일정을 알고 싶습니다.',
      consent: { agreed: true, at: new Date(now - 7200000).toISOString(), version: 'v1' },
      memo: '',
      quote: null,
      contract: null,
      history: [{ at: new Date(now - 7200000).toISOString(), text: '문의 접수' }]
    };

    var b = {
      id: uid('q_'),
      no: 'RX-' + dayNo + '-0002',
      token: 'm7p2x9q4rt',
      createdAt: new Date(now - 86400000 * 2).toISOString(),
      status: 'quote',
      company: '푸른공원관리 주식회사',
      person: '박서연',
      title: '현장소장',
      phone: '010-0000-0002',
      email: 'sample2@example.com',
      useType: '공원·산책로·등산로',
      scale: '관리 구역 3개소 / 1일 작업 6km',
      method: 'purchase',
      qty: 1,
      message: '가을철 낙엽 수거 인력이 부족합니다. 일시불 구매로 1대 견적 부탁드립니다. 관공서 납품 실적이 있는지도 궁금합니다.',
      consent: { agreed: true, at: new Date(now - 86400000 * 2).toISOString(), version: 'v1' },
      memo: '시연 12/8 오전 10시 현장 방문 예정. 발주처 예산 집행 시기 12월 중.',
      quote: {
        no: 'RQ-' + dayNo + '-0001',
        createdAt: new Date(now - 86400000).toISOString(),
        validDays: 14,
        method: 'purchase',
        qty: 1,
        unitPrice: PRODUCT.purchase.price,
        months: 0,
        total: PRODUCT.purchase.price,
        note: '납품·설치 일정과 발주 절차는 상담 후 확정합니다.'
      },
      contract: null,
      history: [
        { at: new Date(now - 86400000 * 2).toISOString(), text: '문의 접수' },
        { at: new Date(now - 86400000 * 2 + 3600000).toISOString(), text: '상담 완료 (전화)' },
        { at: new Date(now - 86400000).toISOString(), text: '견적서 발송' }
      ]
    };

    var q3 = {
      no: 'RQ-' + dayNo + '-0002',
      createdAt: new Date(now - 86400000 * 3).toISOString(),
      validDays: 14,
      method: 'rental',
      qty: 1,
      unitPrice: PRODUCT.rental.monthly,
      months: PRODUCT.rental.months,
      total: PRODUCT.rental.monthly * PRODUCT.rental.months,
      note: '설치·배송비와 무상 A/S 범위는 계약 시 확정합니다.'
    };
    var c3 = {
      no: 'RC-' + dayNo + '-0001',
      createdAt: new Date(now - 86400000 * 2.5).toISOString(),
      status: 'signed',
      signerName: '이현우',
      signerTitle: '행정실장',
      site: '새들초등학교 본관 앞 보도 및 운동장 주변',
      special: '여름방학 기간(7~8월)에는 장비를 학교에 보관합니다.',
      quote: Object.assign({}, q3),
      terms: Object.assign({}, DEFAULT_TERMS),
      docHash: '',
      signature: signatureSvg('이현우'),
      signedAt: new Date(now - 86400000 * 2.4).toISOString(),
      signedBy: '이현우',
      consent: {
        read: true,
        esign: true,
        privacy: true,
        ua: 'Mozilla/5.0 (demo sample)'
      }
    };

    var c = {
      id: uid('q_'),
      no: 'RX-' + dayNo + '-0003',
      token: 'v5t8n3w6yz',
      createdAt: new Date(now - 86400000 * 4).toISOString(),
      status: 'signed',
      company: '새들초등학교',
      person: '이현우',
      title: '행정실장',
      phone: '010-0000-0003',
      email: 'sample3@example.com',
      useType: '학교·교육기관',
      scale: '학생 620명 / 등하교 보도 400m',
      method: 'rental',
      qty: 1,
      message: '등하교 시간 보도 낙엽과 쓰레기 청소를 위해 렌탈을 검토합니다. 36개월 조건으로 진행하려고 합니다.',
      consent: { agreed: true, at: new Date(now - 86400000 * 4).toISOString(), version: 'v1' },
      memo: '계약 완료. 12/9 납품·조작 교육 예정.',
      quote: q3,
      contract: c3,
      history: [
        { at: new Date(now - 86400000 * 4).toISOString(), text: '문의 접수' },
        { at: new Date(now - 86400000 * 3).toISOString(), text: '견적서 발송' },
        { at: new Date(now - 86400000 * 2.5).toISOString(), text: '계약서 발송' },
        { at: new Date(now - 86400000 * 2.4).toISOString(), text: '고객 서명 완료' }
      ]
    };

    c3.docHash = hashText(contractText(c, Object.assign({}, DEFAULT_TERMS)));

    db.inquiries = [a, b, c];
    db.seq = { inquiry: 3, quote: 2, contract: 1, reservation: 3 };
    db.reservations = seedReservations(now);
    return db;
  }

  function seedReservations(now) {
    var d = new Date(now - 86400000);
    var dn = ymd(d);
    function one(n, days, name, phone, city, dong, target, qty, status, memo) {
      var at = new Date(now - days * 86400000).toISOString();
      return {
        id: uid('r_'),
        no: 'PR-' + dn + '-' + pad(n, 4),
        token: token(),
        createdAt: at,
        name: name,
        phone: phone,
        region: city,
        dong: dong,
        target: target,
        qty: qty,
        message: '',
        consent: { agreed: true, at: at, version: 'v1' },
        status: status,
        memo: memo || '',
        history: [{ at: at, text: '사전예약 접수' }]
      };
    }
    return [
      one(3, 0.2, '김정우', '010-0000-0001', '경남 양산시', '물금읍', '아파트·주거단지', 2, 'new', ''),
      one(2, 1.1, '박서연', '010-0000-0002', '부산 강서구', '명지동', '공공기관·지자체', 3, 'contacted', '3월 출시 후 4월 도입 희망'),
      one(1, 2.4, '이현우', '010-0000-0003', '경남 김해시', '내외동', '학교·교육기관', 1, 'confirmed', '시연 후 확정. 납품 3월 말')
    ];
  }

  function load() {
    var raw = null;
    try { raw = global.localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (!raw) {
      var db = seed(emptyDb());
      save(db);
      return db;
    }
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.inquiries)) throw new Error('bad');
      if (!parsed.settings) parsed.settings = { terms: Object.assign({}, DEFAULT_TERMS) };
      if (!parsed.settings.terms) parsed.settings.terms = Object.assign({}, DEFAULT_TERMS);
      if (typeof parsed.settings.benefitLimit !== 'number') parsed.settings.benefitLimit = 0;
      if (!parsed.seq) parsed.seq = { inquiry: parsed.inquiries.length, quote: 0, contract: 0, reservation: 0 };
      if (!Array.isArray(parsed.reservations)) parsed.reservations = [];
      if (typeof parsed.seq.reservation !== 'number') parsed.seq.reservation = parsed.reservations.length;
      return parsed;
    } catch (e) {
      var fresh = seed(emptyDb());
      save(fresh);
      return fresh;
    }
  }

  function save(db) {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      return false;
    }
  }

  function todayNo(db, kind, prefix) {
    var d = new Date();
    var base = prefix + '-' + ymd(d) + '-';
    var n = (db.seq[kind] || 0) + 1;
    db.seq[kind] = n;
    return base + pad(n, 4);
  }

  function get(id) {
    var db = load();
    for (var i = 0; i < db.inquiries.length; i++) if (db.inquiries[i].id === id) return db.inquiries[i];
    return null;
  }

  function update(id, fn) {
    var db = load();
    for (var i = 0; i < db.inquiries.length; i++) {
      if (db.inquiries[i].id === id) {
        fn(db.inquiries[i], db);
        db.inquiries[i].updatedAt = isoNow();
        save(db);
        return db.inquiries[i];
      }
    }
    return null;
  }

  function createInquiry(data) {
    var db = load();
    var now = isoNow();
    var rec = {
      id: uid('q_'),
      no: todayNo(db, 'inquiry', 'RX'),
      token: token(),
      createdAt: now,
      status: 'new',
      company: data.company,
      person: data.person,
      title: data.title || '',
      phone: data.phone,
      email: data.email || '',
      useType: data.useType,
      scale: data.scale || '',
      method: data.method,
      qty: data.qty,
      message: data.message || '',
      consent: { agreed: true, at: now, version: 'v1' },
      memo: '',
      quote: null,
      contract: null,
      history: [{ at: now, text: '문의 접수 (웹)' }]
    };
    db.inquiries.unshift(rec);
    save(db);
    return rec;
  }

  function log(rec, text) {
    if (!rec.history) rec.history = [];
    rec.history.push({ at: isoNow(), text: text });
  }

  /* ---------------- 사전예약 ---------------- */
  function createReservation(data) {
    var db = load();
    var now = isoNow();
    var rec = {
      id: uid('r_'),
      no: todayNo(db, 'reservation', 'PR'),
      token: token(),
      createdAt: now,
      name: data.name,
      phone: data.phone,
      region: data.region,
      dong: data.dong || '',
      target: data.target,
      qty: data.qty,
      installPeriod: data.installPeriod || '',
      benefitOptIn: !!data.benefitOptIn,
      message: data.message || '',
      source: data.source || '',
      consent: { agreed: true, at: now, version: 'v1' },
      status: 'new',
      memo: '',
      history: [{ at: now, text: '사전예약 접수 (웹)' }]
    };
    db.reservations.unshift(rec);
    save(db);
    return rec;
  }

  function getReservation(id) {
    var db = load();
    for (var i = 0; i < db.reservations.length; i++) if (db.reservations[i].id === id) return db.reservations[i];
    return null;
  }

  function updateReservation(id, fn) {
    var db = load();
    for (var i = 0; i < db.reservations.length; i++) {
      if (db.reservations[i].id === id) {
        fn(db.reservations[i], db);
        db.reservations[i].updatedAt = isoNow();
        save(db);
        return db.reservations[i];
      }
    }
    return null;
  }

  function setResStatus(id, key) {
    return updateReservation(id, function (rec) {
      if (rec.status === key) return;
      rec.status = key;
      log(rec, '상태 변경 → ' + (RES_LABEL[key] || key));
    });
  }

  function setResMemo(id, memo) {
    return updateReservation(id, function (rec) { rec.memo = memo; });
  }

  function startOfDay(d) {
    d = d ? new Date(d) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  /* 혜택 대상: 취소되지 않았고, 선착순 제한이 있으면 순번 안에 든 예약 (대수 누적) */
  function benefitEligibility(db) {
    db = db || load();
    var limit = (db.settings && db.settings.benefitLimit) || 0;
    var list = (db.reservations || []).slice().sort(function (a, b) {
      return String(a.createdAt).localeCompare(String(b.createdAt));
    });
    var cum = 0;
    var map = {};
    list.forEach(function (r) {
      var q = parseInt(r.qty, 10) || 0;
      if (r.status === 'canceled') { map[r.id] = false; return; }
      if (limit > 0) {
        var fits = (cum + q) <= limit;
        map[r.id] = fits;
        if (fits) cum += q;
      } else {
        map[r.id] = true;
        cum += q;
      }
    });
    return { map: map, used: cum, limit: limit };
  }

  function reservationStats(db) {
    db = db || load();
    var list = db.reservations || [];
    var today = startOfDay();
    var weekAgo = new Date(today.getTime() - 6 * 86400000);
    var elig = benefitEligibility(db);
    var out = {
      total: list.length,
      qty: 0,
      today: 0,
      week: 0,
      byStatus: { new: 0, contacted: 0, confirmed: 0, canceled: 0 },
      byRegion: [],
      byTarget: [],
      bySource: [],
      topRegion: [],
      days: [],
      benefit: {
        eligibleCount: 0, eligibleQty: 0, filters: 0, hose: 0,
        confirmedQty: 0, confirmedFilters: 0, confirmedHose: 0,
        used: elig.used, limit: elig.limit, map: elig.map
      }
    };
    var regionMap = {}, targetMap = {}, sourceMap = {};
    list.forEach(function (r) {
      var q = parseInt(r.qty, 10) || 0;
      if (r.status !== 'canceled') out.qty += q;
      out.byStatus[r.status] = (out.byStatus[r.status] || 0) + 1;
      var at = new Date(r.createdAt);
      if (at >= today) out.today++;
      if (at >= weekAgo) out.week++;
      var rg = r.region || '(미기재)';
      if (!regionMap[rg]) regionMap[rg] = { region: rg, count: 0, qty: 0, confirmedQty: 0 };
      regionMap[rg].count++;
      regionMap[rg].qty += q;
      if (r.status === 'confirmed') regionMap[rg].confirmedQty += q;
      var tg = r.target || '(미기재)';
      if (!targetMap[tg]) targetMap[tg] = { target: tg, count: 0, qty: 0 };
      targetMap[tg].count++;
      targetMap[tg].qty += q;
      var sc = r.source || '(직접 입력)';
      if (!sourceMap[sc]) sourceMap[sc] = { source: sc, count: 0, qty: 0 };
      sourceMap[sc].count++;
      sourceMap[sc].qty += q;
      if (elig.map[r.id]) {
        out.benefit.eligibleCount++;
        out.benefit.eligibleQty += q;
        out.benefit.filters += q * BENEFIT.filters;
        out.benefit.hose += q * BENEFIT.hose;
        if (r.status === 'confirmed') {
          out.benefit.confirmedQty += q;
          out.benefit.confirmedFilters += q * BENEFIT.filters;
          out.benefit.confirmedHose += q * BENEFIT.hose;
        }
      }
    });
    out.byRegion = Object.keys(regionMap).map(function (k) { return regionMap[k]; })
      .sort(function (a, b) { return b.qty - a.qty || b.count - a.count; });
    out.byTarget = Object.keys(targetMap).map(function (k) { return targetMap[k]; })
      .sort(function (a, b) { return b.qty - a.qty || b.count - a.count; });
    out.bySource = Object.keys(sourceMap).map(function (k) { return sourceMap[k]; })
      .sort(function (a, b) { return b.count - a.count || b.qty - a.qty; });
    out.topRegion = out.byRegion.slice(0, 5);

    /* 최근 14일 접수 추이 */
    for (var i = 13; i >= 0; i--) {
      var d0 = startOfDay(new Date(today.getTime() - i * 86400000));
      var d1 = new Date(d0.getTime() + 86400000);
      var n = 0, q = 0;
      list.forEach(function (r) {
        var at = new Date(r.createdAt);
        if (at >= d0 && at < d1) { n++; q += (parseInt(r.qty, 10) || 0); }
      });
      out.days.push({ date: ymd(d0), count: n, qty: q });
    }
    return out;
  }

  function createQuote(id, opt) {
    return update(id, function (rec, db) {
      var qty = Math.max(1, parseInt(opt.qty, 10) || 1);
      var method = opt.method === 'purchase' ? 'purchase' : 'rental';
      var q = {
        no: todayNo(db, 'quote', 'RQ'),
        createdAt: isoNow(),
        validDays: parseInt(opt.validDays, 10) || 14,
        method: method,
        qty: qty,
        unitPrice: method === 'purchase' ? PRODUCT.purchase.price : PRODUCT.rental.monthly,
        months: method === 'purchase' ? 0 : PRODUCT.rental.months,
        total: method === 'purchase' ? PRODUCT.purchase.price * qty : PRODUCT.rental.monthly * PRODUCT.rental.months * qty,
        note: opt.note || ''
      };
      rec.quote = q;
      if (rec.status === 'new' || rec.status === 'consult') rec.status = 'quote';
      log(rec, '견적서 발행 ' + q.no);
    });
  }

  function createContract(id, opt, terms) {
    return update(id, function (rec, db) {
      var c = {
        no: todayNo(db, 'contract', 'RC'),
        createdAt: isoNow(),
        status: 'sent',
        signerName: opt.signerName || rec.person,
        signerTitle: opt.signerTitle || rec.title || '',
        site: opt.site || '',
        special: opt.special || '',
        quote: JSON.parse(JSON.stringify(rec.quote)),
        terms: Object.assign({}, terms || db.settings.terms),
        docHash: '',
        signature: null,
        signedAt: null,
        signedBy: null,
        consent: null
      };
      c.docHash = hashText(contractText(rec, c.terms, c));
      rec.contract = c;
      rec.status = 'contract';
      log(rec, '계약서 발행 ' + c.no);
    });
  }

  /* 계약서 본문 — 서명 시점의 조건을 그대로 문자열로 만든다. 해시 계산에도 같은 함수를 쓴다. */
  function contractText(rec, terms, contract) {
    var c = contract || rec.contract || {};
    var q = c.quote || rec.quote || {};
    var t = terms || c.terms || DEFAULT_TERMS;
    var lines = [];
    lines.push('RODIX 150 렌탈 계약서');
    lines.push('계약번호: ' + (c.no || ''));
    lines.push('계약일: ' + (c.createdAt ? c.createdAt.slice(0, 10) : ''));
    lines.push('임대인: ' + SUPPLIER.name + ' (대표 ' + SUPPLIER.ceo + ') ' + SUPPLIER.address + ' / ' + SUPPLIER.tel);
    lines.push('임차인: ' + (rec.company || '') + ' / 담당 ' + (rec.person || '') + (rec.title ? ' ' + rec.title : ''));
    lines.push('설치 장소: ' + (c.site || '-'));
    lines.push('목적물: ' + PRODUCT.fullName + ' ' + (q.qty || 1) + '대 (제조사 ' + PRODUCT.maker + ')');
    lines.push('계약 기간: ' + (q.months || 36) + '개월 (납품일로부터)');
    lines.push('월 렌탈료: ' + won(q.unitPrice) + ' (부가세 포함) / 월 ' + (q.qty || 1) + '대 기준 ' + won((q.unitPrice || 0) * (q.qty || 1)));
    lines.push('계약 총액: ' + won(q.total) + ' (부가세 포함)');
    lines.push('보증금: ' + t.deposit);
    lines.push('설치·배송: ' + t.install);
    lines.push('유지보수·A/S: ' + t.service);
    lines.push('배터리: ' + t.battery);
    lines.push('렌탈료 납입: ' + t.payDay);
    lines.push('중도해지: ' + t.earlyExit);
    if (c.special) lines.push('특약: ' + c.special);
    if (t.extra) lines.push('기타: ' + t.extra);
    return lines.join('\n');
  }

  function signContract(id, data) {
    return update(id, function (rec) {
      var c = rec.contract;
      if (!c) return;
      c.status = 'signed';
      c.signature = data.signature;
      c.signedAt = isoNow();
      c.signedBy = data.name;
      c.consent = {
        read: true,
        esign: true,
        privacy: true,
        ua: (global.navigator && navigator.userAgent) || ''
      };
      if (data.name && !c.signerName) c.signerName = data.name;
      rec.status = 'signed';
      log(rec, '고객 서명 완료 (' + data.name + ')');
    });
  }

  function setStatus(id, key) {
    return update(id, function (rec) {
      if (rec.status === key) return;
      rec.status = key;
      log(rec, '상태 변경 → ' + (STATUS_LABEL[key] || key));
    });
  }

  function setMemo(id, memo) {
    return update(id, function (rec) { rec.memo = memo; });
  }

  function setTerms(terms) {
    var db = load();
    db.settings.terms = Object.assign({}, DEFAULT_TERMS, terms || {});
    save(db);
    return db.settings.terms;
  }

  function setBenefitLimit(n) {
    var db = load();
    db.settings.benefitLimit = Math.max(0, parseInt(n, 10) || 0);
    save(db);
    return db.settings.benefitLimit;
  }

  function exportJson() {
    return JSON.stringify(load(), null, 2);
  }

  function importJson(text) {
    var parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.inquiries)) throw new Error('형식이 올바르지 않습니다.');
    if (!parsed.settings) parsed.settings = { terms: Object.assign({}, DEFAULT_TERMS) };
    if (!Array.isArray(parsed.reservations)) parsed.reservations = [];
    if (!parsed.seq) parsed.seq = { inquiry: parsed.inquiries.length, quote: 0, contract: 0, reservation: parsed.reservations.length };
    if (typeof parsed.seq.reservation !== 'number') parsed.seq.reservation = parsed.reservations.length;
    save(parsed);
    return parsed;
  }

  function resetDemo() {
    var db = seed(emptyDb());
    save(db);
    return db;
  }

  function stats(db) {
    db = db || load();
    var out = { total: db.inquiries.length, new: 0, quote: 0, contract: 0, signed: 0 };
    db.inquiries.forEach(function (r) {
      if (r.status === 'new' || r.status === 'consult') out.new++;
      if (r.status === 'quote') out.quote++;
      if (r.status === 'contract') out.contract++;
      if (r.status === 'signed') out.signed++;
    });
    return out;
  }

  global.RodixStore = {
    KEY: KEY,
    PRODUCT: PRODUCT,
    SUPPLIER: SUPPLIER,
    STATUS: STATUS,
    STATUS_LABEL: STATUS_LABEL,
    USE_TYPES: USE_TYPES,
    LAUNCH: LAUNCH,
    TARGETS: TARGETS,
    INSTALL_PERIODS: INSTALL_PERIODS,
    BENEFIT: BENEFIT,
    RES_STATUS: RES_STATUS,
    RES_LABEL: RES_LABEL,
    DEFAULT_TERMS: DEFAULT_TERMS,
    load: load,
    save: save,
    get: get,
    update: update,
    createInquiry: createInquiry,
    createReservation: createReservation,
    getReservation: getReservation,
    updateReservation: updateReservation,
    setResStatus: setResStatus,
    setResMemo: setResMemo,
    benefitEligibility: benefitEligibility,
    setBenefitLimit: setBenefitLimit,
    reservationStats: reservationStats,
    createQuote: createQuote,
    createContract: createContract,
    signContract: signContract,
    setStatus: setStatus,
    setMemo: setMemo,
    setTerms: setTerms,
    exportJson: exportJson,
    importJson: importJson,
    resetDemo: resetDemo,
    stats: stats,
    contractText: contractText,
    hashText: hashText,
    won: won,
    fmtDateTime: fmtDateTime,
    ymd: ymd,
    isoNow: isoNow
  };
})(window);
