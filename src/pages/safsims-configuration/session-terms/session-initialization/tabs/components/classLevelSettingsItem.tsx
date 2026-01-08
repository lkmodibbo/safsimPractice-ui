import { Box, Checkbox, Switch, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AssignStatus } from '../hooks/useClassAssign';

const ClassLevelSettingsItems = ({ level, editLevel, arms, handleClassAssign, isDisabled }) => {
  const [levelItem, setLevelItem] = useState(level);

  const handleCheck = useCallback(
    (e, arm) => {
      e.stopPropagation();
      if (e.target.checked) {
        const callback = () => setLevelItem((prev) => ({ ...prev, arms: [...prev.arms, arm] }));
        handleClassAssign(levelItem?.id, arm.id, AssignStatus.ACTIVE, callback);
      } else {
        const editArms = levelItem.arms.filter((item) => item.id !== arm.id);
        const callback = () => setLevelItem((prev) => ({ ...prev, arms: editArms }));
        handleClassAssign(levelItem?.id, arm.id, AssignStatus.INACTIVE, callback);
      }
    },
    [levelItem, handleClassAssign],
  );

  const handleSwitch = useCallback(
    (e, arm) => {
      e.stopPropagation();
      const _level = { ...level };
      if (e.target.checked) {
        _level?.arms.push(arm);
        const callback = () => setLevelItem(_level);
        handleClassAssign(level?.id, arm.id, AssignStatus.ACTIVE, callback);
      } else {
        const newArm = _level.arms.filter((elem) => elem.name !== arm.name);
        const callback = () => setLevelItem((prev) => ({ ...prev, arms: newArm }));
        handleClassAssign(level?.id, arm.id, AssignStatus.INACTIVE, callback);
      }
    },
    [level, handleClassAssign],
  );

  const classArms = useMemo(() => arms?.filter((arm) => arm.name !== '.'), [arms]);

  const noArm = useMemo(() => arms?.find((arm) => arm.name === '.'), [arms]);

  useEffect(() => {
    editLevel(levelItem);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelItem]);

  return (
    <div className="class-block">
      <Box
        pad="20px"
        background={lighten(0.29, Theme.PrimaryGrey)}
        style={{
          borderTop: `1px solid ${lighten(0.2, Theme.PrimaryGrey)}`,
          borderBottom: `1px solid ${lighten(0.2, Theme.PrimaryGrey)}`,
        }}
      >
        <Text bold color={Theme.PrimaryFontColor} style={{ marginRight: '30px' }}>
          {' '}
          {levelItem.short_name}{' '}
        </Text>
        <Text color={Theme.PrimaryGrey}> {levelItem.name} </Text>
      </Box>
      <Box pad="20px" display="flex" style={{ flexWrap: 'wrap' }}>
        {noArm ? (
          <Switch
            label="No arm"
            checked={levelItem.arms?.length === 1 && !!levelItem.arms?.find((x) => x.name === '.')}
            onChange={(e) => handleSwitch(e, noArm)}
            elevate="high"
            height={32}
            color={Theme.PrimaryColor}
            disabled={levelItem.arms?.length > 0 && levelItem.arms?.find((x) => x.name !== '.')}
          />
        ) : null}
        {classArms
          ?.sort((a, b) => (a.name > b.name ? 1 : -1))
          .map((arm) => {
            const arr = levelItem.arms.map((x) => x.id);
            return (
              <Checkbox
                key={arm.id + levelItem.id}
                label={arm.name}
                size="20px"
                elevate="high"
                color={Theme.PrimaryGreen}
                checked={arr.includes(arm.id)}
                onClick={(e) => handleCheck(e, arm)}
                disabled={
                  isDisabled ||
                  (levelItem.arms?.length === 1 && levelItem.arms?.find((x) => x.name === '.'))
                }
                style={{ margin: '5px' }}
              />
            );
          })}
      </Box>
    </div>
  );
};

export default ClassLevelSettingsItems;
