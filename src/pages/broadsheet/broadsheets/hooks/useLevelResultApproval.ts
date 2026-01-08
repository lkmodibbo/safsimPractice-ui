import { Notify } from '@flexisaf/flexibull2';
import {
  ApproveClassLevelTermResultRequest,
  ClassLevelSubjectScoreApprovalLogRequest,
  CumulativeApprovalLogRequest,
  CumulativeApprovalLogRestControllerService,
  StudentTraitApprovalLogHistoryResponse,
  StudentTraitApprovalLogRequest,
  StudentTraitApprovalLogRestControllerService,
  StudentTraitApprovalLogStatusResponse,
  SubjectScoreApprovalLogRequest,
  SubjectScoreApprovalLogRestControllerService,
  SubjectScoreApprovalLogStatusResponse,
  SubjectTraitApprovalLogHistoryResponse,
  SubjectTraitApprovalLogRequest,
  SubjectTraitApprovalLogRestControllerService,
  SubjectTraitApprovalLogStatusResponse,
  TermResultApprovalRestControllerService,
} from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useLevelOrArmsResultApproval = (classLevelId: string, termId: string, armId?: string) => {
  const { startLoading, stopLoading, loading } = useLoading();
  const [earlyYearsStatus, setEarlyYearsStatus] = useState<StudentTraitApprovalLogStatusResponse[]>(
    [],
  );
  const [subjectTraitsStatus, setSubjectTraitsStatus] = useState<
    SubjectTraitApprovalLogStatusResponse[]
  >([]);
  const [subjectScoreStatus, setSubjectScoreStatus] = useState<
    SubjectScoreApprovalLogStatusResponse[]
  >([]);
  const [earlyYearsApprovalHistory, setEarlyYearsApprovalHistory] = useState<
    StudentTraitApprovalLogHistoryResponse[]
  >([]);
  const [subjectTraitApprovalHistory, setSubjectTraitApprovalHistory] = useState<
    SubjectTraitApprovalLogHistoryResponse[]
  >([]);

  const approveClassResults = async (
    request: ApproveClassLevelTermResultRequest,
    callback: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        TermResultApprovalRestControllerService.approveClassResultsUsingPost({ request }),
      );
      stopLoading();
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const getSubjectScoreClassResultsStatus = async (resultConfigId: string) => {
    try {
      const data = await apiWrapper(() =>
        SubjectScoreApprovalLogRestControllerService.getClassMembersApprovalStatusUsingGet2({
          armId: armId as string,
          classLevelId,
          termId,
          resultConfigId,
        }),
      );
      setSubjectScoreStatus(data);
    } catch (error) {
      handleError(error);
    }
  };

  const approveClassLevelSubjectScores = async (
    request: ClassLevelSubjectScoreApprovalLogRequest,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectScoreApprovalLogRestControllerService.approveClassLevelSubjectScoresUsingPost({
          request,
        }),
      );
      stopLoading();
      getSubjectScoreClassResultsStatus(request.result_config_id);
      Notify('Result approved successfully.', { status: 'success' });
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const recallClassLevelSubjectScores = async (
    request: ClassLevelSubjectScoreApprovalLogRequest,
    callback: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectScoreApprovalLogRestControllerService.recallClassLevelSubjectScoresUsingPost({
          request,
        }),
      );
      stopLoading();
      getSubjectScoreClassResultsStatus(request.result_config_id);
      Notify('Result recalled successfully.', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const getSubjectScoresClassResultsApprovalHistory = async (resultConfigId: string) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectScoreApprovalLogRestControllerService.getClassApprovalHistoryUsingGet2({
          armId: armId as string,
          classLevelId,
          termId,
          resultConfigId,
        }),
      );
      stopLoading();
      setSubjectTraitApprovalHistory(data);
    } catch (error) {
      handleError(error);
      stopLoading();
    }
  };

  const subjectScoreStudentApproval = async (
    request: SubjectScoreApprovalLogRequest,
    callback?: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectScoreApprovalLogRestControllerService.approveSubjectScoresUsingPost({ request }),
      );
      stopLoading();
      getSubjectScoreClassResultsStatus(request.result_config_id);
      Notify('Result approved successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const subjectScoreStudentRecall = async (
    request: SubjectScoreApprovalLogRequest,
    callback?: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectScoreApprovalLogRestControllerService.recallSubjectScoresUsingPost({ request }),
      );
      stopLoading();
      getSubjectScoreClassResultsStatus(request.result_config_id);
      Notify('Result recalled successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const getSubjectScoreCumulativeClassResultsStatus = async (resultConfigId: string) => {
    try {
      const data = await apiWrapper(() =>
        CumulativeApprovalLogRestControllerService.getClassMembersApprovalStatusUsingGet({
          armId: armId as string,
          classLevelId,
          termId,
          resultConfigId,
        }),
      );
      setSubjectScoreStatus(data);
    } catch (error) {
      handleError(error);
    }
  };

  const subjectScoreCumulativeStudentApproval = async (
    request: CumulativeApprovalLogRequest,
    callback?: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        CumulativeApprovalLogRestControllerService.approveCumulativeUsingPost({ request }),
      );
      stopLoading();
      getSubjectScoreClassResultsStatus(request.result_config_id);
      Notify('Result approved successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const subjectScoreCumulativeStudentRecall = async (
    request: CumulativeApprovalLogRequest,
    callback?: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        CumulativeApprovalLogRestControllerService.recallCumulativeUsingPost({ request }),
      );
      stopLoading();
      getSubjectScoreClassResultsStatus(request.result_config_id);
      Notify('Result recalled successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const getEarlyYearsClassResultsApprovalHistory = async (traitGroupId: string) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentTraitApprovalLogRestControllerService.getClassApprovalHistoryUsingGet1({
          armId: armId as string,
          classLevelId,
          termId,
          traitGroupId,
        }),
      );
      stopLoading();
      setEarlyYearsApprovalHistory(data);
    } catch (error) {
      handleError(error);
      stopLoading();
    }
  };

  const getSubjectTraitClassResultsApprovalHistory = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectTraitApprovalLogRestControllerService.getClassApprovalHistoryUsingGet3({
          armId: armId as string,
          classLevelId,
          termId,
        }),
      );
      stopLoading();
      setSubjectTraitApprovalHistory(data);
    } catch (error) {
      handleError(error);
      stopLoading();
    }
  };

  const getEarlyYearsClassResultsStatus = async (traitGroupId: string) => {
    try {
      const data = await apiWrapper(() =>
        StudentTraitApprovalLogRestControllerService.getClassMembersApprovalStatusUsingGet1({
          armId: armId as string,
          classLevelId,
          termId,
          traitGroupId,
        }),
      );
      setEarlyYearsStatus(data);
    } catch (error) {
      handleError(error);
    }
  };

  const getSubjectTraitClassResultsStatus = async () => {
    try {
      const data = await apiWrapper(() =>
        SubjectTraitApprovalLogRestControllerService.getClassMembersApprovalStatusUsingGet3({
          armId: armId as string,
          classLevelId,
          termId,
        }),
      );
      setSubjectTraitsStatus(data);
    } catch (error) {
      handleError(error);
    }
  };

  const approveEarlyYearsResults = async (
    request: StudentTraitApprovalLogRequest,
    callback: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentTraitApprovalLogRestControllerService.approveStudentTraitsUsingPost({ request }),
      );
      stopLoading();
      getEarlyYearsClassResultsStatus(request.trait_group_id);
      Notify('Result approved successfully.', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };
  const recallEarlyYearsResults = async (
    request: StudentTraitApprovalLogRequest,
    callback: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentTraitApprovalLogRestControllerService.recallStudentTraitsUsingPost({ request }),
      );
      stopLoading();
      getEarlyYearsClassResultsStatus(request.trait_group_id);
      Notify('Result recalled successfully.', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const approveSubjectTraitResults = async (
    request: SubjectTraitApprovalLogRequest,
    callback: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectTraitApprovalLogRestControllerService.approveStudentTraitsUsingPost1({ request }),
      );
      stopLoading();
      getSubjectTraitClassResultsStatus();
      Notify('Result approved successfully.', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };
  const recallSubjectTraitResults = async (
    request: SubjectTraitApprovalLogRequest,
    callback: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectTraitApprovalLogRestControllerService.recallStudentTraitsUsingPost1({ request }),
      );
      stopLoading();
      getSubjectTraitClassResultsStatus();
      Notify('Result recalled successfully.', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    approveClassResults,
    getEarlyYearsClassResultsStatus,
    getSubjectTraitClassResultsStatus,
    approveEarlyYearsResults,
    recallEarlyYearsResults,
    approveSubjectTraitResults,
    recallSubjectTraitResults,
    approvalButtonLoader: loading,
    earlyYearsStatus,
    subjectTraitsStatus,
    getEarlyYearsClassResultsApprovalHistory,
    getSubjectTraitClassResultsApprovalHistory,
    earlyYearsApprovalHistory,
    subjectTraitApprovalHistory,
    subjectScoreStatus,
    approveClassLevelSubjectScores,
    recallClassLevelSubjectScores,
    getSubjectScoreClassResultsStatus,
    getSubjectScoresClassResultsApprovalHistory,
    subjectScoreStudentApproval,
    subjectScoreStudentRecall,
    subjectScoreCumulativeStudentApproval,
    subjectScoreCumulativeStudentRecall,
    getSubjectScoreCumulativeClassResultsStatus,
  };
};

export default useLevelOrArmsResultApproval;
