// 금액과 날짜 표시. 날짜는 항상 한국 시간으로 보여 줍니다.

/** 350,000원 */
export function formatWon(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
function dateParts(iso: string) {
  const part = Object.fromEntries(dateFormat.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]));
  return { date: `${part.year}.${part.month}.${part.day}`, weekday: part.weekday, time: `${part.hour}:${part.minute}` };
}

/** 2027.01.05 */
export function formatDate(iso: string) {
  return dateParts(iso).date;
}

/** 2027.01.05 14:20 */
export function formatDateTime(iso: string) {
  const { date, time } = dateParts(iso);
  return `${date} ${time}`;
}

/** 2027.02.20(토) 13:00~14:30. 자정을 넘기면 끝나는 날짜도 함께 보여 줌 */
export function formatPeriod(startIso: string, endIso: string) {
  const start = dateParts(startIso);
  const end = dateParts(endIso);
  const endText = start.date === end.date ? end.time : `${end.date}(${end.weekday}) ${end.time}`;
  return `${start.date}(${start.weekday}) ${start.time}~${endText}`;
}
