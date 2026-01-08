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
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import StyledTable, { SubjectContainer } from 'components/StyledTable';
import { Theme } from 'config/theme';
import qs from 'query-string';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { selectAllExistingTerms } from 'redux/configuration/selector';
import BreakDown from './breakdown';

import { nameOrder, postion, removeDuplicates, SortOrderEnum } from 'utils/utils';
import PrintHeader from './printHeader';

import PermissionChecker from 'components/permissionChecker';
import StatusIndicator from 'components/statusIndicator';
import useClassLevelGet from 'general-hooks/useClassLevelGet';
import useClassLevelTraitsGet from 'general-hooks/useClassLevelTraitsGet';
import usePermissions from 'general-hooks/usePermissions';
import { Student_, StudentDto, StudentTermResultDto } from 'generated';
import { useAssessmentBreakdownGet } from 'pages/my-assessment-format/hooks/useAssessmentBreakdown';
import { select_safsims_results_approval } from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { PRIVILEGES } from 'utils/privileges';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { SubjectOfferedType } from '../broadsheet-interfaces';
import useConfigurations from '../hooks/useConfigurations';
import SendResultLinkModal from '../modals/SendResultLinkModal';
import RecallWarningModal from '../modals/recall-result';
import { sortSubjectArray } from '../utils';
import { studentSubjectTraitsType } from './class-arm';
import useBroadsheetExcelGenerator from './hooks/useBroadsheetExcelGenerator';
import useClassArmBroadsheetGet from './hooks/useClassArmBroadsheetGet';
import useLevelOrArmsResultApproval from './hooks/useLevelResultApproval';
import useSortResults from './hooks/useSortResults';
import ApprovalModal from './modals/ApprovalModal';

interface IProps {
  handleBulkSelection: (e: any) => void;
  handleSingleSelection: (e: any, student: any) => void;
  selectedStudents: (StudentDto | Student_)[];
  setSelectedStudents: (val: any) => void;
  reportTemplate?: any[];
  updateStudentsStatus: (results: any, statuses: any) => any;
}

type configObj = {
  label?: string;
  value?: string;
  reportId?: string;
  template_data?: any;
  id?: string;
};

const CumulativeArmBroadsheet = ({
  handleBulkSelection,
  handleSingleSelection,
  reportTemplate,
  selectedStudents,
  setSelectedStudents,
  updateStudentsStatus,
}: IProps) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const history = useNavigate();

  const {
    armId,
    levelId,
    termId,
    level,
    armName,
    earlyYears: earlyYearsParam,
  } = qs.parse(location.search);

  const [subjectsOffered, setSubjectsOffered] = useState<SubjectOfferedType[]>([]);
  const [configId, setConfigId] = useState<configObj>({});
  const [studentResults, setStudentResults] = useState<StudentTermResultDto | undefined>(undefined);
  const [breakdownModal, setBreakdownModal] = useState<boolean>(false);
  const [term_id, setTermId] = useState<string>(termId as string);
  const [sortResults, setSortResults] = useState<any>();
  const [searchText, setSearchText] = useState('');
  const [warningModal, setModal] = useState<boolean>(false);
  const [subjectTraitsModal, setSubjectTraitsModal] = useState<boolean>(false);
  const [approvalStatus, setApprovalStatus] = useState<boolean>(false);
  const [openApprovalModal, setOpenApprovalModal] = useState<boolean>(false);
  const [termTagValue, setTermTagValue] = useState<{ label: string; value: string } | undefined>(
    undefined,
  );
  const [broadsheetType, setBroadsheetType] = useState<{ label: string; value: string } | null>(
    null,
  );
  const [studentSubjectTraitsResults, setStudentSubjectTraitsResults] = useState<
    studentSubjectTraitsType | undefined
  >(undefined);

  const [studentId, setStudentId] = useState<string | undefined>(undefined);
  const [reason, setReason] = useState<string | undefined>(undefined);

  const allTerms = useSelector(selectAllExistingTerms);
  const userCanApproveResult = useSelector(select_safsims_results_approval);
  const user = useSelector(selectCurrentUser);

  const selectedTerm = allTerms.find((term) => term.term_id === termId);

  const { classLevel } = useClassLevelGet({ id: levelId as string });

  const { configurations } = useConfigurations({ level_id: levelId, termId: termTagValue?.value });

  const cumulativeConfigurations = useMemo(
    () => configurations?.filter((c) => c?.type === 'CUMULATIVE'),
    [configurations],
  );

  useEffect(() => {
    if (studentId && !approvalStatus) {
      setOpenApprovalModal(true);
    }
  }, [studentId, approvalStatus]);

  const {
    classLevelTraitsGroups,
    fetchStudentsTraits,
    traitGroup,
    bulkStudentsData: studentsResults,
    setTraitGroup,
    loadingClassLevelTraits: bulkLoading,
  } = useClassLevelTraitsGet({ classLevelId: levelId, armId, termId }, false);

  const {
    approvalButtonLoader,
    earlyYearsStatus,
    subjectTraitsStatus,
    approveClassResults,
    getEarlyYearsClassResultsStatus,
    approveEarlyYearsResults,
    recallEarlyYearsResults,
    getSubjectTraitClassResultsStatus,
    approveSubjectTraitResults,
    recallSubjectTraitResults,
    subjectScoreStatus,
    approveClassLevelSubjectScores,
    recallClassLevelSubjectScores,
    getSubjectScoreCumulativeClassResultsStatus,
    subjectScoreCumulativeStudentApproval,
    subjectScoreCumulativeStudentRecall,
  } = useLevelOrArmsResultApproval(levelId as string, term_id as string, armId as string);

  const { checkPermission } = usePermissions();
  const resultApprove_P = useMemo(
    () => checkPermission(PRIVILEGES.RESULT_APPROVE),
    [checkPermission],
  );

  useEffect(() => {
    if (allTerms?.length > 0 && !!selectedTerm) {
      setTermTagValue({
        label: `${selectedTerm?.school_term_definition?.name} ${selectedTerm?.session?.id}`,
        value: termId as string,
      });
    }
  }, [allTerms?.length, selectedTerm, termId]);

  const { loadingAssessmentBreakdown, fetchAssessmentBreakdown, assessmentBreakDownContent } =
    useAssessmentBreakdownGet();

  useEffect(() => {
    if (classLevel?.id) {
      if (classLevel?.early_years === true)
        setBroadsheetType({ label: 'Early Years', value: 'EARLY_YEARS' });
    }
  }, [classLevel?.id, classLevel?.early_years]);

  const isEarlyYearsView = broadsheetType?.value === 'EARLY_YEARS';
  const earlyYears = isEarlyYearsView || earlyYearsParam ? true : false;
  const bulkStudentsData = updateStudentsStatus(studentsResults, earlyYearsStatus);

  useEffect(() => {
    if (termTagValue?.value && classLevel?.id && !earlyYears) {
      fetchAssessmentBreakdown({
        classLevelId: classLevel?.id,
        termId: termTagValue?.value,
      });
    }
  }, [termTagValue?.value, classLevel?.id, fetchAssessmentBreakdown, earlyYears]);

  const { armBroadSheet, cummulativeSheet, loading, fetchClassArmCumulativeBroadSheet } =
    useClassArmBroadsheetGet();

  useEffect(() => {
    if (term_id && levelId && armId && earlyYears && traitGroup?.value) {
      fetchStudentsTraits(traitGroup?.value);
      getEarlyYearsClassResultsStatus(traitGroup?.value);
    }

    if (term_id && levelId && armId && !earlyYears && configId.value) {
      fetchClassArmCumulativeBroadSheet({
        armId: armId as string,
        termId: term_id as string,
        classLevelId: levelId as string,
        resultConfigId: configId.value as string,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term_id, dispatch, levelId, armId, earlyYears, traitGroup, termId]);

  useEffect(() => {
    if (cumulativeConfigurations.length) {
      setConfigId({
        label: cumulativeConfigurations[0].config_name,
        value: cumulativeConfigurations[0].id,
        id: cumulativeConfigurations[0].report_template_id,
        reportId: cumulativeConfigurations[0].report_template_id,
        template_data: cumulativeConfigurations[0].template_data,
      });
      if (!earlyYears) {
        fetchClassArmCumulativeBroadSheet({
          armId: armId as string,
          termId: term_id as string,
          classLevelId: levelId as string,
          resultConfigId: cumulativeConfigurations[0].id as string,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cumulativeConfigurations]);

  useEffect(() => {
    if (reason && warningModal === true) {
      if (broadsheetType?.value === 'score') {
        handleSubjectScoreApproval();
      } else {
        handleResultApproval();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reason]);

  const { student_results, subjects_offered } = cummulativeSheet;
  const student_subject_traits: any[] = []; // TODO : Logic to display student subject trait. 'student_subject_traits' should be returned in 'cummulativeSheet'
  const subject_groups: any[] = []; // TODO : Logic to display subject group result in breakdown modal. 'subject_groups' should be returned in 'cummulativeSheet'

  const subjectTraitsStudentsRaw: studentSubjectTraitsType[] | undefined = [];
  student_subject_traits?.forEach((item) => {
    subjectTraitsStudentsRaw.push({
      student: { ...item?.student_dto },
      scores: item.scores,
      comments: item.comments,
      form_teacher_comments: item.form_teacher_comments,
      principal_comments: item.principal_comments,
    });
  });

  const studentScoreResults = updateStudentsStatus(student_results, subjectScoreStatus);
  const subjectTraitsStudents = updateStudentsStatus(subjectTraitsStudentsRaw, subjectTraitsStatus);

  const student_data = isEarlyYearsView ? bulkStudentsData : studentScoreResults;

  const hasSubjectScore = student_results?.length
    ? { label: 'Subject score', value: 'score' }
    : null;
  const hasSubjectTraits = subjectTraitsStudents?.length
    ? { label: 'Subject traits', value: 'traits' }
    : null;

  useEffect(() => {
    if ((student_data?.length || subjectTraitsStudents?.length) && !isEarlyYearsView) {
      setBroadsheetType(hasSubjectScore ? hasSubjectScore : hasSubjectTraits);
      if (hasSubjectScore && configId.value !== undefined)
        getSubjectScoreCumulativeClassResultsStatus(configId.value as string);
      if (hasSubjectTraits) getSubjectTraitClassResultsStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student_data?.length, subjectTraitsStudents?.length, configId]);

  const checkAllApproved = (students) => {
    return students.every((item) => item.status === 'APPROVED');
  };

  const earlyYearsClassApprovalStatus = checkAllApproved(earlyYearsStatus);
  const subjectTraitClassApprovalStatus = checkAllApproved(subjectTraitsStatus);
  const subjectScoresClassApprovalStatus = checkAllApproved(subjectScoreStatus);

  const resultStatus = isEarlyYearsView
    ? earlyYearsClassApprovalStatus
    : broadsheetType?.value === 'score'
    ? subjectScoresClassApprovalStatus
    : subjectTraitClassApprovalStatus;

  useEffect(() => {
    if ((subjects_offered && subjects_offered?.length) || 0 > 0) {
      const data = removeDuplicates(subjects_offered || [], 'id').sort((a, b) => {
        return a.abbreviation.localeCompare(b.abbreviation);
      });
      setSubjectsOffered(data);
    }
  }, [subjects_offered]);

  const finalSubjectsArray = useMemo(() => {
    const combinedSubjectsMap = new Map();

    subjects_offered?.forEach((subject) => {
      combinedSubjectsMap.set(subject.id, subject);
    });

    student_results?.forEach((subject) => {
      const { subject_results } = subject;
      subject_results?.forEach((individualSubject) => {
        combinedSubjectsMap.set(individualSubject?.subject_id, individualSubject);
      });
    });

    const sortedArray = Array.from(combinedSubjectsMap.values());

    sortedArray.sort((a, b) => {
      const abbreviationA = a.abbreviation || '';
      const abbreviationB = b.abbreviation || '';
      return abbreviationA.localeCompare(abbreviationB);
    });

    return sortedArray;
  }, [subjects_offered, student_results]);

  const handleBreakdown = (id) => {
    const result = student_results?.filter((data) => {
      return data.student?.id === id;
    })[0];
    setStudentResults(result);
    setBreakdownModal(true);
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `${level || 'Class'}_${armName || 'Arm'}_${
      termTagValue?.label || 'Term'
    }_Cumulative_Broadsheet`.replace(/\s+/g, '_'),
  });

  useEffect(() => {
    if (student_results && student_results?.length > 0) {
      setSortResults(student_results);
    }
  }, [student_results]);

  useEffect(() => {
    if (searchText.trim() === '') {
      setSortResults(student_data);
    } else {
      const filtered = student_data?.filter((elem) => {
        const studentName = nameOrder({ data: elem?.student });
        return studentName.toLowerCase().includes(searchText.toLowerCase());
      });
      setSortResults(filtered);
    }
  }, [searchText, student_data]);

  // @ts-ignore
  const columnSubjects: any[] = finalSubjectsArray?.map((elem, idx) => {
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
    sortResults &&
    sortResults.map((elem, index) => {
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

  const [arrowDirection, setArrowDirection] = useState(true);
  const sortAsc = () => {
    setSortResults((prevData) =>
      [...prevData].sort((a, b) => b.result?.final_average - a.result?.final_average),
    );
    setArrowDirection(false);
  };
  const sortDsc = () => {
    setSortResults((prevData) =>
      [...prevData].sort((a, b) => a.result?.final_average - b.result?.final_average),
    );
    setArrowDirection(true);
  };

  const handleSubjectScoreApproval = () => {
    const status = approvalStatus;
    const data = {
      arm_id: armId as string,
      class_level_id: levelId as string,
      staff_id: user?.id as string,
      student_id: studentId,
      term_id,
      recall_reason: reason,
      result_config_id: configId?.value as string,
    };

    const onFinish = () => {
      setOpenApprovalModal(false);
      setStudentId(undefined);
      setReason(undefined);
    };

    if (status) {
      if (studentId) {
        subjectScoreCumulativeStudentRecall(data, () => {
          setStudentResults({
            ...studentResults,
            // @ts-ignore
            student: { ...studentResults?.student, status: status ? 'RECALLED' : 'APPROVED' },
          });
          onFinish();
          setModal(false);
        });
      } else {
        subjectScoreCumulativeStudentRecall(data, () => {
          onFinish();
          setModal(false);
        });
      }
    } else {
      if (studentId) {
        subjectScoreCumulativeStudentApproval(data, () => {
          setStudentResults({
            ...studentResults,
            // @ts-ignore
            student: { ...studentResults?.student, status: status ? 'RECALLED' : 'APPROVED' },
          });
          onFinish();
        });
      } else {
        subjectScoreCumulativeStudentApproval(data, () => onFinish());
      }
    }
  };

  const handleResultApproval = () => {
    const status = approvalStatus;
    const data = {
      arm_id: armId as string,
      class_level_id: levelId as string,
      staff_id: user?.id as string,
      student_id: studentId,
      term_id,
      recall_reason: reason,
      trait_group_id: traitGroup?.value as string,
    };

    const updateStudentStatus = (newStatus: string) => {
      if (studentId) {
        setStudentSubjectTraitsResults({
          ...studentSubjectTraitsResults,
          // @ts-ignore
          student: { ...studentSubjectTraitsResults?.student, status: newStatus },
        });
      }
    };

    const onFinish = () => {
      setOpenApprovalModal(false);
      setStudentId(undefined);
      setReason(undefined);
    };

    const apiFunction = earlyYears
      ? status
        ? recallEarlyYearsResults
        : approveEarlyYearsResults
      : status
      ? recallSubjectTraitResults
      : approveSubjectTraitResults;

    apiFunction(data, () => {
      updateStudentStatus(status ? 'RECALLED' : 'APPROVED');
      setModal(false);
      onFinish();
    });
  };

  const termsInSelectedSession = allTerms?.filter(
    (term) => term.session.id === selectedTerm?.session?.id,
  );

  const handleTerm = (e) => {
    setTermId(e.value);
  };

  const { isOpen, onClose, onOpen } = useDisclosure();

  const { subjectSortOrders, nameSortOrder, toggleNameSortOrder, toggleSubjectSortOrder } =
    useSortResults(setSortResults, nameOrder);

  // Helper to ensure a value is a string or undefined
  const safeString = (val: any) =>
    Array.isArray(val) ? val.filter(Boolean).join(' ') : val ?? undefined;

  return loading ? (
    <Loader fullscreen={true} />
  ) : (
    <>
      <Box pad="25px 0" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
        <Grid default="max-content auto max-content" alignItems="center">
          <Select
            placeholder="Select term"
            value={termTagValue && termTagValue}
            options={termsInSelectedSession?.map((item) => {
              return {
                label: `${item.school_term_definition?.term_definition.description} ${item.session?.id}`,
                value: item.term_id,
              };
            })}
            onChange={(e) => {
              handleTerm(e);
              setTermTagValue(e);
            }}
            width={300}
          />
          <Box />

          {student_results?.length ? (
            <Box align="right" margin="0 0 10px 0">
              <PermissionChecker permission={resultApprove_P}>
                <Button
                  pale
                  color="rgba(0,0,0,0)"
                  iconLeft={<i className="saf-sms-tracking" style={{ fontSize: '15px' }}></i>}
                  onClick={onOpen}
                  style={{ border: 'none' }}
                  disabled={!selectedStudents.length}
                >
                  Send Report Link
                </Button>
              </PermissionChecker>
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
                spaceRight
                onClick={() => {
                  window.open(
                    `/student-report?classLevelId=${levelId}&armId=${armId}&termId=${termId}&configId=${configId.value}&reportId=${configId?.reportId}&cumulative=true`,
                    '_blank',
                  );
                }}
              >
                <Text>Bulk Download Cumulative Reportsheet</Text>
              </Button>
            </Box>
          ) : null}
        </Grid>
      </Box>
      {!student_results?.length ? (
        <CustomEmptyState
          image={EmptyStateImg}
          title="Cumulative result not avaliable"
          info="There is currently no cumulative result for this class"
        />
      ) : (
        <>
          <Box pad="25px 0" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
              <Input
                name="search"
                placeholder="Search by name"
                width="150%"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </Box>
            <Box align="right">
              <PermissionChecker permission={resultApprove_P}>
                <Button
                  spaceRight
                  color={Theme.PrimaryFade}
                  fontColor={Theme.PrimaryFontColor}
                  iconLeft={<i className="saf-clock" />}
                  onClick={() => {
                    const url = `/result-approval-history?armId=${armId}&termId=${term_id}&levelId=${levelId}&armName=${armName}&level=${level}&termTagValue=${termTagValue?.label}&traitGroupId=${traitGroup?.value}&resultConfigId=${configId?.value}&broadsheetType=${broadsheetType?.value}`;
                    const earlyYearsParam = isEarlyYearsView ? '&earlyYears=true' : '';
                    const finalUrl = url + earlyYearsParam;
                    history(finalUrl);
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
                      setApprovalStatus(resultStatus);
                      setOpenApprovalModal(true);
                    }
                  }}
                  iconLeft={<i className="saf-like-shapes" />}
                >
                  <Text>{resultStatus ? 'Recall Results' : 'Approve Results'}</Text>
                </Button>
              </PermissionChecker>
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
                    let sessionId = '';
                    if (selectedTerm && typeof selectedTerm === 'object') {
                      termDesc = safeString(
                        selectedTerm.school_term_definition?.term_definition?.description,
                      );
                      sessionId = safeString(selectedTerm.session?.id);
                    }
                    const classAverage = student_results[0]?.result?.average_score;
                    const highestAverage = student_results[0]?.result?.highest_score;
                    const lowestAverage = student_results[0]?.result?.lowest_score;
                    downloadExcel({
                      fileName: `${safeString(level)} ${safeString(armName)} Cumulative`,
                      column,
                      tableData,
                      classLevel: safeString(level),
                      armName: safeString(armName),
                      termSession: termDesc + ' ' + sessionId,
                      numberOfStudents: student_results.length,
                      classAverage,
                      highestAverage,
                      lowestAverage,
                      broadsheetTitle: `${safeString(level)} ${safeString(
                        armName,
                      )} Cumulative Broadsheet`,
                    });
                  }}
                  key="text"
                >
                  Excel sheet
                </li>
              </DropDown>
            </Box>
          </Box>
          <Box>
            <SubjectContainer ref={componentRef}>
              <PrintHeader />
              <Box pad="20px" display="flex">
                <Box>
                  <Text color={Theme.PrimaryColor}> Class Level: </Text>
                  <Text color={Theme.PrimaryFontColor}>{level}</Text>
                </Box>
                {armName !== '.' && (
                  <Box margin="0 15px">
                    <Text color={Theme.PrimaryColor}> Arm: </Text>
                    <Text color={Theme.PrimaryFontColor}>{armName}</Text>
                  </Box>
                )}
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> Term and Session: </Text>
                  <Text
                    color={Theme.PrimaryFontColor}
                  >{`${selectedTerm.school_term_definition?.term_definition.description} ${selectedTerm.session?.id}`}</Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> No. of student: </Text>
                  <Text color={Theme.PrimaryFontColor}> {student_results.length} </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> Class Average: </Text>
                  <Text color={Theme.PrimaryFontColor}>
                    {' '}
                    {student_results?.[0]?.result?.average_score}
                  </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> Highest Average in Class: </Text>
                  <Text color={Theme.PrimaryFontColor}>
                    {' '}
                    {student_results?.[0]?.result?.highest_score}{' '}
                  </Text>
                </Box>
                <Box margin="0 15px">
                  <Text color={Theme.PrimaryColor}> Lowest Average in Class: </Text>
                  <Text color={Theme.PrimaryFontColor}>
                    {' '}
                    {student_results?.[0]?.result?.lowest_score}{' '}
                  </Text>
                </Box>
                {/* revisit when promotion criteria is ready */}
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
                      {finalSubjectsArray &&
                        finalSubjectsArray?.map((elem) => {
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
                      {sortResults?.length &&
                        sortResults.map((elem, index) => {
                          const subjects = elem.subject_results;
                          const studentName = nameOrder({ data: elem?.student });
                          return (
                            <tr key={index}>
                              <td>{index + 1}</td>
                              <td>{elem.student.student_id}</td>
                              <td
                                style={{ cursor: 'pointer', textAlign: 'left' }}
                                onClick={() => handleBreakdown(elem.student?.id)}
                              >
                                {studentName}
                              </td>
                              <>
                                {subjectsOffered &&
                                  sortSubjectArray(subjectsOffered, subjects).map((item, ind) => (
                                    <td key={ind}> {item.result.final_average}</td>
                                  ))}
                              </>
                              <td>{subjects?.length}</td>
                              <td>{elem.result.score}</td>
                              <td>{elem.result.final_average}</td>
                              <td>{postion(elem.result.position)}</td>
                              <td>{elem.result.status || 'N/A'}</td>
                              <td>{elem.result.grade}</td>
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
                      <Checkbox onClick={(e) => handleBulkSelection(e)} size="15px" />
                    </th>
                    <th style={{ cursor: 'pointer' }} onClick={toggleNameSortOrder}>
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
                      ></i>
                    </th>
                    {finalSubjectsArray &&
                      finalSubjectsArray?.map((elem) => {
                        const subjectId = elem?.subject_id || elem?.id;
                        if (!subjectId) return null;
                        const sortOrder = subjectSortOrders[subjectId] || SortOrderEnum.ASCENDING;
                        return (
                          <th key={elem.id} style={{ cursor: 'pointer' }}>
                            {elem.abbreviation}{' '}
                            {sortOrder === SortOrderEnum.ASCENDING ? (
                              <i
                                className="demo-icon saf-arrow-up-2"
                                onClick={() => toggleSubjectSortOrder(subjectId)}
                                title="Sort in Ascending Order"
                              ></i>
                            ) : (
                              <i
                                className="demo-icon saf-arrow-down-1"
                                onClick={() => toggleSubjectSortOrder(subjectId)}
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
                            onClick={() => handleBreakdown(elem.student?.id)}
                          >
                            <Box display="inline-flex" style={{ alignItems: 'center' }}>
                              <Avatar src="" name={studentName} size="30px" round />
                              <Box style={{ marginLeft: '10px' }}>
                                <Text block>
                                  {studentName}{' '}
                                  {elem?.student?.status === 'APPROVED' ? (
                                    <StatusIndicator color={Theme.PrimaryGreen} />
                                  ) : (
                                    <StatusIndicator color={Theme.PrimaryOrange} />
                                  )}
                                </Text>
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
        results={{ ...studentResults, subject_groups: subject_groups }}
        allStudentsResult={student_results}
        termId={term_id}
        reportTemplate={reportTemplate}
        cumulative={true}
        configId={configId}
        setConfigId={setConfigId}
        armId={armId}
        approvalButtonLoader={approvalButtonLoader}
        handleSubjectScoreApproval={(status, studentId) => {
          setStudentId(studentId);
          setApprovalStatus(status);
        }}
        handleRecallModal={() => setModal(!warningModal)}
      />

      <ApprovalModal
        close={() => setOpenApprovalModal(false)}
        open={openApprovalModal}
        isLoading={approvalButtonLoader}
        onApprove={() => {
          if (broadsheetType?.value === 'score') {
            handleSubjectScoreApproval();
          } else {
            handleResultApproval();
          }
        }}
      />

      <SendResultLinkModal
        open={isOpen}
        config_id={configId?.value as string}
        close={onClose}
        seletctedStudents={selectedStudents}
        setSeletctedStudents={setSelectedStudents}
        handleSingleSelection={handleSingleSelection}
        termId={term_id}
      />

      {warningModal && (
        <RecallWarningModal
          open={warningModal}
          close={() => setModal(false)}
          results={broadsheetType?.value === 'score' ? studentResults : studentSubjectTraitsResults}
          loading={approvalButtonLoader}
          subjectTraitsModal={
            broadsheetType?.value === 'score' ? breakdownModal : subjectTraitsModal
          }
          handleResultApproval={(studentStatus, reason) => {
            setApprovalStatus(breakdownModal ? studentStatus : resultStatus);
            setStudentId(breakdownModal ? studentResults?.student?.id : undefined);
            setReason(reason);
          }}
        />
      )}
    </>
  );
};

export default CumulativeArmBroadsheet;
