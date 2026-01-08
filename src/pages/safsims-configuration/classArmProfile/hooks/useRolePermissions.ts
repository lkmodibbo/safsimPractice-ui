import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  selectClassInfo,
  selectEvaluatorActive,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import {
  select_safsims_classes_view,
  select_safsims_results_view,
  select_safsims_skills_view,
  select_safsims_subjects_view,
  select_safsims_traits_view,
  select_school_admin,
  select_school_director,
  select_super_admin,
} from 'redux/privileges/selectors';
import {
  selectCurrentStaffEvaluatorRoles,
  selectCurrentStaffSubjects,
  selectCurrentStaffSupervisor,
  selectFormTeacherClasses,
} from 'redux/users/selectors';

type PermissionType =
  | 'canViewClassMembers'
  | 'canViewTraits'
  | 'canViewEarlyYears'
  | 'canUsesProjection'
  | 'canViewProjection'
  | 'canViewTraitResults'
  | 'canViewResults'
  | 'canViewSkills'
  | 'canViewAttendance'
  | 'canViewEvaluator'
  | 'canViewEvaluatorRoles'
  | 'isAdmin'
  | 'isSupervisor'
  | 'isFormTeacher'
  | 'isSubjectTeacher'
  | 'isEvaluatorActive'
  | 'isEvaluator';

const useClassArmRolePermission = () => {
  const schoolInfo = useSelector(selectSchoolInfo);
  const classInfo = useSelector(selectClassInfo);
  const classLevelId = classInfo?.class_level?.id;
  const classLevelArmId = classInfo?.arm?.id;

  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);
  const formTeacherClasses = useSelector(selectFormTeacherClasses);
  const subjectTeacherClasses = useSelector(selectCurrentStaffSubjects);

  const canViewClass = useSelector(select_safsims_classes_view);
  const canViewsubject = useSelector(select_safsims_subjects_view);
  const canViewTraits = useSelector(select_safsims_traits_view);
  const canUsesProjection = schoolInfo?.basic_school_information_dto?.uses_projection;
  const canViewSkills = useSelector(select_safsims_skills_view);
  const canViewResults = useSelector(select_safsims_results_view);

  const isEvaluatorActive = useSelector(selectEvaluatorActive);
  const evaluatorRoles = useSelector(selectCurrentStaffEvaluatorRoles);
  const isSupperAdmin = useSelector(select_super_admin);
  const isSchoolAdmin = useSelector(select_school_admin);
  const isSchoolDirector = useSelector(select_school_director);
  const isAdmin = isSupperAdmin || isSchoolAdmin || isSchoolDirector;

  const isSupervisor: boolean = useMemo(() => {
    return supervisorClasses?.findIndex((item) => item?.class_level_id === classLevelId) > -1;
  }, [classLevelId, supervisorClasses]);

  const isFormTeacher: boolean = useMemo(() => {
    return (
      formTeacherClasses?.findIndex((item) => {
        const class_level_id = item?.class_level?.id;
        const arm_id = item?.arm?.id;
        return class_level_id === classLevelId && arm_id === classLevelArmId;
      }) > -1
    );
  }, [classLevelArmId, classLevelId, formTeacherClasses]);

  const isSubjectTeacher: boolean = useMemo(() => {
    return (
      subjectTeacherClasses?.findIndex((item) => {
        const class_level_id = item?.class_information?.class_level?.id;
        const arm_id = item?.class_information?.arm?.id;
        return class_level_id === classLevelId && arm_id === classLevelArmId;
      }) > -1
    );
  }, [classLevelArmId, classLevelId, subjectTeacherClasses]);

  const isEvaluator: boolean = useMemo(() => {
    return (
      evaluatorRoles?.findIndex((item) => {
        const class_level_id = item?.class_information?.class_level?.id;
        const arm_id = item?.class_information?.arm?.id;
        return class_level_id === classLevelId && arm_id === classLevelArmId;
      }) > -1
    );
  }, [classLevelArmId, classLevelId, evaluatorRoles]);

  const permissions: Record<PermissionType, boolean> = {
    canViewClassMembers: canViewClass || isSupervisor || isFormTeacher || isSubjectTeacher,
    canViewTraits:
      isSupervisor || isFormTeacher || isSubjectTeacher || canViewsubject || canViewTraits,
    canViewEarlyYears:
      isSupervisor || isFormTeacher || isSubjectTeacher || canViewsubject || canViewTraits,
    canViewProjection:
      isSupervisor || isFormTeacher || isSubjectTeacher || canViewsubject || canViewTraits,
    canUsesProjection: canUsesProjection,
    canViewTraitResults:
      isSupervisor || isFormTeacher || isSubjectTeacher || canViewSkills || canViewResults,
    canViewResults:
      isSupervisor || isFormTeacher || isSubjectTeacher || canViewSkills || canViewResults,
    canViewSkills: canViewClass || isSupervisor || isFormTeacher,
    canViewAttendance: canViewClass || isSupervisor || isFormTeacher,
    canViewEvaluator: isEvaluatorActive && isEvaluator,
    canViewEvaluatorRoles: isEvaluatorActive && (isAdmin || isSupervisor || isFormTeacher),
    isAdmin,
    isSupervisor,
    isFormTeacher,
    isSubjectTeacher,
    isEvaluatorActive,
    isEvaluator,
  };

  return { permissions };
};

export default useClassArmRolePermission;
