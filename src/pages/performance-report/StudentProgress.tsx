import {
  Avatar,
  Box,
  Button,
  DropDown,
  Input,
  Loader,
  PageTitle,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import useBroadsheetExcelGenerator from 'pages/broadsheet/broadsheets/hooks/useBroadsheetExcelGenerator';
import React, { useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { SelectOptionType } from 'utils/types';
import { PrintContainer } from './components/PrintContainer';
import PrintHeader from './components/printHeader';
import useStudentProgress from './hooks/useStudentProgress';

const StudentProgress = () => {
  const {
    sessionValue,
    selectedTerm,
    loading: sessionLoading,
    groupedTermsBySessions,
    setSessionValue,
  } = useGroupTermsBySessions({});

  const { currentTerm } = useCurrentTermGet();
  const termId = currentTerm?.term_id ?? '';

  const { classLevelsWithArms, loadingClassLevels } = useClassLevelsWithArmsFetch({ termId });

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

  const { loading, progress, setSearchText, searchText } = useStudentProgress({
    armId: selectedClass?.extra?.arm?.id,
    classLevelId: selectedClass?.extra?.level?.id,
    subjectId: selectedSubject?.extra?.id,
    sessionId: sessionValue?.value?.session?.id,
  });

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `${selectedClass?.label}_Class_Overview_Report`,
  });

  // const dateColumns: any[] =
  //   classOverview?.[0]?.overview_breakdowns?.map((elem, idx) => {
  //     return { header: formatDate(elem.date), key: `pagesRead_${idx + 1}`, width: 20 };
  //   }) ?? [];

  // const column = [
  //   { header: 'S/NO', key: 'serial_no', width: 10 },
  //   { header: 'Student', key: 'student', width: 40 },
  //   { header: ' Total', key: 'total', width: 20 },
  // ];
  // if (dateColumns) column.splice(3, 0, ...dateColumns);

  // const tableData: any[] =
  //   classOverview?.map((elem, index) => {
  //     const studentName = `${elem?.student?.first_name} ${elem?.student?.surname}`;

  //     const pagesRead: any = {};

  //     elem?.overview_breakdowns?.forEach((breakdown, idx) => {
  //       let value;

  //       if (breakdown?.pages_read == null && breakdown?.visible_in_report_answer == null) {
  //         value = '–';
  //       } else if (breakdown?.visible_in_report_answer != null) {
  //         value = breakdown.visible_in_report_answer;
  //       } else {
  //         value = breakdown.pages_read;
  //       }

  //       pagesRead[`pagesRead_${idx + 1}`] = value;
  //     });

  //     return {
  //       serial_no: ++index,
  //       student: studentName,
  //       ...pagesRead,
  //     };
  //   }) || [];

  const { downloadExcel } = useBroadsheetExcelGenerator();

  const termCounts: number[] = progress?.term_memorizing_count ?? [];
  const termAvgs: number[] = progress?.term_averages ?? [];
  const numTerms = Math.max(
    progress?.student_term_breakdowns?.[0]?.term_breakdowns?.length ?? 0,
    termCounts?.length,
    termAvgs?.length,
  );

  return (
    <div>
      <Box pad="5px 0">
        <PageTitle>
          {' '}
          <Text bold title="Performance Report" size={Theme.H6}>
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
                  <Select
                    label="Session"
                    placeholder="Select session..."
                    loading={sessionLoading}
                    options={Object?.entries(groupedTermsBySessions)?.map(
                      ([sessionId, session]) => ({
                        label: sessionId,
                        value: session ? session[0] : {},
                      }),
                    )}
                    value={sessionValue}
                    onChange={(value) => {
                      setSessionValue(value);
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
            </Box>
          </Box>
        </Box>

        {selectedClass?.extra?.arm?.id ? (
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

                  {/* <li
                    onClick={() => {
                      // downloadExcel({
                      //   fileName: `${selectedClass?.label} Class Overview Report`,
                      //   column,
                      //   tableData,
                      //   classLevel: selectedClass?.extra?.level?.name,
                      // });
                    }}
                    key="text"
                  >
                    Excel sheet
                  </li> */}
                </DropDown>
              </Box>
            </Box>

            {loading ? (
              <Box pad="20px" display="flex">
                <Loader style={{ margin: 'auto' }} />
              </Box>
            ) : (
              <Box pad="10px 0">
                {progress?.student_term_breakdowns &&
                progress?.student_term_breakdowns?.length > 0 ? (
                  <>
                    <PrintContainer ref={componentRef}>
                      <PrintHeader className={selectedClass?.label} />
                      <Table striped style={{ overflowX: 'scroll', padding: '0px' }}>
                        <table>
                          <thead>
                            <tr>
                              <th style={{ width: '62px' }} rowSpan={2}>
                                S/N
                              </th>
                              <th
                                rowSpan={2}
                                style={{
                                  textAlign: 'center',
                                  position: 'sticky',
                                  left: 0,
                                  backgroundColor: 'white',
                                  width: '200px',
                                }}
                              >
                                Student
                              </th>

                              {progress?.student_term_breakdowns?.[0]?.term_breakdowns?.map(
                                (breakdown, index) => (
                                  <th key={index} colSpan={3} style={{ textAlign: 'center' }}>
                                    {breakdown?.term?.term_definition_name}
                                  </th>
                                ),
                              )}
                            </tr>
                            <tr>
                              {progress?.student_term_breakdowns?.[0]?.term_breakdowns?.map(
                                (_, index) => (
                                  <React.Fragment key={index}>
                                    <th style={{ width: '200px' }}>Juz/Qtr at the start of term</th>
                                    <th style={{ width: '100px', backgroundColor: '#FBDEC833' }}>
                                      Goal
                                    </th>
                                    <th style={{ width: '100px' }}>Achieved</th>
                                  </React.Fragment>
                                ),
                              )}
                            </tr>
                          </thead>

                          <tbody>
                            {progress?.student_term_breakdowns?.map((item, index) => (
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
                                      {`${item?.student?.first_name} ${item?.student?.surname}`}
                                      <br />
                                    </span>
                                  </p>
                                </td>

                                {item?.term_breakdowns?.map((breakdown, index) => {
                                  return (
                                    <React.Fragment key={index}>
                                      <td>{breakdown?.start_juz ?? '-'}</td>
                                      <td style={{ backgroundColor: '#FBDEC833' }}>
                                        {breakdown?.target_juz ?? '-'}
                                      </td>
                                      <td>{breakdown?.achieved_juz ?? '-'}</td>
                                    </React.Fragment>
                                  );
                                })}
                              </tr>
                            ))}
                            <tr>
                              <td></td>
                              <td
                                style={{
                                  position: 'sticky',
                                  left: 0,
                                  backgroundColor: '#F0F9F6',
                                }}
                              >
                                No. of students memorizing
                              </td>
                              {Array.from({ length: numTerms }).map((_, i) => {
                                const count = termCounts[i];
                                const avg = termAvgs[i];
                                return (
                                  <React.Fragment key={`footer-term-${i}`}>
                                    <td style={{ backgroundColor: '#F0F9F6' }}>{count ?? 0}</td>
                                    <td style={{ backgroundColor: '#FBDEC833', fontWeight: '700' }}>
                                      AVERAGE
                                    </td>
                                    <td>{typeof avg === 'number' ? avg.toFixed(2) : avg ?? 0.0}</td>
                                  </React.Fragment>
                                );
                              })}
                            </tr>
                          </tbody>
                        </table>
                      </Table>
                    </PrintContainer>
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
        ) : (
          <Box>
            <CustomEmptyState
              image={EmptyFolder}
              title="Nothing to view"
              info="Select a class to to view student overview."
            />
          </Box>
        )}
      </Box>
    </div>
  );
};

export default StudentProgress;
