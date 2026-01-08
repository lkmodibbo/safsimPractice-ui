import { Box, Button, Loader, Select, SideSheet, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { AssignMadrasaExaminersRequest, ClassLevelDto } from 'generated';
import { useAllStaffGet } from 'pages/lesson-plan/hooks/useLessonPlan.service';
import { useCallback, useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import useExaminer from '../hooks/useExaminer';

const AssignExaminerCard = ({
  level,
  staffList,
}: {
  level: ClassLevelDto;
  staffList: SelectOptionType[];
}) => {
  const [isAssigning, setIsAssign] = useState(false);

  const [selectedStaff, setSelectedStaff] = useState<SelectOptionType[]>([]);
  const { loadingSave, fetchExaminer, postExaminer } = useExaminer();

  const onFetchExaminer = useCallback(async () => {
    if (level?.id) {
      const { success, response } = await fetchExaminer({ classLevelId: level?.id });
      if (success && response) {
        setSelectedStaff(() => [
          ...response?.map((item) => ({
            value: item?.id,
            label: nameOrder({ data: item }),
            extra: item,
          })),
        ]);
      }
    }
  }, [fetchExaminer, level?.id]);

  const handleStaffSearch = (value: SelectOptionType[]) => {
    if (Array.isArray(value)) {
      setSelectedStaff(value);
    }

    if (value === null) {
      setSelectedStaff([]);
    }
  };

  useEffect(() => {
    onFetchExaminer();
  }, [onFetchExaminer]);

  const onSubmit = async () => {
    const payload: AssignMadrasaExaminersRequest = {
      class_level_id: level?.id as string,
      examiner_ids: selectedStaff?.map((item) => item?.value),
    };
    const { success } = await postExaminer(payload);
    if (success) {
      onFetchExaminer();
    }
  };

  return (
    <Box
      pad="10px"
      margin="0 0 5px 0"
      style={{
        border: `0.5px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: Theme.SecondaryRadius,
        background: isAssigning ? '#FAFAFA66' : 'unset',
      }}
    >
      <Box pad="10px 0" display="flex" style={{ alignItems: 'center' }}>
        <Text bold>{level?.name}</Text>
        {isAssigning ? null : (
          <Button
            fontColor={Theme.PrimaryFontColor}
            color={'#fff'}
            style={{ border: `0.5px solid ${Theme.PrimaryFontColor}`, marginLeft: 'auto' }}
            onClick={() => setIsAssign(true)}
          >
            {' '}
            <i className="saf-add" /> Assign Officer
          </Button>
        )}
      </Box>

      {isAssigning ? (
        <Box pad="10px 0" display="flex" style={{ gap: '8px', alignItems: 'center' }}>
          <Select
            isMulti={true}
            placeholder="Select staff ..."
            value={selectedStaff}
            options={staffList}
            onChange={(value) => handleStaffSearch(value)}
            style={{ width: '100%' }}
          />
          <Button progress={loadingSave} onClick={() => onSubmit()}>
            Save
          </Button>
          <Button
            color={Theme.PrimaryRed}
            fontColor={Theme.PrimaryRed}
            pale
            onClick={() => setIsAssign(false)}
          >
            &times;
          </Button>
        </Box>
      ) : (
        <Box display="flex" style={{ flexWrap: 'wrap', gap: '5px' }}>
          {selectedStaff?.map((item, index) => (
            <span key={index}>
              {index !== 0 && ', '}
              <Text>{item?.label}</Text>
            </span>
          ))}
        </Box>
      )}
    </Box>
  );
};

const AssignExaminer = ({ open, onClose }) => {
  const { loadingClassLevels, classLevels } = useClassLevelsFetch();

  const { loadingStaff, staffContent } = useAllStaffGet({ paginated: false });
  const modiStaff = staffContent?.map((item) => ({
    value: item?.id,
    label: nameOrder({ data: item }),
    extra: item,
  }));

  return (
    <SideSheet open={open} onClose={onClose} width="700px" style={{ position: 'relative' }}>
      <Box pad="24px">
        <Text block bold size={Theme.H6} style={{ fontSize: '700' }}>
          Assign Examiner
        </Text>
        <Spacer space={40} />

        {loadingClassLevels ? (
          <Box display="flex">
            {' '}
            <Loader style={{ margin: 'auto' }} />{' '}
          </Box>
        ) : (
          <Box style={{ overflowY: 'scroll', maxHeight: 'calc(100vh - 128px)' }}>
            {classLevels?.map((level, levelIndex) => {
              return <AssignExaminerCard key={levelIndex} level={level} staffList={modiStaff} />;
            })}
          </Box>
        )}
      </Box>
    </SideSheet>
  );
};

export default AssignExaminer;
