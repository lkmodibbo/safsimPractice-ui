import { Box, EmptyState } from '@flexisaf/flexibull2';
import { Notify } from '@flexisaf/flexibull2/build/notify';
import { useCallback, useEffect, useState } from 'react';
import httpClient from 'utils/http-client';
import ClassLevelSettingsItems from './components/classLevelSettingsItem';
import useClassAssign from './hooks/useClassAssign';

const AssignClasses = (props) => {
  const { classSettings, arms, term_id } = props;
  const [levels, setLevels] = useState(classSettings);
  const [loading, setLoading] = useState(false);
  const { loading: classAssignLoading, handleClassAssign } = useClassAssign({
    term_id,
  });
  useEffect(() => {
    setLevels(classSettings);
  }, [classSettings]);

  const editLevel = useCallback(
    (item) => {
      const arr = levels.filter(({ id }) => id !== item.id);
      setLevels([...arr, item]);
    },
    [levels],
  );

  const save = () => {
    setLoading(true);
    const editLevels = levels.map((item) => ({
      arm_ids: item?.arms?.map((arm) => arm.id),
      class_level_id: item.id,
      term_id,
    }));
    httpClient
      .post(`/class-information/term`, editLevels)
      .then((res) => {
        const ref = res.data;
        setLoading(false);
        Notify('Your changes have been saved.');
      })
      .catch((e) => {
        setLoading(false);
        Notify(e.message, { status: 'error' });
      });
  };

  return (
    <Box>
      {levels.length ? (
        <>
          <Box display="flex" style={{ justifyContent: 'flex-end' }} margin="0px 0 20px"></Box>
          {levels
            .sort((a, b) => a.class_order - b.class_order)
            .map((item, index) => (
              <ClassLevelSettingsItems
                key={item.id}
                arms={arms}
                editLevel={editLevel}
                level={item}
                isDisabled={classAssignLoading}
                handleClassAssign={handleClassAssign}
              />
            ))}
        </>
      ) : (
        <EmptyState type="documents" title="There are currently no records." />
      )}
    </Box>
  );
};

export default AssignClasses;
