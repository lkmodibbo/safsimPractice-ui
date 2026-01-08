import { Box, Text } from '@flexisaf/flexibull2';
import { ParentDto } from 'generated';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import styled from 'styled-components';
import { nameOrder } from 'utils/utils';

type ParentReportProps = {
  parents: ParentDto[];
  forwardedRef: React.RefObject<HTMLDivElement>;
  currentTerm: any;
} & React.HTMLAttributes<HTMLDivElement>;

const ChildList = styled.ul`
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
    title: 'Parent`s name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Email Address',
    dataIndex: 'email',
    key: 'email',
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
  },
  {
    title: 'Occupation',
    dataIndex: 'occupation',
    key: 'occupation',
  },
  {
    title: 'Phone Number',
    dataIndex: 'phone_number',
    key: 'phone_number',
  },
  {
    title: 'Linked children',
    dataIndex: 'linked_children',
    key: 'linked_children',
  },
];

const ParentLinkChildrenReport: React.FC<ParentReportProps> = ({
  parents,
  forwardedRef,
  currentTerm,
  ...nativeProps
}) => {
  return (
    <DownloadableArea {...nativeProps} ref={forwardedRef}>
      <ReportHeader headerTitle="List of Parent with linked child`s" />
      <Box style={{ display: 'flex', justifyContent: 'space-between' }} margin="5px 0">
        <Box align="center" margin="0 50px 0 0">
          <Text bold>Total no. of Parents: </Text>
          <Text>{parents.length}</Text>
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
          {parents.map((parent, index) => {
            const parent_name = nameOrder({ data: parent });
            const parent_phone = parent.phone;
            const parent_email = parent.email;
            const parent_gender = parent.gender;
            const parent_occupation = parent.occupation;
            const parent_childrens = parent.linked_students;
            return (
              <>
                <tr key={index}>
                  <td key="sn" data-label="serial_no">
                    {++index}
                  </td>
                  <td key="name" data-label="parent_name">
                    {parent_name}
                  </td>
                  <td key="image" data-label="profile_pic">
                    {parent_email}
                  </td>
                  <td key="gender" data-label="gender">
                    {parent_gender}
                  </td>
                  <td key="email" data-label="email">
                    {parent_occupation}
                  </td>
                  <td key="phone" data-label="phone">
                    {parent_phone}
                  </td>
                  <td key="occupation" data-label="occupation">
                    {parent_childrens && parent_childrens?.length > 0 ? (
                      <ChildList>
                        {parent_childrens.map((child, index) => {
                          return (
                            <>
                              <li key={index}>{nameOrder({ data: child.student })}</li>
                            </>
                          );
                        })}
                      </ChildList>
                    ) : (
                      'No child link'
                    )}
                  </td>
                </tr>
              </>
            );
          })}
        </tbody>
      </ReportTable>
    </DownloadableArea>
  );
};

export default ParentLinkChildrenReport;
