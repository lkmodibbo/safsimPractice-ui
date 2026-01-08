import { Box, Checkbox, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useEffect, useMemo, useState } from 'react';
import { IClassSetting } from '../interfaces';

interface IProps {
  level: IClassSetting;
  editLevel: (item: any) => void;
  arms: any;
}

const ClassLevelItems = ({ level, editLevel, arms }: IProps) => {
  const classArms = useMemo(() => arms?.filter((arm) => arm.name !== '.'), [arms]);
  const noArm = useMemo(() => arms?.filter((arm) => arm.name === '.'), [arms]);
  const [levelItem, setLevelItem] = useState(
    noArm?.length === 1 ? { ...level, arms: classArms } : level,
  );

  const handleCheck = (e, arm) => {
    e.stopPropagation();
    if (e.target.checked) {
      setLevelItem((prev) => ({ ...prev, arms: [...prev.arms, arm] }));
    } else {
      const editArms = levelItem.arms.filter((item) => item.id !== arm.id);
      setLevelItem((prev) => ({ ...prev, arms: editArms }));
    }
  };

  const handleSwitch = (e) => {
    e.stopPropagation();
    if (e.target.checked) {
      setLevelItem((prev) => ({ ...prev, arms: noArm }));
    } else {
      setLevelItem((prev) => ({ ...prev, arms: classArms }));
    }
  };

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
        {noArm?.length === 1 ? (
          <Checkbox
            label=""
            checked={levelItem.arms?.length === 1 && !!levelItem.arms?.find((x) => x.name === '.')}
            onClick={(e) => handleSwitch(e)}
            elevate="high"
            size="20px"
            color={Theme.PrimaryGreen}
            disabled={levelItem.arms?.length > 0 && levelItem.arms?.find((x) => x.name !== '.')}
          />
        ) : null}
        {classArms
          ?.sort((a, b) => (a.name > b.name ? 1 : -1))
          .map((arm) => {
            const arr = levelItem.arms?.map((x) => x.id);
            return (
              <Checkbox
                key={arm.id + levelItem.id}
                label={arm.name === '.' ? 'No Arms' : arm.name}
                size="20px"
                elevate="high"
                color={Theme.PrimaryGreen}
                checked={arr.includes(arm.id)}
                onClick={(e) => handleCheck(e, arm)}
                disabled={
                  levelItem.arms?.length === 1 && levelItem.arms?.find((x) => x.name === '.')
                }
              />
            );
          })}
      </Box>
    </div>
  );
};

export default ClassLevelItems;
