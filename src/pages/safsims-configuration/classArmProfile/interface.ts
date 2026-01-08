import { ClassInformationDto, ClassMemberDto } from 'generated';
import { FIX_ANY } from 'utils/types';
import { IAllExistingTerm } from '../session-terms/session-initialization';
import {
  IClassSetting,
  IRatingsSetting,
  ITraitAndDefinition,
  ITraitDefinition,
} from '../session-terms/session-initialization/modal/components/interfaces';

type active_status = 'ACTIVE' | 'INACTIVE';

export interface IClassArm {
  id: string;
  active_status: active_status;
  assigned: boolean;
  date_created: Date;
  deleted: boolean;
  name: string;
}

export interface IFormTeacher {
  full_name: string;
  id: string;
  profile_url: string;
  staff_id: string;
}

export interface IClassInfo {
  arm: IClassArm;
  assistant_form_teacher: IFormTeacher;
  class_level: IClassSetting;
  main_form_teacher: IFormTeacher;
  term: IAllExistingTerm;
}

export interface ISessionInfo {
  id: string;
  name: string;
}

export interface ISubjectTeacher {
  full_name: string;
  id: string;
  profile_url: string;
  staff_id: string;
  subject_id: string;
  subject_code: string;
  subject_name: string;
  class_information: IClassInfo;
}

export interface ISubject {
  abbreviation: string;
  class_levels: any;
  id: string;
  short_name: string;
  subject_alias: string;
  subject_code: string;
  subject_name: string;
  subject_order: number;
  tags: string;
  units: number;
  subject_teachers: ISubjectTeacher[];
}

export interface ICountry {
  country_code: string;
  iso3: string;
  name: string;
}
export interface IState {
  state_id: string;
  state_name: string;
  country: ICountry;
}

export interface ILga {
  lga_pk: {
    lga_id: string;
    state_id: string;
  };
  lga_name: string;
  state: IState;
}

export interface IStaffDto {
  id: string;
  staff_id: string;
  staff_ums_id: string;
  first_name: string;
  surname: string;
  other_names: string;
  gender: string;
  email: string;
  phone: string;
  dob: string;
  profile_pic: string;
  marital_status: string;
  country: ICountry;
  state: IState | null;
  lga: ILga | null;
  home_address: string;
  staff_type: string;
  nok_first_name?: string | null;
  nok_surname: string | null;
  nok_other_names: string | null;
  nok_relationship: string | null;
  nok_email: string | null;
  nok_phone: string | null;
  nok_address: string | null;
  active_status: string;
  deleted: boolean;
  date_created: Date;
  last_modified: Date | null;
}

export interface IStudentDto {
  country: ICountry;
  class_level_id?: string | null;
  class_level_name?: string | null;
  dob: string;
  email: string;
  first_name: string;
  gender: string;
  height?: string | null;
  home_address: string;
  lga: ILga;
  other_names: string | null;
  phone: string;
  state: IState;
  student_id: string;
  surname: string;
  weight?: string | null;
  profile_pic?: string;
  image?: string;
  id: string;
  active_status?: active_status;
  arm_name?: string | null;
  date_created?: string;
  deleted?: boolean;
  last_modified?: string | null;
  parents?: any;
}

export type IClassMember = ClassMemberDto;

export interface IAppModule {
  modules: { name: string; description: string; selected: boolean }[];
}

export interface IClassArmProfileProps {
  getAllStudents: (data: any) => void;
  fetchAllTerms: () => void;
  classInfo: ClassInformationDto;
  deleteArmModal: boolean;
  handleDeleteArmModal: (data: any) => void;
  resetModal: () => void;
  buttonLoading: boolean;
  deleteArm: (classLevelId: string, termId: string, sessionId: string, armId: string) => void;
  handleArmData: (data: any) => void;
  handleCreateModal: (data: any) => void;
  modal: boolean;
  editArmEffect: (data: any) => void;
  editArm: boolean;
  fetchTerm: () => void;
  getSessions: () => void;
  sessionsInfo: ISessionInfo[];
  termInfo: IAllExistingTerm[];
  classLevelsList: IClassSetting[];
  fetchClassLevel: () => void;
  path: string;
  dataLoading: boolean;
  getLevelSubjects: (data: any) => void;
  levelSubjects: ISubject[];
  classLevelTraits: ITraitAndDefinition[];
  classLevelTraitsRating: Omit<IRatingsSetting, 'class_levels'>[];
  classMembers: IClassMember[];
  gettingAssessment: boolean;
  currentStudentAssessment: any;
  fetchClassInformationByArmID: (data: any, path: string) => void;
  getStudentTraitAssessment: (data: any) => void;
  saveStudentTraitAssessment: (data: any) => void;
  getClassLevelTraits: (data: any) => void;
  traits: ITraitDefinition[];
  studentTrait: any;
  studentComments: any;
  getStudentComments: (data: any) => void;
  addStudentComment: (data: any) => void;
  currentUser: FIX_ANY;
  getApproveResults: (data: any) => void;
  approveResults: (data: any) => void;
  approveResultLoading: boolean;
  submitApprovalResults: (data: any) => void;
  fetchLevelsAssessmentsStart: (data: any) => void;
  studentResults: FIX_ANY;
  getStudentResults: (data: any) => void;
  classesView: boolean;
  formTeacherClasses: ClassInformationDto[];
  supervisorClasses: any[];
  subjectTeacherClasses: ISubjectTeacher[];
  assignSubjectTeacher: boolean;
  subjectView: boolean;
  traitsView: boolean;
  resultsView: boolean;
  skillsView: boolean;
  headTeacher: boolean;
  isSuperAdmin: boolean;
  resultsApproval: boolean;
  assingFormTeacher: boolean;
  modules: IAppModule;
  noGradingFormat: boolean;
}

export interface IClassArmStudentsProps {
  refetchClassMembers: () => void;
  classMembers: ClassMemberDto[];
  classPopulation: number;
  handleAddStudentModal: (data: any) => void;
  studentsWithoutClass: IStudentDto[];
  classInfo: IClassInfo;
  studentModal: boolean;
  assignStudents: (data: any) => void;
  buttonLoading: boolean;
  removeStudentModal: boolean;
  removeStudent: (data: {
    id: string;
    classLevelId: string;
    armId: string;
    sessionId: string;
    termId: string;
  }) => void;
  handleRemoveStudentModal: (data: any) => void;
  loadingClassMembers: boolean;
  getClassMember: (classLevelId: string, armId: string, sessionId: string, termId: string) => void;
  isFetching: boolean;
  fetchStudentsWithoutClass: (data: any) => void;
  totalStudentsWithoutClass: number;
  levelSubjects: ISubject[];
  subjectProfileEdit: boolean;
  classesEdit: boolean;
  formTeacherClasses: IClassInfo[];
  subjectProfileView: boolean;
  setTransferModal: (data: any) => void;
  transferModal: boolean;
  listOfClassInformation: (IClassInfo & { frontendId?: string })[];
  transferStudentsAnotherArm: (data: any, callback: any) => void;
  transferLoading: boolean;
  handleStudentProfileData: (data: any) => void;
  studentSubjectModal: boolean;
  handleStudentSubjectModal: (data: any) => void;
  loading: boolean;
  downloading: boolean;
  downloadXLSXTemplete: () => void;
  bulkStudentUpload: (
    filename: any,
    data: any,
    classLevelId: string,
    armId: string,
    termId: string,
  ) => void;
  currentTerm: string;
  handleBulkStudentModal: (data: any) => void;
  bulkModal: boolean;
  academics: string;
}
