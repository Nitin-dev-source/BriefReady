export default function CharacterCounter({ count, maxLength }) {
  const isOverLimit = maxLength && count > maxLength;

  return (
    <span
      className={`char-counter ${isOverLimit ? 'char-counter--limit' : ''}`}
      aria-live="polite"
    >
      {count.toLocaleString()}
      {maxLength ? ` / ${maxLength.toLocaleString()} characters` : ' characters'}
    </span>
  );
}
