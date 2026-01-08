interface UserItemsType {
  currentStaffSupervisor: any[];
  currentStaffEvaluatorRoles: any[];
  currentStaffSubCollaborators: any[];
  currentStaffClasses: any[];
  currentStaffSubjects: any[];
  currentStaffClassView: any[];
  currentStaffClassLevelView: any[];
}

export interface UserRolesType {
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isDirector: boolean;
}

export interface CurrentUserType {
  getItems: ({ ref }: { ref: any }) => UserItemsType;
  getRoles: ({ ref }: { ref: any }) => UserRolesType;
  getTypes: ({ ref }: { ref: any }) => any;
}
