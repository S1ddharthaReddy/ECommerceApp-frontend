import { CircleAlert } from 'lucide-react';

export function ErrorAlert({ messages }: { messages: string[] }) {
  return (
    <div role="alert" className="flex gap-2 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <ul>{messages.map((message) => <li key={message}>{message}</li>)}</ul>
    </div>
  );
}
