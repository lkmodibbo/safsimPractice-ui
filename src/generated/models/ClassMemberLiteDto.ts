/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { PromotionData } from './PromotionData';
import type { StudentLiteDto } from './StudentLiteDto';
import type { SubCollaboratorLiteDto } from './SubCollaboratorLiteDto';

export type ClassMemberLiteDto = {
  promotion_data?: PromotionData;
  student_lite_dto?: StudentLiteDto;
  sub_collaborators?: Array<SubCollaboratorLiteDto>;
};
