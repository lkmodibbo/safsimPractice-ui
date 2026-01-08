import { Avatar, Box, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ParentStudentRelationshipRequest } from 'generated';
import { nameOrder } from 'utils/utils';

interface IProps {
  student: ParentStudentRelationshipRequest;
  onRemove: () => void;
}

const SelectedStudent = ({ student, onRemove }: IProps) => {
  return (
    <Box
      background="#fff"
      display="flex"
      pad="15px"
      margin="5px 0"
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        boxShadow: '0 3px 15px rgba(56, 58, 63, .2)',
        position: 'relative',
        alignItems: 'center',
        borderRadius: Theme.SecondaryRadius,
      }}
    >
      <Box>
        <Avatar round size="50px" src={student?.profile_pic} name={nameOrder({ data: student })} />
      </Box>
      <Box margin="0 0 0 10px">
        <Text block size="14px" style={{ fontWeight: '500' }}>
          {nameOrder({ data: student })}
        </Text>
        <Spacer space={5} />
        <Text block color={Theme.PrimaryColor}>
          {student?.student_school_id}
        </Text>
        <Spacer space={5} />
        <Text>
          {student?.class_level_name} {student?.arm_name}
        </Text>
      </Box>
      <Box
        onClick={onRemove}
        height="25px"
        width="25px"
        display="flex"
        background={Theme.PrimaryFade}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: '100px',
          cursor: 'pointer',
        }}
      >
        {' '}
        &times;{' '}
      </Box>
    </Box>
  );
};

export default SelectedStudent;
