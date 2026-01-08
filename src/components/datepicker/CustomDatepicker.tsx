import { Input } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import Calendar from 'rc-calendar';
import 'rc-calendar/assets/index.css';
import enUS from 'rc-calendar/lib/locale/en_US';
import zhCN from 'rc-calendar/lib/locale/zh_CN';
import Picker from 'rc-calendar/lib/Picker';
import React, { useState } from 'react';
import styled, { css } from 'styled-components';

const Label = styled.div`
  display: inline-block;
  /* position: absolute; */
  margin-bottom: 8px;

  & label {
    text-transform: uppercase;
    ${(props) =>
      props.theme.noLabelUpperCase &&
      css`
        text-transform: none;
      `}
    position: relative;
    font-weight: 700;
    display: inline-block;
    font-size: 0.9em;

    &::after {
      ${(props) =>
        props.required &&
        css`
          content: '*';
          color: ${Theme.PrimaryRed};
          position: absolute;
          top: -2px;
          margin-left: 2px;
        `}
    }
  }
`;

const format = 'DD/MM/YYYY';
const cn = location.search.indexOf('cn') !== -1;
const now = moment();
if (cn) {
  now.locale('zh-cn').utcOffset(8);
} else {
  now.locale('en-gb').utcOffset(0);
}
const style = `
.week-calendar {
  width: 386px;
}
.week-calendar .rc-calendar-tbody > tr:hover
.rc-calendar-date {
  background: #ebfaff;
}
.week-calendar .rc-calendar-tbody > tr:hover
.rc-calendar-selected-day .rc-calendar-date {
    background: #3fc7fa;
}
.week-calendar .week-calendar-sidebar {
  position:absolute;
  top:0;
  left:0;
  bottom:0;
  width:100px;
  border-right: 1px solid #ccc;
}
.week-calendar .rc-calendar-panel {
  margin-left: 100px;
}
`;

interface IDatepickerProps {
  label?: string;
  required?: boolean;
  width?: string;
  value?: any;
  onChange?: (val: any) => void;
  maxDate?: Date;
  minDate?: Date;
}
export const DatePicker = React.forwardRef((props: IDatepickerProps, ref: any) => {
  // const [value, setValue] = useState<any>(undefined);
  const [open, setOpen] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(false);

  const onOpenChange = (open) => {
    setOpen(open);
  };
  const dateRender = (current) => {
    const selectedValue = props.value;
    if (
      selectedValue &&
      // @ts-ignore
      current.year() === selectedValue.year() &&
      // @ts-ignore
      current.week() === selectedValue.week()
    ) {
      return (
        <div className="rc-calendar-selected-day">
          <div className="rc-calendar-date">{current.date()}</div>
        </div>
      );
    }
    return <div className="rc-calendar-date">{current.date()}</div>;
  };

  const handleDisabledDate = (current) => {
    let isValid = false;
    if (props.maxDate) {
      isValid = current.isAfter(moment(props.maxDate));
    }

    if (props.minDate) {
      isValid = current.isBefore(moment(props.minDate));
    }

    if (props.maxDate && props.minDate) {
      isValid = current.isBefore(moment(props.minDate)) || current.isAfter(moment(props.maxDate));
    }

    return isValid;
  };

  const calendar = (
    <Calendar
      className="week-calendar"
      showWeekNumber
      // renderSidebar={renderSidebar}
      dateRender={dateRender}
      locale={cn ? zhCN : enUS}
      format={format}
      style={{ zIndex: 1000 }}
      dateInputPlaceholder="-- / -- / ----"
      defaultValue={now}
      showDateInput
      disabledDate={handleDisabledDate}
    />
  );

  const { label, required, ...rest } = props;

  return (
    <div style={{ width: 'auto', margin: 0 }} {...props}>
      {label ? (
        <Label required={required}>{label !== undefined && <label>{label}</label>}</Label>
      ) : null}
      <div
        style={{
          boxSizing: 'border-box',
          position: 'relative',
          display: 'block',
          lineHeight: 1.5,
          marginBottom: 22,
        }}
      >
        <Picker
          onOpenChange={onOpenChange}
          open={open}
          animation="slide-up"
          calendar={calendar}
          value={props.value}
          onChange={props.onChange}
        >
          {({ value }) => {
            return (
              // @ts-ignore
              <span tabIndex="0">
                <Input
                  placeholder="-- / -- / ----"
                  width={props.width}
                  // style={{ width: (props) => props.width }}
                  disabled={disabled}
                  iconRight="saf-calendar-1"
                  readOnly
                  // @ts-ignore
                  tabIndex="-1"
                  type=""
                  // className="ant-calendar-picker-input ant-input"
                  value={(props.value && value.format(format)) || ''}
                />
              </span>
            );
          }}
        </Picker>
      </div>
    </div>
  );
});
