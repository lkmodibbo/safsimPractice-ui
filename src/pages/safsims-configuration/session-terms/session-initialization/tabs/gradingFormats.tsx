import { Box, Button, EmptyState, Grid, Notify } from '@flexisaf/flexibull2';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import httpClient from 'utils/http-client';
import GradeFormatItems from '../modal/components/sub-component/gradeFormatItems';

const Grade = styled(Box)`
  padding: 5px 0;
  display: flex;
  margin-bottom: 20px;
`;

const GradingFormats = ({ gradeSettings, levels, term_id }) => {
  const [gradeFormats, setGradeFormats] = useState(gradeSettings);
  const [classLevelList, setClassLevelList] = useState({
    gradeSettings: levels,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setGradeFormats(gradeSettings);
  }, [gradeSettings]);

  useEffect(() => {
    const arr: any = [];
    gradeSettings.map((item) => {
      item.class_levels.map((x) => {
        arr.push(x);
      });
    });
    const newList = levels.filter(
      ({ value: id1 }) =>
        !arr.some(({ class_level_id }) => class_level_id && class_level_id === id1),
    );
    setClassLevelList({ gradeSettings: newList });
  }, [levels, gradeSettings]);

  const editFormat = useCallback(
    (item) => {
      const arr = gradeFormats.filter(({ id }) => id !== item.id);
      setGradeFormats([...arr, item]);
    },
    [gradeFormats],
  );

  const save = () => {
    setLoading(true);
    const edit = gradeFormats?.map((format) => ({
      grading_format_id: format.id,
      term_id,
      class_level_ids: format.class_levels?.map((level) => level.class_level_id),
    }));
    httpClient
      .post(`/grading/class-levels`, edit)
      .then((res) => {
        setLoading(false);
        Notify('Your changes have been saved.');
      })
      .catch((e) => {
        setLoading(false);
        Notify(e.message, { status: 'error' });
      });
  };

  const history = useNavigate();

  const { currentTerm } = useCurrentTermGet();

  return (
    <Box>
      {gradeFormats.length ? (
        <>
          <Box
            margin="0 0 24px 0"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'right',
              gap: '10px',
            }}
          >
            <Button onClick={() => history(`/performance-config`)} plain>
              Create New Formats
            </Button>

            <Button onClick={() => save()} progress={loading}>
              Save Changes
            </Button>
          </Box>
          <Grid default="1fr 1fr 1fr 1fr" gap="30px">
            {gradeFormats
              .sort((a, b) => (a.group_name > b.group_name ? 1 : -1))
              .map((item, index) => {
                const levels = item.class_levels.map((item) => ({
                  ...item,
                  label: item.short_name,
                  value: item.class_level_id,
                }));
                return (
                  <GradeFormatItems
                    key={item.id}
                    gradeGroup={item}
                    // @ts-ignore
                    classLevelList={classLevelList}
                    setClassLevelList={setClassLevelList}
                    editFormat={editFormat}
                    levels={levels}
                  />
                );
              })}
          </Grid>
        </>
      ) : (
        <EmptyState type="documents" title="There are currently no records." />
      )}
    </Box>
  );
};

export default GradingFormats;
