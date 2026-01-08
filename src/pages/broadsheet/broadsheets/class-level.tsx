import {
  Avatar,
  Box,
  Button,
  Checkbox,
  DropDown,
  Input,
  Loader,
  PageTitle,
  Select,
  Spacer,
  StatusIndicator,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import StyledTable, { SubjectContainer } from 'components/StyledTable';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useClassLevelGet from 'general-hooks/useClassLevelGet';
import useClassLevelTraitsGet from 'general-hooks/useClassLevelTraitsGet';
import { Student_, StudentTermResultDto } from 'generated';
import { lighten } from 'polished';
import qs from 'query-string';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import {
  fetchClassLevelBroadsheetStart,
  setDefaultTemplateSuccess,
} from 'redux/broadsheet/actions';
import { selectLevelBroadsheet, selectlevelSheetLoader } from 'redux/broadsheet/selectors';
import { fetchAllExistingTermsStart } from 'redux/configuration/actions';
import { select_safsims_results_approval } from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { nameOrder, postion, removeDuplicates, SortOrderEnum } from 'utils/utils';
import { SubjectOfferedType } from '../broadsheet-interfaces';
import useConfigurations from '../hooks/useConfigurations';
import SendResultLinkModal from '../modals/SendResultLinkModal';
import RecallWarningModal from '../modals/recall-result';
import { sortSubjectArray } from '../utils';
import BreakDown from './breakdown';
import ClassLevelCumulativeSheet from './cumulative-level-sheets';
import useBroadsheetExcelGenerator from './hooks/useBroadsheetExcelGenerator';
import useLevelOrArmsResultApproval from './hooks/useLevelResultApproval';
import useSortResults from './hooks/useSortResults';
import PrintHeader from './printHeader';

const ContentToggle = styled.div`
  padding: 5px;
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${lighten(0.25, Theme.PrimaryGrey)};
  width: auto;
  display: inline-flex;
  flex-grow: 1;

  & div {
    background: transparent;
    text-align: center;
    padding: 10px 5px;
    min-width: 100px;
    cursor: pointer;
    &.active {
      background-color: #fff;
      padding: 10px 5px;
      border-radius: ${Theme.SecondaryRadius};
    }
  }
`;

type configObj = {
  label?: string;
  value?: string;
  reportId?: string;
  template_data?: any;
  id?: string;
};

const ClassLevelBroadsheet = () => {
  const location = useLocation();
  const history = useNavigate();

  const { level, levelId, termId } = qs.parse(location.search);

  const { isOpen, onClose, onOpen } = useDisclosure();

  const [term_id, setTermId] = useState<string>(termId as string);
  const { configurations } = useConfigurations({ level_id: levelId, termId: term_id });

  // Filter configurations to only show NORMAL type
  const normalConfigurations = useMemo(() => {
    return configurations.filter((config) => config.type === 'NORMAL');
  }, [configurations]);

  const user = useSelector(selectCurrentUser);
  const userCanApproveResult = useSelector(select_safsims_results_approval);

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const termOptions = useMemo(() => {
    const list: any[] = [];

    Object.entries(groupedTermsBySessions)?.map(([sessionId, termList]: [string, any[]]) => {
      termList?.forEach((term) =>
        list.push({
          label: `${term?.school_term_definition?.term_definition.description} ${term?.session?.id}`,
          value: term,
        }),
      );
    });

    return list;
  }, [groupedTermsBySessions]);

  const [breakdownModal, setBreakdownModal] = useState<boolean>(false);
  const [cumulative, setCumulative] = useState<boolean>(false);
  const [studentResults, setStudentResults] = useState<StudentTermResultDto | undefined>(undefined);
  const [subjectsOffered, setSubjectsOffered] = useState<SubjectOfferedType[]>([]);
  const [allResults, setAllResults] = useState<StudentTermResultDto[]>([]);
  const [warningModal, setModal] = useState<boolean>(false);
  const [configId, setConfigId] = useState<configObj>({});
  const [searchText, setSearchText] = useState('');

  const dispatch = useDispatch();
  // @ts-ignore
  const {
    approvalButtonLoader,
    approveClassResults,
    subjectScoreStatus,
    approveClassLevelSubjectScores,
    recallClassLevelSubjectScores,
    getSubjectScoreClassResultsStatus,
    subjectScoreStudentApproval,
    subjectScoreStudentRecall,
  } = useLevelOrArmsResultApproval(levelId as string, term_id as string, undefined);

  const {
    classLevelTraitsGroups,
    fetchStudentsTraits,
    traitGroup,
    bulkStudentsData: studentsResults,
    setTraitGroup,
    loadingClassLevelTraits: bulkLoading,
  } = useClassLevelTraitsGet({ classLevelId: levelId, armId: '', termId: term_id }, false);

  const [selectedStudents, setSelectedStudents] = useState<Student_[]>([]);
  const handleSingleSelection = (e, student) => {
    e.stopPropagation();
    const val = e.target.checked;
    if (val) {
      setSelectedStudents((prev) => [...prev, student]);
    } else {
      setSelectedStudents((prev) => prev.filter((item) => item.id !== student.id));
    }
  };

  const handleBulkSelection = (e) => {
    e.stopPropagation();
    const val = e.target.checked;
    const arr = (allResults || [])?.map((x) => x.student!);
    if (val) {
      setSelectedStudents(arr);
    } else {
      setSelectedStudents([]);
    }
  };

  useEffect(() => {
    dispatch(fetchAllExistingTermsStart());
  }, [dispatch]);

  const loading = useSelector(selectlevelSheetLoader);
  const levelBroadSheet = useSelector(selectLevelBroadsheet);

  useEffect(() => {
    if (normalConfigurations.length) {
      setConfigId({
        label: normalConfigurations[0].config_name,
        value: normalConfigurations[0].id,
        id: normalConfigurations[0].report_template_id,
        reportId: normalConfigurations[0].report_template_id,
        template_data: normalConfigurations[0].template_data,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalConfigurations]);

  useEffect(() => {
    if (selectedTerm?.value && levelId && configId.value) {
      dispatch(
        fetchClassLevelBroadsheetStart(
          selectedTerm?.value?.term_id as string,
          levelId as string,
          configId?.value as string,
        ),
      );
      getSubjectScoreClassResultsStatus(configId.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term_id, levelId, dispatch, selectedTerm?.value?.term_id, configId.value]);

  const {
    student_results,
    subjects_offered,
  }: { student_results: StudentTermResultDto[]; subjects_offered: SubjectOfferedType[] } =
    levelBroadSheet;

  const updateStudentsStatus = (results, statuses) => {
    results?.forEach((studentResult) => {
      const matchingStatus = statuses.find(
        (status) => status.student.id === studentResult.student.id,
      );

      if (matchingStatus) {
        studentResult.student.status = matchingStatus.status;
      }
    });

    return results;
  };

  const checkAllApproved = (students) => {
    return students.every((item) => item.status === 'APPROVED');
  };

  const studentScoreResults = updateStudentsStatus(allResults, subjectScoreStatus);
  const resultStatus = checkAllApproved(subjectScoreStatus);

  useEffect(() => {
    if (subjects_offered?.length > 0) {
      const data = removeDuplicates(subjects_offered, 'id').sort((a, b) => {
        return a.abbreviation.localeCompare(b.abbreviation);
      });
      setSubjectsOffered(data);
    }
    if (student_results?.length > 0) {
      setAllResults(() =>
        student_results.sort(
          (a, b) =>
            (b?.result?.final_average ?? Number.MIN_SAFE_INTEGER) -
            (a?.result?.final_average ?? Number.MIN_SAFE_INTEGER),
        ),
      );
    }
  }, [subjects_offered, student_results]);

  const useToggle = () => {
    setCumulative(false);
  };

  const useToggle2 = () => {
    setCumulative(true);
  };

  const handleTerm = (e) => {
    setTermId(e?.value?.term_id);
  };

  const handleBreakdown = (id) => {
    const result = studentScoreResults?.filter((data) => {
      return data.student?.id === id;
    })[0];
    setStudentResults(result);
    setBreakdownModal(true);
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `${level || 'Class'}_${term_id || 'Term'}_Level_Broadsheet`.replace(/\s+/g, '_'),
  });

  useEffect(() => {
    if (searchText.trim() === '') {
      setAllResults(student_results);
    } else {
      const filtered = student_results?.filter((elem) => {
        const studentName = nameOrder({ data: elem?.student });
        return studentName.toLowerCase().includes(searchText.toLowerCase());
      });
      setAllResults(filtered);
    }
  }, [searchText, student_results]);

  const [arrowDirection, setArrowDirection] = useState<boolean>(false);
  const sortAsc = () => {
    setAllResults((prevData) =>
      // @ts-ignore
      [...prevData].sort((a, b) => b?.result?.final_average - a?.result?.final_average),
    );
    setArrowDirection(false);
  };
  const sortDsc = () => {
    setAllResults((prevData) =>
      // @ts-ignore
      [...prevData].sort((a, b) => a.result?.final_average - b.result?.final_average),
    );
    setArrowDirection(true);
  };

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
    { header: 'Grade', key: 'grade', width: 10 },
  ];
  if (columnSubjects) column.splice(3, 0, ...columnSubjects);

  const tableData =
    allResults &&
    allResults.map((elem, index) => {
      const subjects = elem.subject_results;
      const subjectsObj = {};
      const studentName = nameOrder({ data: elem?.student });
      if (subjectsOffered) {
        sortSubjectArray(subjectsOffered, subjects || []).forEach((item, ind) => {
          subjectsObj[`subject_${ind + 1}`] = item.result.final_average;
        });
      }

      return {
        serial_no: ++index,
        admission_no: elem.student?.student_id,
        full_name: studentName,
        ...subjectsObj,
        no_subjects: subjects?.length,
        total: elem.result?.score,
        average: elem.result?.final_average,
        position: postion(elem.result?.position || 0),
        grade: elem.result?.grade,
      };
    });

  const { downloadExcel } = useBroadsheetExcelGenerator();

  // Helper to ensure a value is a string or undefined
  const safeString = (val: any) =>
    Array.isArray(val) ? val.filter(Boolean).join(' ') : val ?? undefined;

  const handleSubjectScoreApproval = (status: boolean, studentId?: string, reason?: string) => {
    const data = {
      class_level_id: levelId as string,
      staff_id: user?.id as string,
      student_id: studentId,
      term_id,
      recall_reason: reason,
      result_config_id: configId?.value as string,
      arm_id: studentResults?.class_information?.arm_id as string,
    };

    if (status) {
      if (studentId) {
        subjectScoreStudentRecall(data, () => {
          setStudentResults({
            ...studentResults,
            // @ts-ignore
            student: { ...studentResults?.student, status: status ? 'RECALLED' : 'APPROVED' },
          });
          setModal(false);
        });
      } else {
        recallClassLevelSubjectScores(data, () => {
          setModal(false);
        });
      }
    } else {
      if (studentId) {
        subjectScoreStudentApproval(data, () => {
          setStudentResults({
            ...studentResults,
            // @ts-ignore
            student: { ...studentResults?.student, status: status ? 'RECALLED' : 'APPROVED' },
          });
        });
      } else {
        approveClassLevelSubjectScores(data);
      }
    }
  };
  const [broadsheetType, setBroadsheetType] = useState<{ label: string; value: string } | null>(
    null,
  );

  const isEarlyYearsView = broadsheetType?.value === 'EARLY_YEARS';

  const { classLevel } = useClassLevelGet({ id: levelId as string });

  useEffect(() => {
    if (classLevel?.id) {
      if (classLevel?.early_years === true)
        setBroadsheetType({ label: 'Early Years', value: 'EARLY_YEARS' });
    }
  }, [classLevel?.id, classLevel?.early_years]);

  const { subjectSortOrders, nameSortOrder, toggleNameSortOrder, toggleSubjectSortOrder } =
    useSortResults(setAllResults, nameOrder);

  return loading ? (
    <Loader fullscreen={true} color={Theme.PrimaryColor} />
  ) : (
    <>
      <Box pad="40px 20px">
        <PageTitle>
          <Text bold title="Class Arm Broadsheet" size={Theme.H6}>
            {`${level} Broadsheet`}
          </Text>
        </PageTitle>
        <Spacer space="20px" />
        <BreadCrumbs
          links={[{ path: `/broadsheet`, text: 'Broadsheet' }]}
          last={`${level} Broadsheet`}
        />
        <Box
          pad="10px 0 20px"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box>
            <ContentToggle>
              <div onClick={useToggle} className={!cumulative ? 'active' : ''}>
                <Text size="11px">Class Level Broadsheet</Text>
              </div>
              <div onClick={useToggle2} className={cumulative ? 'active' : ''}>
                <Text size="11px">Cumulative</Text>
              </div>
            </ContentToggle>
          </Box>
        </Box>

        {!cumulative ? (
          <React.Fragment>
            <Box pad="25px 0">
              <Box display="flex" style={{ justifyContent: 'space-between' }}>
                <Box style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  <Select
                    placeholder="Select term"
                    value={selectedTerm}
                    options={termOptions}
                    onChange={(e) => {
                      handleTerm(e);
                      setSelectedTerm(e);
                    }}
                    width={300}
                  />
                </Box>
                <Box />
                {/* <Button color={Theme.PrimaryFontColor} iconLeft={<i className="saf-fi-rr-download" />}> 
                                    <Text>Download Broadsheet</Text> 
                                </Button>*/}
                <Box>
                  {/* <PermissionChecker permission={userCanApproveResult}>
                    <Button
                      pale
                      spaceRight
                      color="rgba(0,0,0,0)"
                      iconLeft={<i className="saf-sms-tracking" style={{ fontSize: '15px' }}></i>}
                      onClick={onOpen}
                      style={{ border: 'none' }}
                      disabled={!selectedStudents.length}
                    >
                      Send Report Link
                    </Button>
                  </PermissionChecker> */}
                  <Select
                    spaceLeft
                    spaceRight
                    style={{ textAlign: 'left' }}
                    placeholder="Select config"
                    value={configId}
                    options={normalConfigurations?.map((item) => {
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
                      if (isEarlyYearsView) {
                        dispatch(setDefaultTemplateSuccess(configId, false));
                      }

                      window.open(
                        `/student-report?classLevelId=${levelId}&termId=${term_id}&configId=${configId.value}&reportId=${configId?.reportId}&traitGroupId=${traitGroup?.value}` +
                          (student_results && student_results[0]?.student
                            ? `&studentName=${encodeURIComponent(
                                nameOrder({ data: student_results[0]?.student }),
                              )}`
                            : ''),
                        '_blank',
                      );
                    }}
                  >
                    <Text>Bulk Download Reportsheet</Text>
                  </Button>
                </Box>
              </Box>
              <Box pad="25px 0" align="right">
                {/* <Button
                    spaceRight
                    color={Theme.PrimaryFade}
                    fontColor={Theme.PrimaryFontColor}
                    iconLeft={<i className="saf-clock" />}
                    onClick={() => {
                      const url = `/result-approval-history?termId=${term_id}&levelId=${levelId}&armName=${' '}&level=${level}&termTagValue=${
                        selectedTerm?.label
                      }&resultConfigId=${configId?.value}&broadsheetType=score&from=level`;

                      history(url);
                    }}
                  >
                    <Text> Approval History </Text>
                  </Button>
                  <Button
                    spaceRight
                    color={resultStatus ? '#D81E5B' : '#3FAA9E'}
                    progress={approvalButtonLoader}
                    onClick={(e) => {
                      if (resultStatus) {
                        setModal(true);
                      } else {
                        handleSubjectScoreApproval(resultStatus);
                      }
                    }}
                    iconLeft={<i className="saf-like-shapes" />}
                  >
                    <Text>{resultStatus ? 'Recall Results' : 'Approve Results'}</Text>
                  </Button> */}
                {student_results?.length ? (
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
                          fileName: `${safeString(level)} ${safeString(
                            selectedTerm && selectedTerm.label,
                          )}`,
                          column,
                          tableData,
                          classLevel: safeString(level),
                          armName: '',
                          termSession: termDesc + ' ' + sessionName,
                          numberOfStudents: student_results.length,
                          classAverage,
                          highestAverage,
                          lowestAverage,
                          broadsheetTitle: `${safeString(level)} Broadsheet`,
                        });
                      }}
                      key="text"
                    >
                      Excel sheet
                    </li>
                  </DropDown>
                ) : null}
              </Box>
            </Box>
            {!student_results?.length ? (
              <CustomEmptyState
                image={EmptyStateImg}
                title="No result found"
                info="No result found for this class level"
              />
            ) : (
              <>
                <Box>
                  <Input
                    name="search"
                    placeholder="Search by name"
                    width="30%"
                    spaceBottom
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </Box>
                <Box>
                  <SubjectContainer ref={componentRef}>
                    <PrintHeader />
                    <Box pad="10px 20px" display="flex">
                      <Box>
                        <Text color={Theme.PrimaryColor}> Class Level: </Text>
                        <Text color={Theme.PrimaryFontColor}>{level}</Text>
                      </Box>
                      <Box margin="0 15px">
                        <Text color={Theme.PrimaryColor}> Term and Session: </Text>
                        <Text color={Theme.PrimaryFontColor}>
                          {selectedTerm &&
                            selectedTerm?.value?.school_term_definition?.term_definition
                              ?.description +
                              ' ' +
                              selectedTerm?.value?.session?.name}
                        </Text>
                      </Box>
                    </Box>
                    <Box pad="10px 20px" display="flex">
                      <Box>
                        <Text color={Theme.PrimaryColor}> No. of students: </Text>
                        <Text color={Theme.PrimaryFontColor}> {student_results.length} </Text>
                      </Box>
                      <Box margin="0 15px">
                        <Text color={Theme.PrimaryColor}> Class Average: </Text>
                        <Text color={Theme.PrimaryFontColor}>
                          {' '}
                          {student_results[0].result?.average_score}{' '}
                        </Text>
                      </Box>
                      <Box margin="0 15px">
                        <Text color={Theme.PrimaryColor}> Highest Average in Class: </Text>
                        <Text color={Theme.PrimaryFontColor}>
                          {' '}
                          {student_results[0].result?.highest_score}{' '}
                        </Text>
                      </Box>
                      <Box margin="0 15px">
                        <Text color={Theme.PrimaryColor}> Lowest Average in Class: </Text>
                        <Text color={Theme.PrimaryFontColor}>
                          {' '}
                          {student_results[0].result?.lowest_score}{' '}
                        </Text>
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
                            <th>Position </th>
                            <th>Grade</th>
                          </thead>
                          <tbody>
                            {studentScoreResults &&
                              studentScoreResults.map((elem, index) => {
                                const subject = elem.subject_results;
                                const studentName = nameOrder({ data: elem?.student });
                                return (
                                  <tr key={index}>
                                    <td>{index + 1}</td>
                                    <td>{elem?.student?.student_id}</td>
                                    <td>{studentName}</td>
                                    <>
                                      {subjectsOffered &&
                                        sortSubjectArray(subjectsOffered, subject || []).map(
                                          (item, ind) => (
                                            <td key={ind}>{item.result.final_average}</td>
                                          ),
                                        )}
                                    </>
                                    <td>{subject?.length}</td>
                                    <td>{elem.result?.score}</td>
                                    <td>{elem.result?.final_average}</td>
                                    <td>{postion(elem.result?.position || 0)}</td>
                                    <td>{elem.result?.grade}</td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </Table>
                    </div>
                    <StyledTable size="500px" col1Width="100px" col2Width="300px">
                      <thead>
                        <tr>
                          <th>
                            <Checkbox onChange={(e) => handleBulkSelection(e)} size="15px" />
                          </th>
                          <th
                            style={{
                              verticalAlign: 'middle',
                              textAlign: 'left',
                              // border: '1px solid #dddddd',
                              padding: '8px',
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
                              const sortOrder =
                                subjectSortOrders[elem.id] || SortOrderEnum.ASCENDING;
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
                          <th>Grade</th>
                        </tr>
                      </thead>
                      <tbody>
                        {studentScoreResults?.length ? (
                          studentScoreResults?.map((elem) => {
                            const student = elem.student;
                            const subject = elem.subject_results;
                            const studentName = nameOrder({ data: student });
                            return (
                              <tr key={student?.id}>
                                <td>
                                  <Checkbox
                                    checked={selectedStudents.find(
                                      (stud) => stud.id === elem.student?.id,
                                    )}
                                    onChange={(e) => handleSingleSelection(e, elem.student)}
                                    size="15px"
                                  />
                                </td>
                                <td
                                  style={{ cursor: 'pointer', textAlign: 'left' }}
                                  onClick={() => handleBreakdown(elem.student?.id)}
                                >
                                  <Box display="inline-flex" style={{ alignItems: 'center' }}>
                                    <Avatar src="" name={studentName} size="30px" round />
                                    <Box style={{ marginLeft: '10px' }}>
                                      <Text block>
                                        {' '}
                                        {studentName}{' '}
                                        {
                                          // @ts-ignore
                                          elem.student?.status === 'APPROVED' ? (
                                            <StatusIndicator color={Theme.PrimaryGreen} />
                                          ) : (
                                            <StatusIndicator color={Theme.PrimaryOrange} />
                                          )
                                        }
                                      </Text>
                                      <Text size="10px" color={Theme.PrimaryGrey}>
                                        {' '}
                                        {student?.student_id}{' '}
                                      </Text>
                                    </Box>
                                  </Box>
                                </td>
                                <>
                                  {subjectsOffered &&
                                    sortSubjectArray(subjectsOffered, subject || []).map(
                                      (item, ind) => <td key={ind}>{item.result.final_average}</td>,
                                    )}
                                </>
                                <td>
                                  <Text block> {subject?.length} </Text>
                                </td>
                                <td>
                                  <Text block> {elem.result?.score} </Text>
                                </td>
                                <td>
                                  <Text block> {elem.result?.final_average} </Text>
                                </td>
                                <td>
                                  <Text block> {postion(elem.result?.position || 0)} </Text>
                                </td>
                                <td>
                                  <Text block> {elem.result?.grade} </Text>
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
          </React.Fragment>
        ) : (
          <ClassLevelCumulativeSheet
            handleBulkSelection={handleBulkSelection}
            handleSingleSelection={handleSingleSelection}
            selectedStudents={selectedStudents}
            termOptions={termOptions}
            selectedTerm={selectedTerm}
            setSelectedTerm={(e) => {
              setSelectedTerm(e);
              handleTerm(e);
            }}
          />
        )}
        <BreakDown
          open={breakdownModal}
          configurations={configurations}
          close={() => setBreakdownModal(!breakdownModal)}
          results={studentResults}
          allStudentsResult={student_results}
          termId={term_id}
          handleSubjectScoreApproval={handleSubjectScoreApproval}
          handleRecallModal={() => setModal(!warningModal)}
          configId={configId}
          setConfigId={setConfigId}
        />
      </Box>
      <SendResultLinkModal
        open={isOpen}
        close={onClose}
        seletctedStudents={selectedStudents}
        setSeletctedStudents={setSelectedStudents}
        handleSingleSelection={handleSingleSelection}
        termId={term_id}
        config_id={configId?.value as string}
      />
      {warningModal && (
        <RecallWarningModal
          open={warningModal}
          close={() => setModal(false)}
          results={studentResults}
          loading={approvalButtonLoader}
          subjectTraitsModal={breakdownModal}
          handleResultApproval={(studentStatus, reason) => {
            handleSubjectScoreApproval(
              breakdownModal ? studentStatus : resultStatus,
              breakdownModal ? studentResults?.student?.id : undefined,
              reason,
            );
          }}
        />
      )}
    </>
  );
};

export default ClassLevelBroadsheet;
