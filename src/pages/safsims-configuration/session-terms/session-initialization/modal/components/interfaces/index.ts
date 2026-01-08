import React, { ReactElement, ReactNode } from 'react';
import { IAllExistingTerm } from '../../..';

export interface IDataImportStageProps {
  stageName: string;
  iconName: string;
  contentHeader?: string | ReactNode | ReactElement;
  permission?: boolean;
}

export interface IAssessmentSetting {
  assessment_format: {
    assessment_format_name: string;
    id: string;
    class_levels: any[];
  };
  assessments_and_breakdowns: {
    assessment: {
      assessment_format: {
        assessment_format_name: string;
        id: string;
        class_levels: any[];
      };
      assessment_name: string;
      assessment_order: number;
      assessment_type: string;
      id: string;
      percentage: number;
    };
    breakdowns: {
      assessment_breakdown_name: string;
      assessment_id: string;
      assessment_order: number;
      id: string;
      percentage: number;
    }[];
  }[];
}

export interface IClassSetting {
  active_status: string;
  arms: any;
  assessments: any;
  class_order: number;
  date_created: Date;
  deleted: boolean;
  early_years: boolean;
  id: string;
  last_modified?: Date | null;
  name: string;
  short_name: string;
  score_entry_timeframes: any;
}

export interface ITrait {
  id: string;
  trait_name: string;
  trait_group: {
    id: string;
    group_name: string;
  };
}

export interface ITraitDefinition {
  definition: string;
  id: string;
  td_order: number;
  trait: ITrait;
}

export interface ITraitAndDefinition {
  trait: ITrait;
  trait_definitions: ITraitDefinition[];
}
export interface IEarlyYearsSetting {
  class_levels: any;
  trait_group: {
    id: string;
    group_name: string;
  };
  traits_and_definitions: ITraitAndDefinition[];
}

export interface IGrade {
  color: string;
  end_range: number;
  id: string;
  letter_grade: string;
  principal_auto_comment: string;
  remark: string;
  start_range: number;
  teacher_auto_comment: string;
}

export interface IlevelProps {
  class_level_id: string;
  early_years: boolean;
  label: string;
  short_name: string;
  value: string;
}

export interface IGradeSetting {
  class_levels: IlevelProps[];
  id: string;
  group_name: string;
  grades: IGrade[];
}

export interface IRatingsSetting {
  class_levels: any[];
  trait_rating: {
    id: string;
    rating_name: string;
  };
  trait_rating_definitions: {
    id: string;
    comment: string;
    rating: string;
    rating_order: number;
    trait_rating: {
      id: string;
      rating_name: string;
    };
  }[];
}

export interface ISkillGroupSetting {
  class_levels: any[];
  id: string;
  group_name: string;
  skills: {
    id: string;
    skill_group: any;
    skill_name: string;
  }[];
}

export interface ISkillRatingsSetting {
  id: string;
  class_levels: any[];
  rating_name: string;
  skill_rating_definitions: {
    id: string;
    color: string;
    rating: string;
    rating_order: number;
    remark: string;
    skill_rating: {
      id: string;
      rating_name: string;
    };
  }[];
}

export interface ILoadingStatus {
  success: boolean;
  loading: boolean;
  settings?: {
    error: string;
    success: string | boolean;
  };
}

interface IAllLevels {
  class_level_id: string;
  short_name: string;
  value: string;
  label: string;
  early_years: boolean;
}

export interface IClassLevelList {
  gradeSettings: IAllLevels[];
  assessmentSettings: IAllLevels[];
  earlyYearsSettings: IAllLevels[];
  ratingsSettings: IAllLevels[];
  skillGroupSettings: IAllLevels[];
  skillRatingsSettings: IAllLevels[];
}

export interface ITermContext {
  activeStage: number;
  activeState: string;
  isLastStage: boolean;
  isCurrentTermDataImport: boolean;
  setActiveState: React.Dispatch<React.SetStateAction<string>>;
  showBackButton: boolean;
  showNextButton: boolean;
  showNextStageButton: boolean;
  showSetCurrentTerm: boolean;
  goToNextStage: () => void;
  goToNext: () => void;
  goBack: () => void;
  onLastStage: () => void;
  status: {
    loading: boolean;
  };
  startTermInitialization: (data?: any, payload?: any) => void;
  resetContext: () => void;
  setAsCurrent: () => void;
  currentTermLoading: boolean;
  retry: boolean;
  importPreviousSettings: () => void;
  previousSettingsLoading: boolean;
  selectedModules: string[];
  setDateRangeSettings: React.Dispatch<React.SetStateAction<IAllExistingTerm>>;
  dateRangeSettings: IAllExistingTerm;
}
