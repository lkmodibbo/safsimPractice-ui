import { Box, Button, EmptyState, Grid, Notify } from '@flexisaf/flexibull2';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import httpClient from 'utils/http-client';
import EarlyYearsItem from '../modal/components/sub-component/earlyYearsItem';

const EarlyYearsTraits = ({ earlyYearsSettings, term_id, levels }) => {
  const settings = useMemo(
    () =>
      earlyYearsSettings.map((item, index) => ({
        ...item,
        order: index,
      })),
    [earlyYearsSettings],
  );
  const [earlyYears, setEarlyYears] = useState(settings);
  const [classLevelList, setClassLevelList] = useState({
    earlyYearsSettings: levels,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEarlyYears(settings);
  }, [earlyYearsSettings, settings]);

  useEffect(() => {
    const arr: any = [];
    earlyYearsSettings.map((item) => {
      item.class_levels.map((x) => {
        arr.push(x);
      });
    });
  }, [levels, earlyYearsSettings]);

  const editFormat = useCallback(
    (item) => {
      const arr = earlyYears.filter(({ trait_group }) => trait_group.id !== item.trait_group.id);
      setEarlyYears([...arr, item]);
    },
    [earlyYears],
  );

  const save = () => {
    setLoading(true);
    const traitArr: any = [];
    earlyYears.map((format) => {
      format.class_levels.map((item) => {
        traitArr.push({
          term_id,
          trait_group_id: format.trait_group.id,
          class_level_id: item.class_level_id,
        });
      });
    });
    httpClient
      .post(`/trait-configuration/class-level-traits/${term_id}`, traitArr)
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
      {earlyYears.length ? (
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
            {earlyYears
              .sort((a, b) => a.order - b.order)
              .map((item) => (
                <EarlyYearsItem
                  key={item.trait_group.id}
                  item={item}
                  editFormat={editFormat}
                  // @ts-ignore
                  classLevelList={classLevelList}
                  setClassLevelList={setClassLevelList}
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

export default EarlyYearsTraits;
