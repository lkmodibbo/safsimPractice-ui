type SubjectClassLevelType = {
  class_level_id: string;
  name: string;
  short_name: string;
};

export type SubjectType = {
  abbreviation: string;
  class_levels: SubjectClassLevelType[] | string;
  id: string;
  short_name: string;
  subject_alias?: string;
  subject_code?: string;
  subject_name: string;
  subject_order?: number;
  subject_teachers?: [] | null;
  tags: string | string[] | null;
  units: number | null;
  alias?: string;
};
export interface SubjectIProps {
  handleModal: (val1: boolean, val2?: boolean) => void;
  modal: boolean;
  editing: boolean;
  createSubject: (val: Record<string, any>) => void;
  editSubject: (val: Record<string, any>) => void;
  buttonLoading: boolean;
  total?: any;
  deleteSubject: (id: string) => void;
  deleteModal: boolean;
  handleDeleteModal: (val: boolean) => void;
}
