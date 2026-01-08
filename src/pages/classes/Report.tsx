import { Box, Text } from '@flexisaf/flexibull2';
import { ClassLevelSubjectTeachersResponse, TermDto } from 'generated';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import { useSelector } from 'react-redux';
import { selectListOfClassInformation } from 'redux/class-information/selectors';
import styled from 'styled-components';
import { nameOrder } from './../../utils/utils';

type ReportProps = {
  elementRef?: React.RefObject<HTMLDivElement>;
  classLevelSubjectTeachers?: ClassLevelSubjectTeachersResponse[];
  currentTerm?: TermDto | undefined;
} & React.HTMLAttributes<HTMLDivElement>;

const ItemList = styled.ul`
  list-style: none;
  counter-reset: my-counter;
  margin: 0;
  padding: 0;
  & > li::before {
    content: counter(my-counter);
    counter-increment: my-counter;
    margin-right: 0.5rem;
  }
  & > li {
    margin: 0.03rem 0;
    padding: 0 0.25rem;
  }
`;

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial_no',
    key: 'serial_no',
  },
  {
    title: 'Class name',
    dataIndex: 'class',
    key: 'class',
  },
  {
    title: 'Class Arms',
    dataIndex: 'class_arms',
    key: 'class_arms',
  },
  {
    title: 'Form Teacher',
    dataIndex: 'head_teacher',
    key: 'head_teacher',
  },
  {
    title: 'Supervisor',
    dataIndex: 'supervisor',
    key: 'supervisor',
  },
  {
    title: 'Subject Teachers',
    dataIndex: 'subject_teachers',
    key: 'subject_teachers',
  },
];

const ClassReport: React.FC<ReportProps> = ({
  classLevelSubjectTeachers,
  currentTerm,
  elementRef,
  ...nativeProps
}) => {
  const classLevelsWithArms = useSelector(selectListOfClassInformation);
  const classTeachers = classLevelSubjectTeachers
    ?.map((subject) => subject.subject_teachers)
    .flat();

  const ClassLevelWidthSubjectTeachers = classLevelsWithArms.length
    ? classLevelsWithArms
        ?.sort((a, b) => {
          const armA = a?.arm?.name?.toLowerCase();
          const armB = b?.arm?.name?.toLowerCase();
          if (armA < armB) return -1;
          if (armA > armB) return 1;
          return 0;
        })
        ?.sort(
          (a, b) =>
            (a?.class_level?.class_order as number) - (b?.class_level?.class_order as number),
        )
        ?.map((item) => {
          const classSubjectsTeachers = classTeachers?.filter(
            (teacher) =>
              teacher?.class_information?.class_level?.id === item?.class_level?.id &&
              teacher?.class_information?.arm?.id === item.arm?.id,
          );
          return {
            class_name: item?.class_level?.name,
            class_short_name: item?.class_level?.short_name,
            arm: item?.arm?.name,
            supervisor: item?.class_level?.supervisor,
            main_form_teacher: item?.main_form_teacher?.full_name,
            class_level_subject_teachers: classSubjectsTeachers,
          };
        })
    : [];

  return (
    <DownloadableArea {...nativeProps} ref={elementRef}>
      <ReportHeader
        headerTitle={
          <div>
            <Text style={{ textTransform: 'uppercase' }}>List of Classes</Text>
          </div>
        }
      />
      <Box style={{ display: 'flex', justifyContent: 'space-between' }} margin="5px 0">
        <Box align="center" margin="0 50px 0 0">
          <Text bold>Total no. of classes: </Text>
          <Text>{ClassLevelWidthSubjectTeachers.length}</Text>
        </Box>
        <Box align="center" margin="0 50px 0 0">
          <Text bold>Term: </Text>
          <Text>{currentTerm?.school_term_definition?.name}</Text>
        </Box>
        <Box align="center" margin="0 50px 0 0">
          <Text bold>Session: </Text>
          <Text>{currentTerm?.session?.id}</Text>
        </Box>
      </Box>
      <ReportTable verticalAlign="top">
        <thead>
          <tr>
            {columns &&
              columns.map((elem, index) => {
                return <th key={index}>{elem.title}</th>;
              })}
          </tr>
        </thead>
        <tbody>
          {ClassLevelWidthSubjectTeachers.map((elem, index) => {
            const head_teacher = elem.class_level_head_teacher;
            const arm = elem.arm;
            const name = elem.class_name;
            const short_name = elem.class_short_name;
            const main_form_teacher = elem.main_form_teacher
              ? elem.main_form_teacher
              : 'No form teacher';
            const supervisor = nameOrder({ data: elem?.supervisor });
            const class_level_subject_teachers = elem.class_level_subject_teachers;

            return (
              <tr key={index}>
                <td key="sn" data-label="serial_no">
                  {++index}
                </td>
                <td key="class" data-label="class">
                  <Box style={{ display: 'flex', flexDirection: 'column' }}>
                    <Text>{short_name}</Text>
                    <Text>{name}</Text>
                  </Box>
                </td>
                <td key="arms" data-label="arms">
                  {arm}
                </td>
                <td key="head_teacher" data-label="head_teacher">
                  {main_form_teacher}
                </td>
                <td key="supervisor" data-label="supervisor">
                  {elem.supervisor ? <>{supervisor}</> : 'No supervisor'}
                </td>
                <td key="teachers" data-label="teachers">
                  {class_level_subject_teachers && class_level_subject_teachers?.length > 0 ? (
                    <ItemList>
                      {class_level_subject_teachers.map((teacher, index) => {
                        return (
                          <>
                            <li key={index}>
                              {teacher?.full_name + ' ' + '(' + teacher?.subject_name + ')'}
                            </li>
                          </>
                        );
                      })}
                    </ItemList>
                  ) : (
                    'No class teachers'
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </ReportTable>
    </DownloadableArea>
  );
};

export default ClassReport;
