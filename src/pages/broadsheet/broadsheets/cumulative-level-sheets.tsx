import {
  Avatar,
  Box,
  Button,
  Checkbox,
  DropDown,
  Grid,
  Input,
  Loader,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import StyledTable, { SubjectContainer } from 'components/StyledTable';
import { Theme } from 'config/theme';
import qs from 'query-string';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { nameOrder, postion, removeDuplicates, SortOrderEnum } from 'utils/utils';
import useBroadsheetExcelGenerator from './hooks/useBroadsheetExcelGenerator';

import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { getCumulativeLevelBroadsheetStart } from 'redux/broadsheet/actions';
import {
  selectCumulativeLevelBroadsheet,
  selectCumulativeLevelLoader,
} from 'redux/broadsheet/selectors';
import { CumulativeStudentResultInterface, SubjectOfferedType } from '../broadsheet-interfaces';
import { sortSubjectArray } from '../utils';

import { Student_ } from 'generated';
import { SelectOptionType } from 'utils/types';
import useConfigurations from '../hooks/useConfigurations';
import BreakDown from './breakdown';
import useSortResults from './hooks/useSortResults';
import PrintHeader from './printHeader';

interface IProps {
  handleBulkSelection: (e: any) => void;
  handleSingleSelection: (e: any, student: any) => void;
  selectedStudents: Student_[];
  termOptions: any[];
  selectedTerm: SelectOptionType;
  setSelectedTerm: (e: any) => void;
}

type configObj = {
  label?: string;
  value?: string;
  reportId?: string;
  template_data?: any;
  id?: string;
};

// Helper to ensure a value is a string or undefined
const safeString = (val: any) =>
  Array.isArray(val) ? val.filter(Boolean).join(' ') : val ?? undefined;

const ClassLevelCumulativeSheet = ({
  handleBulkSelection,
  handleSingleSelection,
  selectedStudents,
  termOptions,
  selectedTerm,
  setSelectedTerm,
}: IProps) => {
  const location = useLocation();
  const dispatch = useDispatch();

  const { levelId, termId, level } = qs.parse(location.search);

  const [subjectsOffered, setSubjectsOffered] = useState<SubjectOfferedType[]>([]);
  const [sortResults, setSortResults] = useState<CumulativeStudentResultInterface[]>([]);
  const [searchText, setSearchText] = useState('');
  const [studentResults, setStudentResults] = useState<CumulativeStudentResultInterface>();
  const [configId, setConfigId] = useState<configObj>({});
  const [breakdownModal, setBreakdownModal] = useState<boolean>(false);
  const [term_id, setTermId] = useState<string>(termId as string);

  useEffect(() => {
    if (selectedTerm?.value?.term_id && levelId) {
      dispatch(
        getCumulativeLevelBroadsheetStart(
          selectedTerm?.value?.term_id as string,
          levelId as string,
        ),
      );
    }
  }, [dispatch, selectedTerm?.value?.term_id, levelId]);

  const loading = useSelector(selectCumulativeLevelLoader);
  const cumulativeLevelBroadsheet = useSelector(selectCumulativeLevelBroadsheet);

  const { configurations } = useConfigurations({
    level_id: levelId,
    termId: termId,
  });

  const cumulativeConfigurations = useMemo(
    () => configurations?.filter((c) => c?.type === 'CUMULATIVE'),
    [configurations],
  );

  useEffect(() => {
    if (cumulativeConfigurations.length) {
      setConfigId({
        label: cumulativeConfigurations[0].config_name,
        value: cumulativeConfigurations[0].id,
        id: cumulativeConfigurations[0].report_template_id,
        reportId: cumulativeConfigurations[0].report_template_id,
        template_data: cumulativeConfigurations[0].template_data,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cumulativeConfigurations]);

  const {
    student_results,
    subjects_offered,
  }: {
    student_results: CumulativeStudentResultInterface[];
    subjects_offered: SubjectOfferedType[];
  } = cumulativeLevelBroadsheet;

  useEffect(() => {
    if (subjects_offered?.length > 0) {
      const data = removeDuplicates(subjects_offered, 'id').sort((a, b) => {
        return a.abbreviation.localeCompare(b.abbreviation);
      });
      setSubjectsOffered(data);
    }
    if (student_results?.length > 0) {
      setSortResults(() =>
        student_results.sort(
          (a, b) =>
            (b?.result?.final_average ?? Number.MIN_SAFE_INTEGER) -
            (a?.result?.final_average ?? Number.MIN_SAFE_INTEGER),
        ),
      );
    }
  }, [student_results, subjects_offered]);

  useEffect(() => {
    if (searchText.trim() === '') {
      setSortResults(student_results);
    } else {
      const filtered = student_results?.filter((elem) => {
        const studentName = nameOrder({ data: elem?.student });
        return studentName.toLowerCase().includes(searchText.toLowerCase());
      });
      setSortResults(filtered);
    }
  }, [searchText, student_results]);

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `${level || 'Class'}_${term_id || 'Term'}_Cumulative_Level_Broadsheet`.replace(
      /\s+/g,
      '_',
    ),
  });

  // @ts-ignore
  const columnSubjects: any[] = subjectsOffered?.map((elem, idx) => {
    return { header: elem.abbreviation, key: `subject_${idx + 1}`, width: 20 };
  });

  const column = [
    { header: 'S/NO', key: 'serial_no', width: 10 },
    { header: 'Admission No.', key: 'admission_no', width: 20 },
    { header: 'Full Name', key: 'full_name', width: 32 },
    { header: 'No. of Subjects', key: 'no_subjects', width: 15 },
    { header: 'Total', key: 'total', width: 10 },
    { header: 'Average', key: 'average', width: 10 },
    { header: 'Position', key: 'position', width: 10 },
    { header: 'Status', key: 'status', width: 10 },
    { header: 'Grade', key: 'grade', width: 10 },
  ];
  if (columnSubjects) column.splice(3, 0, ...columnSubjects);

  const tableData =
    student_results &&
    student_results.map((elem, index) => {
      const subjects = elem.subject_results;
      const subjectsObj = {};
      const studentName = nameOrder({ data: elem?.student });
      if (subjectsOffered) {
        sortSubjectArray(subjectsOffered, subjects).forEach((item, ind) => {
          subjectsObj[`subject_${ind + 1}`] = item.result.final_average;
        });
      }

      return {
        serial_no: ++index,
        admission_no: elem.student.student_id,
        full_name: studentName,
        ...subjectsObj,
        no_subjects: subjects.length,
        total: elem.result.score,
        average: elem.result.final_average,
        position: postion(elem.result.position),
        status: elem.result.status || 'N/A',
        grade: elem.result.grade,
      };
    });

  const { downloadExcel } = useBroadsheetExcelGenerator();

  const [arrowDirection, setArrowDirection] = useState<boolean>(false);
  const sortAsc = () => {
    setSortResults((prevData) =>
      // @ts-ignore
      [...prevData].sort((a, b) => b?.result?.final_average - a?.result?.final_average),
    );
    setArrowDirection(false);
  };
  const sortDsc = () => {
    setSortResults((prevData) =>
      // @ts-ignore
      [...prevData].sort((a, b) => a.result?.final_average - b.result?.final_average),
    );
    setArrowDirection(true);
  };

  const handleBreakdown = (id) => {
    const result = student_results?.filter((data) => {
      return data.student?.id === id;
    })[0];
    setStudentResults(result);
    setBreakdownModal(true);
  };

  const { subjectSortOrders, nameSortOrder, toggleNameSortOrder, toggleSubjectSortOrder } =
    useSortResults(setSortResults, nameOrder);

  return loading ? (
    <Loader fullscreen={true} />
  ) : (
    <React.Fragment>
      {!student_results?.length ? (
        <CustomEmptyState
          image={EmptyStateImg}
          title="Cumulative result not avaliable"
          info="There is currently no cumulative result for this class"
        />
      ) : (
        <>
          <Box pad="25px 0">
            <Grid default="auto max-content">
              <Box>
                <Select
                  placeholder="Select term"
                  value={selectedTerm}
                  options={termOptions}
                  onChange={(e) => setSelectedTerm(e)}
                  width={300}
                />
              </Box>
              {student_results?.length ? (
                <Box align="right" margin="0 0 10px 0">
                  <Select
                    spaceLeft
                    style={{ textAlign: 'left' }}
                    placeholder="Select config"
                    value={configId}
                    options={cumulativeConfigurations?.map((item) => {
                      return {
                        label: item.config_name,
                        value: item.id,
                        id: item.report_template_id,
                        reportId: item.report_template_id,
                        template_data: item.template_data,
                      };
                    })}
                    onChange={(e) => {
                      setConfigId(e);
                    }}
                  />
                  <Button
                    disabled={!student_results?.length || !configId.value}
                    spaceLeft
                    onClick={() => {
                      window.open(
                        `/student-report?classLevelId=${levelId}&termId=${termId}&configId=${configId.value}&reportId=${configId?.reportId}&cumulative=true`,
                        '_blank',
                      );
                    }}
                  >
                    <Text>Bulk Download Cumulative Reportsheet</Text>
                  </Button>
                </Box>
              ) : null}
            </Grid>
            {student_results?.length ? (
              <Box align="right" margin="0 0 10px 0">
                <DropDown
                  label={
                    <Button
                      color={Theme.PrimaryFontColor}
                      fontColor="#FFF"
                      iconRight={<i className="flexibull-angle-down" />}
                    >
                      Download Broadsheet
                    </Button>
                  }
                  menuAlign="bottom right"
                >
                  <li onClick={handlePrint} key="text">
                    PDF
                  </li>

                  <li
                    onClick={() => {
                      let termDesc = '';
                      let sessionName = '';
                      if (
                        selectedTerm &&
                        selectedTerm.value &&
                        typeof selectedTerm.value === 'object'
                      ) {
                        termDesc = safeString(
                          selectedTerm.value.school_term_definition?.term_definition?.description,
                        );
                        sessionName = safeString(selectedTerm.value.session?.name);
                      }
                      const classAverage = student_results[0]?.result?.average_score;
                      const highestAverage = student_results[0]?.result?.highest_score;
                      const lowestAverage = student_results[0]?.result?.lowest_score;
                      downloadExcel({
                        fileName: `${safeString(level)} Cumulative Result`,
                        column,
                        tableData,
                        classLevel: safeString(level),
                        armName: '',
                        termSession: termDesc + ' ' + sessionName,
                        numberOfStudents: student_results.length,
                        classAverage,
                        highestAverage,
                        lowestAverage,
                        broadsheetTitle: `${safeString(level)} Cumulative Broadsheet`,
                      });
                    }}
                    key="text"
                  >
                    Excel sheet
                  </li>
                </DropDown>
              </Box>
            ) : null}
            <Box>
              <Input
                name="search"
                placeholder="Search by name"
                width="30%"
                spaceTop
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </Box>
          </Box>
          <Box>
            <SubjectContainer ref={componentRef}>
              <PrintHeader />
              <Box pad="20px" display="flex">
                <Box>
                  <Text color={Theme.PrimaryColor}> No. of student: </Text>
                  <Text color={Theme.PrimaryFontColor}> {student_results.length} </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> Class Average: </Text>
                  <Text color={Theme.PrimaryFontColor}>
                    {' '}
                    {student_results[0].result.average_score}{' '}
                  </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> Highest Average in Class: </Text>
                  <Text color={Theme.PrimaryFontColor}>
                    {' '}
                    {student_results[0].result.highest_score}{' '}
                  </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> Lowest Average in Class: </Text>
                  <Text color={Theme.PrimaryFontColor}>
                    {' '}
                    {student_results[0].result.lowest_score}{' '}
                  </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> No of Promoted: </Text>
                  <Text color={Theme.PrimaryFontColor}> N/A </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> No of Promoted on Trial: </Text>
                  <Text color={Theme.PrimaryFontColor}> N/A </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> No of Repeat: </Text>
                  <Text color={Theme.PrimaryFontColor}> N/A </Text>
                </Box>
              </Box>
              <div className="print_table">
                <Table naked hasShadow striped cellPad="12px 15px">
                  <table>
                    <thead>
                      <th>S/NO</th>
                      <th>Admission No.</th>
                      <th>Full Name</th>
                      {subjectsOffered &&
                        subjectsOffered.map((elem) => {
                          return <th key={elem.id}>{elem.abbreviation}</th>;
                        })}
                      <th>No. of Subjects</th>
                      <th>TOTAL</th>
                      <th>Average</th>
                      <th>Position</th>
                      <th>Status</th>
                      <th>Grade</th>
                    </thead>
                    <tbody>
                      {student_results.length &&
                        student_results.map((elem, index) => {
                          const subject = elem.subject_results;
                          const studentName = nameOrder({ data: elem?.student });
                          return (
                            <tr key={index}>
                              <td>{index + 1}</td>
                              <td>{elem?.student?.student_id}</td>
                              <td style={{ textAlign: 'left' }}>{studentName}</td>
                              <>
                                {subjectsOffered &&
                                  sortSubjectArray(subjectsOffered, subject || []).map(
                                    (item, ind) => <td key={ind}>{item.result.final_average}</td>,
                                  )}
                              </>
                              <td>{subject?.length}</td>
                              <td>{elem.result?.score}</td>
                              <td>{elem.result?.final_average}</td>
                              <td>{postion(elem.result?.position || 0)}</td>
                              <td>{elem.result.status || 'N/A'}</td>
                              <td>{elem.result?.grade}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </Table>
              </div>
              <StyledTable col1Width="100px" col2Width="300px" size="500px">
                <thead>
                  <tr>
                    <th>
                      <Checkbox onClick={(e) => handleBulkSelection(e)} size="15px" />
                    </th>
                    <th
                      style={{
                        cursor: 'pointer',
                      }}
                      onClick={toggleNameSortOrder}
                    >
                      Students{' '}
                      <i
                        className={
                          nameSortOrder === SortOrderEnum.ASCENDING
                            ? 'demo-icon saf-arrow-up-2'
                            : 'demo-icon saf-arrow-down-1'
                        }
                        title={
                          nameSortOrder === SortOrderEnum.ASCENDING
                            ? 'Sort Ascending'
                            : 'Sort Descending'
                        }
                      />
                    </th>
                    {subjectsOffered &&
                      subjectsOffered.map((elem) => {
                        if (!elem?.id) return null; // Ensure elem.id exists
                        const sortOrder = subjectSortOrders[elem.id] || SortOrderEnum.ASCENDING;
                        return (
                          <th key={elem.id} style={{ cursor: 'pointer' }}>
                            {elem.abbreviation}{' '}
                            {sortOrder === SortOrderEnum.ASCENDING ? (
                              <i
                                className="demo-icon saf-arrow-up-2"
                                onClick={() => toggleSubjectSortOrder(elem.id)}
                                title="Sort in Ascending Order"
                              ></i>
                            ) : (
                              <i
                                className="demo-icon saf-arrow-down-1"
                                onClick={() => toggleSubjectSortOrder(elem.id)}
                                title="Sort in Descending Order"
                              ></i>
                            )}
                          </th>
                        );
                      })}
                    <th>No. of Subjects</th>
                    <th>TOTAL</th>
                    <th>Average</th>
                    <th>
                      Position{' '}
                      {arrowDirection ? (
                        <i
                          className="demo-icon saf-arrow-up-2"
                          onClick={sortAsc}
                          title="Sort in Ascending Order"
                        ></i>
                      ) : (
                        <i
                          className="demo-icon saf-arrow-down-1"
                          onClick={sortDsc}
                          title="Sort in Descending Order"
                        ></i>
                      )}
                    </th>
                    <th>Status</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {sortResults?.length ? (
                    sortResults?.map((elem, index) => {
                      const subjects = elem.subject_results;
                      const studentName = nameOrder({ data: elem?.student });
                      return (
                        <tr key={index}>
                          <td>
                            <Checkbox
                              checked={selectedStudents.find((stud) => stud.id === elem.student.id)}
                              onClick={(e) => handleSingleSelection(e, elem.student)}
                              size="15px"
                            />
                          </td>
                          <td
                            style={{ cursor: 'pointer', textAlign: 'left' }}
                            onClick={() => handleBreakdown(elem?.student?.id)}
                          >
                            <Box display="inline-flex" style={{ alignItems: 'center' }}>
                              <Avatar src="" name={studentName} size="30px" round />
                              <Box style={{ marginLeft: '10px' }}>
                                <Text block> {studentName} </Text>
                                <Text size="10px" color={Theme.PrimaryGrey}>
                                  {' '}
                                  {elem.student.student_id}{' '}
                                </Text>
                              </Box>
                            </Box>
                          </td>
                          <>
                            {subjectsOffered &&
                              sortSubjectArray(subjectsOffered, subjects).map((item, ind) => (
                                <td key={ind}>{item.result.final_average}</td>
                              ))}
                          </>
                          <td>
                            <Text block> {subjects.length} </Text>
                          </td>
                          <td>
                            <Text block> {elem.result.score} </Text>
                          </td>
                          <td>
                            <Text block> {elem.result.final_average} </Text>
                          </td>
                          <td>
                            <Text block> {postion(elem.result.position)} </Text>
                          </td>
                          <td>
                            <Text block> {elem.result.status || 'N/A'} </Text>
                          </td>
                          <td>
                            <Text block> {elem.result.grade} </Text>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '10px',
                      }}
                    >
                      <Text size="18px">No search result found</Text>
                    </Box>
                  )}
                </tbody>
              </StyledTable>
            </SubjectContainer>
          </Box>
        </>
      )}

      <BreakDown
        open={breakdownModal}
        configurations={cumulativeConfigurations}
        close={() => setBreakdownModal(!breakdownModal)}
        results={{ ...studentResults }}
        allStudentsResult={student_results}
        termId={selectedTerm?.value?.term_id}
        cumulative={true}
        configId={configId}
        setConfigId={setConfigId}
      />
    </React.Fragment>
  );
};

export default ClassLevelCumulativeSheet;
