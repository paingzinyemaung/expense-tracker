import { useCallback, useEffect, useState } from 'react';

// စက္ကန့်ရေတွက်ချိန် (ကုဒ်ပြန်ပို့ခလုတ်အတွက်)
export function useCountdown(initial = 0) {
  const [seconds, setSeconds] = useState(initial);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const start = useCallback((n: number) => setSeconds(n), []);
  return { seconds, start };
}
