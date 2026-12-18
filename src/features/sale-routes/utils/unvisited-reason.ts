export function getUnvisitedReasonLabel(pendingReasonCount?: number): string {
  return pendingReasonCount && pendingReasonCount > 0 ? 'chưa có lý do' : '';
}
