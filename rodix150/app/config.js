/* 로딕스 렌탈 — 접수 백엔드 설정 (구글 폼)
 * 2026-12-06 홍보 핸드오프에서 받은 실제 폼 값으로 연결함.
 *
 * 폼: 로딕스 150 사전예약
 * viewform: https://docs.google.com/forms/d/e/1FAIpQLScVo-JtdC7csob8kN_IZnOYIWm34DTM__Z9JV7hEOsvDXGH5Q/viewform
 * 응답 시트: https://docs.google.com/spreadsheets/d/1HnZQm_n0s-bkPMaFl1Ec4MgmcukBLGWmhPEBBLLQN1I/edit
 */
window.RODIX_CONFIG = {
  form: {
    id: '1FAIpQLScVo-JtdC7csob8kN_IZnOYIWm34DTM__Z9JV7hEOsvDXGH5Q',
    entries: {
      name: '430870869',        /* 이름 (담당자 성함) */
      phone: '1989146358',      /* 연락처 */
      region: '694420473',      /* 설치 희망 지역 (시·군·동) — 앱에서 시·군 + 읍·면·동을 합쳐 보냄 */
      target: '2026041297',     /* 설치 대상: 아파트 / 학교 / 공공기관 / 상가·공장 / 기타 */
      qty: '1013713576',        /* 희망 수량: 1~5대 / 6~10대 / 10대 이상 / 미정 */
      message: '549380679',     /* 문의 내용 (설치 희망 시기를 뒤에 붙임) */
      consent: '1357991314',    /* 개인정보 수집·이용 동의 → "동의합니다" */
      messageOptIn: '823018428',/* 카카오톡 등 메시지 수신 동의 (선택) → "동의합니다" */
      source: '751693565'       /* 유입경로 (자동 기록) */
    },
    consentValue: '동의합니다',
    viewUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScVo-JtdC7csob8kN_IZnOYIWm34DTM__Z9JV7hEOsvDXGH5Q/viewform'
  },
  sheetUrl: 'https://docs.google.com/spreadsheets/d/1HnZQm_n0s-bkPMaFl1Ec4MgmcukBLGWmhPEBBLLQN1I/edit'
};
