import { Box, Button, Grid, Select } from '@flexisaf/flexibull2';
import useSubjectsByClassLevelsFetch from 'general-hooks/useSubjectsByClassLevelFetch';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { select_school_admin, select_super_admin } from 'redux/privileges/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { getUrlParam } from 'utils/utils';
import { useProjectionConfig } from '../hooks/useProjectionConfig';
import { ProjectionSubject } from './projection-subject';
import SubjectProgressModal from './SubjectProgressModal';

const StudentSubjectProjection = () => {
  const padding = useBreakpointValue({ base: '20px 0', md: '0 5px' });
  const activeTab = getUrlParam('activeTab') || '';

  const urlLevel = getUrlParam('level') as string;
  const urlArm = getUrlParam('arm') as string;

  const superAdmin = useSelector(select_super_admin);
  const schoolAdmin = useSelector(select_school_admin);

  const [openSubjectProgressModal, setOpenSubjectProgressModal] = useState(false);

  // HANDLE SUBJECT LIST
  const currentUser = useSelector(selectCurrentUser);
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(null);
  const { loadingSubjects, subjects } = useSubjectsByClassLevelsFetch({
    classLevelId: urlLevel,
  });

  const modiSubjectList = useMemo(() => {
    const list = subjects?.filter(
      (item) =>
        item?.subject_teachers?.find(
          (st) => st?.id === currentUser?.id && st?.class_information?.arm?.id === urlArm,
        ) ||
        superAdmin ||
        schoolAdmin,
    );
    if (list[0]?.id) {
      setSelectedSubject({
        label: list[0]?.subject_name ?? '',
        value: list[0]?.id,
        extra: list[0],
      });
    }

    return list;
  }, [currentUser?.id, schoolAdmin, subjects, superAdmin, urlArm]);

  // ######   S T A R T  : P R O J E C T I O N    C O N F I G   L O G I C
  const {
    loadingFetch: loadingProjectionConfig,
    projectionConfig,
    fetchProjectionConfig,
  } = useProjectionConfig();

  const onFetchProjectionConfig = useCallback(() => {
    if (selectedSubject?.value && urlLevel) {
      fetchProjectionConfig({ subjectId: selectedSubject?.value, classLevelId: urlLevel });
    }
  }, [fetchProjectionConfig, selectedSubject?.value, urlLevel]);

  useEffect(() => {
    onFetchProjectionConfig();
  }, [onFetchProjectionConfig]);
  // ######   E N D  : P R O J E C T I O N    C O N F I G   L O G I C

  return (
    <Box pad={padding}>
      <Box pad="10px 0">
        <Grid default="repeat(4, 1fr)">
          <Select
            label="Subject"
            placeholder="Select subject..."
            loading={loadingSubjects}
            options={modiSubjectList?.map((item) => ({
              label: `${item?.subject_name} (${item?.subject_code})`,
              value: item?.id,
              extra: item,
            }))}
            value={selectedSubject}
            onChange={(value) => setSelectedSubject(value)}
          />
          <Box />
          <Box />
          <Box display="flex">
            <Button
              color="#000000"
              onClick={() => setOpenSubjectProgressModal(true)}
              style={{ margin: '0 0 0 auto' }}
            >
              View Report
            </Button>
          </Box>
        </Grid>
      </Box>

      {selectedSubject?.value ? (
        <Box>
          <ProjectionSubject subject={selectedSubject?.extra} projectionConfig={projectionConfig} />
        </Box>
      ) : null}
      <SubjectProgressModal
        open={openSubjectProgressModal}
        onClose={() => setOpenSubjectProgressModal(false)}
        selectedSubject={selectedSubject}
        projectionConfig={projectionConfig}
      />
    </Box>
  );
};

export default StudentSubjectProjection;
