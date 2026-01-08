import { useState } from 'react';
import { useDispatch } from 'react-redux';

import useNameOrderGet from 'general-hooks/useNameOrderGet';
import { posthog } from 'posthog-js';
import { useLocation, useNavigate } from 'react-router-dom';
import { getCurrentTermStart, getSessionStart } from 'redux/configuration/actions';
import { fetchAllTermsStart } from 'redux/invoice/actions';
import {
  clearPrivileges,
  setSchoolAdmin,
  setSchoolDirector,
  setSuperAdmin,
} from 'redux/privileges/actions';
import {
  handleShowHowToTour,
  handleUserTypeModal,
  logoutUser,
  setActiveUserType,
  setCurrentStaffItems,
  setCurrentStaffSubjects,
  setLoginAttempts,
  setUserTypes,
  switchUserType,
  userLoginSuccess,
} from 'redux/users/actions';
import { ADMIN_ROLE, DIRECTOR_ROLE, ONBOARDING_ROLE } from 'utils/utils';
import { CurrentUserType, UserRolesType } from '../interfaces';

/**
 * The useLoginResponse hook encapsulates logic related to handling login responses.
 * It provides utility functions for processing user data, checking onboarding status,
 * and dispatching actions based on the user's roles and types.
 *
 * @param {Object} param - Object containing optional functions for checking onboarding status.
 */
const useLoginResponse = ({
  checkOnboardingStatus,
}: {
  checkOnboardingStatus?: ({ skip, callback }: { skip?: boolean; callback?: () => void }) => void;
}) => {
  const dispatch = useDispatch();
  const history = useNavigate();
  const location = useLocation();
  const [userType, setUserType] = useState<string | undefined>(undefined);

  const { fetchNameOrder } = useNameOrderGet();

  const currentUser: CurrentUserType = {
    /**
     * The getItems function retrieves various items related to the current user.
     * @param {Object} ref - The reference object containing user items.
     * @returns {Object} currentStaffItems.
     */
    getItems: ({ ref }) => {
      // Extract relevant arrays from the ref object or provide empty arrays if undefined
      const form_teachers = ref.form_teachers || [];
      const subject_teachers = ref.subject_teachers || [];
      const evaluator_roles = ref?.evaluator_roles || [];
      const sub_collaborators = ref?.sub_collaborators || [];
      const class_level_supervisor = ref?.class_level_supervisor || [];

      // Generate an array representing the current staff's classes with arm information
      const currentStaffClassWithArmViewObject: Record<
        string,
        {
          class_level: string;
          arm: string;
          class_level_name: string;
          arm_name: string;
          subjects: { subject_id: string; subject_name: string; subject_code: string }[];
        }
      > = {};

      form_teachers?.forEach((x) => {
        const class_level_id = x?.class_level?.id;
        const class_level_name = x?.class_level?.name;
        const arm_id = x?.arm?.id;
        const arm_name = x?.arm?.name;

        if (!currentStaffClassWithArmViewObject[`${class_level_id}-${arm_id}`]) {
          currentStaffClassWithArmViewObject[`${class_level_id}-${arm_id}`] = {
            class_level: class_level_id,
            class_level_name,
            arm: arm_id,
            arm_name,
            subjects: [],
          };
        }
      });

      evaluator_roles?.forEach((x) => {
        const class_level_id = x?.class_information?.class_level?.id;
        const class_level_name = x?.class_information?.class_level?.name;
        const arm_id = x?.class_information?.arm?.id;
        const arm_name = x?.class_information?.arm?.name;

        if (!currentStaffClassWithArmViewObject[`${class_level_id}-${arm_id}`]) {
          currentStaffClassWithArmViewObject[`${class_level_id}-${arm_id}`] = {
            class_level: class_level_id,
            class_level_name,
            arm: arm_id,
            arm_name,
            subjects: [],
          };
        }
      });

      subject_teachers?.forEach((x) => {
        const class_level_id = x?.class_information?.class_level?.id;
        const class_level_name = x?.class_information?.class_level?.name;
        const arm_id = x?.class_information?.arm?.id;
        const arm_name = x?.class_information?.arm?.name;

        if (!currentStaffClassWithArmViewObject[`${class_level_id}-${arm_id}`]) {
          currentStaffClassWithArmViewObject[`${class_level_id}-${arm_id}`] = {
            class_level: class_level_id,
            class_level_name,
            arm: arm_id,
            arm_name,
            subjects: [
              {
                subject_name: x?.subject_name ?? '',
                subject_code: x?.subject_code ?? '',
                subject_id: x?.subject_id ?? '',
              },
            ],
          };
        } else {
          currentStaffClassWithArmViewObject[`${class_level_id}-${arm_id}`].subjects.push({
            subject_name: x?.subject_name ?? '',
            subject_code: x?.subject_code ?? '',
            subject_id: x?.subject_id ?? '',
          });
        }
      });

      const currentStaffClassWithArmView = Object.values(currentStaffClassWithArmViewObject);

      // Generate an array representing the current staff's class levels
      const currentStaffClassLevelView = [
        ...form_teachers.map((x) => ({
          class_level: x?.class_level?.id,
        })),
        ...subject_teachers.map((x) => ({
          class_level: x?.class_information?.class_level?.id,
        })),
        ...class_level_supervisor.map((x) => ({
          class_level: x?.class_level_id,
        })),
      ];

      // remove duplicate class level object from the current staff class levels
      const currentStaffClassLevels = Array.from(
        new Set(currentStaffClassLevelView.map((item) => JSON.stringify(item))),
      ).map((item) => JSON.parse(item));

      // Assemble the current staff's items into an object
      const currentStaffItems = {
        currentStaffSupervisor: class_level_supervisor,
        currentStaffEvaluatorRoles: evaluator_roles,
        currentStaffSubCollaborators: sub_collaborators,
        currentStaffClasses: form_teachers,
        currentStaffSubjects: subject_teachers,
        currentStaffClassView: currentStaffClassWithArmView,
        currentStaffClassLevelView: currentStaffClassLevels,
      };

      // Return the object containing various items related to the current user
      return currentStaffItems;
    },

    /**
     * The getRoles function extracts and evaluates user roles from the provided reference.
     * @param {Object} ref - The reference object containing user role information.
     * @returns {Object} user_roles - An object indicating whether the user has specific roles.
     */
    getRoles: ({ ref }) => {
      // Extract ums_login_response from the reference object
      const ums = ref?.ums_login_response;

      // Extract roles from ums object
      const roles = ums?.user?.roles;

      // Initialize variables to indicate user roles
      let isSuperAdmin = false;
      let isAdmin = false;
      let isDirector = false;

      // Iterate through each role and check its name
      roles?.forEach((item) => {
        const name = item?.role?.name;
        if (name?.toUpperCase() === ONBOARDING_ROLE) {
          isSuperAdmin = true;
        }
        if (name?.toUpperCase() === ADMIN_ROLE) {
          isAdmin = true;
        }
        if (name?.toUpperCase() === DIRECTOR_ROLE) {
          isDirector = true;
        }
      });

      // Assemble user_roles object based on the identified roles
      const user_roles = { isSuperAdmin, isAdmin, isDirector };

      // Return the object indicating whether the user has specific roles
      return user_roles;
    },

    /**
     * The getTypes function retrieves user types from the provided reference and returns an array of user types.
     * @param {Object} ref - The reference object containing user type information.
     * @returns {Array} user_types - An array of objects representing user types.
     */
    getTypes: ({ ref }) => {
      // Extract user_types array from the reference object
      const user_types = ref?.user_types?.map((type) => {
        const str = type.toLowerCase();

        // Create an object with the user_type and additional properties from the reference
        return { user_type: str, ...ref[str] };
      });

      // Return the array of objects representing user types
      return user_types;
    },
  };

  /**
   * The handleCheckOnboardingStatus function checks the onboarding status and performs a callback.
   * @param {string} urlLink - The URL to navigate to after the onboarding status check.
   */
  const handleCheckOnboardingStatus = (urlLink: string) => {
    // Invoke the checkOnboardingStatus function with a callback to navigate after completion
    checkOnboardingStatus?.({
      callback: () => {
        history(urlLink);
      },
    });
  };

  /**
   * The handleRedirect function manages the redirection logic based on user types, roles, and URL parameters.
   * @param {Object} param - Object containing userTypes and userRoles.
   * @param {Array} param.userTypes - An array of user types.
   * @param {Object} param.userRoles - An object indicating user roles.
   */
  const handleRedirect = ({
    userTypes,
    userRoles,
  }: {
    userTypes?: any;
    userRoles?: UserRolesType;
  }) => {
    // Extract the 'returnUrl' parameter from the URL search parameters
    const searchParams = new URLSearchParams(location.search);
    const isReturnUrl = searchParams.has('returnUrl');
    const isSearch = searchParams.has('seachQuery');
    const searchQuery = searchParams.get('seachQuery');
    const returnUrlPathName = searchParams.get('returnUrl');
    const returnUrl = `${returnUrlPathName}` + `${isSearch ? '?' + searchQuery : ''}`;
    const isMobile = window.innerWidth <= 480; // Check if the device is mobile
    const isStaff = userTypes?.[0].user_type.toLowerCase() === 'staff';
    const isParent = userTypes?.[0]?.user_type.toLowerCase() === 'parent';
    const currentPage = userRoles?.isDirector
      ? '/director-dashboard'
      : isStaff && isMobile
      ? '/teacher-dashboard'
      : isParent && isMobile
      ? '/parent-mobile-dashboard' // Redirect to parent-mobile-dashboard for parent on mobile
      : '/user-profile';

    // Redirect logic based on user types and roles
    if (userTypes?.length < 2) {
      // Redirect for single user type scenarios
      if (userRoles?.isSuperAdmin && isStaff) {
        handleCheckOnboardingStatus(isReturnUrl ? returnUrl : currentPage);
      } else {
        history(isReturnUrl ? returnUrl : currentPage);
      }
    } else {
      // Redirect logic for scenarios with multiple user types
      const user = userTypes?.find(({ user_type }) => user_type === userType);
      dispatch(switchUserType(user));

      if (userType === 'staff' && userRoles?.isSuperAdmin) {
        handleCheckOnboardingStatus(isReturnUrl ? returnUrl : currentPage);
      } else if (userType === 'staff' && isMobile) {
        history(isReturnUrl ? returnUrl : '/teacher-dashboard');
      } else if (userType === 'parent' && isMobile) {
        history(isReturnUrl ? returnUrl : '/parent-mobile-dashboard'); // Redirect to parent-mobile-dashboard for parent on mobile
      } else history(isReturnUrl ? returnUrl : '/user-profile');
    }
  };

  /**
   * The onLoginSuccess function handles logic after a successful user login.
   * @param {Object} response - The response object from the login API call.
   */
  const onLoginSuccess = async (response?: any) => {
    // Extract reference data from the response
    const ref = response?.data;

    const currentStaffItems = currentUser.getItems({ ref });
    const activeRoles = currentUser.getRoles({ ref });
    const user_types = currentUser.getTypes({ ref });

    const userDetails = ref?.ums_login_response?.user;

    if (userDetails?.id) {
      posthog.identify(userDetails.id, {
        username: userDetails.username,
        user_type: user_types?.map((type) => type.user_type) || [],
      });
    }

    // Dispatch actions based on user roles and types
    dispatch(setSuperAdmin(activeRoles.isSuperAdmin));
    dispatch(setSchoolAdmin(activeRoles.isAdmin));
    dispatch(setSchoolDirector(activeRoles.isDirector));
    dispatch(setCurrentStaffItems(currentStaffItems));

    // Dispatch actions current/school settings
    dispatch(getCurrentTermStart());
    dispatch(fetchAllTermsStart());
    dispatch(getSessionStart());

    fetchNameOrder();

    // Conditionally show how-to-tour for staff or admin
    if (currentStaffItems.currentStaffClasses.length > 0 || activeRoles?.isAdmin) {
      dispatch(handleShowHowToTour(false, true));
    }

    dispatch(setUserTypes(user_types));

    // Logic for single user type scenarios
    if (user_types?.length < 2 && user_types?.length > 0) {
      dispatch(userLoginSuccess(user_types[0]));
      dispatch(setActiveUserType(user_types[0].user_type));
      dispatch(setLoginAttempts(0));
      handleRedirect({ userTypes: user_types, userRoles: activeRoles });
    } else {
      // Show select user type modal for scenarios with multiple user types
      dispatch(handleUserTypeModal(true));
    }
  };

  const logOut = async () => {
    dispatch(clearPrivileges());
    logoutUser();
    dispatch(setCurrentStaffSubjects([]));
  };

  return {
    userType,
    setUserType,
    handleLoginResponse: onLoginSuccess,
    handleRedirect,
    logOut,
  };
};

export default useLoginResponse;
