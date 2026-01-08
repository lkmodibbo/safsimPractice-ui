import {
  Box,
  Button,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

let errors;

type EditModalProps = {
  open: boolean;
  onClose: (val: boolean) => void;
  buttonLoader: boolean;
  form;
  editRatingName: (id: string, val: { rating_name: string }) => void;
  edit: boolean;
  ratingData: any;
  editRateRemark: (id: string, val: any) => void;
  editButton: boolean;
};

const EditDeleteModal = ({
  open,
  onClose,
  buttonLoader,
  form,
  editRatingName,
  edit,
  ratingData,
  editRateRemark,
  editButton,
}: EditModalProps) => {
  const { getFieldProps, getFieldError, validateFields, resetFields } = form;

  const [rating, setRating] = useState(ratingData);

  useEffect(() => {
    setRating(ratingData);
  }, [ratingData]);

  const { trait_rating, trait_rating_definitions } = rating;
  const rateId = trait_rating?.id;

  const [currEditingId, setCurrEditingId] = useState();

  useEffect(() => {
    if (edit === false) {
      resetFields();
      setRating({});
    }
  }, [edit, resetFields]);

  const handleSingleEdit = (id, index) => {
    validateFields((err, values) => {
      const comment = values[`comment_${index}`];
      const rating = values[`rating_${index}`];
      if (!err) {
        const val = {
          rating,
          comment,
          rating_order: index,
        };
        setCurrEditingId(id);
        editRateRemark(id, val);
      } else {
        Notify('Field cannot be empty', { status: 'error' });
      }
    });
  };

  const handleNameEdit = (id) => {
    validateFields((err, values) => {
      if (!err) {
        const val = {
          rating_name: values.rating_name,
        };
        editRatingName(id, val);
      } else {
        Notify('Field cannot be empty', { status: 'error' });
      }
    });
  };
  const width = useBreakpointValue({ base: '90%', md: '60vw' });
  return (
    <Modal open={open} onClose={onClose} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}> &times; </ModalClose>
        <Box pad="30px">
          <Text bold size="20px">
            Edit Rating
          </Text>

          <Box margin="40px 0 0">
            <PrimaryInput
              placeholder="e.g Nursery 1 Rating"
              label="Name"
              desc="Enter the name this rating will carry"
              width={width === '90%' ? '100%' : '440px'}
              spaceTop
              spaceBottom
              spaceRight="40px"
              error={(errors = getFieldError('rating_name') ? 'Rating name is required' : null)}
              {...getFieldProps('rating_name', {
                initialValue: trait_rating?.rating_name,
                rules: [{ required: true }],
              })}
            />
            <Box margin="0" display="inline-flex" style={{ alignItems: 'center' }}>
              <Button progress={buttonLoader} onClick={() => handleNameEdit(rateId)}>
                Edit
              </Button>
            </Box>
          </Box>

          <Spacer space="15px" />

          <Box>
            <Table striped cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    <th>Rating</th>
                    <th>Remark</th>
                  </tr>
                </thead>
                <tbody>
                  {trait_rating_definitions?.map((elem, index) => {
                    const id = elem.id;
                    const order = elem.rating_order;
                    return (
                      <tr key={index}>
                        <td style={{ width: '20%' }}>
                          <PrimaryInput
                            width="100%"
                            disabled
                            type=""
                            error={
                              (errors = getFieldError(`rating_${order}`)
                                ? 'rating is required'
                                : null)
                            }
                            {...getFieldProps(`rating_${order}`, {
                              initialValue: elem.rating,
                              rules: [{ required: true }],
                            })}
                          />
                        </td>
                        <td>
                          <PrimaryInput
                            width="100%"
                            height="32px"
                            error={
                              (errors = getFieldError(`comment_${order}`)
                                ? 'Rate comment is required'
                                : null)
                            }
                            {...getFieldProps(`comment_${order}`, {
                              initialValue: elem.comment || '',
                              rules: [{ required: true }],
                            })}
                          />
                        </td>
                        <td>
                          <Button
                            onClick={() => handleSingleEdit(id, order)}
                            progress={currEditingId === id ? editButton : null}
                            disabled={editButton && currEditingId !== id}
                          >
                            Update
                          </Button>
                        </td>
                        <input
                          type="hidden"
                          name="rating_order"
                          {...getFieldProps(`rating_order_${order}`, {
                            initialValue: order,
                          })}
                        />
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Table>
          </Box>
        </Box>
        <ModalFooter>
          <Box align="right" pad="30px">
            <Button
              pale
              color={Theme.PrimaryGrey}
              fontColor={Theme.PrimaryGrey}
              onClick={onClose}
              spaceRight
            >
              Cancel
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(EditDeleteModal);
