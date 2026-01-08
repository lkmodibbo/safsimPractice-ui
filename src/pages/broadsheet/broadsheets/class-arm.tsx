import {
  Avatar,
  Box,
  Button,
  Checkbox,
  DropDown,
  Grid,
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
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useClassLevelGet from 'general-hooks/useClassLevelGet';
import useClassLevelTraitsGet from 'general-hooks/useClassLevelTraitsGet';
import usePermissions from 'general-hooks/usePermissions';
import {
  ResultGenerationConfigDto,
  Student_,
  StudentDto,
  StudentTermResultDto,
  SubjectTraitSkillRatingDefinitionDto,
} from 'generated';
import { useAssessmentBreakdownGet } from 'pages/my-assessment-format/hooks/useAssessmentBreakdown';
import { lighten } from 'polished';
import qs from 'query-string';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import {
  fetchClassArmBroadsheetSuccess,
  setDefaultTemplateSuccess,
} from 'redux/broadsheet/actions';
import { fetchAllExistingTermsStart } from 'redux/configuration/actions';
import { selectAllExistingTerms } from 'redux/configuration/selector';
import {
  select_safsims_results_approval,
  select_safsims_skills_broadsheet_approval,
} from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import { nameOrder, postion, removeDuplicates, SortOrderEnum } from 'utils/utils';
import { SubjectOfferedType } from '../broadsheet-interfaces';
import useConfigurations from '../hooks/useConfigurations';
import SendResultLinkModal from '../modals/SendResultLinkModal';
import DownloadExcelModal from '../modals/download-excel';
import RecallWarningModal from '../modals/recall-result';
import { sortSubjectArray } from '../utils';
import BreakDown from './breakdown';
import CumulativeArmBroadsheet from './cumulative-arm-sheet';
import useClassArmBroadsheetGet from './hooks/useClassArmBroadsheetGet';
import useLevelOrArmsResultApproval from './hooks/useLevelResultApproval';
import useSortResults from './hooks/useSortResults';
import ApprovalModal from './modals/ApprovalModal';
import PrintHeader from './printHeader';
import StudentSubjectTraits from './studentSubjectTraits';

const StyledFragment = styled.div`
  @media print {
    display: none;
  }
`;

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

type traitItem = {
  scores?: Array<SubjectTraitSkillRatingDefinitionDto>;
  comments?: string | undefined;
};

export type studentSubjectTraitsType = {
  student?: Student_;
  scores?: Array<SubjectTraitSkillRatingDefinitionDto>;
  comments?: string;
  traitData?: traitItem[];
  form_teacher_comments?: string;
  principal_comments?: string;
};

type Student = {
  arm_name?: string;
  class_level_id?: string;
  class_level_name?: string;
  first_name?: string;
  gender?: string;
  id?: string;
  other_names?: string;
  profile_pic?: string;
  status?: string;
  student_id?: string;
  surname?: string;
};

export type studentTrait = {
  student?: Student;
  traitData?: traitItem[];
  form_teacher_comments?: string;
  principal_comments?: string;
};

const ClassArmBroadsheet = () => {
  const location = useLocation();

  const {
    armId,
    armName,
    level,
    levelId,
    termId,
    earlyYears: earlyYearsParam,
  } = qs.parse(location.search);

  const [termTagValue, setTermTagValue] = useState<{ label: string; value: string } | undefined>(
    undefined,
  );

  const { configurations } = useConfigurations({ level_id: levelId, termId: termTagValue?.value });
  const normalConfigurations = useMemo(
    () => configurations?.filter((c) => c?.type === 'NORMAL'),
    [configurations],
  );

  const [breakdownModal, setBreakdownModal] = useState<boolean>(false);
  const [subjectTraitsModal, setSubjectTraitsModal] = useState<boolean>(false);
  const [cumulative, setCumulative] = useState(false);
  const [subjectsOffered, setSubjectsOffered] = useState<SubjectOfferedType[]>();
  const [studentResults, setStudentResults] = useState<StudentTermResultDto | undefined>(undefined);
  const [studentSubjectTraitsResults, setStudentSubjectTraitsResults] = useState<
    studentSubjectTraitsType | undefined
  >(undefined);
  const [sortResults, setSortResults] = useState<any>();
  const [searchText, setSearchText] = useState('');
  const [term_id, setTermId] = useState<string>(termId as string);
  const [warningModal, setModal] = useState<boolean>(false);
  const [configId, setConfigId] = useState<configObj>({});

  const [studentId, setStudentId] = useState<string | undefined>(undefined);
  const [reason, setReason] = useState<string | undefined>(undefined);
  const [approvalStatus, setApprovalStatus] = useState<boolean>(false);

  const [broadsheetType, setBroadsheetType] = useState<{ label: string; value: string } | null>(
    null,
  );

  const [openDownloadExcelModal, setOpenDownloadExcelModal] = useState(false);
  const [openApprovalModal, setOpenApprovalModal] = useState<boolean>(false);

  const { checkPermission } = usePermissions();
  const resultApprove_P = useMemo(
    () => checkPermission(PRIVILEGES.RESULT_APPROVE),
    [checkPermission],
  );

  useEffect(() => {
    if (studentId && !approvalStatus) {
      setOpenApprovalModal(true);
    }
  }, [studentId, approvalStatus]);

  const { classLevel } = useClassLevelGet({ id: levelId as string });
  useEffect(() => {
    if (classLevel?.id) {
      if (classLevel?.early_years === true)
        setBroadsheetType({ label: 'Early Years', value: 'EARLY_YEARS' });
    }
  }, [classLevel?.id, classLevel?.early_years]);

  const isEarlyYearsView = broadsheetType?.value === 'EARLY_YEARS';
  const earlyYears = isEarlyYearsView || earlyYearsParam ? true : false;

  const user = useSelector(selectCurrentUser);
  const userCanApproveResult = useSelector(select_safsims_results_approval);

  const dispatch = useDispatch();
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
    getSubjectScoreClassResultsStatus,
    subjectScoreStudentApproval,
    subjectScoreStudentRecall,
  } = useLevelOrArmsResultApproval(levelId as string, term_id as string, armId as string);

  const { armBroadSheet, loading, fetchClassArmBroadsheet } = useClassArmBroadsheetGet();

  const {
    classLevelTraitsGroups,
    fetchStudentsTraits,
    traitGroup,
    bulkStudentsData: studentsResults,
    setTraitGroup,
    loadingClassLevelTraits: bulkLoading,
  } = useClassLevelTraitsGet({ classLevelId: levelId, armId, termId: term_id }, false);

  const { isOpen, onClose, onOpen } = useDisclosure();

  const broadsheetApproval = useSelector(select_safsims_skills_broadsheet_approval);
  const allTerms = useSelector(selectAllExistingTerms);
  const reportTemplate = armBroadSheet?.report_templates;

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

  const bulkStudentsData = updateStudentsStatus(studentsResults, earlyYearsStatus);
  const earlyYearsClassApprovalStatus = checkAllApproved(earlyYearsStatus);

  const { loadingAssessmentBreakdown, fetchAssessmentBreakdown, assessmentBreakDownContent } =
    useAssessmentBreakdownGet();

  useEffect(() => {
    if (termTagValue?.value && classLevel?.id && !earlyYears) {
      fetchAssessmentBreakdown({
        classLevelId: classLevel?.id,
        termId: termTagValue?.value,
      });
    }
  }, [termTagValue?.value, classLevel?.id, fetchAssessmentBreakdown, earlyYears]);

  useEffect(() => {
    dispatch(fetchAllExistingTermsStart());
  }, [dispatch]);

  useEffect(() => {
    if (armBroadSheet?.report_templates) {
      dispatch(fetchClassArmBroadsheetSuccess(armBroadSheet));
    }
  }, [armBroadSheet, dispatch]);

  const [filteredConfigurations, setFilteredConfigurations] = useState<ResultGenerationConfigDto[]>(
    [],
  );

  useEffect(() => {
    const filtered = normalConfigurations?.filter((item) => {
      if (broadsheetType?.value === 'score') {
        return item?.has_subject_scores === true;
      } else if (broadsheetType?.value === 'traits') {
        return item.has_subject_traits === true;
      } else {
        return true;
      }
    });

    setFilteredConfigurations(filtered);
  }, [broadsheetType, normalConfigurations]);

  useEffect(() => {
    if (filteredConfigurations?.length) {
      setConfigId({
        label: filteredConfigurations[0].config_name,
        value: filteredConfigurations[0].id,
        id: filteredConfigurations[0].report_template_id,
        reportId: filteredConfigurations[0].report_template_id,
        template_data: filteredConfigurations[0].template_data,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredConfigurations]);

  useEffect(() => {
    if (term_id && levelId && armId && earlyYears && traitGroup?.value) {
      fetchStudentsTraits(traitGroup?.value);
      getEarlyYearsClassResultsStatus(traitGroup?.value);
    }

    if (term_id && levelId && armId && !earlyYears && configId.value) {
      fetchClassArmBroadsheet({
        armId: armId as string,
        termId: term_id as string,
        classLevelId: levelId as string,
        resultConfigId: configId.value as string,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term_id, dispatch, levelId, armId, earlyYears, traitGroup, termId]);

  const selectedTerm = allTerms?.find((term) => term.term_id === termId);

  const termsInSelectedSession = allTerms?.filter(
    (term) => term.session.id === selectedTerm?.session?.id,
  );

  const { student_results, subjects_offered, student_subject_traits, subject_groups } =
    armBroadSheet;

  const [selectedStudents, setSelectedStudents] = useState<(StudentDto | Student_)[]>([]);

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
    const arr = (student_data || [])?.map((x) => x.student);
    if (val) {
      setSelectedStudents(arr);
    } else {
      setSelectedStudents([]);
    }
  };

  useEffect(() => {
    if ((subjects_offered && subjects_offered?.length) || 0 > 0) {
      const data: any[] = removeDuplicates(subjects_offered || [], 'id').sort((a, b) => {
        return a.abbreviation.localeCompare(b.abbreviation);
      });
      setSubjectsOffered(data);
    }
  }, [subjects_offered]);

  useEffect(() => {
    if (allTerms?.length > 0 && !!selectedTerm) {
      setTermTagValue({
        label: `${selectedTerm?.school_term_definition?.name} ${selectedTerm?.session?.id}`,
        value: termId as string,
      });
    }
  }, [allTerms?.length, selectedTerm, termId]);

  useEffect(() => {
    if (normalConfigurations.length) {
      setConfigId({
        label: normalConfigurations[0].config_name,
        value: normalConfigurations[0].id,
        id: normalConfigurations[0].report_template_id,
        reportId: normalConfigurations[0].report_template_id,
        template_data: normalConfigurations[0].template_data,
      });
      if (!earlyYears) {
        fetchClassArmBroadsheet({
          armId: armId as string,
          termId: term_id as string,
          classLevelId: levelId as string,
          resultConfigId: normalConfigurations[0].id as string,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalConfigurations]);

  const useToggle = () => {
    setCumulative(false);
  };
  const useToggle2 = () => {
    setCumulative(true);
  };

  const handleTerm = (e) => {
    setTermId(e.value);
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    documentTitle: `${level || 'Class'}_${armName || 'Arm'}_${
      termTagValue?.label || 'Term'
    }_Broadsheet`.replace(/\s+/g, '_'),
  });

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

  const subjectTraitsStudents = updateStudentsStatus(subjectTraitsStudentsRaw, subjectTraitsStatus);

  const modSubjectTraitsStudents = useMemo(() => {
    const result: studentTrait[] = [];

    subjectTraitsStudents.forEach((originalObject) => {
      const { student, scores, comments, form_teacher_comments, principal_comments } =
        originalObject;
      const existingIndex = result.findIndex(
        (item) => item?.student?.id === originalObject?.student?.id,
      );

      if (existingIndex !== -1) {
        result[existingIndex].traitData?.push({
          comments,
          scores,
        });
      } else {
        result.push({
          student,
          form_teacher_comments,
          principal_comments,
          traitData: [{ comments, scores }],
        });
      }
    });

    return result;
  }, [subjectTraitsStudents]);

  const { subjectSortOrders, nameSortOrder, toggleNameSortOrder, toggleSubjectSortOrder } =
    useSortResults(setSortResults, nameOrder);

  const filteredTraitStudents = useMemo(() => {
    const filtered = searchText.trim()
      ? modSubjectTraitsStudents?.filter((elem) => {
          const studentName = nameOrder({ data: elem?.student });
          return studentName.toLowerCase().includes(searchText.toLowerCase());
        })
      : modSubjectTraitsStudents;

    return filtered?.sort((a, b) => {
      const nameA = nameOrder({ data: a?.student }).toLowerCase().replace(' ', '');
      const nameB = nameOrder({ data: b?.student }).toLowerCase().replace(' ', '');
      return nameSortOrder === SortOrderEnum.ASCENDING
        ? nameA.localeCompare(nameB)
        : nameB.localeCompare(nameA);
    });
  }, [searchText, modSubjectTraitsStudents, nameSortOrder]);

  const subjectTraitClassApprovalStatus = checkAllApproved(subjectTraitsStatus);
  const subjectScoresClassApprovalStatus = checkAllApproved(subjectScoreStatus);

  const studentScoreResults = updateStudentsStatus(student_results, subjectScoreStatus);

  const student_data = isEarlyYearsView ? bulkStudentsData : studentScoreResults;

  const handleBreakdown = (id: string) => {
    const result = student_data?.filter((data) => {
      return data.student?.id === id;
    })[0];
    setStudentResults(result);
    setBreakdownModal(true);
  };

  useEffect(() => {
    if (student_data?.length > 0) {
      setSortResults(student_data);
    }
  }, [student_data, isEarlyYearsView]);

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

  const handleGroupingTraits = (traits) => {
    const traitsGroupNames = traits?.map((item) => item?.trait_definition?.trait?.trait_name);

    const uniqueGroupNames = [...new Set(traitsGroupNames)];
    const groupedTraits = [];
    uniqueGroupNames.forEach((groupName) => {
      const filteredTraits = traits?.filter(
        (item) => item?.trait_definition?.trait?.trait_name === groupName,
      );

      // @ts-ignore
      groupedTraits.push(filteredTraits);
    });

    return groupedTraits?.map((arr) => {
      return {
        // @ts-ignore
        name: arr[0]?.trait_definition?.trait?.trait_name,
        // @ts-ignore
        subTraits: arr?.map((trait) => {
          return {
            name: trait?.trait_definition?.definition,
            rating: trait?.trait_rating_definition?.rating
              ? trait?.trait_rating_definition?.rating
              : '-',
            comments: trait?.trait_rating_definition?.comment,
          };
        }),
        // @ts-ignore
        subjectTeacherComment: arr[0]?.group_comments,
      };
    });
  };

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

  // @ts-ignore
  const columnSubjects: any[] = subjectsOffered?.map((elem, idx) => {
    return { header: elem.abbreviation, key: `subject_${idx + 1}`, width: 20 };
  });

  const column = [
    { header: 'S/NO', key: 'serial_no', width: 10 },
    { header: 'Admission No.', key: 'admission_no', width: 20 },
    { header: 'Full Name', key: 'full_name', width: 32 },
    { header: 'Total', key: 'total', width: 10 },
    { header: 'Average', key: 'average', width: 10 },
    { header: 'Position', key: 'position', width: 10 },
    { header: 'Grade', key: 'grade', width: 10, outlineLevel: 1 },
  ];

  if (columnSubjects) column.splice(3, 0, ...columnSubjects);

  const tableData =
    sortResults &&
    sortResults.map((elem, index) => {
      const subjects = elem.subject_results;
      const subjectsObj = {};
      const studentName = nameOrder({ data: elem?.student });
      if (subjectsOffered) {
        sortSubjectArray(subjectsOffered, subjects)?.forEach((item, ind) => {
          subjectsObj[`subject_${ind + 1}`] = item?.result?.final_average;
        });
      }

      return {
        serial_no: ++index,
        admission_no: elem?.student?.student_id,
        full_name: studentName,
        ...subjectsObj,
        total: elem?.result?.score,
        average: elem?.result?.final_average,
        position: postion(elem?.result?.position),
        grade: elem?.result?.grade,
      };
    });

  const hasSubjectScore = student_results?.length
    ? { label: 'Subject score', value: 'score' }
    : null;
  const hasSubjectTraits = subjectTraitsStudents?.length
    ? { label: 'Subject traits', value: 'traits' }
    : null;

  const history = useNavigate();

  useEffect(() => {
    if ((student_data?.length || subjectTraitsStudents?.length) && !isEarlyYearsView) {
      setBroadsheetType(hasSubjectScore ? hasSubjectScore : hasSubjectTraits);
      if (hasSubjectScore) getSubjectScoreClassResultsStatus(configId?.value as string);
      if (hasSubjectTraits) getSubjectTraitClassResultsStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student_data?.length, subjectTraitsStudents?.length]);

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

  const resultStatus = isEarlyYearsView
    ? earlyYearsClassApprovalStatus
    : broadsheetType?.value === 'score'
    ? subjectScoresClassApprovalStatus
    : subjectTraitClassApprovalStatus;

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
        subjectScoreStudentRecall(data, () => {
          setStudentResults({
            ...studentResults,
            // @ts-ignore
            student: { ...studentResults?.student, status: status ? 'RECALLED' : 'APPROVED' },
          });
          onFinish();
          setModal(false);
        });
      } else {
        subjectScoreStudentRecall(data, () => {
          onFinish();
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
          onFinish();
        });
      } else {
        subjectScoreStudentApproval(data, () => onFinish());
      }
    }
  };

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

  const handleConfigChange = (e) => {
    fetchClassArmBroadsheet({
      armId: armId as string,
      termId: term_id as string,
      classLevelId: levelId as string,
      resultConfigId: e.value as string,
    });
    if (hasSubjectScore) getSubjectScoreClassResultsStatus(e.value);

    if (hasSubjectTraits) getSubjectTraitClassResultsStatus();
  };

  const handleBroadsheetTypeChange = (e) => {
    setBroadsheetType(e);
    fetchClassArmBroadsheet({
      armId: armId as string,
      termId: term_id as string,
      classLevelId: levelId as string,
      resultConfigId: configId?.value as string,
    });
    if (hasSubjectScore) getSubjectScoreClassResultsStatus(configId?.value as string);

    if (hasSubjectTraits) getSubjectTraitClassResultsStatus();
  };

  const broadsheetTypeMenu = useMemo(() => {
    let list: SelectOptionType[] = [];
    if (classLevel?.id) {
      if (classLevel?.early_years === null) {
        list = [{ label: 'Subject score', value: 'score' }];

        if (subjectTraitsStudents?.length) {
          list.push({ label: 'Subject traits', value: 'traits' });
        }

        list.push({ label: 'Early Years', value: 'EARLY_YEARS' });
      }
      if (classLevel?.early_years === false) {
        list = [{ label: 'Subject score', value: 'score' }];
        if (subjectTraitsStudents?.length) {
          list.push({ label: 'Subject traits', value: 'traits' });
        }
      }
      if (classLevel?.early_years === true) {
        list = [{ label: 'Early Years', value: 'EARLY_YEARS' }];
      }
    }
    return list;
  }, [classLevel?.id, classLevel?.early_years, subjectTraitsStudents?.length]);

  return loading || bulkLoading ? (
    <Loader fullscreen={true} color={Theme.PrimaryColor} />
  ) : (
    <>
      <Box pad="20px 20px 40px">
        <StyledFragment>
          <PageTitle>
            <Text bold title="Class Arm Broadsheet" size={Theme.H6}>
              {`${level} ${armName} Broadsheet`}
            </Text>
          </PageTitle>
          <Spacer space="20px" />
          <BreadCrumbs
            links={[{ path: `/broadsheet`, text: 'Broadsheet' }]}
            last={`${level} ${armName}`}
          />

          <Box pad="10px 0 20px">
            <ContentToggle>
              <div onClick={useToggle} className={!cumulative ? 'active' : ''}>
                <Text size="11px">Class Arm Broadsheet</Text>
              </div>
              {isEarlyYearsView ? null : (
                <div onClick={useToggle2} className={cumulative ? 'active' : ''}>
                  <Text size="11px">Cumulative</Text>
                </div>
              )}
            </ContentToggle>
          </Box>
        </StyledFragment>

        {!cumulative ? (
          <React.Fragment>
            <StyledFragment>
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
                  <Box align="right" display="flex" style={{ alignItems: 'center' }}>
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
                      options={filteredConfigurations?.map((item) => {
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
                        if (!isEarlyYearsView) {
                          handleConfigChange(e);
                        }
                      }}
                    />

                    <Button
                      disabled={
                        (!student_data?.length && !subjectTraitsStudents?.length) || !configId.value
                      }
                      spaceLeft
                      onClick={() => {
                        if (isEarlyYearsView) {
                          dispatch(setDefaultTemplateSuccess(configId, false));
                        }

                        window.open(
                          `/student-report?classLevelId=${levelId}&armId=${armId}&termId=${term_id}&configId=${configId.value}&reportId=${configId?.reportId}&traitGroupId=${traitGroup?.value}`,
                          '_blank',
                        );
                      }}
                    >
                      <Text>Bulk Download Reportsheet</Text>
                    </Button>
                  </Box>
                  {/* <Button color={Theme.PrimaryFontColor} iconLeft={<i className="saf-fi-rr-download" />}> 
                                    <Text>Download Broadsheet</Text> 
                                </Button> */}
                </Grid>
              </Box>
              {/* <hr /> */}
              {student_data?.length || subjectTraitsStudents?.length ? (
                <Box margin="20px 0 10px 0" pad="10px 0 0 0">
                  <Grid default="max-content auto max-content" alignItems="center">
                    <Box>
                      <>
                        {broadsheetTypeMenu?.length > 1 ? (
                          <Select
                            value={broadsheetType}
                            label="Type"
                            options={broadsheetTypeMenu}
                            onChange={(e) => handleBroadsheetTypeChange(e)}
                            width={150}
                            style={{ marginRight: '5px' }}
                          />
                        ) : null}
                      </>
                      {isEarlyYearsView ? (
                        <Select
                          value={traitGroup}
                          label="Trait groups"
                          options={classLevelTraitsGroups.map((item) => {
                            return {
                              label: item.group_name,
                              value: item.id,
                            };
                          })}
                          onChange={(e) => {
                            setTraitGroup(e);
                          }}
                          width={250}
                        />
                      ) : null}
                    </Box>

                    <Box />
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

                      {broadsheetType?.value === 'score' ? (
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
                            // onClick={() =>
                            //   downloadExcel({
                            //     fileName: `${level} ${armName} ${termTagValue?.label}`,
                            //     column,
                            //     tableData,
                            //   })
                            // }

                            onClick={() => setOpenDownloadExcelModal(true)}
                            key="text"
                          >
                            Excel sheet
                          </li>
                        </DropDown>
                      ) : null}
                    </Box>
                  </Grid>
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
              ) : null}
            </StyledFragment>
            {!student_data?.length && !subjectTraitsStudents?.length ? (
              <CustomEmptyState
                image={EmptyStateImg}
                title="No result found"
                info="There is currently no result for this class"
              />
            ) : (
              <>
                {isEarlyYearsView ? (
                  <Box>
                    <SubjectContainer ref={componentRef}>
                      <PrintHeader />
                      <Box pad="20px" display="flex">
                        <Box>
                          <Text color={Theme.PrimaryColor}> No. of students: </Text>
                          <Text color={Theme.PrimaryFontColor}>{student_data.length}</Text>
                        </Box>
                        <Box margin="0 15px">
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
                          <Text color={Theme.PrimaryFontColor}>{termTagValue?.label}</Text>
                        </Box>
                      </Box>
                      <Box
                        margin="0 15px"
                        align="right"
                        style={{ display: 'flex', justifyContent: 'space-between' }}
                      >
                        <Checkbox
                          label="Select all students"
                          onChange={(e) => handleBulkSelection(e)}
                          size="15px"
                        />
                        <Button
                          pale
                          height={20}
                          iconRight={
                            <i
                              className={
                                nameSortOrder === SortOrderEnum.ASCENDING
                                  ? 'demo-icon saf-arrow-up-2'
                                  : 'demo-icon saf-arrow-down-1'
                              }
                            ></i>
                          }
                          onClick={toggleNameSortOrder}
                        >
                          Sort by Name
                        </Button>
                      </Box>

                      {sortResults?.length ? (
                        sortResults?.map((elem, index) => {
                          const studentName = nameOrder({ data: elem?.student });
                          return (
                            <Box
                              key={index}
                              background={Theme.PrimaryBackground}
                              round
                              style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                            >
                              <Box pad="10px 20px" display="flex" style={{ alignItems: 'center' }}>
                                <Box width="70%" display="flex" style={{ alignItems: 'center' }}>
                                  <Checkbox
                                    checked={selectedStudents.find(
                                      (stud) => stud.id === elem.student.id,
                                    )}
                                    onChange={(e) => handleSingleSelection(e, elem.student)}
                                    size="15px"
                                  />
                                  <Avatar name={studentName} size="30px" round />
                                  <Box style={{ marginLeft: '10px' }}>
                                    <Text block> {studentName} </Text>
                                    <Text size="10px" color={Theme.PrimaryGrey}>
                                      {' '}
                                      {elem.student.student_id}{' '}
                                    </Text>
                                  </Box>
                                </Box>
                                <Box width="30%" display="flex" align="right">
                                  {elem.student?.status === 'APPROVED' ? (
                                    <StatusIndicator label="Approved" color={Theme.PrimaryGreen} />
                                  ) : (
                                    <StatusIndicator label="Pending" color={Theme.PrimaryOrange} />
                                  )}
                                  <Button
                                    pale
                                    color={Theme.PrimaryFontColor}
                                    fontColor={Theme.PrimaryFontColor}
                                    spaceLeft
                                    onClick={() => {
                                      setSubjectTraitsModal(!subjectTraitsModal);
                                      setStudentSubjectTraitsResults({
                                        ...elem,
                                        scores: elem.student_trait_assessments,
                                      });
                                    }}
                                  >
                                    <Text>View Traits</Text>
                                  </Button>
                                  <Button
                                    spaceLeft
                                    disabled={!configId?.value}
                                    onClick={() => {
                                      dispatch(setDefaultTemplateSuccess(configId, false));
                                      window.open(
                                        `/student-report?studentId=${
                                          elem?.student?.id
                                        }&armId=${armId}&termId=${term_id}&configId=${
                                          configId?.value
                                        }&reportId=${configId?.reportId}&traitGroupId=${
                                          traitGroup?.value
                                        }&studentName=${encodeURIComponent(
                                          nameOrder({ data: elem?.student }),
                                        )}`,
                                        '_blank',
                                      );
                                    }}
                                  >
                                    <Text>View Reportsheet</Text>
                                  </Button>
                                </Box>
                              </Box>
                            </Box>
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
                    </SubjectContainer>
                  </Box>
                ) : (
                  <Box>
                    <SubjectContainer ref={componentRef}>
                      <PrintHeader />
                      {broadsheetType?.value === 'score' && (
                        <>
                          <Box pad="10px 20px" display="flex">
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
                              <Text color={Theme.PrimaryFontColor}>{termTagValue?.label}</Text>
                            </Box>
                          </Box>
                          <Box pad="10px 20px" display="flex">
                            <Box>
                              <Text color={Theme.PrimaryColor}> No. of students: </Text>
                              <Text color={Theme.PrimaryFontColor}>
                                {student_results?.length || subjectTraitsStudents?.length}
                              </Text>
                            </Box>
                            <Box margin="0 15px">
                              <Text color={Theme.PrimaryColor}> Class Average: </Text>
                              <Text color={Theme.PrimaryFontColor}>
                                {student_results?.[0]?.result?.average_score}
                              </Text>
                            </Box>
                            <Box margin="0 15px">
                              <Text color={Theme.PrimaryColor}> Highest Average in Class: </Text>
                              <Text color={Theme.PrimaryFontColor}>
                                {student_results?.[0]?.result?.highest_score}
                              </Text>
                            </Box>
                            <Box margin="0 15px">
                              <Text color={Theme.PrimaryColor}> Lowest Average in Class: </Text>
                              <Text color={Theme.PrimaryFontColor}>
                                {student_results?.[0]?.result?.lowest_score}
                              </Text>
                            </Box>
                          </Box>
                        </>
                      )}

                      {broadsheetType?.value === 'traits' && (
                        <Box
                          pad="10px 20px"
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <Box display="flex">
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
                              <Text color={Theme.PrimaryFontColor}>{termTagValue?.label}</Text>
                            </Box>
                            <Box margin="0 15px">
                              <Text color={Theme.PrimaryColor}> No. of students: </Text>
                              <Text color={Theme.PrimaryFontColor}>
                                {student_results?.length || subjectTraitsStudents?.length}
                              </Text>
                            </Box>
                          </Box>
                          <Box>
                            <Button
                              pale
                              height={20}
                              spaceRight
                              iconRight={
                                <i
                                  className={
                                    nameSortOrder === SortOrderEnum.ASCENDING
                                      ? 'demo-icon saf-arrow-up-2'
                                      : 'demo-icon saf-arrow-down-1'
                                  }
                                ></i>
                              }
                              onClick={toggleNameSortOrder}
                            >
                              Sort by Name
                            </Button>
                          </Box>
                        </Box>
                      )}

                      {broadsheetType?.value === 'score' && (
                        <>
                          <div className="print_table" style={{ height: '500px' }}>
                            <Table naked hasShadow striped cellPad="12px 15px">
                              <table>
                                <thead style={{ position: 'sticky', top: '0', zIndex: '500' }}>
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
                                  <th>Grade</th>
                                </thead>
                                <tbody>
                                  {sortResults &&
                                    sortResults.map((elem, index) => {
                                      const subjects = elem?.subject_results;
                                      const studentName = nameOrder({ data: elem?.student });
                                      return (
                                        <tr key={index}>
                                          <td>{index + 1}</td>
                                          <td>{elem?.student?.student_id}</td>
                                          <td>{studentName}</td>
                                          <>
                                            {subjectsOffered &&
                                              sortSubjectArray(subjectsOffered, subjects)?.map(
                                                (item, ind) => (
                                                  <td key={ind}> {item?.result?.final_average}</td>
                                                ),
                                              )}
                                          </>
                                          <td>{subjects?.length}</td>
                                          <td>{elem?.result?.score}</td>
                                          <td>{elem?.result?.final_average}</td>
                                          <td>{postion(elem?.result?.position)}</td>
                                          <td>{elem?.result?.grade}</td>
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
                              {sortResults?.length ? (
                                sortResults?.map((elem, index) => {
                                  const subjects = elem.subject_results;
                                  const studentName = nameOrder({ data: elem?.student });
                                  return (
                                    <tr key={index}>
                                      <td>
                                        <Checkbox
                                          checked={selectedStudents.find(
                                            (stud) => stud?.id === elem?.student?.id,
                                          )}
                                          onChange={(e) => handleSingleSelection(e, elem?.student)}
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
                                            <Text block>
                                              {studentName}{' '}
                                              {elem?.student?.status === 'APPROVED' ? (
                                                <StatusIndicator color={Theme.PrimaryGreen} />
                                              ) : (
                                                <StatusIndicator color={Theme.PrimaryOrange} />
                                              )}
                                            </Text>
                                            <Text size="10px" color={Theme.PrimaryGrey}>
                                              {elem?.student?.student_id}
                                            </Text>
                                          </Box>
                                        </Box>
                                      </td>
                                      <>
                                        {subjectsOffered &&
                                          sortSubjectArray(subjectsOffered, subjects).map(
                                            (item, ind) => (
                                              <td key={ind}> {item?.result?.final_average}</td>
                                            ),
                                          )}
                                      </>
                                      <td>
                                        <Text block> {subjects?.length} </Text>
                                      </td>
                                      <td>
                                        <Text block> {elem?.result?.score} </Text>
                                      </td>
                                      <td>
                                        <Text block> {elem?.result?.final_average} </Text>
                                      </td>
                                      <td>
                                        <Text block> {postion(elem?.result?.position)} </Text>
                                      </td>
                                      <td>
                                        <Text block> {elem?.result?.grade} </Text>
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
                        </>
                      )}

                      {broadsheetType?.value === 'traits' && (
                        <>
                          {filteredTraitStudents?.length ? (
                            filteredTraitStudents?.map((elem, index) => {
                              const studentName = nameOrder({ data: elem?.student });
                              return (
                                <Box
                                  key={index}
                                  background={Theme.PrimaryBackground}
                                  round
                                  style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                                >
                                  <Box
                                    pad="10px 20px"
                                    display="flex"
                                    style={{ alignItems: 'center' }}
                                  >
                                    <Box
                                      width="70%"
                                      display="flex"
                                      style={{ alignItems: 'center' }}
                                    >
                                      <Checkbox
                                        checked={selectedStudents.find(
                                          (stud) => stud.id === elem?.student?.id,
                                        )}
                                        onChange={(e) => handleSingleSelection(e, elem.student)}
                                        size="15px"
                                      />
                                      <Avatar name={studentName} size="30px" round />
                                      <Box style={{ marginLeft: '10px' }}>
                                        <Text block> {studentName} </Text>
                                        <Text size="10px" color={Theme.PrimaryGrey}>
                                          {' '}
                                          {elem?.student?.student_id}{' '}
                                        </Text>
                                      </Box>
                                    </Box>
                                    <Box width="35%" display="flex" align="right">
                                      {elem.student?.status === 'APPROVED' ? (
                                        <StatusIndicator
                                          label="Approved"
                                          color={Theme.PrimaryGreen}
                                        />
                                      ) : (
                                        <StatusIndicator
                                          label="Pending"
                                          color={Theme.PrimaryOrange}
                                        />
                                      )}
                                      <Button
                                        pale
                                        color={Theme.PrimaryFontColor}
                                        fontColor={Theme.PrimaryFontColor}
                                        spaceLeft
                                        onClick={() => {
                                          setSubjectTraitsModal(!subjectTraitsModal);
                                          setStudentSubjectTraitsResults(elem);
                                        }}
                                      >
                                        <Text>View Subject Traits</Text>
                                      </Button>
                                      <Button
                                        spaceLeft
                                        disabled={!configId?.value}
                                        onClick={() => {
                                          window.open(
                                            `/student-report?studentId=${
                                              elem?.student?.id
                                            }&armId=${armId}&termId=${term_id}&configId=${
                                              configId?.value
                                            }&reportId=${
                                              configId?.reportId
                                            }&studentName=${encodeURIComponent(
                                              nameOrder({ data: elem?.student }),
                                            )}`,
                                            '_blank',
                                          );
                                        }}
                                      >
                                        <Text>View Reportsheet</Text>
                                      </Button>
                                    </Box>
                                  </Box>
                                </Box>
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
                        </>
                      )}
                    </SubjectContainer>
                  </Box>
                )}
              </>
            )}
          </React.Fragment>
        ) : (
          <CumulativeArmBroadsheet
            handleBulkSelection={handleBulkSelection}
            handleSingleSelection={handleSingleSelection}
            selectedStudents={selectedStudents}
            setSelectedStudents={setSelectedStudents}
            reportTemplate={reportTemplate}
            updateStudentsStatus={updateStudentsStatus}
          />
        )}

        <DownloadExcelModal
          open={openDownloadExcelModal}
          close={() => setOpenDownloadExcelModal(false)}
          column={column}
          tableData={tableData}
          classLevel={classLevel}
          assessmentFormat={assessmentBreakDownContent}
          term={termTagValue}
          resultConfigId={configId?.value}
          subjectsOffered={subjectsOffered}
        />

        <BreakDown
          open={breakdownModal}
          configurations={filteredConfigurations}
          close={() => setBreakdownModal(!breakdownModal)}
          results={{ ...studentResults, subject_groups: subject_groups }}
          allStudentsResult={student_results}
          termId={term_id}
          reportTemplate={reportTemplate}
          approvalButtonLoader={approvalButtonLoader}
          handleSubjectScoreApproval={(status, studentId) => {
            setStudentId(studentId);
            setApprovalStatus(status);
          }}
          handleRecallModal={() => setModal(!warningModal)}
          configId={configId}
          setConfigId={setConfigId}
          armId={armId}
        />
        <StudentSubjectTraits
          open={subjectTraitsModal}
          close={() => setSubjectTraitsModal(!subjectTraitsModal)}
          results={studentSubjectTraitsResults}
          classLevel={`${level} ${armName}`}
          handleGroupingTraits={handleGroupingTraits}
          handleResultApproval={(status, studentId) => {
            setStudentId(studentId);
            setApprovalStatus(status);
          }}
          warningModal={warningModal}
          approvalButtonLoader={approvalButtonLoader}
          handleRecallModal={() => setModal(!warningModal)}
          earlyYears={isEarlyYearsView}
          term={termTagValue}
          traitGroup={traitGroup?.value}
        />
      </Box>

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
            setApprovalStatus(breakdownModal || subjectTraitsModal ? studentStatus : resultStatus);
            setStudentId(
              breakdownModal
                ? studentResults?.student?.id
                : subjectTraitsModal
                ? studentSubjectTraitsResults?.student?.id
                : undefined,
            );
            setReason(reason);
          }}
        />
      )}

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
    </>
  );
};

export default ClassArmBroadsheet;
