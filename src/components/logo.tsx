export function Logo() {
  return (
    <div className="flex items-center gap-2 font-semibold">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7 text-primary"
      >
        <path d="M16 8c-1.5 2-3.5 2.5-5 1.5-2.5-1.5-2.5-5-1-7-1.5 2.5-3 5-1 7.5 0 0-2-2-4.5-1.5s-2 4.5 0 6c2 1.5 3.5-1 4-2 .5-1-1-3-1-3s1.5 1.5 3 1.5c1.5 0 2.5-1 2.5-2.5s-1-2.5-2.5-2.5c-1.5 0-2.5 1-2.5 2.5" />
        <path d="M14 6.5c0-1.5.5-3.5-1-4.5" />
        <path d="M12.5 10c-1 2.5.5 4.5 2.5 4.5s3.5-2 3.5-4.5-1.5-4-3.5-4-2.5 1.5-2.5 4.5z" />
        <path d="M15 11.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z" />
      </svg>
      <span className="font-headline text-lg">Meu Dinheirinho</span>
    </div>
  );
}
