import { Box, Button, EmptyState, Grid, Notify } from '@flexisaf/flexibull2';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import httpClient from 'utils/http-client';
import RatingItem from '../modal/components/sub-component/ratingItem';

const Ratings = ({ ratingsSettings, levels, term_id }) => {
  const settings = useMemo(
    () =>
      ratingsSettings.map((item, index) => ({
        ...item,
        order: index,
      })),
    [ratingsSettings],
  );
  const [ratings, setRatings] = useState(settings);

  const [classLevelList, setClassLevelList] = useState({ ratingsSettings: levels });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setRatings(settings);
  }, [ratingsSettings, settings]);

  useEffect(() => {
    const arr: any = [];
    ratings.map((item) => {
      item.class_levels.map((x) => {
        arr.push(x);
      });
    });
    const newList = levels.filter(
      ({ value: id1 }) =>
        !arr.some(({ class_level_id }) => class_level_id && class_level_id === id1),
    );
    setClassLevelList({ ratingsSettings: newList });
  }, [levels, ratings]);

  const editFormat = useCallback(
    (item) => {
      const arr = ratings.filter(({ trait_rating }) => trait_rating.id !== item.trait_rating.id);
      setRatings([...arr, item]);
    },
    [ratings],
  );

  const save = () => {
    setLoading(true);
    const ratingsArr: any = [];
    ratings.map((format) => {
      format.class_levels.map((item) => {
        ratingsArr.push({
          term_id,
          trait_rating_id: format.trait_rating.id,
          class_level_id: item.class_level_id,
        });
      });
    });
    const ratingsFormats = ratingsArr;
    httpClient
      .post(`/trait-configuration/class-level-trait-ratings/${term_id}`, ratingsFormats)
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
      {ratings.length ? (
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
            {ratings
              .sort((a, b) => a.order - b.order)
              .map((item) => (
                <RatingItem
                  key={item.trait_rating.id}
                  item={item}
                  // @ts-ignore
                  classLevelList={classLevelList}
                  setClassLevelList={setClassLevelList}
                  editFormat={editFormat}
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

export default Ratings;
