import { Tabs } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ClassLevelDto, SubCollaboratorDto } from 'generated';
import CollaboratorCommentSheet from './collaboratorComment';
import CollaboratorSkills from './collaboratorSkills';
// import EvaluatorCommentSheet, { EvaluatorCommentSheetPropsI } from './evaluatorComment';
// import EvaluatorSkills from './evaluatorSkills';

export interface CollaboratorAssessmentPropsI {
  subCollaborator: SubCollaboratorDto;
  classLevels: ClassLevelDto[];
}

export const CollaboratorAssessment = ({
  subCollaborator,
  classLevels,
}: CollaboratorAssessmentPropsI) => {
  return (
    <>
      <Tabs
        mode="segmented"
        highlightColor={Theme.PrimaryColor}
        color={Theme.PrimaryColor}
        labelColor={Theme.PrimaryColor}
        padContent="10px 0"
      >
        <div
          // @ts-ignore
          label="Skills Assessment"
          iconRight={<i className="saf-autobrightness" style={{ fontSize: '16px' }} />}
          persist={false}
        >
          <CollaboratorSkills subCollaborator={subCollaborator} classLevels={classLevels} />
        </div>

        <div
          // @ts-ignore
          label=" Comment"
          iconRight={<i className="saf-archive-book" style={{ fontSize: '16px' }} />}
          persist={false}
        >
          {/* <EvaluatorCommentSheet
            classMembers={classMembers}
            classInfo={classInfo}
            roleOptions={roleOptions}
          /> */}
          <CollaboratorCommentSheet subCollaborator={subCollaborator} classLevels={classLevels} />
        </div>
      </Tabs>
    </>
  );
};
