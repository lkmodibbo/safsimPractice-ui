import { Box, Text } from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import { RevenueStatisticsDto, StudentInvoiceSummaryDto } from 'generated';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import React, { useEffect, useMemo, useState } from 'react';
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
    title: 'Cost ',
    dataIndex: 'total_bill',
    key: 'total_bill',
    type: 1,
  },
  {
    title: 'Disc. ',
    dataIndex: 'discount',
    key: 'discount',
    type: 1,
  },
  {
    title: 'Exp. ',
    dataIndex: 'amount_expecte',
    key: 'amount_expecte',
    type: 1,
  },
  {
    title: 'Paid ',
    dataIndex: 'amount_paid',
    key: 'amount_paid',
    type: 1,
  },
  {
    title: 'Bal. ',
    dataIndex: 'balance',
    key: 'balance',
    type: 1,
  },
];

type InvoiceSummaryReportProps = {
  allInvoiceList: StudentInvoiceSummaryDto[];
  forwardedRef: React.RefObject<HTMLDivElement>;
  paymentType: SelectOptionType | undefined;
  selectedTerm?: SelectOptionType;
  selectedDate: { date: string; month: string; year: number };
  isTermly: boolean;
  revenueStatistics: RevenueStatisticsDto;
};

const InvoiceSummaryReport: React.FC<InvoiceSummaryReportProps> = ({
  forwardedRef,
  allInvoiceList,
  paymentType,
  selectedTerm,
  selectedDate,
  isTermly,
  revenueStatistics,
  ...nativeProps
}) => {
  const schoolInfo = useAppSelector((state) => state.config.schoolInfo);
  const currency = schoolInfo?.basic_school_information_dto?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';
  const [invoiceSummaries, setInvoiceSummaries] = useState<any[] | undefined>(undefined);

  const { total_expected_revenue, total_generated_revenue, total_outstanding, class_level, arm } =
    revenueStatistics;

  useEffect(() => {
    if (allInvoiceList.length > 0) {
      const filteredInvoiceList = paymentType
        ? allInvoiceList.filter((invoice) => {
            return (
              invoice?.payment_type === paymentType?.value &&
              invoice?.student_info?.active_status === 'ACTIVE'
            );
          })
        : allInvoiceList;

      const groupedData = filteredInvoiceList.reduce((newInvoiceList, preInvoice) => {
        const classLevel = preInvoice.student_info?.class_level_name;
        const classOrder = preInvoice.student_info?.class_order;
        const armName = preInvoice.student_info?.arm_name;
        const keyName = `${classLevel} ${armName}`;

        if (!newInvoiceList[keyName]) {
          newInvoiceList[keyName] = [];
          newInvoiceList[keyName].classOrder = classOrder;
        }
        newInvoiceList[keyName].push(preInvoice);
        return newInvoiceList;
      }, {});

      const formattedData: any[] = Object.entries(groupedData).map(([classLevel, students]) => {
        return {
          classLevel,
          classOrder: (students as any).classOrder,
          students,
        };
      });

      setInvoiceSummaries(formattedData);
    }
  }, [allInvoiceList, paymentType]);

  const sortedList = useMemo(
    () => invoiceSummaries?.sort((a, b) => a?.classOrder - b?.classOrder),
    [invoiceSummaries],
  );

  const calculateTotals = (data) => {
    const totals = {
      total_bill: 0,
      discount: 0,
      amount_expected: 0,
      amount_paid: 0,
      balance: 0,
    };

    data?.forEach((classData) => {
      classData.students?.forEach((student) => {
        totals.total_bill += student.total_bill || 0;
        totals.discount += student.discount || 0;
        totals.amount_expected += student.amount_expected || 0;
        totals.amount_paid += student.amount_paid || 0;
        totals.balance += student.balance || 0;
      });
    });

    return totals;
  };

  const totals = calculateTotals(sortedList);

  return (
    <DownloadableArea ref={forwardedRef} {...nativeProps}>
      {sortedList?.map((data) => {
        const { classLevel, students } = data;
        const total_amount_expected = students.reduce(
          (acc, student) => acc + student.amount_expected,
          0,
        );
        const total_amount_paid = students.reduce((acc, student) => acc + student.amount_paid, 0);
        const total_balance = students.reduce((acc, student) => acc + student.balance, 0);
        const total_discount = students.reduce((acc, student) => acc + student.discount, 0);
        const general_total_bill = students.reduce((acc, student) => acc + student.total_bill, 0);

        return (
          <div {...nativeProps} key={classLevel}>
            <ReportHeader
              headerTitle={
                <Box
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                    FEES PAYMENTS REPORT
                  </Text>
                  <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
                    {isTermly
                      ? `${selectedTerm?.value?.school_term_definition?.name}, ${selectedTerm?.value?.session?.id}`
                      : `${selectedDate?.month}, ${selectedDate?.year}`}
                    {``} Session
                  </Text>
                </Box>
              }
            />
            <Box style={{ display: 'flex', justifyContent: 'center' }} margin="5px 0">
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
                {students?.map((elem, index) => {
                  const student_id = elem?.student_info?.student_id;
                  const first_name = elem?.student_info?.first_name;
                  const last_name = elem?.student_info?.last_name;
                  const other_names = elem?.student_info?.other_names;
                  const total_bill = elem?.total_bill;
                  const discount = elem?.discount;
                  const amount_expecte = elem?.amount_expected;
                  const amount_paid = elem?.amount_paid;
                  const balance = elem?.balance;

                  return (
                    <tr key={`${index}-${student_id}`}>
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
                      <td key="other_name" data-label="student_name">
                        {other_names}
                      </td>
                      <td key="image" data-label="profile_pic">
                        <Currency amount={total_bill} />
                      </td>
                      <td key="gender" data-label="gender">
                        <Currency amount={discount} />
                      </td>
                      <td key="level" data-label="level">
                        <Currency amount={amount_expecte} />
                      </td>
                      <td key="paid" data-label="class_arm">
                        <Currency amount={amount_paid} />
                      </td>
                      <td key="balance" data-label="class_arm">
                        <Currency amount={balance} />
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td colSpan={5} style={{ textAlign: 'end' }}>
                    <Text bold>Total</Text>
                  </td>
                  <td>
                    <Currency amount={general_total_bill} />
                  </td>
                  <td>
                    <Currency amount={total_discount} />
                  </td>
                  <td>
                    <Currency amount={total_amount_expected} />
                  </td>
                  <td>
                    <Currency amount={total_amount_paid} />
                  </td>
                  <td>
                    <Currency amount={total_balance} />
                  </td>
                </tr>
              </tbody>
            </ReportTable>
          </div>
        );
      })}
      <Box style={{ display: 'flex', justifyContent: 'center' }} margin="5px 0">
        <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
          REPORT SUMMARY
        </Text>
        <Text>Total Expected: {total_expected_revenue}</Text>
      </Box>
      <ReportHeader
        headerTitle={
          <Box>
            <Text style={{ textTransform: 'uppercase', fontSize: Theme.Paragraph }} bold>
              FEES PAYMENTS REPORT SUMMARY
            </Text>
          </Box>
        }
      />
      <ReportTable>
        <thead>
          <tr>
            <th>Total Bill</th>
            <th>Discount</th>
            <th>Total Expected Amount</th>
            <th> Total Paid Amount</th>
            <th>Total Outstanding Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <Currency amount={totals?.total_bill} />
            </td>
            <td>
              <Currency amount={totals?.discount} />
            </td>
            <td>
              <Currency amount={totals?.amount_expected} />
            </td>
            <td>
              <Currency amount={totals?.amount_paid} />
            </td>
            <td>
              <Currency amount={totals?.balance} />
            </td>
          </tr>
        </tbody>
      </ReportTable>
    </DownloadableArea>
  );
};

export default React.memo(InvoiceSummaryReport);
