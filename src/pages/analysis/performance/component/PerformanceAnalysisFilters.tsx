import { Box, Button, DropDown, Grid, Select, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassLevelDto } from 'generated';
import { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';

type PAnalysisProps = {
  currentView: string;
  filterOptions: {
    selectTermOptions: any;
    selectedTerm: SelectOptionType;
    sessionValue: SelectOptionType;
    classLevels: ClassLevelDto[];
    classLevel: { label?: string; value?: ClassLevelDto } | undefined;
  };
  setCurrentView: (view: string) => void;
  setClassLevel: (data: { label?: string; value?: ClassLevelDto } | undefined) => void;
  setSelectTermOptions: (data: any) => void;
  setSelectedTerm: (data: SelectOptionType) => void;
  setSessionValue: (data: SelectOptionType) => void;
  setTerm: (term: SelectOptionType) => void;
  groupedTermsBySessions: any;
  handleGradeAnalysisExcelDownload: () => void;
  gradeAnalysisLoading: boolean;
  handlePerformanceAnalysisExcelDownload: () => void;
  performanceAnalysisLoading: boolean;
};

const PerformanceAnalysisFilters: React.FC<PAnalysisProps> = ({
  currentView,
  filterOptions,
  setCurrentView,
  setClassLevel,
  setSelectTermOptions,
  setSelectedTerm,
  setSessionValue,
  setTerm,
  groupedTermsBySessions,
  handleGradeAnalysisExcelDownload,
  gradeAnalysisLoading,
  handlePerformanceAnalysisExcelDownload,
  performanceAnalysisLoading,
}) => {
  const { selectTermOptions, selectedTerm, sessionValue, classLevels, classLevel } = filterOptions;
  const showClassLevel = currentView === 'school' || currentView === 'subject';
  const [tagValue, setTagValue] = useState<string | undefined>(
    classLevel?.value?.short_name || undefined,
  );

  const [selectedOption, setSelectedOption] = useState(null);

  const compareOptions = [
    { label: 'Compare Previous Session', value: 'compare_session' },
    { label: 'Compare Trends', value: 'compare_trends' },
  ];

  const onCompareSessionTerm = () => {
    setClassLevel(undefined);
    handelClearCLassLevel();
    setCurrentView('compare');
  };

  const onCompareTrends = () => {
    setClassLevel(undefined);
    handelClearCLassLevel();
    setCurrentView('trends');
  };

  const handelClearCLassLevel = () => {
    if (currentView === 'subject') {
      setCurrentView('school');
      return false;
    } else {
      setTagValue(undefined);
      setCurrentView('school');
    }
    setClassLevel(undefined);
  };

  useEffect(() => {
    if (!classLevel && currentView === 'subject') {
      setCurrentView('school');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevel]);

  const handleSelect = (selected) => {
    setSelectedOption(selected);

    switch (selected?.value) {
      case 'compare_session':
        onCompareSessionTerm();
        break;
      case 'compare_trends':
        onCompareTrends();
        break;
      default:
        // Do nothing or reset view
        break;
    }
  };

  return (
    <>
      <Box
        pad="0 0 10px 0"
        margin="0 0 20px 0"
        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
      >
        <Grid
          default="minmax(auto, 150px) minmax(auto, 150px) minmax(auto, 150px) auto max-content max-content max-content"
          md="minmax(auto, 200px)  minmax(auto, 180px) auto max-content max-content max-content"
          sm="1fr"
          alignItems="end"
        >
          <Box>
            <Select
              label="Session"
              spaceTop
              value={sessionValue}
              spaceRight
              options={Object.keys(groupedTermsBySessions).map((item) => ({
                label: item,
                value: groupedTermsBySessions[item],
              }))}
              onChange={(e) => {
                setSessionValue(e);
                setSelectedTerm(null);
                setSelectTermOptions(e.value);
              }}
              style={{ width: '100%' }}
            />
          </Box>
          <Box>
            <Select
              label="Term"
              spaceTop
              value={selectedTerm}
              options={selectTermOptions.map((item) => ({
                label: `${item.school_term_definition?.term_definition?.description}`,
                value: item,
              }))}
              onChange={(e) => {
                setTerm(e);
                setSelectedTerm(e);
              }}
              style={{ width: '100%' }}
            />
          </Box>
          {showClassLevel ? (
            <Box>
              <Select
                isClearable
                label="Class Level"
                spaceTop
                value={classLevel || ''}
                options={classLevels
                  .filter((item) => item.active_status === 'ACTIVE')
                  .map((item) => ({
                    label: `${item.short_name}`,
                    value: item,
                  }))}
                onChange={(e) => {
                  setTagValue(e?.value?.short_name);
                  setClassLevel(e);
                }}
                style={{ width: '100%' }}
              />
            </Box>
          ) : (
            <Box />
          )}
          <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'end' }}>
            <Box style={{ display: 'flex', alignItems: 'center' }}>
              <Text bold>Compare: </Text>
              <Select
                isClearable
                naked={true}
                spaceRight
                value={selectedOption}
                options={compareOptions.map((item) => ({
                  label: `${item.label}`,
                  value: item.value,
                }))}
                onChange={handleSelect}
              />
            </Box>
            {!(currentView === 'compare' || currentView === 'trends') && (
              <Box pad="10px 10px 0" align="right">
                <DropDown
                  label={
                    <Button
                      color={Theme.PrimaryGrey}
                      fontColor={Theme.PrimaryFontColor}
                      pale
                      iconRight={<i className="flexibull-angle-down" />}
                      progress={gradeAnalysisLoading || performanceAnalysisLoading}
                      disabled={gradeAnalysisLoading || performanceAnalysisLoading}
                    >
                      Download
                    </Button>
                  }
                  menuAlign="bottom left"
                >
                  <li
                    style={{ cursor: 'pointer', textAlign: 'left' }}
                    onClick={() => handlePerformanceAnalysisExcelDownload()}
                    key="text"
                  >
                    <span className="saf-document" /> Performance Analysis
                  </li>
                  <li
                    style={{ cursor: 'pointer', textAlign: 'left' }}
                    onClick={() => handleGradeAnalysisExcelDownload()}
                    key="text"
                  >
                    <span className="saf-document" /> Grade Analysis
                  </li>
                </DropDown>
              </Box>
            )}
          </Box>
        </Grid>
        <Box
          style={{
            borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
            justifyContent: 'space-between',
          }}
          margin="20px 0 0"
          display="flex"
        >
          {tagValue && classLevel ? (
            <Box pad="10px 0 0 0" align="left">
              <Tag onClose={handelClearCLassLevel} round spaceRight>
                {tagValue}
              </Tag>
            </Box>
          ) : (
            <Box />
          )}
        </Box>
      </Box>
    </>
  );
};

export default PerformanceAnalysisFilters;
