export function Status({ children }: { children: string }) {
  return (
    <span className={`status ${children.toLowerCase().replaceAll(' ', '-')}`}>
      {children}
    </span>
  );
}
