import { Box } from '@flexisaf/flexibull2';
import { ParentDto } from 'generated';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import { Img } from 'pages/staff-management/styles';
import { nameOrder } from 'utils/utils';

type ParentReportProps = {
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
    title: 'Email Address',
    dataIndex: 'email_address',
    key: 'email_address',
  },
  {
    title: 'Phone Number',
    dataIndex: 'phone_number',
    key: 'phone_number',
  },
  {
    title: 'Occupation',
    dataIndex: 'occupation',
    key: 'occupation',
  },
];

const ParentReport: React.FC<ParentReportProps> = ({ parents, forwardedRef, ...nativeProps }) => {
  return (
    <DownloadableArea {...nativeProps} ref={forwardedRef}>
      <ReportHeader headerTitle="List of Parent" />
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
          {parents &&
            parents.map((elem, index) => {
              const parent_name = nameOrder({ data: elem });
              const image = elem.profile_pic;
              const gender = elem.gender;
              const email = elem.email;
              const phoneNo = elem.phone;
              const occupation = elem.occupation;

              return (
                <tr key={index}>
                  <td key="sn" data-label="serial_no">
                    {++index}
                  </td>
                  <td key="name" data-label="parent_name">
                    {parent_name}
                  </td>
                  <td key="image" data-label="profile_pic">
                    <Box>
                      <Img src={image} height="30px" width="30px" />
                    </Box>
                  </td>
                  <td key="gender" data-label="gender">
                    {gender}
                  </td>
                  <td key="email" data-label="email">
                    {email}
                  </td>
                  <td key="phone" data-label="phone">
                    {phoneNo}
                  </td>
                  <td key="occupation" data-label="occupation">
                    {occupation}
                  </td>
                </tr>
              );
            })}
        </tbody>
      </ReportTable>
    </DownloadableArea>
  );
};

export default ParentReport;
