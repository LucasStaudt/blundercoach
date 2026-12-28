/** Victor's black knight, with a scarf in the club colours. */
export function NemesisIcon({ className }: { className?: string }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 128 128">
    <circle cx="64" cy="64" r="58" fill="var(--color-gold)" stroke="currentColor" strokeWidth="4"/>
    <path fill="var(--color-sun)" stroke="currentColor" strokeWidth="4" d="M68 77l46-19-9 14 18 6-43 9 32 12-21 1-5 10-26-22z"/>
    <path fill="currentColor" d="M30 107v-9c0-13 21-20 24-39L33 75l-15-7-3-14 26-26 2-17 16 11 13-12 1 16q35 13 25 62l-8 10v9z"/>
    <path fill="white" d="M38 43l20-7-7 10-12 1zM24 59l5-3 3 4-6 3zM76 34q18 12 14 33z"/>
    <path fill="var(--color-sun)" stroke="currentColor" strokeWidth="3" d="M43 71l53 8-3 14-57-10z"/>
    <path stroke="currentColor" strokeWidth="8" d="M24 105h77"/>
    <path stroke="white" strokeWidth="3" d="M37 98h45"/>
  </svg>;
}
