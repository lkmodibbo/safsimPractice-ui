import { Box, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { SelectOptionType } from 'utils/types';
import { currencySymbols } from 'utils/utils';

const columns = [
  {
    title: 'S/N',
    dataIndex: 'serial_no',
    key: 'serial_no',
    type: 0,
  },
  {
    title: 'Adm/No',
    dataIndex: 'student_id',
    key: 'student_id',
    type: 0,
  },
  {
    title: 'First Name',
    dataIndex: 'first_name',
    key: 'first_name',
    type: 0,
  },
  {
    title: 'Last Name',
    dataIndex: 'last_name',
    key: 'last_name',
    type: 0,
  },
  {
    title: 'Others',
    dataIndex: 'other_names',
    key: 'other_names',
    type: 0,
  },
  {
    title: 'Total. ',
    dataIndex: 'total',
    key: 'total',
    type: 1,
  },
  {
    title: 'Disc. ',
    dataIndex: 'discount',
    key: 'discount',
    type: 1,
  },
  {
    title: 'Bal. ',
    dataIndex: 'balance',
    key: 'balance',
    type: 1,
  },
];
type IProps = {
  forwardedRef: React.RefObject<HTMLDivElement>;
  studentList: any;
  selectedTerm: SelectOptionType;
  selectedDate: any;
  isTermly: boolean;
};

const DiscountClassbyClassReport: React.FC<IProps> = ({
  studentList,
  forwardedRef,
  isTermly,
  selectedTerm,
  selectedDate,
}) => {
  const schoolInfo = useAppSelector((state) => state.config.schoolInfo);
  const currency = schoolInfo?.basic_school_information_dto?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';

  interface Student {
    firstName: string;
    lastName: string;
    otherNames: string;
    studentId: string;
    discount: number;
    totalBill: number;
    balance: number;
    classOrder: number;
  }

  type GroupedDiscountedStudents = Record<string, Student[]>;

  const groupedDiscountedStudents: GroupedDiscountedStudents = studentList
    ?.filter((student) => student.discount !== 0)
    ?.reduce((groupedStudents, student) => {
      const classLevel = student?.student_info?.class_level_name;
      const classOrder = student?.student_info?.class_order;
      const armName = student?.student_info?.arm_name;
      const keyName = `${classLevel} ${armName}`;

      if (!groupedStudents[keyName]) {
        groupedStudents[keyName] = [];
        groupedStudents[keyName].classOrder = classOrder;
      }

      groupedStudents[keyName].push({
        firstName: student?.student_info?.first_name,
        lastName: student?.student_info?.last_name,
        studentId: student?.student_info?.student_id,
        otherNames: student?.student_info?.other_names,
        discount: student?.discount,
        totalBill: student?.total_bill,
        balance: student?.balance,
      });

      return groupedStudents;
    }, {});

  let formattedDiscountedStudents = Object.entries(groupedDiscountedStudents).map(
    ([classLevel, students]) => ({
      classLevel,
      classOrder: (students as any).classOrder,
      students,
    }),
  );

  formattedDiscountedStudents = formattedDiscountedStudents?.sort(
    (a, b) => a?.classOrder - b?.classOrder,
  );

  return (
    <div ref={forwardedRef}>
      {formattedDiscountedStudents?.map((data, dataIndex) => {
        const { classLevel, students } = data;
        const totalBill = Array.isArray(students)
          ? students.reduce((acc, student) => acc + (student.totalBill || 0), 0)
          : 0;
        const totalDiscount = Array.isArray(students)
          ? students.reduce((acc, student) => acc + (student.discount || 0), 0)
          : 0;
        const totalBalance = Array.isArray(students)
          ? students.reduce((acc, student) => acc + (student.balance || 0), 0)
          : 0;
        return (
          <DownloadableArea key={dataIndex}>
            <ReportHeader
              headerTitle={
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexDirection: 'column',
                    gap: '5px',
                  }}
                >
                  <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                    DISCOUNT REPORT
                  </Text>
                  {isTermly
                    ? `${selectedTerm?.value?.school_term_definition?.name}, ${selectedTerm?.value?.session?.id}`
                    : `${selectedDate?.month}, ${selectedDate?.year}`}
                  {``} Session
                </Box>
              }
            />
            <Box style={{ display: 'flex', justifyContent: 'center' }} margin="30px 0 10px 0">
              <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                {classLevel}
              </Text>
            </Box>
            <ReportTable>
              <thead>
                <tr>
                  {columns &&
                    columns.map((elem, index) => {
                      const title =
                        elem?.type === 1 ? elem?.title + '(' + symbol + ')' : elem?.title;
                      return <th key={index}>{title}</th>;
                    })}
                </tr>
              </thead>
              <tbody>
                {Array.isArray(students) ? (
                  students.map((elem, index) => {
                    const {
                      studentId,
                      firstName,
                      lastName,
                      otherNames,
                      discount,
                      balance,
                      totalBill,
                    } = elem;
                    return (
                      <tr key={`${index}-${studentId}`}>
                        <td key="sn" data-label="serial_no">
                          {index + 1}
                        </td>
                        <td key="student Id" data-label="student_id">
                          {studentId}
                        </td>
                        <td key="first_name" data-label="student_name">
                          {firstName}
                        </td>
                        <td key="last_name" data-label="student_name">
                          {lastName}
                        </td>
                        <td key="other_name" data-label="student_name">
                          {otherNames}
                        </td>
                        <td key="total" data-label="total">
                          <Currency amount={totalBill} />
                        </td>
                        <td key="discount" data-label="discount">
                          <Currency amount={discount} />
                        </td>
                        <td key="balance" data-label="balance">
                          <Currency amount={balance} />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td>No students available</td>
                  </tr>
                )}
                {Array.isArray(students) && students.length > 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'end' }}>
                      <Text bold>Total</Text>
                    </td>
                    <td>
                      <Currency amount={totalBill} />
                    </td>
                    <td>
                      <Currency amount={totalDiscount} />
                    </td>
                    <td>
                      <Currency amount={totalBalance} />
                    </td>
                  </tr>
                )}
              </tbody>
            </ReportTable>
          </DownloadableArea>
        );
      })}
    </div>
  );
};

export default DiscountClassbyClassReport;
