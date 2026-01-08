import { Tabs } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import EvaluatorCommentSheet, { EvaluatorCommentSheetPropsI } from './evaluatorComment';
import EvaluatorSkills from './evaluatorSkills';

export const EvaluatorAssessment = ({
  classMembers,
  classInfo,
  roleOptions,
}: EvaluatorCommentSheetPropsI) => {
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
          <EvaluatorSkills
            classMembers={classMembers}
            classInfo={classInfo}
            roleOptions={roleOptions}
          />
        </div>

        <div
          // @ts-ignore
          label=" Comment"
          iconRight={<i className="saf-archive-book" style={{ fontSize: '16px' }} />}
          persist={false}
        >
          <EvaluatorCommentSheet
            classMembers={classMembers}
            classInfo={classInfo}
            roleOptions={roleOptions}
          />
        </div>
      </Tabs>
    </>
  );
};
