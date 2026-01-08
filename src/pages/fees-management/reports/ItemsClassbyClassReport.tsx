import { Box, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import {
  BasicStudentInfo,
  InvoiceItemData,
  StudentInvoiceSummaryAndItemsDto,
  TermLiteDto,
} from 'generated';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectPayableItemsList } from 'redux/configuration/selector';
import { SelectOptionType } from 'utils/types';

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
    title: 'Qty. ',
    dataIndex: 'amount_expecte',
    key: 'amount_expecte',
    type: 1,
  },
  {
    title: 'Cost ',
    dataIndex: 'total_bill',
    key: 'total_bill',
    type: 1,
  },
];

type IProps = {
  studentList: StudentInvoiceSummaryAndItemsDto[];
  selectedTerm: SelectOptionType;
  forwardedRef: React.RefObject<HTMLDivElement>;
  selectedDate: { month: string; date: string; year: number };
  isTermly: boolean;
} & React.AllHTMLAttributes<HTMLDivElement>;

type studentInvoiceItemsDto = {
  className: string;
  students: {
    amount_expected?: number;
    amount_paid?: number;
    balance?: number;
    discount?: number;
    items?: Array<InvoiceItemData>;
    payment_type?: 'ALL' | 'FULL' | 'OVER_PAID' | 'PART' | 'UNPAID';
    student_info?: BasicStudentInfo;
    term?: TermLiteDto;
    total_bill?: number;
    item: InvoiceItemData;
  }[];
};

const ItemsClassbyClassReport: React.FC<IProps> = ({
  studentList,
  selectedTerm,
  forwardedRef,
  selectedDate,
  isTermly,
}) => {
  const payableItemsList = useSelector(selectPayableItemsList);

  type StudentInvoiceEntry = {
    amount_expected?: number;
    amount_paid?: number;
    balance?: number;
    discount?: number;
    items?: InvoiceItemData[];
    payment_type?: 'ALL' | 'FULL' | 'OVER_PAID' | 'PART' | 'UNPAID';
    student_info?: BasicStudentInfo;
    term?: TermLiteDto;
    total_bill?: number;
    item: InvoiceItemData;
  };

  type StudentClassGroup = {
    className: string;
    classOrder: number;
    students: StudentInvoiceEntry[];
  };

  type GroupedInvoiceItem = {
    name: string;
    students: StudentClassGroup[];
  };

  const studentInvoiceItems = useMemo<GroupedInvoiceItem[]>(() => {
    const groupItems: GroupedInvoiceItem[] = [];

    if (!studentList?.length || !payableItemsList) return groupItems;

    studentList
      .filter((student) => student?.student_info?.active_status === 'ACTIVE')
      .forEach((item) => {
        if (!item?.items?.length) return;

        const className = item.student_info?.class_level_name;
        const classOrder = item.student_info?.class_order;

        item.items.forEach((payableItem) => {
          const itemName = payableItem.name;
          if (!itemName) return;

          let groupIndex = groupItems.findIndex((group) => group.name === itemName);
          if (groupIndex === -1) {
            groupItems.push({
              name: itemName,
              students: [],
            });
            groupIndex = groupItems.length - 1;
          }

          let classIndex = groupItems[groupIndex].students.findIndex(
            (cls) => cls.className === className,
          );
          if (classIndex === -1) {
            groupItems[groupIndex].students.push({
              className: className as string,
              classOrder: classOrder as number,
              students: [],
            });
            classIndex = groupItems[groupIndex].students.length - 1;
          }

          groupItems[groupIndex].students[classIndex].students.push({
            ...item,
            item: payableItem,
          } as StudentInvoiceEntry);
        });
      });

    return groupItems;
  }, [studentList, payableItemsList]);

  return (
    <div ref={forwardedRef}>
      {studentInvoiceItems?.map((data, data_index) => {
        const { name: itemName, students } = data;
        const sortedStudents = students?.sort((a, b) => a?.classOrder - b?.classOrder);

        return (
          <DownloadableArea key={data_index}>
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
                    SCHOOL FEES PAYMENTS REPORT
                  </Text>
                  <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                    ITEM: {itemName}
                  </Text>
                  <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                    {isTermly
                      ? `${selectedTerm?.value?.school_term_definition?.name}, ${selectedTerm?.value?.session?.id}`
                      : `${selectedDate?.month}, ${selectedDate?.year}`}{' '}
                    Session
                  </Text>
                </Box>
              }
            />
            {sortedStudents?.map((student, studentIndex) => {
              const { className, students: studentList } = student;

              const general_total_bill = studentList?.reduce(
                (acc, student) =>
                  acc + (student.item.quantity || 0) * (student.item.unit_price || 0),
                0,
              );

              return (
                <div key={`${data_index}-${studentIndex}`}>
                  <Box style={{ display: 'flex', justifyContent: 'center' }} margin="30px 0 10px 0">
                    <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                      {className}
                    </Text>
                  </Box>
                  <ReportTable>
                    <thead>
                      <tr>
                        {columns.map((elem, index) => {
                          const title = elem?.title;
                          return (
                            <th key={`${data_index}-${studentIndex}-header-${index}`}>{title}</th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {studentList?.map((elem, index) => {
                        const student_id = elem?.student_info?.student_id;
                        const first_name = elem?.student_info?.first_name;
                        const last_name = elem?.student_info?.last_name;
                        const other_names = elem?.student_info?.other_names;
                        const total_cost =
                          (elem?.item?.quantity as number) * (elem?.item?.unit_price as number);
                        // const discount = elem?.item?.discount as number;
                        // const balance = total_cost - discount;

                        return (
                          <tr key={`${data_index}-${studentIndex}-${index}`}>
                            <td key="sn" data-label="serial_no">
                              {index + 1}
                            </td>
                            <td key="student Id" data-label="student_id">
                              {student_id}
                            </td>
                            <td key="first_name" data-label="student_name">
                              {first_name}
                            </td>
                            <td key="last_name" data-label="student_name">
                              {last_name}
                            </td>
                            <td key="other_names" data-label="student_name">
                              {other_names}
                            </td>
                            <td key="quantity" data-label="quantity">
                              {elem?.item?.quantity}
                            </td>
                            <td key="cost" data-label="cost">
                              <Currency amount={total_cost} />
                            </td>
                            {/* 
                            <td key="disc" data-label="disc">
                                {discount}
                              </td>
                              <td key="disc" data-label="disc">
                                {balance}
                              </td> 
                              */}
                          </tr>
                        );
                      })}
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'end' }}>
                          <Text bold>Total</Text>
                        </td>
                        <td>
                          <Currency amount={general_total_bill} />
                        </td>
                      </tr>
                    </tbody>
                  </ReportTable>
                </div>
              );
            })}
          </DownloadableArea>
        );
      })}
    </div>
  );
};

export default React.memo(ItemsClassbyClassReport);
