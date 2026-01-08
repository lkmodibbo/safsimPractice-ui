import useClassLevelsWithArmsFetch from 'general-hooks/useClassLevelsWithArmsFetch';
import { ClassLevelDto } from 'generated';
import useInvoiceTemplatesFetch from 'pages/safsims-configuration/tabs/fees-tabs/invoice-templete/hooks/useInvoiceTemplatesFetch';
import { MonthType } from 'utils/types';

interface IProps {
  termId: string;
  month?: MonthType;
  year?: number;
}

export type LevelConfigType = ClassLevelDto & {
  hasInvoice: boolean;
};

const useInvoiceSettingsTrack = ({ termId, month, year }: IProps) => {
  const { classLevelsWithArms, loadingClassLevels } = useClassLevelsWithArmsFetch({ termId });
  const { invoiceTemplates, loading } = useInvoiceTemplatesFetch({ termId, month, year });
  const levelsWithArms: LevelConfigType[] = classLevelsWithArms
    .filter((level) => level.arms?.length)
    .map((level) => ({
      ...level,
      hasInvoice: !!invoiceTemplates.find(
        (template) => template.class_level?.class_level_id === level.id,
      ),
    }));
  const totalLevels = levelsWithArms.length;
  const configured = levelsWithArms.filter((level) => level.hasInvoice).length;
  const percentageConfigured = (configured / totalLevels) * 100;
  const isComplete = percentageConfigured === 100;
  return {
    levelConfigurations: levelsWithArms,
    configured,
    totalLevels,
    percentageConfigured,
    loadingSettings: loadingClassLevels || loading,
    isComplete,
  };
};

export default useInvoiceSettingsTrack;
