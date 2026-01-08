import { Box, Button, Modal, ModalBody, ModalFooter, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import ReportHeader from 'pages/staff-management/reportHeader';
import { DownloadableArea, ReportTable } from 'pages/staff-management/reportStyled';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useAppSelector } from 'redux/hooks/useAppSelector';
import { currencySymbols, MonthObject } from 'utils/utils';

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
];

const YearlyPaymentFeeModal = ({
  open,
  onClose,
  isTermly,
  selectedTerm,
  selectedDate,
  paymentType,
  handleFetch,
  allInvoiceList,
  loading,
}) => {
  const mobileView = window?.screen.width < 480;

  useEffect(() => {
    if (open) {
      handleFetch();
    }
  }, [handleFetch, open]);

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
        const armName = preInvoice.student_info?.arm_name;
        const keyName = ((classLevel as string) + ' ' + (armName as string)) as string;

        if (!newInvoiceList[keyName]) {
          newInvoiceList[keyName] = [];
        }
        newInvoiceList[keyName].push(preInvoice);
        return newInvoiceList;
      }, {});

      const formattedData: any[] = Object.entries(groupedData)?.map(([classLevel, students]) => {
        return {
          classLevel,
          students,
        };
      });

      setInvoiceSummaries([...formattedData]);
    }
  }, [allInvoiceList, paymentType]);

  const sortedList = useMemo(
    () =>
      invoiceSummaries?.sort((a, b) =>
        a?.classLevel?.toLowerCase()?.localeCompare(b?.classLevel?.toLowerCase()),
      ),
    [invoiceSummaries],
  );

  const modiSortedList = useMemo(() => {
    const list: { classLevel: string; students: any[] }[] = [];

    sortedList?.forEach((classGroup) => {
      const { classLevel, students } = classGroup;
      const studentList = {};

      students.forEach((item) => {
        const valueMonth = item?.month;
        const studentId = item?.student_info?.id;

        if (studentId) {
          if (studentList[studentId]) {
            studentList[studentId][valueMonth] = {
              status: 1 > item?.balance ? 'PAID' : 'NOT PAID',
              failure_reason: 1 > item?.balance ? '' : item?.payment_failure_reason,
            };
          } else {
            studentList[studentId] = {
              ...item,
            };
            studentList[studentId][valueMonth] = {
              status: 1 > item?.balance ? 'PAID' : 'NOT PAID',
              failure_reason: 1 > item?.balance ? '' : item?.payment_failure_reason,
            };
          }
        }
      });

      list.push({
        classLevel,
        students: Object.values(studentList),
      });
    });

    return list;
  }, [sortedList]);

  const componentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });

  const monthList = Object.entries(MonthObject);

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width={mobileView ? '90vw' : '40vw'}>
        <Box round pad="28px" background="#fff" style={{ textAlign: 'center' }}>
          <Text block>Please click on the download button to save the payment fees report.</Text>
          <Button onClick={() => handlePrint()} progress={loading} style={{ marginTop: '10px' }}>
            {' '}
            {loading ? `loading....` : `Download Report`}{' '}
          </Button>
        </Box>

        <div ref={componentRef}>
          {modiSortedList.map((classGroup, index) => {
            const { classLevel, students } = classGroup;
            return (
              <DownloadableArea pageSize="landscape" key={`${classLevel}-${index}`}>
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
                          : `${selectedDate?.year}`}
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
                            // style={{
                            //   width: elem?.width ? elem?.width : 'unset',
                            // }}
                          >
                            {elem?.title}
                          </th>
                        ))}

                      {monthList?.map(([key]) => (
                        <th key={key}>{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students?.map((elem, index) => {
                      const student_id = elem?.student_info?.student_id;
                      const first_name = elem?.student_info?.first_name;
                      const last_name = elem?.student_info?.last_name;
                      const other_names = elem?.student_info?.other_names;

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

                          {monthList?.map(([key]) => (
                            <td key={key} data-label="profile_pic">
                              {elem[key]?.status && (
                                <>
                                  {elem[key]?.status === 'PAID' ? (
                                    <Text align="center" color={Theme.PrimaryGreen} bold>
                                      {' '}
                                      PAID{' '}
                                    </Text>
                                  ) : (
                                    <Text align="center" color={Theme.PrimaryRed} bold>
                                      {' '}
                                      NOT PAID{' '}
                                      {elem[key]?.failure_reason ? (
                                        <>
                                          <br />
                                          {`(${elem[key]?.failure_reason})`}
                                        </>
                                      ) : (
                                        ''
                                      )}
                                    </Text>
                                  )}
                                </>
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </ReportTable>
              </DownloadableArea>
            );
          })}
        </div>

        <ModalFooter>
          <Box align="right" pad="28px">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={onClose}
            >
              Close
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default YearlyPaymentFeeModal;
