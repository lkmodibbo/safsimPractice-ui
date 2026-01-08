import { Notify } from '@flexisaf/flexibull2';
import {
  AssessmentConfigurationDto,
  AssessmentConfigurationRestControllerService,
  GradeGroupDto,
  GradingRestControllerService,
  ReportGenerationConfigRequest,
  ReportTemplateDto,
  ReportTemplateRestControllerService,
  ResultGenerationConfigDto,
  ResultGenerationConfigRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  selectCurrentSession,
  selectCurrentTerm,
  selectCurrentTermDescription,
} from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useTemplateConfiguration = ({ level_id, termId }) => {
  const currentTermId = useSelector(selectCurrentTerm);

  const currentSession = useSelector(selectCurrentSession);
  const currentTermName = useSelector(selectCurrentTermDescription);

  const currentTerm = {
    id: termId,
    name: currentTermName,
    session: currentSession,
  };

  const [loading, setLoading] = useState(false);
  const [postLoading, setPostLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [gradeFormatLoading, setGradeFormatLoading] = useState(false);
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);

  const [hasGradeFormat, setHasGradeFormat] = useState(false);
  const [hasAssessment, setHasAssessment] = useState(false);

  const [templates, setTemplates] = useState<ReportTemplateDto[]>([]);
  const [configurations, setConfigurations] = useState<ResultGenerationConfigDto[]>([]);
  const [gradingFormat, setGradingFormat] = useState<GradeGroupDto>({});
  const [assessment, setAssessment] = useState<AssessmentConfigurationDto>({});
  const [structuredAssessment, setStructuredAssessment] = useState<any[]>([]);

  const [fetch, setFetch] = useState(0);

  const refetchConfigurations = () => setFetch(fetch + 1);

  const fetchAllReportTemplates = useCallback(async () => {
    setTemplateLoading(true);
    try {
      const data = await apiWrapper(() =>
        ReportTemplateRestControllerService.getAllReportTemplatesUsingGet({ offset: 0, limit: -1 }),
      );
      setTemplates(data?.content || []);
      setTemplateLoading(false);
    } catch (error) {
      setTemplateLoading(false);
      handleError(error);
    }
  }, []);

  const deleteConfiguration = async (id, callback = () => {}) => {
    setDeleteLoading(true);
    try {
      await apiWrapper(() =>
        ResultGenerationConfigRestControllerService.deleteConfigUsingDelete({
          id,
        }),
      );
      setConfigurations((prev) => prev.filter((item) => item?.id !== id));
      setDeleteLoading(false);
      callback();
      Notify('Configuration deleted.', { status: 'success' });
    } catch (error) {
      setDeleteLoading(false);
      handleError(error);
    }
  };

  const fetchConfigurations = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ResultGenerationConfigRestControllerService.getClassLevelConfigsUsingGet({
          classLevelId: level_id,
          termId: termId,
        }),
      );
      setConfigurations(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [level_id, termId]);

  const fetchGradeFormat = useCallback(async () => {
    setGradeFormatLoading(true);
    try {
      const data = await apiWrapper(() =>
        GradingRestControllerService.getTermGradingConfigurationUsingGet({
          termId: termId,
        }),
      );
      const format = data?.find((x) =>
        x.class_levels?.map((level) => level.class_level_id)?.includes(level_id),
      );

      if (format) {
        setGradingFormat(format);
        setHasGradeFormat(true);
      } else {
        setGradingFormat({});
        setHasGradeFormat(false);
      }
      setGradeFormatLoading(false);
    } catch (error) {
      setGradeFormatLoading(false);
      handleError(error);
    }
  }, [level_id, termId]);

  const fetchAssessment = useCallback(async () => {
    setAssessmentLoading(true);
    try {
      const data = await apiWrapper(() =>
        AssessmentConfigurationRestControllerService.getTermAssessmentFormatsUsingGet({
          termId: termId,
        }),
      );
      const format = data?.find((x) =>
        x?.assessment_format?.class_levels
          ?.map((level) => level?.class_level_id)
          ?.includes(level_id),
      );
      if (format) {
        const structuredData =
          format.assessments_and_breakdowns
            ?.map((x) => ({
              value: x?.assessment?.id,
              label: x?.assessment?.assessment_name,
              percentage: x?.assessment?.percentage,
              order: x?.assessment?.assessment_order,
              children: x?.breakdowns
                ?.map((item) => ({
                  value: JSON.stringify({
                    id: x?.assessment?.id,
                    assessment_id: item?.id,
                    assessment_breakdown_name: item?.assessment_breakdown_name,
                    percentage: item?.percentage,
                    assessment_order: item?.assessment_order,
                  }),
                  label: item?.assessment_breakdown_name,
                  order: item?.assessment_order,
                  percentage: item?.percentage,
                }))
                .sort((a, b) => (a?.order || 0) - (b?.order || 0)),
            }))
            .sort((a, b) => (a?.order || 0) - (b?.order || 0)) ?? [];

        setStructuredAssessment(structuredData);
        setAssessment(format);
        setHasAssessment(true);
      } else {
        setAssessment({});
        setHasAssessment(false);
      }
      setAssessmentLoading(false);
    } catch (error) {
      setAssessmentLoading(false);
      handleError(error);
    }
  }, [level_id, termId]);

  const createConfiguration = async (data, callback = () => {}, configId, visible_to_parents) => {
    setPostLoading(true);

    try {
      const config_name = data.config_name;
      const scale_to_percent = data.scale_to_percent;
      const class_level_id = level_id;
      const trait_group_id = data?.trait_group_id;
      const grade_group_id = gradingFormat?.id ? gradingFormat?.id : null;
      const report_template = data.report_template;
      const assessmentItems = assessment?.assessments_and_breakdowns?.map((x) => x?.assessment);
      const type = data?.type ?? 'NORMAL';
      const has_subject_scores = data?.has_subject_scores;
      const has_subject_traits = data?.has_subject_traits;
      const assessment_configurations = assessmentItems
        ?.map((assessment) => {
          const payloadItems = data.payload.filter((i) => i.id === assessment?.id);
          return {
            assessment,
            assessment_breakdowns: payloadItems?.map((x) => ({
              id: x.assessment_id,
              assessment_breakdown_name: x.assessment_breakdown_name,
              assessment_id: x.id,
              percentage: x.percentage,
              assessment_order: x.assessment_order,
            })),
          };
        })
        .filter((assessment) => assessment?.assessment_breakdowns.length);

      const payload = {
        config_name,
        class_level_id,
        grade_group_id,
        report_template,
        scale_to_percent,
        trait_group_id,
        term_id: termId,
        has_subject_scores,
        has_subject_traits,
        type,
        assessment_configurations: gradingFormat?.id
          ? [
              {
                assessment_configurations,
              },
            ]
          : [],
      } as ReportGenerationConfigRequest;

      if (configId) {
        payload['visible_to_parents'] = visible_to_parents;
        await apiWrapper(() =>
          ResultGenerationConfigRestControllerService.updateConfigUsingPut({
            id: configId,
            request: payload,
          }),
        );
      } else {
        await apiWrapper(() =>
          ResultGenerationConfigRestControllerService.saveConfigUsingPost({
            request: payload,
          }),
        );
      }
      Notify('Configuration saved.', { status: 'success' });
      setPostLoading(false);
      callback();
      fetchConfigurations();
    } catch (error) {
      setPostLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    if (termId && level_id) {
      fetchConfigurations();
      fetchAssessment();
      fetchGradeFormat();
    }
  }, [fetch, termId, level_id, fetchConfigurations, fetchAssessment, fetchGradeFormat]);

  useEffect(() => {
    fetchAllReportTemplates();
  }, [fetchAllReportTemplates]);

  return {
    configurations,
    loading,
    gradingFormat,
    gradeFormatLoading,
    assessmentLoading,
    hasGradeFormat,
    hasAssessment,
    assessmentFormat: assessment,
    currentTerm,
    structuredAssessment,
    createConfiguration,
    postLoading,
    refetchConfigurations,
    deleteLoading,
    deleteConfiguration,
    templateLoading,
    templates,
  };
};

export default useTemplateConfiguration;
