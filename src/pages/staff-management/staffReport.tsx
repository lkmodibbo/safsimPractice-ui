import { Text } from '@flexisaf/flexibull2';
import { StaffDto } from 'generated';
import { Img } from 'pages/user-management/styles';
import { nameOrder } from 'utils/utils';
import ReportHeader from './reportHeader';
import { DownloadableArea, ReportTable } from './reportStyled';

type StaffReportProps = {
  staffs: StaffDto[];
  forwardedRef: React.RefObject<HTMLDivElement>;
  staffType: string;
} & React.HTMLAttributes<HTMLDivElement>;

const columns = [
  {
    title: 'staff ID',
    dataIndex: 'staff_id',
    key: 'staff_id',
  },
  {
    title: 'Name',
    dataIndex: 'staff_name',
    key: 'staff_name',
  },
  {
    title: 'Image',
    dataIndex: 'staff_image',
    key: 'staff_image',
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
  },
  {
    title: 'Staff Type',
    dataIndex: 'staff_type',
    key: 'staff_type',
  },
  {
    title: 'Phone Number',
    dataIndex: 'phone_number',
    key: 'phone_number',
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
  },
];

const StaffReport: React.FC<StaffReportProps> = ({
  staffs,
  forwardedRef,
  staffType,
  ...nativeProps
}) => {
  const staffTypeValue = {
    ACADEMIC: 'ACADEMIC',
    NON_ACADEMIC: 'NON ACADEMIC',
  };
  const getStaffType = staffType !== '' ? staffTypeValue[staffType] : '';
  return (
    <DownloadableArea {...nativeProps} ref={forwardedRef}>
      <ReportHeader
        headerTitle={
          <Text style={{ textTransform: 'uppercase' }}>List of {getStaffType} staff</Text>
        }
      />
      <ReportTable>
        <thead>
          <tr>
            <th>S/N</th>
            {columns &&
              columns.map((elem, index) => {
                return <th key={index}>{elem.title}</th>;
              })}
          </tr>
        </thead>
        <tbody>
          {staffs &&
            staffs.map((elem, index) => {
              const staff_id = elem.staff_id;
              const staff_name = nameOrder({ data: elem });
              const profile_pic = elem.profile_pic;
              const gender = elem.gender;
              const staff_type = elem.staff_type;
              const phone_number = elem.phone;
              const email = elem.email;

              return (
                <tr key={index}>
                  <td scope="row" data-label="sn">
                    {index + 1}
                  </td>
                  <td scope="row">{staff_id}</td>
                  <td scope="row" data-label="staff_id">
                    {staff_name}
                  </td>
                  <td scope="row" data-label="staff_id">
                    <Img
                      src={
                        profile_pic
                          ? profile_pic
                          : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                      }
                      height="30px"
                      width="30px"
                    />
                  </td>
                  <td scope="row" data-label={'gender'}>
                    {gender}
                  </td>
                  <td scope="row" data-label={'staff_type'}>
                    {staff_type}
                  </td>
                  <td scope="row" data-label={'phone_number'}>
                    {phone_number}
                  </td>
                  <td scope="row" data-label={'email'}>
                    {email}
                  </td>
                </tr>
              );
            })}
        </tbody>
      </ReportTable>
    </DownloadableArea>
  );
};

export default StaffReport;
