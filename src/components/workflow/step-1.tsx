
"use client";

import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Project } from '@/lib/types';
import { Save, PenLine, Wand2, Plus, Music2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { generateLyricsFromTheme } from '@/ai/flows/generate-lyrics-from-theme';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Step1Props {
  project: Project;
  onUpdate: (data: Partial<Project>) => void;
  onNext: () => void;
}

const CATEGORIES = {
  era: {
    label: "⌛ 시대 (다중 선택 가능)",
    items: ["원시시대", "삼국시대", "고려시대", "조선시대", "일제강점기", "중세", "르네상스", "빅토리아시대", "1920년대", "1930년대", "1940년대", "50년대", "60년대", "70년대", "80년대", "90년대", "2000년대", "2010년대", "2020년대", "현대", "근미래", "미래", "먼 미래", "AI 시대", "로봇 시대", "우주 시대", "가상현실 시대", "VR/AR 시대", "메타버스", "나노 기술 시대", "생명공학 시대", "양자 시대", "포스트 아포칼립스", "디스토피아", "유토피아", "포스트 휴먼", "트랜스휴머니즘", "싱귤래리티", "기후 변화 후", "환경 재생 시대", "외계 문명", "첫 접촉", "시간 여행", "평행 우주", "다차원", "멀티버스", "판타지", "미래 판타지", "스팀펑크", "사이버펑크", "바이오펑크", "솔라펑크", "디젤펑크", "아톰펑크"]
  },
  theme: {
    label: "💕 테마/소재 (다중 선택 가능)",
    items: ["첫사랑", "이별", "재회", "짝사랑", "우정", "자아성찰", "꿈/희망", "성장", "외로움", "추억", "사랑고백", "질투", "그리움", "후회", "용서", "이별 후", "재회의 기쁨", "가족", "친구", "동료", "자신감", "도전", "포기하지 않기", "힐링", "위로", "격려", "새로운 시작", "과거", "현재", "미래", "도시생활", "일상", "여행", "계절", "밤", "새벽", "비", "눈", "해변", "산", "카페", "학교", "직장", "집", "파티", "축제", "결혼", "이혼", "상실", "치유", "감사", "축하", "응원", "희망", "절망", "복수", "용기", "자유", "독립", "성공", "실패", "노력", "인내", "변화", "시간", "기억", "잊혀짐", "재발견", "자기계발", "꿈", "환상", "현실", "판타지", "SF", "미스터리", "스릴", "📚 소설 오마주", "📖 시 오마주", "🎵 노래 오마주", "🎨 미술 오마주", "🎬 영화 오마주", "🎭 연극 오마주", "📜 클래식 문학 오마주", "📝 현대 문학 오마주", "✍️ 시적 표현 오마주", "📚 서사시 오마주", "💭 서정시 오마주", "🎶 민요 오마주", "🎤 발라드 오마주", "🖼️ 회화 오마주", "🗿 조각 오마주", "🏛️ 건축 오마주", "✨ 문학적 상상력", "🎨 예술적 영감", "📖 문학적 비유", "🌙 시적 이미지", "📖 서사적 스토리텔링", "💫 문학적 메타포"]
  },
  perspective: {
    label: "👤 화자 시점",
    items: ["남성 1인칭", "여성 1인칭", "남성 2인칭", "여성 2인칭", "남성 3인칭", "여성 3인칭", "중성적 1인칭", "중성적 3인칭", "대화체", "독백체", "서술체", "편지체", "일기체", "회상체", "질문체", "명령체", "청유체", "감탄체", "부탁체", "고백체", "고민체", "그리움체", "위로체", "격려체", "설명체", "묘사체", "비유체", "은유체", "직설체", "간접체", "시적 표현", "구어체", "문어체", "반말체", "존댓말체", "듀엣 (남녀)", "듀엣 (동성)", "합창", "대화 (2인)", "대화 (3인 이상)", "나레이션", "관찰자 시점", "전지적 시점"]
  },
  timeframe: {
    label: "🌙 시간대 (다중 선택 가능)",
    items: ["새벽", "아침", "오전", "낮", "정오", "오후", "저녁", "저녁노을", "일몰", "황혼", "자정", "심야", "봄", "여름", "가을", "겨울", "초봄", "늦봄", "초여름", "한여름", "초가을", "늦가을", "초겨울", "한겨울", "연말", "연초", "생일", "기념일", "휴일", "평일", "주말"]
  },
  element: {
    label: "✨ 특별 요소 (다중 선택 가능)",
    items: ["비오는 날", "소나기", "눈오는 날", "첫눈", "바람", "무지개", "별빛", "보름달", "초승달", "일출", "일몰", "편지", "전화", "사진", "일기", "노래", "음악", "라디오", "영화", "책", "약속", "만남", "기다림", "설렘", "커피", "차", "술", "와인", "케이크", "선물", "꽃", "장미", "벚꽃", "단풍", "향기", "향수", "촛불", "불꽃놀이", "거울", "창문", "우산", "시계", "반지", "휴대폰", "고양이", "강아지", "하늘", "달", "별", "도시의 불빛", "네온사인", "옥상", "베란다", "계단", "엘리베이터", "차", "버스", "지하철", "기차", "비행기", "자전거", "피아노", "기타", "바이올린", "드럼"]
  },
  location: {
    label: "🌍 가사 지역 (다중 선택 가능)",
    items: ["유럽", "아시아", "북미", "남미", "아프리카", "오세아니아", "한국", "일본", "중국", "대만", "홍콩", "태국", "베트남", "인도네시아", "필리핀", "싱가포르", "말레이시아", "인도", "프랑스", "영국", "독일", "이탈리아", "스페인", "네덜란드", "벨기에", "스위스", "오스트리아", "그리스", "포르투갈", "스웨덴", "노르웨이", "덴마크", "핀란드", "러시아", "체코", "폴란드", "미국", "캐나다", "멕시코", "서울", "부산", "인천", "대구", "대전", "광주", "울산", "경기도", "강원도", "충청도", "전라도", "경상도", "제주도", "뉴욕", "로스앤젤레스", "파리", "런던", "도쿄", "베이징", "상하이", "방콕", "싱가포르", "홍콩", "시드니", "멜버른", "베를린", "로마", "마드리드", "암스테르담", "바르셀로나", "비엔나", "프라하", "부다페스트", "리스본", "아테네", "모스크바", "스톡홀름", "오슬로", "코펜하겐", "헬싱키"]
  },
  genre: {
    label: "🎸 장르 선택 (다중 선택 가능)",
    items: ["K-Pop", "발라드", "R&B", "힙합", "록", "EDM", "인디", "Alt-Pop", "팝 락", "일렉트로팝", "댄스팝", "재즈", "소울", "펑크", "컨트리", "포크", "어쿠스틱", "트랩", "하우스", "테크노", "앰비언트", "로파이", "신스웨이브", "시티팝", "트로트", "발라드 록", "이모", "펑크", "메탈", "레게", "라틴", "보사노바", "삼바", "살사", "블루스", "가스펠", "디스코", "스윙", "비밥", "스무스 재즈", "퓨전", "프로그레시브 록", "포스트 록", "그런지", "얼터너티브 록", "인디 록", "소프트 록", "하드 록", "헤비 메탈", "데스 메탈", "누 메탈", "팝 펑크", "이모 록", "스크리모", "하드코어", "덥스텝", "드럼 앤 베이스", "트랜스", "프로그레시브 하우스", "딥 하우스", "테크 하우스", "퓨처 하우스", "빅룸", "퓨처 베이스", "칠스텝", "멜로딕 덥스텝", "드릴", "클라우드 랩", "멈블 랩", "컨셔스 힙합", "올드스쿨 힙합", "뉴잭스윙", "네오 소울", "컨템포러리 R&B", "얼터너티브 R&B", "소울 팝", "인디 팝", "신스 팝", "드림 팝", "슈게이즈", "칠 팝", "트로피컬 하우스", "아프로비트", "레게톤", "키좀바", "플라멩코", "켈틱", "블루그래스", "컨트리 팝", "컨트리 록", "포크 록", "인디 포크", "싱어송라이터", "어쿠스틱 팝", "언플러그드", "클래식", "오케스트라", "시네마틱", "에픽", "뉴에이지", "월드 뮤직", "에스닉", "전통"]
  },
  mood: {
    label: "💫 분위기 / 감정 (다중 선택 가능)",
    items: ["감성적", "신나는", "우울한", "로맨틱", "파워풀", "몽환적", "향수적", "서사적", "중독성", "위로", "행복한", "슬픈", "분노한", "평화로운", "에너지 넘치는", "차분한", "강렬한", "부드운", "신비로운", "어두운", "밝은", "따뜻한", "시원한", "열정적인", "애정 어린", "달콤쌉쌀한", "희망적인", "절망적인", "승리감", "패배감", "자신감 있는", "연약한", "반항적인", "순종적인", "장난스러운", "진지한", "재미있는", "드라마틱한", "미니멀한", "복잡한", "단순한", "고급스러운", "겸손한", "우아한", "거친", "부드러운", "세련된", "야생적인", "길들여진", "자유로운", "갇힌", "해방감", "억제된", "폭발적인", "확장적인", "친밀한", "거리감 있는", "가까운", "먼", "시대를 초월한", "현대적인", "클래식한", "미래적인", "레트로", "빈티지", "동시대의"]
  }
};

const SUNO_TAGS = ["발라드", "팝 록", "R&B", "K-Pop", "어쿠스틱"];

export function Step1({ project, onUpdate, onNext }: Step1Props) {
  const [loading, setLoading] = useState(false);
  const [isRefOpen, setIsRefOpen] = useState(false);
  const { toast } = useToast();

  const handleToggleTag = (categoryKey: string, item: string) => {
    const fieldKey = categoryKey === 'length' ? 'lyricLength' : `selected${categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1)}s`;
    
    if (categoryKey === 'length') {
      onUpdate({ lyricLength: project.lyricLength === item ? undefined : item });
      return;
    }

    const current = (project[fieldKey as keyof Project] as string[]) || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    
    onUpdate({ [fieldKey]: updated });
  };

  const handleSunoTagClick = (tag: string) => {
    const current = project.sunoStylePrompt || "";
    if (current.includes(tag)) return;
    onUpdate({ sunoStylePrompt: current ? `${current}, ${tag}` : tag });
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const themeString = [
        ...(project.selectedEras || []),
        ...(project.selectedThemes || []),
        ...(project.selectedPerspectives || []),
        ...(project.selectedTimeframes || []),
        ...(project.selectedElements || []),
        ...(project.selectedLocations || []),
        project.additionalKeywords,
        project.lyricLength
      ].filter(Boolean).join(", ");

      const genreString = (project.selectedGenres || []).join(", ");
      const moodString = (project.selectedMoods || []).join(", ");

      const result = await generateLyricsFromTheme({
        theme: themeString || '자유 주제',
        genre: genreString || 'K-Pop',
        style: moodString || '감성적'
      });
      
      onUpdate({ originalLyrics: result.lyrics });
      toast({ title: "가사 생성됨", description: "AI가 요청하신 조건에 맞춰 가사를 작성했습니다." });
    } catch (error) {
      toast({ variant: "destructive", title: "생성 실패", description: "가사 생성 중 오류가 발생했습니다." });
    } finally {
      setLoading(false);
    }
  };

  const renderTagGroup = (key: string, data: { label: string, items: string[] }) => (
    <div className="space-y-3" key={key}>
      <Label className="text-[13px] font-bold text-foreground/90 flex items-center gap-2">
        {data.label}
      </Label>
      <div className="flex flex-wrap gap-1.5">
        {data.items.map(item => {
          const fieldKey = key === 'length' ? 'lyricLength' : `selected${key.charAt(0).toUpperCase() + key.slice(1)}s`;
          const isSelected = key === 'length' 
            ? project.lyricLength === item 
            : ((project[fieldKey as keyof Project] as string[]) || []).includes(item);
          
          return (
            <Badge 
              key={item} 
              variant={isSelected ? "default" : "secondary"} 
              className={`cursor-pointer px-3 py-1 text-[11px] font-medium transition-all ${
                isSelected 
                  ? 'bg-primary text-white scale-105 shadow-sm' 
                  : 'bg-[#1e293b] hover:bg-[#2d3a4f] text-muted-foreground'
              }`}
              onClick={() => handleToggleTag(key, item)}
            >
              {item}
            </Badge>
          );
        })}
        <Badge variant="outline" className="cursor-pointer border-dashed border-muted-foreground/50 text-[11px] text-muted-foreground hover:bg-white/5">
          <Plus className="h-3 w-3 mr-1" /> 기타(추가)
        </Badge>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-7xl mx-auto">
      <div className="flex flex-col items-center gap-2 text-center mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          가사 작성
        </h2>
        <p className="text-sm text-muted-foreground">직접 작성하거나 AI가 생성해드립니다</p>
      </div>

      <div className="flex gap-2 p-1 bg-[#1e293b]/50 rounded-xl border border-white/5 w-fit mx-auto mb-10">
        <Button 
          variant={project.isManualEntry ? "default" : "ghost"} 
          size="sm" 
          className={`h-10 gap-2 px-8 rounded-lg transition-all ${project.isManualEntry ? 'bg-[#facc15] text-black font-bold shadow-md' : 'text-muted-foreground'}`}
          onClick={() => onUpdate({ isManualEntry: true })}
        >
          ✍️ 직접 작성
        </Button>
        <Button 
          variant={!project.isManualEntry ? "default" : "ghost"} 
          size="sm" 
          className={`h-10 gap-2 px-8 rounded-lg transition-all ${!project.isManualEntry ? 'bg-[#facc15] text-black font-bold shadow-md' : 'text-muted-foreground'}`}
          onClick={() => onUpdate({ isManualEntry: false })}
        >
          🤖 AI 생성
        </Button>
      </div>

      <Card className="bg-[#0f172a] border-white/5 shadow-2xl overflow-hidden rounded-2xl">
        <CardContent className="p-8 space-y-10">
          {project.isManualEntry ? (
            <div className="space-y-10">
              <div className="space-y-3">
                <Label className="text-[15px] font-bold text-foreground/90 flex items-center gap-2">곡 제목 (한글/영어)</Label>
                <Input 
                  placeholder="예: 별빛 아래서 (Under the Starlight)" 
                  className="bg-[#1e293b]/40 border-white/10 h-14 text-lg focus:ring-primary focus:border-primary transition-all rounded-xl"
                  value={project.title} 
                  onChange={(e) => onUpdate({ title: e.target.value })}
                />
              </div>
              
              <div className="space-y-3">
                <Label className="text-[15px] font-bold text-foreground/90 flex items-center gap-2">
                  가사 내용 (지시어 포함 가능)
                </Label>
                <Textarea 
                  placeholder="여기에 가사를 입력해주세요. 지시어를 포함하여 작성할 수 있습니다.&#10;&#10;예시 (지시어 포함):&#10;[Intro]&#10;[Tempo: 68 BPM] [Vocal: Breathless whisper] [Reverb: Wide stereo]&#10;어둠 속에 빛나는 별처럼&#10;너의 눈동자가 날 비춰..."
                  className="bg-[#1e293b]/40 border-white/10 min-h-[400px] text-base font-mono leading-relaxed focus:ring-primary focus:border-primary rounded-xl scrollbar-hide"
                  value={project.originalLyrics || ''}
                  onChange={(e) => onUpdate({ originalLyrics: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <Label className="text-[15px] font-bold text-foreground/90 flex items-center gap-2">
                  🎵 수노 스타일 프롬프트 (선택사항)
                </Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {SUNO_TAGS.map(tag => (
                    <Badge 
                      key={tag} 
                      variant="secondary" 
                      className="cursor-pointer bg-[#1e293b] hover:bg-white hover:text-black text-muted-foreground px-4 py-1.5 transition-all rounded-lg"
                      onClick={() => handleSunoTagClick(tag)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <Textarea 
                  placeholder="전체 노래에 대한 스타일 프롬프트를 작성하세요. 장르, 분위기, 박자, 보컬, 악기 등을 포함할 수 있습니다.&#10;&#10;예시: K-Pop Ballad, emotional, 72 BPM, soft and warm vocals, piano and strings..."
                  className="bg-[#1e293b]/40 border-white/10 min-h-[150px] text-sm font-mono leading-relaxed rounded-xl scrollbar-hide"
                  value={project.sunoStylePrompt || ''}
                  onChange={(e) => onUpdate({ sunoStylePrompt: e.target.value })}
                />
                <p className="text-[11px] text-muted-foreground">
                  💡 이 프롬프트는 2단계 수노 변환 단계의 스타일 프롬프트에 자동으로 반영됩니다.
                </p>
              </div>

              <Collapsible open={isRefOpen} onOpenChange={setIsRefOpen} className="w-full space-y-2">
                <div className="flex items-center justify-between p-4 bg-[#1e293b]/30 rounded-xl border border-white/5">
                  <Label className="text-[15px] font-bold flex items-center gap-2">📚 참고 가사 (선택사항)</Label>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="hover:bg-white/5">
                      {isRefOpen ? '접기' : '펼치기'} {isRefOpen ? <ChevronUp className="h-4 w-4 ml-1" /> : <ChevronDown className="h-4 w-4 ml-1" />}
                    </Button>
                  </CollapsibleTrigger>
                </div>
                <CollapsibleContent>
                  <Textarea 
                    placeholder="참고할만한 다른 가사가 있다면 입력해주세요."
                    className="bg-[#1e293b]/40 border-white/10 min-h-[200px] text-sm font-mono leading-relaxed rounded-xl scrollbar-hide mt-2"
                    value={project.referenceLyrics || ''}
                    onChange={(e) => onUpdate({ referenceLyrics: e.target.value })}
                  />
                </CollapsibleContent>
              </Collapsible>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="grid grid-cols-1 gap-10">
                {Object.entries(CATEGORIES).map(([key, data]) => {
                  if (['location', 'genre', 'mood'].includes(key)) return null;
                  return renderTagGroup(key, data);
                })}
                
                <div className="space-y-4">
                  <Label className="text-[13px] font-bold text-foreground/90">📝 추가 키워드 (선택사항)</Label>
                  <Input 
                    placeholder="예: 커피향, 창문, 오래된 노래..." 
                    className="bg-[#1e293b]/40 border-white/10 h-12 rounded-xl focus:ring-primary"
                    value={project.additionalKeywords || ''}
                    onChange={(e) => onUpdate({ additionalKeywords: e.target.value })}
                  />
                  <p className="text-[11px] text-muted-foreground italic">
                    💡 가사 길이를 선택하지 않으면 제한 없음으로 생성됩니다 • 선택된 항목을 다시 클릭하면 해제됩니다
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-10 pt-10 border-t border-white/5">
            {renderTagGroup('location', CATEGORIES.location)}
            {renderTagGroup('genre', CATEGORIES.genre)}
            {renderTagGroup('mood', CATEGORIES.mood)}
          </div>

          <div className="pt-10 space-y-6">
            <Button 
              onClick={handleGenerate} 
              disabled={loading} 
              className="w-full h-16 text-lg font-bold bg-white text-black hover:bg-white/90 rounded-2xl shadow-xl transition-all hover:scale-[1.01] active:scale-[0.99] gap-3"
            >
              <Sparkles className="h-6 w-6 text-purple-600" />
              {loading ? "AI가 영감을 얻는 중..." : "AI로 4개 가사 생성하기"}
            </Button>
            
            <div className="flex justify-center">
              <Button onClick={onNext} className="h-12 px-16 text-base font-bold rounded-xl bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg gap-2">
                다음 단계로 <ChevronDown className="h-4 w-4 rotate-270" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <footer className="text-center space-y-2 py-10 opacity-60">
        <p className="text-sm font-medium">🎵 Music Creator - AI 가사 & 수노 프롬프트 & 마케팅 자료 생성기</p>
        <p className="text-xs text-muted-foreground">Powered by Google Gemini AI & ChatGPT ✨ | 뮤직모리 채널</p>
      </footer>
    </div>
  );
}
