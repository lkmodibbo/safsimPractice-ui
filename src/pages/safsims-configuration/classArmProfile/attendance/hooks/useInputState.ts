import { useState } from 'react';

const useInputState = <T>(
  initialValue: T,
  extra?: string,
): [T, (newValue: T) => void, (() => void)?, (() => void)?] => {
  const [value, setValue] = useState<T>((extra ? initialValue + ' ' + extra : initialValue) as T);

  const onFocuse = () => {
    setValue((prev) => {
      if (typeof prev === 'string') {
        const parsedValue = parseInt(prev);
        return isNaN(parsedValue) ? prev : (parsedValue as T);
      }
      return prev;
    });
  };

  const onBlur = () => {
    const extraValue = extra ? extra : '';
    setValue((prev) => (prev + ' ' + extraValue) as T);
  };

  return [value, setValue, onFocuse, onBlur];
};

export default useInputState;
