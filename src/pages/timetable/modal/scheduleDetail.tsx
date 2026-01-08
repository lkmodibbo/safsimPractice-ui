import { Box, Button, Grid, Modal, ModalBody, ModalFooter, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import styled from 'styled-components';
import { capitalizeString, getTimePeriod, nameOrder } from 'utils/utils';

const CompactDisplay = styled.div`
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  width: 100%;
  margin: 38px 0;

  & .fields {
    display: flex;
    align-items: center;
    border-bottom: 1px solid ${Theme.PrimaryBorderColor};
    padding: 20px;

    &:last-of-type {
      border-bottom: none;
    }

    & .name {
      width: 30%;
    }
    & .value {
      flex-grow: 2;
    }
  }
`;

const ScheduleDetails = ({ open, close, editData, openEdit, openDelete, formTeacher }) => {
  const start_time = moment(`1970-01-01T${editData?.start_time}`).format('hh:mm:ss');
  const end_time = moment(`1970-01-01T${editData?.end_time}`).format('hh:mm:ss');
  return (
    <Modal open={open} onClose={close}>
      <ModalBody width="360px">
        <Box pad="20px">
          <Grid default="max-content max-content" alignItems="center">
            <Text size={Theme.H6}> Period Details </Text>
            {formTeacher ? null : (
              <Box align="right">
                <Button
                  pale
                  spaceleft
                  iconLeft={<span className="saf-calendar-edit" />}
                  color="rgba(0, 0, 0, 0)"
                  fontColor="#0066F5"
                  onClick={openEdit}
                >
                  Edit period
                </Button>
                <Button
                  pale
                  iconLeft={<span className="saf-calendar-remove" />}
                  color="rgba(0, 0, 0, 0)"
                  fontColor={Theme.PrimaryRed}
                  onClick={openDelete}
                >
                  Delete period
                </Button>
              </Box>
            )}
          </Grid>

          <CompactDisplay>
            {editData?.break_period ? (
              <>
                <div className="fields">
                  <div className="name">
                    <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                      Period
                    </Text>
                  </div>
                  <div className="value">
                    <Text size={Theme.Paragraph}>Break Period</Text>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="fields">
                  <div className="name">
                    <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                      Class
                    </Text>
                  </div>
                  <div className="value">
                    <Text size={Theme.Paragraph}>
                      {editData?.class_level?.name} {editData?.arm?.name}
                    </Text>
                  </div>
                </div>
                <div className="fields">
                  <div className="name">
                    <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                      Subject
                    </Text>
                  </div>
                  <div className="value">
                    <Text size={Theme.Paragraph}>{editData?.subject?.subject_name}</Text>
                  </div>
                </div>
              </>
            )}

            <div className="fields">
              <div className="name">
                <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                  Day of Week
                </Text>
              </div>
              <div className="value">
                <Text size={Theme.Paragraph}>{capitalizeString(editData?.day_of_week)}</Text>
              </div>
            </div>
            <div className="fields">
              <div className="name">
                <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                  Time Slot
                </Text>
              </div>
              <div className="value">
                <Text size={Theme.Paragraph}>
                  {' '}
                  {`${start_time.split(':')[0]}:${start_time.split(':')[1]}${getTimePeriod(
                    editData?.start_time,
                  )} - ${end_time.split(':')[0]}:${end_time.split(':')[1]}${getTimePeriod(
                    editData?.end_time,
                  )}`}
                </Text>
              </div>
            </div>
            {!editData?.break_period && (
              <div className="fields">
                <div className="name">
                  <Text size={Theme.Paragraph} color={Theme.PrimaryGrey}>
                    Subject Teacher
                  </Text>
                </div>
                <div className="value">
                  <Text size={Theme.Paragraph}>{nameOrder({ data: editData?.teacher })}</Text>
                </div>
              </div>
            )}
          </CompactDisplay>
        </Box>
        <ModalFooter>
          <Box pad="20px" align="right">
            <Button
              pale
              spaceRight
              color={Theme.PrimaryFontColor}
              fontColor={Theme.PrimaryFontColor}
              onClick={close}
            >
              Cancel
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ScheduleDetails;
