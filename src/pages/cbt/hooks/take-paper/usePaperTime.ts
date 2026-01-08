import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { useAppSelector } from 'redux/hooks/useAppSelector';

interface IProps {
  callback: () => void;
  submitIntervalAnswer: () => void;
}

let timer;
let stopTimer: any = null;

const usePaperTime = ({ callback }: IProps) => {
  // const duration = useAppSelector((state) => state.global.activePaperDuration);
  // const startTime = useAppSelector((state) => state.global.activePaperStartTime);
  const endTime = useAppSelector((state) => state.global.activePaperEndTime);
  const [stopLoop, setStopLoop] = useState(false);

  const [remainingTime, setRemainingTime] = useState<{
    timeLeft: string;
    secondsLeft?: number;
    initialized: boolean;
  }>({ timeLeft: '', secondsLeft: undefined, initialized: false });

  const callBackDebouncer = useCallback(() => {
    if (stopTimer) {
      clearTimeout(stopTimer);
    }

    stopTimer = setTimeout(() => {
      callback();
    }, 1000);
  }, [callback]);

  const stopAssessment = useCallback(() => {
    clearInterval(timer);
    if (!stopLoop) {
      callBackDebouncer();
    }
    setStopLoop(true);
  }, [callBackDebouncer, stopLoop]);

  useEffect(() => {
    if (endTime && !remainingTime?.initialized) {
      timer = setInterval(() => {
        const seconds = moment(endTime).diff(moment(), 'seconds');
        const time = moment.utc(seconds * 1000).format('HH:mm:ss');
        setRemainingTime({
          initialized: true,
          timeLeft: time,
          secondsLeft: seconds,
        });
      }, 1000);
    }
  }, [endTime, remainingTime?.initialized]);

  useEffect(() => {
    if (
      remainingTime?.initialized &&
      remainingTime?.secondsLeft &&
      remainingTime?.secondsLeft < 1
    ) {
      stopAssessment();
    }
  }, [remainingTime?.secondsLeft, remainingTime?.initialized, stopAssessment]);

  return {
    timeLeft: remainingTime?.timeLeft,
    initialized: remainingTime?.initialized,
  };
};

export default usePaperTime;
