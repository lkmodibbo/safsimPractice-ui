import { Box, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { StudentInvoiceSummaryDto } from 'generated';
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
    title: 'Status',
    dataIndex: 'total_bill',
    key: 'total_bill',
    type: 1,
    align: 'center',
    width: '80px',
  },
  {
    title: '',
    dataIndex: 'reason',
    key: 'reason',
    type: 1,
  },
];

type PaymentStatusReportProps = {
  allInvoiceList: StudentInvoiceSummaryDto[];
  forwardedRef: React.RefObject<HTMLDivElement>;
  paymentType: SelectOptionType | undefined;
  selectedTerm?: SelectOptionType;
  selectedDate: { date: string; month: string; year: number };
  isTermly: boolean;
};

const PaymentStatusReport: React.FC<PaymentStatusReportProps> = ({
  forwardedRef,
  allInvoiceList,
  paymentType,
  selectedTerm,
  selectedDate,
  isTermly,
  ...nativeProps
}) => {
  const schoolInfo = useAppSelector((state) => state.config.schoolInfo);
  const currency = schoolInfo?.basic_school_information_dto?.currency ?? 'NGN';
  const symbol = currencySymbols[currency]?.symbol ?? '₦';
  const [invoiceSummaries, setInvoiceSummaries] = useState<any[] | undefined>(undefined);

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

      const groupedData = filteredInvoiceList?.reduce((newInvoiceList, preInvoice) => {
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

      const formattedData: any[] = Object.entries(groupedData)?.map(([classLevel, students]) => {
        return {
          classLevel,
          classOrder: (students as any).classOrder,
          students,
        };
      });

      setInvoiceSummaries([...formattedData]);
    }
  }, [allInvoiceList, paymentType]);

  const sortedList = useMemo(
    () => invoiceSummaries?.sort((a, b) => a?.classOrder - b?.classOrder),
    [invoiceSummaries],
  );

  return (
    <div ref={forwardedRef}>
      {sortedList?.map((data) => {
        const { classLevel, students } = data;

        return (
          <DownloadableArea {...nativeProps} key={classLevel}>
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
                    FEES PAYMENT STATUS REPORT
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
                    columns.map((elem, index) => (
                      <th
                        key={index}
                        style={{
                          width: elem?.width ? elem?.width : 'unset',
                        }}
                      >
                        {elem?.title}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {students?.map((elem, index) => {
                  const student_id = elem?.student_info?.student_id;
                  const first_name = elem?.student_info?.first_name;
                  const last_name = elem?.student_info?.last_name;
                  const other_names = elem?.student_info?.other_names;
                  const status = 1 > elem?.balance ? 'PAID' : 'NOT PAID';
                  const failure_reason = status !== 'PAID' ? elem?.payment_failure_reason : '';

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
                        {status === 'PAID' ? (
                          <Text align="center" color={Theme.PrimaryGreen} bold>
                            {' '}
                            PAID{' '}
                          </Text>
                        ) : (
                          <Text align="center" color={Theme.PrimaryRed} bold>
                            {' '}
                            NOT PAID{' '}
                          </Text>
                        )}
                      </td>

                      <td key="key_1" data-label="student_name">
                        {failure_reason}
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

export default React.memo(PaymentStatusReport);
