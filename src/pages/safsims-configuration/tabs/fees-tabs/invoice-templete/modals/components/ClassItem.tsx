import { Button, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useClassMembersAssign from 'general-hooks/useClassMembersAssign';
import useClassMembersFetch from 'general-hooks/useClassMembersFetch';
import { ClassInformationDto, TermDto } from 'generated';

interface IProps {
  classInfo: ClassInformationDto;
  index: number;
  previousTerm?: TermDto;
}

const ClassItem = ({ index, classInfo, previousTerm }: IProps) => {
  const term = classInfo.term;
  const armId = classInfo?.arm?.id || '';
  const classLevelId = classInfo?.class_level?.id || '';
  const termId = term?.term_id || '';
  const session = term?.session?.id || '';

  const { classMembers, loading, refetch } = useClassMembersFetch({
    classLevelId,
    armId,
    termId,
  });

  const { classMembers: lastTermClassMembers, loading: loadingPrevious } = useClassMembersFetch({
    armId,
    classLevelId,
    termId: previousTerm?.term_id || '',
    autoFetch: (classMembers || ['']).length < 1,
  });

  const { loading: assigningMembers, assignClassMembers } = useClassMembersAssign();

  const loadFromPreviousTerm = () => {
    const data = {
      student_ids: lastTermClassMembers.map((item) => item.student_dto!.id!),
      class_information_dto: classInfo,
    };
    assignClassMembers(data, refetch);
  };

  return (
    <>
      <tr>
        <td>{++index}</td>
        <td>
          <Text block bold color={Theme.PrimaryColor} style={{ cursor: 'pointer' }}>
            {classInfo.class_level?.short_name} {classInfo.arm?.name}
          </Text>
          <Text color={Theme.PrimaryGrey}>{classInfo.class_level?.short_name}</Text>
        </td>
        <td style={{ textAlign: 'center' }}>
          <Text> {lastTermClassMembers.length} student(s)</Text>
        </td>
        <td>
          {classMembers?.length > 1 ? (
            <Text
              style={{
                fontStyle: 'italics',
              }}
            >
              {classMembers?.length} student(s) exist in this class.
            </Text>
          ) : (
            <Button
              color={Theme.PrimaryFontColor}
              fontColor="#fff"
              height={30}
              style={{ marginTop: '0px' }}
              progress={assigningMembers}
              onClick={loadFromPreviousTerm}
              disabled={!lastTermClassMembers.length}
            >
              <Text size="12px"> Import Class Members </Text>
            </Button>
          )}
        </td>
      </tr>
    </>
  );
};

export default ClassItem;
