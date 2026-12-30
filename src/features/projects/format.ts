// 프로젝트 화면에서 함께 쓰는 값과 표시 방법. 시간은 항상 한국 시간으로 다룹니다.
export const SIDO = [
  "서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", "경기",
  "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주",
];

const dateTime = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric",
  weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

export const formatWon = (amount: number) => `${amount.toLocaleString("ko-KR")}원`;

/** 입력칸 값(2027-02-20T13:00)을 한국 시간으로 읽기. 잘못된 값이면 null */
export function parseKst(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+09:00`);
  return !Number.isNaN(date.getTime()) && toKstInput(date) === value ? date : null;
}

/** 시각을 입력칸 값(한국 시간)으로 바꾸기 */
export function toKstInput(date: Date) {
  return new Date(date.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 16);
}
