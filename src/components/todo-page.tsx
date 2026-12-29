/** 아직 안 만든 화면 자리표시. 담당자가 자기 화면을 만들면서 교체 */
export function TodoPage({ title, owner }: { title: string; owner: string }) {
  return (
    <section>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-neutral-600">준비 중인 화면입니다. 담당: {owner}</p>
    </section>
  );
}
