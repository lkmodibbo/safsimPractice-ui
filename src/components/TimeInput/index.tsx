import { Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { lighten } from 'polished';
import { useEffect, useRef, useState } from 'react';

enum MedEnum {
  AM = 'AM',
  PM = 'PM',
}

interface IProps {
  date?: Date | moment.Moment;
  onChange?: (date: moment.Moment) => void;
  label?: string;
  disabled?: boolean;
}

const TimeInput: React.FC<IProps> = ({ date, onChange, label, disabled }) => {
  const defaultDate = date ? moment(date) : moment();
  const [hour, setHour] = useState<string>(defaultDate.format('h'));
  const [minute, setMinute] = useState<string>(defaultDate.format('mm'));
  const [medType, setMedType] = useState<MedEnum>(defaultDate.format('A') as MedEnum);

  const timeString = `${defaultDate.format('YYYY-MM-DD')} ${hour}:${minute} ${medType}`;
  const ref = useRef<any>(null);

  const handleAMPM = () => {
    if (parseInt(hour) === 12) {
      if (medType === MedEnum.PM) return parseInt(hour);
      else return 12 + parseInt(hour);
    } else {
      if (medType === MedEnum.PM) return 12 + parseInt(hour);
      else return parseInt(hour);
    }
  };

  useEffect(() => {
    const now = defaultDate;
    now.hour(handleAMPM());
    now.minute(parseInt(minute));
    now.second(0);
    onChange?.(now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hour, minute, medType, date]);

  useEffect(() => {
    if (date) {
      const def = date ? moment(date) : moment();
      setHour(def.format('h'));
      setMinute(def.format('mm'));
      setMedType(def.format('A') as MedEnum);
    }
  }, [date]);

  const handleMinute = (e) => {
    const num = /[^0-9]/gi;
    let val = e.target.value;
    val = val.replace(num, '0');
    if (val === '0') {
      setMinute('00');
    }
    if (parseInt(val) && parseInt(val) <= 60) {
      if (val.length === 1) {
        setMinute(`0${parseInt(val)}`);
      } else if (val.length === 3 && val.split('')[0] === '0') {
        setMinute(val.split('').slice(1).join(''));
      }
    }
  };

  const handleHour = (e) => {
    const num = /[^0-9]/gi;
    let val = e.target.value;
    val = val.replace(num, '');
    if (val === '') {
      setHour('');
    }
    if (parseInt(val) && parseInt(val) <= 12) {
      setHour(val);
      if (val.length === 2) {
        ref?.current?.focus();
      }
    }
  };

  return (
    <div>
      {label && (
        <Text
          size="10px"
          style={{
            textTransform: 'uppercase',
            fontWeight: 'bold',
          }}
        >
          {label}
        </Text>
      )}
      <div
        style={{
          alignItems: 'center',
          height: '42px',
          display: 'flex',
          background: lighten(0.28, Theme.PrimaryGrey),
          paddingTop: '0px',
          marginTop: '5px',
        }}
      >
        <div
          style={{
            display: 'flex',
            background: '#FFF',
            alignItems: 'center',
            height: '100%',
            border: `1px solid ${Theme.PrimaryBorderColor}`,
            borderRight: 'none',
          }}
        >
          <input
            value={hour}
            onChange={(e) => handleHour(e)}
            style={{
              height: '100%',
              border: 'none',
              outline: 'none',
              paddingLeft: '10px',
              width: '30px',
              fontSize: '12px',
            }}
            disabled={disabled}
          />
          <p>:</p>
          <input
            value={minute}
            ref={ref}
            onChange={(e) => handleMinute(e)}
            style={{
              height: '100%',
              border: 'none',
              outline: 'none',
              paddingLeft: '10px',
              width: '35px',
              fontSize: '12px',
            }}
            disabled={disabled}
          />
        </div>
        <div
          style={{
            display: 'flex',
            background: lighten(0.28, Theme.PrimaryGrey),
            height: '100%',
          }}
        >
          <div
            onClick={() => !disabled && setMedType(MedEnum.AM)}
            style={{
              paddingLeft: '10px',
              paddingRight: '10px',
              borderLeft: 'none',
              border: `1px solid ${
                medType === MedEnum.AM ? Theme.PrimaryColor : Theme.PrimaryBorderColor
              }`,
              cursor: 'pointer',
              color: medType === MedEnum.AM ? '#FFF' : '#000',
              background: medType === MedEnum.AM ? Theme.PrimaryColor : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-disabled={disabled}
          >
            <p>AM</p>
          </div>
          <div
            onClick={() => !disabled && setMedType(MedEnum.PM)}
            style={{
              paddingLeft: '10px',
              paddingRight: '10px',
              paddingTop: '0px',
              cursor: 'pointer',
              color: medType === MedEnum.PM ? '#FFF' : '#000',
              background: medType === MedEnum.PM ? Theme.PrimaryColor : 'transparent',
              borderLeft: 'none',
              border: `1px solid ${
                medType === MedEnum.PM ? Theme.PrimaryColor : Theme.PrimaryBorderColor
              }`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-disabled={disabled}
          >
            <p>PM</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeInput;
