import { Box, Button, EmptyState, Grid, Notify } from '@flexisaf/flexibull2';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import httpClient from 'utils/http-client';
import AssessmentFormatItem from '../modal/components/sub-component/assessmentFormatItem';

const AssessmentFormat = ({ assessmentSettings, levels, term_id }) => {
  const dispatch = useDispatch();
  const history = useNavigate();

  const settings = useMemo(
    () =>
      assessmentSettings.map((item, index) => ({
        ...item,
        order: index,
      })),
    [assessmentSettings],
  );
  const [assessmentFormatList, setAssessmentFormatList] = useState(settings);

  const [classLevelList, setClassLevelList] = useState({
    assessmentSettings: levels,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAssessmentFormatList(settings);
  }, [settings]);

  useEffect(() => {
    const arr: any = [];
    assessmentSettings.map((item) => {
      item.assessment_format.class_levels.map((x) => {
        arr.push(x);
      });
    });
    const newList = levels.filter(
      ({ value: id1 }) =>
        !arr.some(({ class_level_id }) => class_level_id && class_level_id === id1),
    );
    setClassLevelList({ assessmentSettings: newList });
  }, [levels, assessmentSettings]);

  const editAssessmentFormat = useCallback(
    (item) => {
      const arr = assessmentFormatList.filter(
        ({ assessment_format }) => assessment_format.id !== item.assessment_format.id,
      );
      setAssessmentFormatList([...arr, item]);
    },
    [assessmentFormatList],
  );

  const save = () => {
    setLoading(true);
    const assessmentArr: any = [];
    assessmentFormatList.map((format) => {
      format.assessment_format.class_levels.map((item) => {
        assessmentArr.push({
          assessment_format_id: format.assessment_format.id,
          term_id,
          class_level_id: item.class_level_id,
        });
      });
    });
    httpClient
      .post(`/assessment-config/class-levels/${term_id}`, assessmentArr)
      .then((res) => {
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
      {assessmentFormatList.length ? (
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
            {assessmentFormatList
              .sort((a, b) => a.order - b.order)
              .map((item, index) => (
                <AssessmentFormatItem
                  key={index}
                  // @ts-ignore
                  classLevelList={classLevelList}
                  setClassLevelList={setClassLevelList}
                  format={item}
                  editAssessmentFormat={editAssessmentFormat}
                />
              ))}
          </Grid>
        </>
      ) : (
        <EmptyState type="documents" title="There are currently no records." />
      )}
    </Box>
  );
};

export default AssessmentFormat;
