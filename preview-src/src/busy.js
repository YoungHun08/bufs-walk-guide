// 本のページがめくれている最中かどうか。
// めくっている間に地図やロードビューを作ると、その瞬間に動きが引っかかるので、終わるまで待ってもらう。
export const busy = { turning: false };
export function whenIdle(fn) {
  const tick = () => (busy.turning ? setTimeout(tick, 120) : fn());
  tick();
}
