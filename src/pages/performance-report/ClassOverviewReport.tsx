import {
  Avatar,
  Box,
  Button,
  DropDown,
  FlexiPagination,
  Input,
  Loader,
  PageTitle,
  Select,
  Switch,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import DatePicker from 'components/datepicker';
import { CustomEmptyState } from 'components/EmptyState';
import { Wrapper } from 'components/filterWrapper/wrapper';
import { Theme } from 'config/theme';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import moment from 'moment';
import useBroadsheetExcelGenerator from 'pages/broadsheet/broadsheets/hooks/useBroadsheetExcelGenerator';
import { useProjectionConfig } from 'pages/safsims-configuration/classArmProfile/hooks/useProjectionConfig';
import { useWeeklyProjection } from 'pages/safsims-configuration/classArmProfile/hooks/useWeeklyProjection';
import { useStudentProjection } from 'pages/safsims-configuration/classArmProfile/projection/hooks/useStudentProjection';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { SelectOptionType } from 'utils/types';
import { PrintContainer } from './components/PrintContainer';
import PrintHeader from './components/printHeader';
import useClassOverview from './hooks/useGetClassOverview';
import StudentProjection from './StudentProjection';

const ClassOverViewReport = () => {
  const [selectedDate, setSelectedDate] = useState(moment().format('YYYY-MM-DD'));
  const [selectedMonth, setSelectedMonth] = useState<
    | 'JANUARY'
    | 'FEBRUARY'
    | 'MARCH'
    | 'APRIL'
    | 'MAY'
    | 'JUNE'
    | 'JULY'
    | 'AUGUST'
    | 'SEPTEMBER'
    | 'OCTOBER'
    | 'NOVEMBER'
    | 'DECEMBER'
  >(
    moment().format('MMMM').toUpperCase() as
      | 'JANUARY'
      | 'FEBRUARY'
      | 'MARCH'
      | 'APRIL'
      | 'MAY'
      | 'JUNE'
      | 'JULY'
      | 'AUGUST'
      | 'SEPTEMBER'
      | 'OCTOBER'
      | 'NOVEMBER'
      | 'DECEMBER',
  );

  const [selectedYear, setSelectedYear] = useState(moment().year());

  const { currentTerm } = useCurrentTermGet();
  const termId = currentTerm?.term_id ?? '';

  const { classLevelsWithArms, loadingClassLevels } = useClassLevelsWithArmsFetch({ termId });

  const [isStudentProjection, setIsStudentProjection] = useState(false);

  const [selectedClass, setSelectedClass] = useState<SelectOptionType | null>(null);

  const modiClassList = useMemo(() => {
    const list: SelectOptionType[] = [];

    classLevelsWithArms
      ?.sort((a, b) => {
        if ((a?.class_order || 0) > (b?.class_order || 0)) {
          return 1;
        } else {
          return -1;
        }
      })
      .forEach((level) => {
        level?.arms?.forEach((arm) => {
          list.push({
            label: `${level?.name} ${arm?.name}`,
            value: `${level?.id}-${arm?.id}`,
            extra: {
              level: level,
              arm: arm,
            },
          });
        });
      });

    if (list?.length > 0) {
      setSelectedClass(list[0]);
    }
    return list;
  }, [classLevelsWithArms]);

  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType | null>(null);

  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: selectedClass?.extra?.level?.id,
  });

  const modiSubjects = useMemo(() => {
    const list: SelectOptionType[] = [];
    subjects?.forEach((item) =>
      list.push({ label: `${item?.subject_name}`, value: item?.id, extra: item }),
    );

    if (list?.length > 0) {
      setSelectedSubject(list[0]);
    }

    return list;
  }, [subjects]);

  const {
    classOverview,
    fetchClassOverview,
    loadingClassOverview,
    limit,
    offset,
    setLimit,
    setOffset,
    setSearchText,
    searchText,
    page,
    totalElements,
    pageOptions,
  } = useClassOverview({
    armId: selectedClass?.extra?.arm?.id,
    classLevelId: selectedClass?.extra?.level?.id,
    month: selectedMonth,
    subjectId: selectedSubject?.extra?.id,
    year: selectedYear,
  });

  const {
    fetchStudentProjectionProgress,
    loadingFetch,
    studentProgressList,
    studentProgressStats,
  } = useStudentProjection();

  useEffect(() => {
    const armId = selectedClass?.extra?.arm?.id;
    const classLevelId = selectedClass?.extra?.level?.id;
    const subjectId = selectedSubject?.extra?.id;

    // Exit early if any required value is missing
    if (!armId || !classLevelId || !subjectId || !termId) return;

    const fetchData = async () => {
      await fetchStudentProjectionProgress({
        armId,
        classLevelId,
        subjectId,
        termId,
      });
    };

    fetchData();
  }, [
    fetchStudentProjectionProgress,
    selectedClass?.extra?.arm?.id,
    selectedClass?.extra?.level?.id,
    selectedSubject?.extra?.id,
    termId,
  ]);

  const {
    loadingFetch: loadingProjectionConfig,
    projectionConfig,
    fetchProjectionConfig,
  } = useProjectionConfig();

  const onFetchProjectionConfig = useCallback(() => {
    if (selectedSubject?.value && selectedClass?.extra?.level?.id) {
      fetchProjectionConfig({
        subjectId: selectedSubject?.extra?.id,
        classLevelId: selectedClass?.extra?.level?.id,
      });
    }
  }, [fetchProjectionConfig, selectedSubject?.value, selectedClass, selectedSubject?.extra?.id]);

  useEffect(() => {
    onFetchProjectionConfig();
  }, [onFetchProjectionConfig]);

  const { loadingFetch: loadingWeekly, weeklyConfig, fetchWeeklyConfig } = useWeeklyProjection();

  useEffect(() => {
    if (selectedSubject?.value && projectionConfig?.track_progress) {
      fetchWeeklyConfig({
        classLevelId: selectedClass?.extra?.level?.id,
        subjectId: selectedSubject?.extra?.id,
      });
    }
  }, [
    selectedClass,
    fetchWeeklyConfig,
    selectedSubject?.extra?.id,
    projectionConfig?.track_progress,
    selectedSubject?.value,
  ]);

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `${selectedClass?.label}_Class_Overview_Report`,
  });

  const formatDate = (dateString) => {
    return moment(dateString).format('ddd, DD');
  };

  const dateColumns: any[] =
    classOverview?.[0]?.overview_breakdowns?.map((elem, idx) => {
      return { header: formatDate(elem.date), key: `pagesRead_${idx + 1}`, width: 20 };
    }) ?? [];

  const column = [
    { header: 'S/NO', key: 'serial_no', width: 10 },
    { header: 'Student', key: 'student', width: 40 },
    { header: ' Total', key: 'total', width: 20 },
  ];
  if (dateColumns) column.splice(3, 0, ...dateColumns);

  const tableData: any[] =
    classOverview?.map((elem, index) => {
      const studentName = `${elem?.student?.first_name} ${elem?.student?.surname}`;
      const pageTotal = elem?.overview_breakdowns
        ?.reduce((total, breakdown) => total + (breakdown?.pages_read ?? 0), 0)
        .toFixed(2);

      const pagesRead: any = {};

      elem?.overview_breakdowns?.forEach((breakdown, idx) => {
        let value;

        if (breakdown?.pages_read == null && breakdown?.visible_in_report_answer == null) {
          value = '–';
        } else if (breakdown?.visible_in_report_answer != null) {
          value = breakdown.visible_in_report_answer;
        } else {
          value = breakdown.pages_read;
        }

        pagesRead[`pagesRead_${idx + 1}`] = value;
      });

      return {
        serial_no: ++index,
        student: studentName,
        total: pageTotal,
        ...pagesRead,
      };
    }) || [];

  const { downloadExcel } = useBroadsheetExcelGenerator();

  return (
    <div>
      <Box pad="5px 0">
        <PageTitle>
          {' '}
          <Text bold title="Broadsheet" size={Theme.H6}>
            Performance Report
          </Text>{' '}
        </PageTitle>
        <Box pad="10px 0">
          <Box style={{ borderBottom: `1px solid ${Theme.PrimaryGrey}` }}>
            <Box
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '32px',
              }}
            >
              <Box style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box>
                  <DatePicker
                    label={<Text size="10px">Year/Month</Text>}
                    hideDay
                    value={selectedDate}
                    onDateChange={(date) => {
                      const momentDate = moment(date); // convert to moment object
                      const year = momentDate.year();
                      const month = momentDate.format('MMMM').toUpperCase() as
                        | 'JANUARY'
                        | 'FEBRUARY'
                        | 'MARCH'
                        | 'APRIL'
                        | 'MAY'
                        | 'JUNE'
                        | 'JULY'
                        | 'AUGUST'
                        | 'SEPTEMBER'
                        | 'OCTOBER'
                        | 'NOVEMBER'
                        | 'DECEMBER';
                      setSelectedMonth(month);
                      setSelectedYear(year);
                      setSelectedDate(moment(date).startOf('month').toISOString());
                    }}
                  />
                </Box>
                <Box>
                  <Select
                    label="Class"
                    placeholder="Select Class..."
                    loading={loadingClassLevels}
                    options={modiClassList}
                    value={selectedClass}
                    onChange={(value) => {
                      setSelectedSubject(null);
                      setSelectedClass(value);
                    }}
                  />
                </Box>
                <Box>
                  <Select
                    label="Subject"
                    placeholder="Select subject..."
                    loading={loadingSubjects}
                    options={modiSubjects}
                    value={selectedSubject}
                    onChange={(value) => {
                      setSelectedSubject(value);
                    }}
                  />
                </Box>
              </Box>
              <Box>
                <Switch
                  label="View student projection"
                  onChange={() => setIsStudentProjection(isStudentProjection ? false : true)}
                  block
                  size={10}
                  checked={isStudentProjection === true}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        {isStudentProjection && termId ? (
          <StudentProjection
            studentProgressStats={studentProgressStats}
            studentProgressList={studentProgressList}
            loadingFetch={loadingFetch}
            projectionConfig={projectionConfig}
            weeklyConfig={weeklyConfig}
            termId={termId}
            armId={selectedClass?.extra?.arm?.id}
            classLevelId={selectedClass?.extra?.level?.id}
            subjectId={selectedSubject?.extra?.id}
          />
        ) : selectedSubject?.extra?.id ? (
          <Wrapper
            render={(handlePagination, changePageSize, search, currentPage, pageSize) => {
              return (
                <>
                  <Box
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <Box pad="10px 0">
                      <Input
                        type="search"
                        placeholder="Search students"
                        value={searchText}
                        onChange={(e) => setSearchText(e?.target?.value)}
                      />
                    </Box>
                    <Box pad="10px 0">
                      <DropDown
                        label={
                          <Button
                            color="#FFFFFF"
                            fontColor="#383A3F"
                            iconRight={<i className="flexibull-angle-down" />}
                          >
                            Export
                          </Button>
                        }
                        menuAlign="bottom right"
                      >
                        <li onClick={handlePrint} key="text">
                          PDF
                        </li>

                        <li
                          onClick={() => {
                            downloadExcel({
                              fileName: `${selectedClass?.label} Class Overview Report`,
                              column,
                              tableData,
                              classLevel: selectedClass?.extra?.level?.name,
                            });
                          }}
                          key="text"
                        >
                          Excel sheet
                        </li>
                      </DropDown>
                    </Box>
                  </Box>

                  {loadingClassOverview ? (
                    <Box pad="20px" display="flex">
                      <Loader style={{ margin: 'auto' }} />
                    </Box>
                  ) : (
                    <Box pad="10px 0">
                      {classOverview?.length && classOverview?.length > 0 ? (
                        <>
                          <PrintContainer ref={componentRef}>
                            <PrintHeader className={selectedClass?.label} />
                            <Table striped style={{ overflowX: 'scroll' }}>
                              <table>
                                <thead>
                                  <tr>
                                    <th>S/N</th>
                                    <th
                                      style={{
                                        textAlign: 'center',
                                        position: 'sticky',
                                        left: 0,
                                        backgroundColor: 'white',
                                      }}
                                    >
                                      Student
                                    </th>
                                    <th
                                      style={{
                                        textAlign: 'center',
                                        position: 'sticky',
                                        left: '265px',
                                        backgroundColor: 'white',
                                      }}
                                    >
                                      Total
                                    </th>
                                    {classOverview?.[0]?.overview_breakdowns?.map(
                                      (breakdown, idx) => (
                                        <th key={idx}>
                                          <span style={{ display: 'block', width: '50px' }}>
                                            {formatDate(breakdown?.date)}
                                          </span>
                                        </th>
                                      ),
                                    )}
                                  </tr>
                                </thead>
                                <tbody>
                                  {classOverview?.map((item, index) => {
                                    return (
                                      <tr key={index}>
                                        <td>{++index}</td>
                                        <td
                                          style={{
                                            position: 'sticky',
                                            left: 0,
                                            backgroundColor: 'white',
                                          }}
                                        >
                                          <p
                                            style={{
                                              display: 'flex',
                                              gap: '5px',
                                              alignItems: 'center',
                                            }}
                                          >
                                            <Avatar
                                              src={item?.student?.profile_pic}
                                              name={item?.student?.first_name}
                                              size="30px"
                                              round
                                            />
                                            <span style={{ width: '200px' }}>
                                              {`${item?.student?.first_name} ${item?.student?.surname}`}{' '}
                                              <br />
                                            </span>
                                          </p>
                                        </td>
                                        <td
                                          style={{
                                            textAlign: 'center',
                                            position: 'sticky',
                                            left: '265px',
                                            backgroundColor: 'white',
                                          }}
                                        >
                                          {item?.overview_breakdowns
                                            ?.reduce(
                                              (total, breakdown) =>
                                                total + (breakdown?.pages_read ?? 0),
                                              0,
                                            )
                                            .toFixed(2)}
                                        </td>
                                        {item?.overview_breakdowns?.map((breakdown, index) => (
                                          <td
                                            key={index}
                                            style={{
                                              textAlign: 'center',
                                              backgroundColor:
                                                breakdown?.visible_in_report_answer != null
                                                  ? '#808080'
                                                  : 'transparent',
                                              color:
                                                breakdown?.visible_in_report_answer != null
                                                  ? 'white'
                                                  : 'inherit',
                                              fontWeight:
                                                breakdown?.visible_in_report_answer != null
                                                  ? 'bold'
                                                  : 'normal',
                                            }}
                                          >
                                            {breakdown?.pages_read == null &&
                                            breakdown?.visible_in_report_answer == null
                                              ? '–'
                                              : breakdown?.visible_in_report_answer != null
                                              ? breakdown?.visible_in_report_answer
                                              : breakdown?.pages_read}
                                          </td>
                                        ))}
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </Table>
                          </PrintContainer>
                          <FlexiPagination
                            pageCounts={pageOptions}
                            itemsDisplayed
                            total={totalElements}
                            pageSize={limit}
                            onChange={(page) => {
                              setOffset(page - 1);
                            }}
                            changePageSize={({ value }) => setLimit(value)}
                            current={page}
                          />
                        </>
                      ) : (
                        <Box>
                          <CustomEmptyState
                            image={EmptyFolder}
                            title="No record found"
                            info="There are currently no records found."
                          />
                        </Box>
                      )}
                    </Box>
                  )}
                </>
              );
            }}
          />
        ) : (
          <Box>
            <CustomEmptyState
              image={EmptyFolder}
              title="No subject found"
              info="There are currently no subjects in this class."
            />
          </Box>
        )}
      </Box>
    </div>
  );
};

export default ClassOverViewReport;
