export function EmptyState({
  message = 'Nothing here yet — add your first task.',
}: {
  message?: string;
}) {
  return <p className="empty-state">{message}</p>;
}
