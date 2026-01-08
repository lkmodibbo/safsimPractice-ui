import { Box, Button, EmptyState, Grid, Notify } from '@flexisaf/flexibull2';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import httpClient from 'utils/http-client';
import { ISkillRatingsSetting } from '../modal/components/interfaces';
import SkillRatingItem from '../modal/components/sub-component/skillRating';

interface IProps {
  skillRatingsSettings: ISkillRatingsSetting[];
  levels: any;
  term_id?: string;
}

const SkillRatings = ({ skillRatingsSettings, levels, term_id }: IProps) => {
  const settings = useMemo(
    () =>
      skillRatingsSettings?.map((item, index) => ({
        ...item,
        order: index,
      })),
    [skillRatingsSettings],
  );
  const [skillRatingsList, setSkillRatingsList] = useState(settings || []);
  const [classLevelList, setClassLevelList] = useState({ skillRatingsSettings: levels });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSkillRatingsList(settings);
  }, [settings]);

  useEffect(() => {
    const arr: any = [];
    skillRatingsSettings.forEach((item) => {
      item.class_levels.forEach((x) => {
        arr.push(x);
      });
    });
    const newList = levels.filter(
      ({ value: id1 }) =>
        !arr.some(({ class_level_id }) => class_level_id && class_level_id === id1),
    );
    setClassLevelList({ skillRatingsSettings: newList });
  }, [levels, skillRatingsSettings]);

  const editSkillRatings = useCallback(
    (item) => {
      const arr = skillRatingsList.filter(({ id }) => id !== item.id);
      setSkillRatingsList([...arr, item]);
    },
    [skillRatingsList],
  );

  const save = () => {
    setLoading(true);
    const skillGroupArr: any = [];
    skillRatingsList.map((format) => {
      format.class_levels.map((item) => {
        skillGroupArr.push({
          skill_rating_id: format?.id,
          term_id,
          class_level_id: item?.class_level_id,
        });
      });
    });
    httpClient
      .post(`/cognitive-skill-config/class-level-skill-ratings/${term_id}`, skillGroupArr)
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
      {skillRatingsList?.length ? (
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
            {skillRatingsList
              .sort((a, b) => a.order - b.order)
              .map((item, index) => (
                <SkillRatingItem
                  key={index}
                  item={item}
                  // @ts-ignore
                  classLevelList={classLevelList}
                  setClassLevelList={setClassLevelList}
                  editFormat={editSkillRatings}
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

export default SkillRatings;
