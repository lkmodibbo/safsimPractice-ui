import { Avatar, Box, Grid, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { TermAttendanceDto } from 'generated';
import { useRef } from 'react';
import { nameOrder } from 'utils/utils';
import useInputState from '../hooks/useInputState';
interface IProps {
  student: TermAttendanceDto;
  index: number;
  handleEditStudent: ({
    absent_count,
    late_count,
    present_count,
    id,
  }: {
    absent_count: any;
    late_count: any;
    present_count: any;
    id: any;
  }) => void;
}

const MobileManualAttendanceForm = ({ student, index, handleEditStudent }: IProps) => {
  const stud = student.class_member?.student_dto;
  const [present, setPresent, onPresentFocus, onPresentBlur] = useInputState<number | string>(
    student.present_count ?? 0,
    'days present',
  );
  const [absent, setAbsent, onAbsentFocus, onAbsentBlur] = useInputState<number | string>(
    student.absent_count ?? 0,
    'days absent',
  );
  const [late, setLate, onLateFocus, onLateBlur] = useInputState<number | string>(
    student.late_count ?? 0,
    'days late',
  );

  const presentRef: any = useRef();
  const lateRef: any = useRef();
  const absentRef: any = useRef();

  const onEdit = () => {
    handleEditStudent({
      late_count: parseInt(late as string),
      present_count: parseInt(present as string),
      absent_count: parseInt(absent as string),
      id: stud?.id,
    });
  };

  return (
    <Box
      key={++index}
      style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}`, boxSizing: 'border-box' }}
    >
      <Box pad="10px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
        <Box display="inline-flex" style={{ alignItems: 'center' }}>
          <Avatar src={stud?.profile_pic} name={nameOrder({ data: stud })} size="30px" round />
          <Box style={{ marginLeft: '10px' }}>
            <Text block>{nameOrder({ data: stud })}</Text>
            <Text size="10px" color={Theme.PrimaryColor}>
              {stud?.student_id}
            </Text>
          </Box>
        </Box>
      </Box>
      <Grid sm="1fr 1fr" gap="0">
        <Box
          onClick={() => presentRef?.current?.focus()}
          style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
          pad="10px"
        >
          <input
            placeholder="Days present"
            ref={presentRef}
            style={{
              border: 'none',
              outline: 'none',
              padding: '5px 0px',
              background: 'none',
            }}
            onFocus={() => onPresentFocus?.()}
            onBlur={() => {
              onEdit();
              onPresentBlur?.();
            }}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (!isNaN(val)) {
                setPresent(val);
              } else if (e.target.value === '') {
                setPresent(0);
              }
            }}
            value={present}
          />
        </Box>
        <Box
          onClick={() => lateRef?.current?.focus()}
          style={{
            borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
          }}
          pad="10px"
        >
          <input
            placeholder="Days late"
            ref={lateRef}
            onFocus={() => onLateFocus?.()}
            onBlur={() => {
              onEdit();
              onLateBlur?.();
            }}
            style={{
              border: 'none',
              outline: 'none',
              padding: '5px 0px',
              background: 'none',
            }}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (val) {
                setLate(val);
              }
              if (e.target.value === '') {
                setLate(0);
              }
            }}
            value={late}
          />
        </Box>
        <Box
          onClick={() => absentRef?.current?.focus()}
          style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
          pad="10px"
        >
          <input
            placeholder="Days absent"
            ref={absentRef}
            onFocus={() => onAbsentFocus?.()}
            onBlur={() => {
              onEdit();
              onAbsentBlur?.();
            }}
            style={{
              border: 'none',
              outline: 'none',
              padding: '5px 0px',
              background: 'none',
            }}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (val) {
                setAbsent(val);
              }
              if (e.target.value === '') {
                setAbsent(0);
              }
            }}
            value={absent}
          />
        </Box>
      </Grid>
    </Box>
  );
};

export default MobileManualAttendanceForm;
