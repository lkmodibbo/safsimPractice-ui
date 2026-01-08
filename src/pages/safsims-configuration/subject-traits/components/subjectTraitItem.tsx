import { Box, Button, Grid, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

const SubjectTraitItem = ({
  traitTitle,
  traitClass,
  dateCreated,
  onEditClick,
  groupId,
  handleDelete,
}) => {
  const formattedClass = traitClass?.map((item) => item?.short_name);
  return (
    <div className="trait-content">
      <Grid default="2fr 1fr">
        <Box pad="10px 10px 0">
          <Text bold>{traitTitle}</Text>
          <Box margin="5px 0 0">
            <Text>
              Assigned class:{' '}
              {formattedClass.length > 1 ? formattedClass.join(', ') : formattedClass[0]}
            </Text>
          </Box>
          <p>Date created {dateCreated}</p>
        </Box>
        {groupId && (
          <Box align="right">
            <Button
              pale
              color="rgba(0, 0, 0, 0)"
              fontColor="#0066F5"
              iconLeft={<i className="saf-edit-2" />}
              onClick={onEditClick}
            >
              Edit
            </Button>
            <Button
              pale
              color="rgba(0, 0, 0, 0)"
              fontColor={Theme.PrimaryRed}
              iconLeft={<i className="saf-trash" />}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </Box>
        )}
      </Grid>
    </div>
  );
};

export default SubjectTraitItem;
