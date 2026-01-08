import { Avatar, Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { TermAttendanceDto } from 'generated';
import { useRef, useState } from 'react';
import { nameOrder } from 'utils/utils';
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

const ManualAttendanceForm = ({ student, index, handleEditStudent }: IProps) => {
  const stud = student.class_member?.student_dto;
  const [present, setPresent] = useState<number>(student.present_count || 0);
  const [absent, setAbsent] = useState<number>(student.absent_count || 0);
  const [late, setLate] = useState<number>(student.late_count || 0);

  const presentRef: any = useRef();
  const lateRef: any = useRef();
  const absentRef: any = useRef();

  const onEdit = () => {
    handleEditStudent({
      late_count: late,
      present_count: present,
      absent_count: absent,
      id: stud?.id,
    });
  };

  return (
    <tr>
      <td>{++index}</td>
      <td>
        <Box display="inline-flex" style={{ alignItems: 'center' }}>
          <Avatar src={stud?.profile_pic} name={nameOrder({ data: stud })} size="30px" round />
          <Box style={{ marginLeft: '10px' }}>
            <Text block>{nameOrder({ data: stud })}</Text>
            <Text size="10px" color={Theme.PrimaryColor}>
              {stud?.student_id}
            </Text>
          </Box>
        </Box>
      </td>
      <td onClick={() => presentRef?.current?.focus()}>
        <input
          ref={presentRef}
          style={{
            border: 'none',
            outline: 'none',
            padding: '5px 0px',
            background: 'none',
          }}
          onBlur={() => onEdit()}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            if (val) {
              setPresent(val);
            }
            if (e.target.value === '') {
              setPresent(0);
            }
          }}
          value={present}
        />
      </td>
      <td onClick={() => lateRef?.current?.focus()}>
        <input
          ref={lateRef}
          onBlur={() => onEdit()}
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
      </td>
      <td onClick={() => absentRef?.current?.focus()}>
        <input
          ref={absentRef}
          onBlur={() => onEdit()}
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
      </td>
    </tr>
  );
};

export default ManualAttendanceForm;
