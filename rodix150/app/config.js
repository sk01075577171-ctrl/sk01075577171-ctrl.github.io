/* 로딕스 렌탈 — 접수 백엔드 설정 (구글 폼)
 *
 * 폼이 준비되면 아래 값만 채우면 됩니다. 값이 비어 있으면 앱은 "체험판"으로 동작하고
 * 화면에 "담당자에게 전달되지 않습니다"라고 정직하게 표시합니다.
 *
 * FORM_ID: https://docs.google.com/forms/d/e/<FORM_ID>/viewform 의 <FORM_ID>
 * entries: 각 질문의 entry 번호 (viewform HTML의 entry.0000000000)
 *   - 설치 지역이 "시·군"과 "읍·면·동"으로 나뉘어 있으면 region/dong에 각각,
 *     하나로 되어 있으면 region에만 넣고 dong은 비워 둡니다.
 * sheetUrl: 응답 스프레드시트 주소 (관리자 화면의 '시트에서 보기' 링크)
 */
window.RODIX_CONFIG = {
  form: {
    id: '',
    entries: {
      name: '',
      phone: '',
      region: '',
      dong: '',
      target: '',
      qty: '',
      message: '',
      consent: '',
      source: '',
      submittedAt: ''
    },
    consentValue: '동의'
  },
  sheetUrl: ''
};
