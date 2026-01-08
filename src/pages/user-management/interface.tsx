export interface UserProfileProps {
  handleToEdit: (data: any) => void;
  fetchStates: (data: any) => void;
  fetchLga: (data: any) => void;
  user: any;
  wizard: boolean;
  openWizard: (wizard: boolean) => void;
  resetEverything: () => void;
  documents: any[];
  fetchDocuments: (id: string, link: string) => void;
  downloadDocument: (document_name: string, data: any) => void;
  loading: boolean;
  manageProfileEdit: boolean;
  handleToEditAdmin: (editUser: any, staffBio: any, otherInfo: any) => void;
  resetEverythingAdmin: () => void;
  openAdminWizard: (wizard: boolean) => void;
  wizardAdmin: boolean;
  adminProfileView: boolean;
  handleDocumentModal: (documentModal: boolean) => void;
  documentModal: boolean;
  documentLoading: boolean;
  documentUpload: (staff_id: string, id: string, data: FormData, fromUser?: boolean) => void;
  deleteDocumentModal: boolean;
  handleDeleteModalDocument: (deleteDocumentModal: boolean) => void;
  staffLoading: boolean;
  activeUserType: string;
  userRoles: any[];
  fetchUserRoles: (data: any) => void;
  saveParentBio: (data: any) => void;
  deleteStaffDocuments: (staff_id: string, currentDocument: any, fromUser: boolean) => void;
  sendPasswordResetLink: (data: { username: string }) => Promise<void>;
  resetLoading: boolean;
}

export interface ChangeEmailProps {
  open: boolean;
  onClose: () => void;
  buttonLoading?: boolean;
  changeUsername: (data: any, callback: () => void) => void;
  sendOTP: (data: any, callback: () => void) => void;
  user: any;
}

export interface EditUserWizardProps {
  open: boolean;
  form: any;
  fetchCountries: () => void;
  fetchStates: (data: any) => void;
  fetchLga: (data: any) => void;
  countries: any[];
  states: any[];
  lga: any[];
  resetLga: () => void;
  onClose: () => void;
  userBio: any;
  saveUserBio: (data: any) => void;
  usertype: string;
  buttonLoading: boolean;
  createEditRequest: (data: any) => void;
  edit: any;
  saveButtonLoading: boolean;
}

export interface ReviewAndCompleteProps {
  setView: (view: number) => void;
  view: number;
  userBio: any;
  buttonLoading: boolean;
  handleEditUser: () => void;
  usertype: string;
  edit?: any;
  saveButtonLoading?: boolean;
}
