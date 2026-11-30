/*
  발표 대본과 화면 구성 데이터 (초안 · 12/1 회의에서 확정)
  - 문구만 바꾸려면 이 파일만 고치면 됩니다.
  - kind: 'real' = 실사용 화면, 'explain' = 설명 화면, 'cover' / 'end' = 푸터 숨김
  - steps: 화면에 들어오면 순서대로 재생되는 동작
      오른쪽: type(입력) · press(버튼) · loading(AI 로딩) · card(결과 카드) · error(오류 문구)
      휴대폰: clock(시각) · sys(n8n 확인 줄) · msg(알림 도착) · read(안 읽음 1 지우기)
      공통 : wait(ms)
  - say: 발표자 메모 (N 키로 보기 · 발표 중에는 누르지 마세요)
*/
window.DECK = {
  title: 'AI 외출톡',
  footer: 'AI 외출톡 · Codyssey AI Native 최종 프로젝트',
  phoneName: '나와의 채팅',
  startClock: '9:40'
};

window.SLIDES = [
  {
    kind: 'cover',
    eyebrow: 'Codyssey AI Native 최종 프로젝트',
    title: 'AI 외출톡',
    lead: '한 문장으로 예약하고,\n카카오톡으로 받는 외출 알림',
    team: [
      ['박유안', '팀장 · 백엔드'],
      ['조근화', '프론트엔드 · 문서 · 테스트'],
      ['김종훈', 'AI'],
      ['박상훈', '자동화 · 연동 · 인프라', '발표']
    ],
    steps: [
      { op: 'wait', ms: 600 },
      { op: 'sys', text: '카카오 로그인 완료' }
    ],
    say: '안녕하세요, AI 외출톡 팀입니다. 팀장 박유안 님이 면접으로 불참해 제가 대신 발표합니다.'
  },
  {
    kind: 'explain',
    label: '문제',
    title: '나가기 전에\n앱을 세 개 엽니다',
    lead: '날씨 앱, 지도 앱, 알람 앱을 따로 확인하고\n출발 시각은 머릿속으로 계산합니다.',
    visual: {
      type: 'compare',
      before: ['날씨 앱에서 기온 확인', '지도 앱에서 이동 시간 확인', '알람 앱에 시각 직접 입력'],
      after: ['한 문장 입력', 'AI가 정리하고 n8n이 확인', '카톡으로 제때 도착']
    },
    steps: [],
    say: '외출 전 확인할 것이 흩어져 있다는 문제에서 시작했습니다.'
  },
  {
    kind: 'real',
    label: '시연 · 약속 출발 알림',
    title: '한 문장이면\n출발 알림 예약 끝',
    visual: {
      type: 'app',
      input: '오전 10시 16분까지 노량진역 가야 해',
      card: { badge: '약속', title: '→ 노량진역', sub: '도착 10:16 · 이동 시간에 맞춰 출발 알림', chips: ['유형 trip', '출발 권장 시각 계산'] }
    },
    steps: [
      { op: 'clock', t: '9:52' },
      { op: 'wait', ms: 500 },
      { op: 'type' }, { op: 'wait', ms: 300 }, { op: 'press' },
      { op: 'loading', ms: 1400 }, { op: 'card' },
      { op: 'wait', ms: 1200 },
      { op: 'sys', text: 'n8n 확인 · 이동 14분 · 기온 0°C', dots: 1300 },
      { op: 'clock', t: '10:02' },
      { op: 'msg', time: '10:02', ai: true, real: true,
        text: '노량진역에 오전 10시 16분까지 가셔야 해요. 지금 바로 출발하셔야 하고, 기온이 0도라 따뜻한 옷 챙겨 입으세요.' },
      { op: 'wait', ms: 1800 }, { op: 'read' }
    ],
    note: '휴대폰 알림은 테스터 F님이 실제로 받은 메시지입니다.',
    say: '도착 시각과 장소만 말하면, 이동 시간과 날씨를 확인해 출발해야 할 때 알려줍니다.'
  },
  {
    kind: 'real',
    label: '시연 · 매일 날씨 알림',
    title: '조건이 맞을 때만\n보냅니다',
    visual: {
      type: 'app',
      input: '매일 아침 7시에 영하면 패딩 챙기라고 알려줘',
      card: { badge: '반복', title: '매일 07:00', sub: '조건: 기온 < 0°C일 때만 발송', chips: ['유형 reminder', 'repeat daily', 'condition temperature'] }
    },
    steps: [
      { op: 'wait', ms: 400 },
      { op: 'type' }, { op: 'wait', ms: 300 }, { op: 'press' },
      { op: 'loading', ms: 1300 }, { op: 'card' },
      { op: 'wait', ms: 1000 },
      { op: 'clock', t: '7:00' },
      { op: 'sys', text: '다음 날 07:00 · n8n 확인 · 기온 -3°C · 조건 충족', dots: 1300 },
      { op: 'msg', time: '7:00', ai: true,
        text: '오늘 아침 기온이 영하 3도예요. 패딩 챙겨서 따뜻하게 나가세요.' },
      { op: 'wait', ms: 1600 }, { op: 'read' }
    ],
    note: '날씨 알림 문구는 재현 예시입니다.',
    say: '반복과 조건을 함께 걸 수 있습니다. 영하가 아니면 알림이 오지 않습니다.'
  },
  {
    kind: 'explain',
    label: '동작 구조',
    title: '요청부터 발송까지\n다섯 정거장',
    visual: {
      type: 'steps',
      items: [
        ['웹 화면', '문장 입력, 알림 목록'],
        ['백엔드 (FastAPI)', '등록, 토큰 갱신, 중복 방지'],
        ['AI', '문장 → JSON, 발송 문구 작성'],
        ['n8n', '10분마다 날씨 · 이동 시간 · 조건 확인'],
        ['카카오톡', '나와의 채팅으로 전송']
      ]
    },
    steps: [
      { op: 'wait', ms: 1200 },
      { op: 'sys', text: 'n8n 확인 · 보낼 알림 없음', dots: 1200 }
    ],
    say: 'AI가 문장을 구조화하고, n8n이 주기적으로 조건을 확인해 발송합니다.'
  },
  {
    kind: 'explain',
    label: '자동화 워크플로',
    title: 'n8n이 10분마다\n확인합니다',
    visual: {
      type: 'flow',
      nodes: ['10분마다', '보낼 알림 조회', '날씨', '이동 시간', '판단', '발송'],
      shot: 'assets/n8n-canvas.png'
    },
    steps: [],
    note: '내부 API는 X-Internal-Key로 보호, 발송은 트랜잭션으로 한 번만',
    say: '실행 기록 화면을 보면 10분 간격으로 돌고 있는 것을 확인할 수 있습니다.'
  },
  {
    kind: 'explain',
    label: '사용자 테스트',
    title: '6명이 직접 써 봤습니다',
    visual: {
      type: 'bars',
      items: [
        ['문장 해석 성공', 5, 6],
        ['알림 목록 이해', 6, 6],
        ['카톡 수신 확인', 4, 6],
        ['다시 쓸 의향 (5점)', 2.7, 5]
      ]
    },
    steps: [],
    note: '공통 의견: 수정 기능, 출발 시각 표시, 입력 안내 부족',
    say: '기능은 잘 동작했지만 다시 쓸 의향은 평균 2.7점으로 낮았습니다.'
  },
  {
    kind: 'real',
    label: '피드백 반영',
    title: '헷갈리는 입력은\n등록 전에 막습니다',
    visual: {
      type: 'app',
      input: '매일 아침 7시에 영하면 패딩 챙기라고 알려줘. 내일 9시까지 강남역도 가야 해',
      error: '알림이 여러 건 포함되어 있어요. 한 번에 하나씩 나눠 등록해 주세요.'
    },
    steps: [
      { op: 'wait', ms: 400 },
      { op: 'type' }, { op: 'wait', ms: 300 }, { op: 'press' },
      { op: 'loading', ms: 1300 }, { op: 'error' }
    ],
    note: '그 밖에: 출발 권장 시각 표시, 입력 예시 안내, AI 작성 표시',
    say: '피드백을 받아 잘못 등록될 입력은 안내 문구로 바로 알려주도록 고쳤습니다.'
  },
  {
    kind: 'end',
    label: '회고',
    title: '7일 동안 만들고,\n실제로 보냈습니다',
    retro: [
      ['해낸 것', '배포, 자동 발송, 6명 실사용'],
      ['아쉬운 것', '알림 수정, 차별화'],
      ['다음', '수정 기능, 위치 기반 알림']
    ],
    qr: [
      ['assets/qr-service.svg', '서비스'],
      ['assets/qr-repo.svg', 'GitHub']
    ],
    steps: [
      { op: 'wait', ms: 1200 },
      { op: 'sys', text: 'n8n 확인', dots: 1000 },
      { op: 'msg', time: '', text: '발표를 들어 주셔서 감사합니다. 궁금한 점 편하게 물어봐 주세요.' }
    ],
    say: '들어 주셔서 감사합니다.'
  }
];
