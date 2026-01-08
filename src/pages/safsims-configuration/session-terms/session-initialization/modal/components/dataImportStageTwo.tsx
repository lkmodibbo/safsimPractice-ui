import { Box } from '@flexisaf/flexibull2';
import { useEffect } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { useTermContext } from './hooks/termContext';
import useDataImport from './hooks/useDataImport';
import { IDataImportStageProps } from './interfaces';
import DataImportStatusItem from './sub-component/dataImportStatusItem';
import TermModalButtons from './termModalButtons';

const DATA_TO_IMPORT_FROM = [
  'Subject Assessment Configurations',
  'Attendance Configs',
  'Timetable',
  'Result Configs',
];

const DataImportStageTwo = ({
  stageName,
  iconName,
  contentHeader,
  permission,
}: IDataImportStageProps) => {
  const { dateRangeSettings } = useTermContext();
  const { termDataImportStageTwo, importLoading } = useDataImport({ newTerm: dateRangeSettings });

  useEffect(() => {
    termDataImportStageTwo();
  }, [termDataImportStageTwo]);

  const width = useBreakpointValue({ base: '100%', md: '100%' });

  return (
    <Box
      stageName={stageName}
      iconName={iconName}
      contentHeader={contentHeader}
      permission={permission}
      pad="30px 0 10px 0"
      width={width}
      margin="auto"
    >
      <Box>
        {DATA_TO_IMPORT_FROM.map((item) => (
          <DataImportStatusItem title={item} loading={importLoading} />
        ))}
      </Box>

      <TermModalButtons save={() => {}} isDisabled={importLoading} />
    </Box>
  );
};

export default DataImportStageTwo;
