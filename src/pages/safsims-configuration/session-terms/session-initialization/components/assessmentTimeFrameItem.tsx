import { Datepicker } from '@flexisaf/flexibull2';
import { useEffect, useState } from 'react';
import styled from 'styled-components';

const StyledDatepicker = styled(Datepicker)`
  background: transparent !important;
  outline: none;
  margin-right: 5px;
  /* margin: 0 0 0 -5px; */

  & .react-daterange-picker {
    border: none;
    font-size: 10px;

    & .react-daterange-picker__inputGroup {
      padding: 0 5px;

      & .react-daterange-picker__inputGroup__year {
        width: auto !important;
      }
    }

    & .react-daterange-picker__clear-button {
      display: none;
    }
    & .react-daterange-picker__calendar-button {
      display: none;
    }
  }
`;

interface IProps {
  disabled?: boolean;
  assessment: any;
  updateAssessment: any;
}

const AssessmentTimeFrameItem = ({ disabled, assessment, updateAssessment }: IProps) => {
  const [startDate, setStartDate] = useState<Date | string>('');
  const [endDate, setEndDate] = useState<Date | string>('');

  useEffect(() => {
    if (assessment?.startDate && assessment?.endDate) {
      const startdate = new Date(assessment?.startDate);
      const enddate = new Date(assessment?.endDate);
      setStartDate(startdate);
      setEndDate(enddate);
    }
  }, [assessment]);

  useEffect(() => {
    if (startDate && endDate) {
      const data = {
        ...assessment,
        startDate,
        endDate,
      };
      updateAssessment(data);
    }
  }, [startDate, endDate, assessment, updateAssessment]);

  return (
    <>
      <StyledDatepicker
        disabled={disabled}
        height="37px"
        onChange={(val) => setStartDate(val)}
        value={startDate}
      />
      <StyledDatepicker
        disabled={disabled}
        height="37px"
        onChange={(val) => setEndDate(val)}
        value={endDate}
      />
    </>
  );
};

export default AssessmentTimeFrameItem;
