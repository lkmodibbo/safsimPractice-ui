import { Box, Button, EmptyState, Grid, Notify } from '@flexisaf/flexibull2';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import httpClient from 'utils/http-client';
import SkillItem from '../modal/components/sub-component/skill';

const SkillGroups = ({ skillGroupSettings, levels, term_id }) => {
  const settings = useMemo(
    () =>
      skillGroupSettings?.map((item, index) => ({
        ...item,
        order: index,
      })),
    [skillGroupSettings],
  );
  const [skillGroupList, setSkillGroupList] = useState(settings || []);
  const [classLevelList, setClassLevelList] = useState({ skillGroupSettings: levels });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSkillGroupList(settings);
  }, [skillGroupSettings, settings]);

  useEffect(() => {
    const arr: any = [];
    skillGroupSettings.forEach((item) => {
      item.class_levels.forEach((x) => {
        arr.push(x);
      });
    });
  }, [levels, skillGroupSettings]);

  const editSkillGroup = useCallback(
    (item) => {
      const arr = skillGroupList.filter(({ id }) => id !== item.id);
      setSkillGroupList([...arr, item]);
    },
    [skillGroupList],
  );

  const save = () => {
    setLoading(true);
    const skillGroupArr: any = [];
    skillGroupList.map((format) => {
      format.class_levels.map((item) => {
        skillGroupArr.push({
          skill_group_id: format.id,
          term_id,
          class_level_id: item.class_level_id,
        });
      });
    });
    httpClient
      .post(`/cognitive-skill-config/class-level-skill-group/${term_id}`, skillGroupArr)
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

  return (
    <Box>
      {skillGroupList?.length ? (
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
            {skillGroupList
              .sort((a, b) => a.order - b.order)
              .map((item, index) => (
                <SkillItem
                  key={item.id}
                  item={item}
                  // @ts-ignore
                  classLevelList={classLevelList}
                  setClassLevelList={setClassLevelList}
                  editFormat={editSkillGroup}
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

export default SkillGroups;
