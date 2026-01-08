// import { put, takeLatest } from "redux-saga/effects";
// import { fetchAllTeachersFail, fetchAllTeachersSuccess } from "../actions";
// import httpClient from 'utils/http-client';
// import classInformationTypes from "../types";

// export function* fetchOnboardingSteps() {
//   try {
//     const response = yield httpClient.get(`/onboarding/steps`);
//     yield put(fetchAllTeachersSuccess(response.data));
//   } catch (error) {
//     yield put(fetchAllTeachersFail(error.message));
//   }
// }

// export function* onFetchTeachersStart() {
//   yield takeLatest(classInformationTypes.FETCH_ALL_TEACHERS_START, fetchTeachers);
// }
