import { Box, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import { TermDto } from 'generated';
import React from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import AssessmentCard from './components/AssessmentCard';
import BankCard from './components/BankCard';
import FeesCard from './components/FeesCard';
import GradeCard from './components/GradeCard';
import SkillsCard from './components/SkillsCard';

const Configurations = () => {
  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const currentTerm: TermDto | undefined = useSelector(selectCurrentTermDTO);

  const { classLevelsWithArms, loadingClassLevels } = useClassLevelsWithArmsFetch({
    termId: currentTerm?.term_id || '',
  });

  const activeLevels = classLevelsWithArms?.filter((level) => (level.arms || []).length > 0);
  const activeArms = classLevelsWithArms?.reduce<string[]>((t, a) => {
    a.arms?.forEach((arm) => {
      if (!t.includes(arm.id!)) t.push(arm.id!);
    });
    return t;
  }, []);

  const cardPadding = useBreakpointValue({ base: '10px 15px', md: '20px 36px' });

  return (
    <React.Fragment>
      <Grid default="1.5fr 1fr 1fr 1fr" sm="1fr">
        <Box
          margin="0 0 30px"
          background="#fff"
          pad={cardPadding}
          style={{
            border: `1px solid ${Theme.PrimaryBorderColor}`,
            borderRadius: Theme.SecondaryRadius,
          }}
        >
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Box>
              <Text block bold size={Theme.H6}>
                Session
              </Text>
              <Spacer space={10} />
              <Text color={Theme.PrimaryGrey}>
                The current ongoing session has been set and is active
              </Text>
            </Box>
          </Box>
          <Box>
            <Box
              pad="10px 0 30px"
              display="flex"
              style={{
                alignItems: 'center',
              }}
            >
              <Text
                color={Theme.PrimaryFontColor}
                title="session/term information"
                size={Theme.Paragraph}
              >
                <i className="saf-calendar-1" />
                <>
                  {currentTerm?.school_term_definition?.name} / {currentTerm?.session?.name}{' '}
                </>
              </Text>
            </Box>
          </Box>
        </Box>
        <Box
          margin="0 0 30px"
          background="#fff"
          pad={cardPadding}
          style={{
            border: `1px solid ${Theme.PrimaryBorderColor}`,
            borderRadius: Theme.SecondaryRadius,
          }}
        >
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Box>
              <Text block bold size={Theme.H6}>
                class Level
              </Text>
              <Spacer space={10} />
              <Text color={Theme.PrimaryGrey}>Total count of active class levels</Text>
            </Box>
          </Box>
          <Box>
            <Box
              margin="auto 0"
              pad="10px 0"
              display="flex"
              style={{
                alignItems: 'center',
              }}
            >
              <Text
                bold
                color={Theme.PrimaryFontColor}
                title="session/term information"
                size={Theme.H4}
              >
                <> {activeLevels?.length} </>
              </Text>
            </Box>
          </Box>
        </Box>
        <Box
          margin="0 0 30px"
          background="#fff"
          pad={cardPadding}
          style={{
            border: `1px solid ${Theme.PrimaryBorderColor}`,
            borderRadius: Theme.SecondaryRadius,
          }}
        >
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Box>
              <Text block bold size={Theme.H6}>
                class Arms
              </Text>
              <Spacer space={10} />
              <Text color={Theme.PrimaryGrey}>Total count of active class Arms</Text>
            </Box>
          </Box>
          <Box>
            <Box
              margin="auto 0"
              pad="10px 0"
              display="flex"
              style={{
                alignItems: 'center',
              }}
            >
              <Text
                bold
                color={Theme.PrimaryFontColor}
                title="session/term information"
                size={Theme.H4}
              >
                <> {activeArms?.length || 0} </>
              </Text>
            </Box>
          </Box>
        </Box>
      </Grid>
      <Grid default="1fr 1fr" gap="30px">
        <FeesCard termId={currentTerm?.term_id || ''} />
        <SkillsCard termId={currentTerm?.term_id || ''} activeLevels={activeLevels} />
        <GradeCard termId={currentTerm?.term_id || ''} activeLevels={activeLevels} />
        <AssessmentCard termId={currentTerm?.term_id || ''} activeLevels={activeLevels} />
      </Grid>

      <BankCard />
    </React.Fragment>
  );
};

export default Configurations;
