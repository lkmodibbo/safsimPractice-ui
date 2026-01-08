import { Box, Text } from '@flexisaf/flexibull2';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { ParentDto } from 'generated';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import { Img } from 'pages/staff-management/styles';
import { nameOrder } from 'utils/utils';
import { StudentReportDto } from './student-interfaces';

type StudentReportProps = {
  students: StudentReportDto[];
  parents: ParentDto[];
  forwardedRef: React.RefObject<HTMLDivElement>;
} & React.HTMLAttributes<HTMLDivElement>;

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial_no',
    key: 'serial_no',
  },
  {
    title: 'Student ID',
    dataIndex: 'student_id',
    key: 'student_id',
  },
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Image',
    dataIndex: 'image',
    key: 'image',
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
  },
  {
    title: 'Class',
    dataIndex: 'class',
    key: 'class',
  },
  {
    title: 'Class Arm',
    dataIndex: 'arm_name',
    key: 'arm_name',
  },
  {
    title: 'Parents',
    dataIndex: 'parents',
    key: 'parents',
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
  },
  {
    title: 'Phone Number',
    dataIndex: 'phone_number',
    key: 'phone_number',
  },
];

const StudentReport: React.FC<StudentReportProps> = ({
  students,
  parents,
  forwardedRef,
  ...nativeProps
}) => {
  const { currentTerm } = useCurrentTermGet();

  const getParentDetails = (studentId: string | undefined, parents: ParentDto[]) => {
    const matchedParents =
      parents?.filter((parent) => {
        const linkedStudentIds = parent.linked_students?.map((link: any) => link?.student_id) || [];
        return linkedStudentIds.includes(studentId);
      }) ?? [];

    if (matchedParents?.length === 0) {
      return {
        names: 'N/A',
        emails: 'N/A',
        phones: 'N/A',
      };
    }

    const names = matchedParents
      ?.map((parent) =>
        `${parent.surname || ''} ${parent.first_name || ''} ${parent.other_names || ''}`.trim(),
      )
      .join(', ');

    const emails = matchedParents
      ?.map((parent) => parent.email)
      .filter(Boolean)
      .join(', ');

    const phones = matchedParents
      ?.map((parent) => parent.phone)
      .filter(Boolean)
      .join(', ');

    return {
      names,
      emails,
      phones,
    };
  };

  return (
    <div ref={forwardedRef}>
      {students?.map((data) => {
        const { class_name, students } = data;
        return (
          <DownloadableArea pageSize="landscape" {...nativeProps}>
            <ReportHeader
              headerTitle={
                <div>
                  <Text style={{ textTransform: 'uppercase' }}>List of {class_name} Student</Text>
                </div>
              }
            />
            <Box style={{ display: 'flex', justifyContent: 'space-between' }} margin="5px 0">
              <Box align="center" margin="0 50px 0 0">
                <Text bold>Total no. of Students: </Text>
                <Text>{students.length}</Text>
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
            <ReportTable>
              <thead>
                <tr>
                  {columns &&
                    columns.map((elem, index) => {
                      return <th key={index}>{elem.title}</th>;
                    })}
                </tr>
              </thead>
              <tbody>
                {students.map((elem, index) => {
                  const student_id = elem.student_id;
                  const student_name = nameOrder({ data: elem });
                  const profile_pic = elem.profile_pic;
                  const gender = elem.gender;
                  const level = elem.class_level_name;
                  const classArm = elem.arm_name;

                  const parentDetails = getParentDetails(student_id, parents);

                  return (
                    <tr key={index}>
                      <td key="sn" data-label="serial_no">
                        {++index}
                      </td>
                      <td key="student Id" data-label="student_id">
                        {student_id}
                      </td>
                      <td key="name" data-label="student_name">
                        {student_name}
                      </td>
                      <td key="image" data-label="profile_pic" style={{ textAlign: 'center' }}>
                        <Box>
                          <Img src={profile_pic} height="24px" width="24px" />
                        </Box>
                      </td>
                      <td key="gender" data-label="gender">
                        {gender}
                      </td>
                      <td key="level" data-label="level">
                        {level}
                      </td>
                      <td key="classArm" data-label="class_arm">
                        {classArm}
                      </td>
                      <td key="parents" data-label="parents">
                        {parentDetails.names}
                      </td>
                      <td key="email" data-label="email">
                        {parentDetails.emails}
                      </td>
                      <td key="phone_number" data-label="phone_number">
                        {parentDetails.phones}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </ReportTable>
          </DownloadableArea>
        );
      })}
    </div>
  );
};

export default StudentReport;
