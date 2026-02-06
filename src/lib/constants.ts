export const CATEGORIES = {
  era: {
    label: "⌛ 시대 (다중 선택 가능)",
    items: ["원시시대", "삼국시대", "고려시대", "조선시대", "일제강점기", "중세", "르네상스", "1920년대", "1930년대", "1940년대", "1950년대", "1960년대", "1970년대", "1980년대", "1990년대", "2000년대", "2010년대", "2020년대", "현대", "미래", "사이버펑크", "판타지", "스팀펑크", "빅토리아 시대"]
  },
  theme: {
    label: "💕 테마/소재 (다중 선택 가능)",
    items: ["첫사랑", "이별", "재회", "우정", "꿈/희망", "외로움", "추억", "힐링", "도시생활", "여행", "계절", "짝사랑", "복수", "모험", "청춘", "가족애", "성공", "실패", "자유", "저항", "평화", "그리움", "권태기", "고백", "기다림"]
  },
  perspective: {
    label: "👤 화자 시점",
    items: ["남성 1인칭", "여성 1인칭", "중성적 1인칭", "대화체", "독백체", "편지체", "듀엣 (남녀)", "나레이션", "3인칭 관찰자", "3인칭 전지적", "가상의 화자", "동물 시점", "사물 시점", "신(God)의 시점"]
  },
  timeframe: {
    label: "🌙 시간대 (다중 선택 가능)",
    items: ["새벽", "아침", "낮", "오후", "저녁", "밤", "자정", "일몰", "일출", "봄", "여름", "가을", "겨울", "크리스마스", "연말연시", "비오는 밤", "안개 낀 아침", "눈 내리는 오후", "황혼"]
  },
  element: {
    label: "✨ 특별 요소 (다중 선택 가능)",
    items: ["비오는 날", "눈오는 날", "별빛", "보름달", "편지", "전화", "사진", "커피", "꽃", "향기", "시계", "옥상", "바다", "기차역", "공항", "일기장", "낡은 기타", "LP 레코드", "소나기", "낙엽", "파도", "안개", "무지개", "촛불"]
  },
  location: {
    label: "🌍 가사 지역 (다중 선택 가능)",
    items: ["서울", "부산", "제주도", "도쿄", "파리", "뉴욕", "런던", "로마", "베를린", "시드니", "바르셀로나", "유럽", "아시아", "한국", "시골 마을", "우주 공간", "꿈속", "가상 세계", "강남역", "홍대", "해운대", "남산", "광화문"]
  },
  genre: {
    label: "🎸 장르 선택 (다중 선택 가능)",
    items: ["K-Pop", "발라드", "R&B", "힙합", "록", "EDM", "인디", "Alt-Pop", "팝 락", "일렉트로팝", "재즈", "시티팝", "트로트", "국악 크로스오버", "포크", "블루스", "메탈", "디스코", "하우스", "테크노", "펑크", "뉴에이지"]
  },
  mood: {
    label: "💫 분위기 / 감정 (다중 선택 가능)",
    items: ["감성적", "신나는", "우울한", "로맨틱", "파워풀", "몽환적", "향수적", "중독성", "행복한", "따뜻한", "세련된", "다크한", "웅장한", "미니멀한", "펑키한", "그루비한", "고독한", "서정적인", "긴박한", "청량한"]
  }
};

export const MV_ERAS = [
  { value: "none", label: "선택 안 함" },
  { value: "modern", label: "현대 (2020년대)" },
  { value: "2010s", label: "2010년대" },
  { value: "2000s", label: "2000년대" },
  { value: "1990s", label: "1990년대" },
  { value: "1980s", label: "1980년대" },
  { value: "1970s", label: "1970년대" },
  { value: "1960s", label: "1960년대" },
  { value: "1950s", label: "1950년대" },
  { value: "vintage", label: "빈티지 (복고풍)" },
  { value: "future", label: "미래" },
  { value: "timeless", label: "시대 불명" },
  { value: "joseon", label: "조선시대" },
  { value: "cyberpunk", label: "사이버펑크" },
  { value: "fantasy", label: "판타지" }
];

export const MV_COUNTRIES = [
  { value: "none", label: "선택 안 함" },
  { value: "korea", label: "한국" },
  { value: "japan", label: "일본" },
  { value: "china", label: "중국" },
  { value: "usa", label: "미국" },
  { value: "uk", label: "영국" },
  { value: "france", label: "프랑스" },
  { value: "italy", label: "이탈리아" },
  { value: "spain", label: "스페인" },
  { value: "germany", label: "독일" },
  { value: "europe", label: "유럽 (일반)" },
  { value: "asia", label: "아시아 (일반)" },
  { value: "latin", label: "라틴" },
  { value: "middle-east", label: "중동" },
  { value: "africa", label: "아프리카" },
  { value: "generic", label: "지역 불명" }
];

export const MV_LOCATION_MAP: Record<string, { en: string; ko: string }> = {
  city: { en: 'urban cityscape', ko: '도시 (도심, 거리)' },
  'urban-night': { en: 'urban night scene with neon lights', ko: '도시 야경 (네온)' },
  beach: { en: 'sunny beach with blue ocean', ko: '해변' },
  mountain: { en: 'majestic mountain landscape', ko: '산·자연' },
  forest: { en: 'mystical deep forest', ko: '숲' },
  desert: { en: 'vast desert dunes', ko: '사막' },
  indoor: { en: 'modern cozy indoor room', ko: '실내 (방, 스튜디오)' },
  rooftop: { en: 'urban rooftop view', ko: '옥상' },
  subway: { en: 'subway station or train', ko: '지하철' },
  cafe: { en: 'aesthetic cafe interior', ko: '카페' },
  restaurant: { en: 'fancy restaurant', ko: '레스토랑' },
  park: { en: 'green city park', ko: '공원' },
  bridge: { en: 'grand bridge architecture', ko: '다리' },
  warehouse: { en: 'industrial warehouse factory', ko: '창고·공장' },
  abandoned: { en: 'abandoned eerie place', ko: '버려진 장소' },
  abstract: { en: 'abstract conceptual background', ko: '추상적 배경' },
  river: { en: 'calm river bank', ko: '강·강변' },
  lake: { en: 'peaceful lake side', ko: '호수' },
  sea: { en: 'deep blue sea', ko: '바다·해상' },
  sky: { en: 'vast sky with clouds', ko: '하늘·구름' },
  street: { en: 'narrow city street', ko: '거리·골목' },
  alley: { en: 'dark alleyway', ko: '골목길' },
  building: { en: 'modern architecture building', ko: '빌딩' },
  'rooftop-night': { en: 'rooftop with city night lights', ko: '옥상 야경' },
  station: { en: 'busy station terminal', ko: '역·터미널' },
  airport: { en: 'airport terminal or runway', ko: '공항' },
  car: { en: 'inside a car', ko: '차 안' },
  train: { en: 'inside a train car', ko: '기차 안' },
  bar: { en: 'dimly lit bar or pub', ko: '바·펍' },
  club: { en: 'vibrant dance club', ko: '클럽' },
  concert: { en: 'live concert stage', ko: '공연장' },
  school: { en: 'school classroom or hallway', ko: '학교' },
  library: { en: 'quiet library with books', ko: '도서관' },
  museum: { en: 'art museum or gallery', ko: '미술관·박물관' },
  church: { en: 'solemn church or cathedral', ko: '교회·성당' },
  temple: { en: 'traditional temple', ko: '사찰·절' },
  hospital: { en: 'clean hospital hallway', ko: '병원' },
  hotel: { en: 'luxurious hotel lobby', ko: '호텔·로비' },
  bedroom: { en: 'private bedroom', ko: '침실' },
  kitchen: { en: 'modern kitchen', ko: '주방' },
  bathroom: { en: 'aesthetic bathroom', ko: '욕실' },
  balcony: { en: 'balcony with a view', ko: '발코니·테라스' },
  garden: { en: 'beautiful flower garden', ko: '정원·뜰' },
  farm: { en: 'peaceful farm field', ko: '농장·들판' },
  vineyard: { en: 'lush vineyard', ko: '포도밭' },
  snow: { en: 'snowy white field', ko: '눈·설원' },
  rain: { en: 'heavy rain scene', ko: '비·빗속' },
  sunset: { en: 'beautiful sunset horizon', ko: '일몰·석양' },
  sunrise: { en: 'glowing sunrise morning', ko: '일출' },
  'night-sky': { en: 'starry night sky', ko: '밤하늘·별' },
  underwater: { en: 'mystical underwater scene', ko: '수중·물속' },
  stadium: { en: 'large sports stadium', ko: '경기장' },
  parking: { en: 'underground parking lot', ko: '주차장' },
  'bridge-night': { en: 'bridge with night lights', ko: '다리 야경' },
  'rooftop-pool': { en: 'rooftop swimming pool', ko: '루프탑 풀' },
  'rooftop-garden': { en: 'rooftop garden terrace', ko: '옥상 정원' },
};

export const MV_LIGHTING = [
  { value: "none", label: "선택 안 함" },
  { value: "natural", label: "자연광 (Natural)" },
  { value: "soft", label: "부드운 조명 (Soft)" },
  { value: "dramatic", label: "드라마틱 조명 (Dramatic)" },
  { value: "warm", label: "따뜻한 느낌 (Warm)" },
  { value: "cool", label: "차가운 느낌 (Cool)" },
  { value: "neon", label: "네온 사인 (Neon)" },
  { value: "golden-hour", label: "노을 (Golden Hour)" },
  { value: "blue-hour", label: "매직 아워 (Blue Hour)" },
  { value: "studio", label: "스튜디오 조명" },
  { value: "cinematic", label: "시네마틱 조명" }
];

export const MV_CAMERA = [
  { value: "none", label: "선택 안 함" },
  { value: "close-up", label: "클로즈업 (Close-up)" },
  { value: "wide-shot", label: "풀샷 (Wide Shot)" },
  { value: "medium-shot", label: "미디엄 샷" },
  { value: "dolly", label: "달리 샷 (Dolly)" },
  { value: "tracking", label: "트래킹 샷" },
  { value: "pan", label: "팬 (Pan)" },
  { value: "tilt", label: "틸트 (Tilt)" },
  { value: "handheld", label: "핸드헬드 (Handheld)" },
  { value: "steady-cam", label: "스테디캠 (Steady-cam)" },
  { value: "drone", label: "드론 샷 (Drone)" }
];

export const MV_MOODS = [
  { value: "none", label: "선택 안 함" },
  { value: "romantic", label: "로맨틱 (Romantic)" },
  { value: "melancholic", label: "우울한 (Melancholic)" },
  { value: "energetic", label: "활기찬 (Energetic)" },
  { value: "peaceful", label: "평화로운 (Peaceful)" },
  { value: "mysterious", label: "신비로운 (Mysterious)" },
  { value: "nostalgic", label: "향수적인 (Nostalgic)" },
  { value: "dramatic", label: "극적인 (Dramatic)" },
  { value: "dreamy", label: "몽환적인 (Dreamy)" },
  { value: "intense", label: "강렬한 (Intense)" },
  { value: "gentle", label: "부드운 (Gentle)" }
];

export const LYRICS_LENGTHS = [
  { value: "short", label: "짧음 (1절 중심)" },
  { value: "medium", label: "보통 (일반적인 곡 구성)" },
  { value: "long", label: "긺 (서사가 풍부한 구성)" }
];

export const SOUND_SETTINGS = [
  "Hi-Fi (전문가급)", "스튜디오 마스터", "클린 믹스", "선명하고 웅장한", 
  "스테레오 (표준)", "와이드 스테레오", "바이너럴 (3D)", "공간 음향", "서라운드 사운드",
  "모노 (빈티지)", "로파이 (감성적)", "바이닐 질감 (LP)", "카세트 테이프", "아날로그의 따스함",
  "라디오 필터", "전화기 효과", "물속 효과", "디스토션 (왜곡)", "비트크러시 (디지털 노이즈)"
];

export const SUNO_VENUES = [
  "스튜디오 (드라이)", "거실", "침실", "작은 바", "재즈 클럽", "라이브 하우스",
  "콘서트 홀", "오페라 하우스", "대성당", "대형 스타디움", "아레나",
  "야외 페스티벌", "숲속의 메아리", "깊은 동굴", "산골짜기", "협곡",
  "지하철역", "텅 빈 창고", "주차장", "욕실 반향", 
  "텅 빈 복도", "수중 홀", "우주의 진공"
];

export const VOCAL_STYLES = [
  "👧 소녀 (맑은, 청량한)", "👱‍♀️ 젊은 여성 (세련된, 팝)", "👩 성인 여성 (풍부한, 깊은)", "👩‍🦳 중년 여성 (허스키, 연륜)", "👩‍🎤 여성 벨팅 (파워풀)", "👸 여성 오페라틱", "💨 여성 브레시 (숨소리 섞인)", "🍯 여성 실키 (매끄러운)",
  "👦 소년 (순수한, 하이톤)", "👱‍♂️ 젊은 남성 (트렌디, 알앤비)", "👨 성인 남성 (중저음, 안정된)", "🧔 중년 남성 (거친, 블루지)", "🎸 남성 그로울링 (강렬한)", "🤵 남성 바리톤 (클래식)", "🚬 남성 라스피 (허스키)", "🌊 남성 딥 베이스",
  "👫 남녀 듀엣", "🤖 오토튠 (트랩/EDM)", "📟 보코더/신스 보컬", "🤫 위스퍼링 (속삭임)", "🎭 연극적인/나레이션", "🌈 중성적인 (Androgynous)"
];

export const VOCAL_PARTS = [
  "Intro", "Verse 1", "Verse 2", "Verse 3", "Pre-Chorus", "Chorus", "Chorus 2", "Bridge", "Hook", "Outro", "Final Chorus", "Post-Chorus"
];

export const INSTRUMENTS = [
  "그랜드 피아노", "업라이트 피아노", "로즈 일렉 피아노", "해먼드 오르간", "아날로그 신시사이저", "디지털 신스 패드",
  "어쿠스틱 기타", "나일론 기타", "클린 일렉 기타", "디스토션 기타", "베이스 기타", "신스 베이스", "바이올린", "첼로", "하프", "우클렐레",
  "드럼 키트", "808 비트", "Lo-Fi 드럼", "퍼커션 (젬베/쉐이커)", "심벌즈", "박수 소리 (Claps)",
  "색소폰", "트럼펫", "플루트", "하모니카", "해금", "가야금", "얼후", "시타르"
];

export const TEMPO_PRESETS = [60, 70, 82, 90, 120, 140, 160, 180];
