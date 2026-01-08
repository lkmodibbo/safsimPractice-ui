import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  RadioButton,
  Select,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import NotSupported from 'assets/not-supported-mobile.svg';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import Media from 'react-media';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import RatingTemplate from './addRatingTemplate';

let errors;

const listOfOrders = Array.from({ length: 10 }, (_, i) => i + 1)?.map((number) => {
  return { label: number.toString(), value: number.toString() };
});

type AddRatingProps = {
  open: boolean;
  ratingModal: boolean;
  onClose: (val: boolean) => void;
  buttonLoader: boolean;
  addRating: (data: any) => void;
  form;
};

type RatingProps = {
  rating: string;
  comment: string;
};

const AddRating = ({
  open,
  ratingModal,
  onClose,
  buttonLoader,
  addRating,
  form,
}: AddRatingProps) => {
  const { getFieldProps, getFieldError, validateFields, resetFields, getFieldsValue } = form;

  const [scale, setScale] = useState(1);
  const [ratingType, setRatingType] = useState('letter');
  const [modal, setModal] = useState<boolean>(false);
  const [ratingTemplateData, setRatingTemplateData] = useState<RatingProps[]>([]);

  useEffect(() => {
    if (ratingModal === false) {
      setScale(1);
      resetFields();
      setRatingTemplateData([]);
    }
  }, [ratingModal, resetFields]);

  const { CheckIfFromOnboarding } = useOnboarding();

  const handleSaveRating = () => {
    const data = getFieldsValue();

    const keys = Object.keys(data);

    const commentKeys = keys
      .filter((k) => k.includes('comment'))
      .sort((a, b) => a.localeCompare(b));
    const dataToSave: any[] = [];

    let object;

    for (let i = 1; i <= commentKeys.length; i++) {
      if (ratingType === 'number') {
        object = {
          rating: data[`rating_order_${i}`],
          comment: data[`comment_${i}`],
          rating_order: data[`rating_order_${i}`],
        };
      } else {
        object = {
          rating: data[`rating_${i}`],
          comment: data[`comment_${i}`],
          rating_order: data[`rating_order_${i}`],
        };
      }
      dataToSave.push(object);
    }

    validateFields((err, values) => {
      if (!err) {
        const val = {
          rating_name: values.rating_name,
          rating_definitions: dataToSave,
        };
        addRating(val);
      } else {
        Notify('Please fill all fields!', { status: 'error' });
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
            Add Rating
          </Text>

          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <Box align="center" pad="80px 20px">
                  <img src={NotSupported} height={110} />
                  <Box margin="20px 0">
                    <Text block size={Theme.H6} style={{ fontWeight: '600', padding: '10px 0' }}>
                      {' '}
                      Not supported{' '}
                    </Text>
                    <Text>
                      {' '}
                      Please switch to a tablet or desktop for best experience, this is not
                      supported on mobile{' '}
                    </Text>
                  </Box>
                </Box>
              ) : (
                <>
                  <Box margin="40px 0 0">
                    <PrimaryInput
                      placeholder="e.g Nursery 1 Rating"
                      label="Name"
                      desc="Enter the name this rating will carry"
                      width={width === '90%' ? '100%' : '440px'}
                      spaceTop
                      spaceBottom
                      spaceRight="40px"
                      error={
                        (errors = getFieldError('rating_name') ? 'Rating name is required' : null)
                      }
                      {...getFieldProps('rating_name', {
                        initialValue: '',
                        rules: [{ required: true }],
                      })}
                    />
                    <Box display={!ratingTemplateData.length ? 'block' : 'none'}>
                      <Select
                        placeholder="Select a range"
                        label="Scale"
                        desc="This is the range of the rating"
                        spaceTop
                        spaceBottom
                        options={listOfOrders}
                        style={{
                          width: width === '90%' ? '100%' : '440px',
                        }}
                        error={(errors = getFieldError('Scale') ? 'level order is required' : null)}
                        {...getFieldProps('Scale', {
                          onChange: (e) => (e.value ? setScale(Number(e.value)) : null),
                          rules: [{ required: false }],
                        })}
                      />
                    </Box>
                  </Box>
                  <Box display={!ratingTemplateData.length ? 'block' : 'none'}>
                    <Box>
                      <Text bold block size="13px" style={{ marginBottom: '10px' }}>
                        {' '}
                        Select Type{' '}
                      </Text>
                      <Text>Select rating type this will be</Text>
                    </Box>
                    <Box margin="15px 0 0 -10px">
                      <RadioButton
                        label="Number Rating"
                        name="ratingType"
                        elevate="high"
                        spaceRight
                        onClick={() => setRatingType('number')}
                        checked={ratingType === 'number'}
                      />
                      <RadioButton
                        label="Letter Rating"
                        name="ratingType"
                        elevate="high"
                        spaceRight
                        onClick={() => setRatingType('letter')}
                        checked={ratingType === 'letter'}
                      />
                    </Box>
                  </Box>
                  <Box>
                    <Spacer space="15px" />
                    <Button
                      color={Theme.PrimaryYellow}
                      fontColor={Theme.PrimaryFontColor}
                      onClick={() => setModal(true)}
                    >
                      Use Rating Template
                    </Button>
                  </Box>

                  <Box>
                    {width === '90%' ? (
                      <Box margin="15px 0 0">
                        {ratingTemplateData?.length > 0 ? (
                          <>
                            {ratingTemplateData?.map((rating, index) => (
                              <Box
                                key={index}
                                pad="20px"
                                style={{
                                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                                  borderRadius: Theme.PrimaryRadius,
                                }}
                              >
                                <Box>
                                  <Box>
                                    <PrimaryInput
                                      placeholder="A, B"
                                      style={{ width: '100%' }}
                                      label="Rating"
                                      error={
                                        (errors = getFieldError(`rating_${index + 1}`)
                                          ? 'rating is required'
                                          : null)
                                      }
                                      {...getFieldProps(`rating_${index + 1}`, {
                                        initialValue: `${rating.rating}`,
                                        rules: [{ required: true }],
                                      })}
                                    />
                                  </Box>
                                  <Box>
                                    <PrimaryInput
                                      width="100%"
                                      height="32px"
                                      label="Remark"
                                      placeholder="Enter remark"
                                      error={
                                        (errors = getFieldError(`comment_${index + 1}`)
                                          ? 'Rate comment is required'
                                          : null)
                                      }
                                      {...getFieldProps(`comment_${index + 1}`, {
                                        initialValue: `${rating.comment}`,
                                        rules: [{ required: true }],
                                      })}
                                    />
                                  </Box>
                                </Box>
                                <input
                                  type="hidden"
                                  name="rating_order"
                                  {...getFieldProps(`rating_order_${index + 1}`, {
                                    initialValue: index + 1,
                                  })}
                                />
                              </Box>
                            ))}
                          </>
                        ) : (
                          <>
                            {[...Array(scale)]?.map((v, index) => (
                              <>
                                {ratingType === 'number' ? (
                                  <Box
                                    key={index}
                                    pad="20px"
                                    background="#FFF"
                                    margin="0 0 10px 0"
                                    style={{
                                      border: `1px solid ${Theme.PrimaryBorderColor}`,
                                      borderRadius: Theme.PrimaryRadius,
                                    }}
                                  >
                                    <Box margin="0 0 10px">
                                      <Text bold uppercase block size="11px">
                                        Rating
                                      </Text>
                                      <Text>{index + 1}</Text>
                                    </Box>
                                    <Box>
                                      <PrimaryInput
                                        width="100%"
                                        label="Remark"
                                        spaceTop
                                        placeholder="e.g Excellent, very good"
                                        error={
                                          (errors = getFieldError(`comment_${index + 1}`)
                                            ? 'Rate comment is required'
                                            : null)
                                        }
                                        {...getFieldProps(`comment_${index + 1}`, {
                                          initialValue: '',
                                          rules: [{ required: true }],
                                        })}
                                      />
                                      <input
                                        type="hidden"
                                        name="rating_order"
                                        {...getFieldProps(`rating_order_${index + 1}`, {
                                          initialValue: index + 1,
                                        })}
                                      />
                                    </Box>
                                  </Box>
                                ) : (
                                  <Box
                                    key={index}
                                    pad="20px"
                                    background="#FAFAFA"
                                    margin="0 0 10px 0"
                                    style={{
                                      border: `1px solid ${Theme.PrimaryBorderColor}`,
                                      borderRadius: Theme.PrimaryRadius,
                                    }}
                                  >
                                    <Box>
                                      <PrimaryInput
                                        width="100%"
                                        placeholder="A, B"
                                        label="Rating"
                                        spaceTop
                                        spaceBottom="15px"
                                        error={
                                          (errors = getFieldError(`rating_${index + 1}`)
                                            ? 'rating is required'
                                            : null)
                                        }
                                        {...getFieldProps(`rating_${index + 1}`, {
                                          initialValue: '',
                                          rules: [{ required: true }],
                                        })}
                                      />
                                    </Box>
                                    <Box>
                                      <PrimaryInput
                                        width="100%"
                                        label="Remark"
                                        spaceTop
                                        placeholder="e.g Excellent, very good"
                                        error={
                                          (errors = getFieldError(`comment_${index + 1}`)
                                            ? 'Rate comment is required'
                                            : null)
                                        }
                                        {...getFieldProps(`comment_${index + 1}`, {
                                          initialValue: '',
                                          rules: [{ required: true }],
                                        })}
                                      />
                                    </Box>
                                    <input
                                      type="hidden"
                                      name="rating_order"
                                      {...getFieldProps(`rating_order_${index + 1}`, {
                                        initialValue: index + 1,
                                      })}
                                    />
                                  </Box>
                                )}
                              </>
                            ))}
                          </>
                        )}
                      </Box>
                    ) : (
                      <Table striped cellPad="12px 15px">
                        <table>
                          <thead>
                            <tr>
                              <th>Rating</th>
                              <th>Remark</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ratingTemplateData?.length > 0 ? (
                              <>
                                {ratingTemplateData?.map((rating, index) => (
                                  <tr key={index}>
                                    <td>
                                      <PrimaryInput
                                        width="20%"
                                        placeholder="A, B"
                                        error={
                                          (errors = getFieldError(`rating_${index + 1}`)
                                            ? 'rating is required'
                                            : null)
                                        }
                                        {...getFieldProps(`rating_${index + 1}`, {
                                          initialValue: `${rating.rating}`,
                                          rules: [{ required: true }],
                                        })}
                                      />
                                    </td>
                                    <td>
                                      <PrimaryInput
                                        width="100%"
                                        height="32px"
                                        error={
                                          (errors = getFieldError(`comment_${index + 1}`)
                                            ? 'Rate comment is required'
                                            : null)
                                        }
                                        {...getFieldProps(`comment_${index + 1}`, {
                                          initialValue: `${rating.comment}`,
                                          rules: [{ required: true }],
                                        })}
                                      />
                                    </td>
                                    <input
                                      type="hidden"
                                      name="rating_order"
                                      {...getFieldProps(`rating_order_${index + 1}`, {
                                        initialValue: index + 1,
                                      })}
                                    />
                                  </tr>
                                ))}
                              </>
                            ) : (
                              <>
                                {[...Array(scale)].map((v, index) => (
                                  <>
                                    {ratingType === 'number' ? (
                                      <tr key={index}>
                                        <td>
                                          <Text>{index + 1}</Text>
                                        </td>
                                        <td>
                                          <PrimaryInput
                                            width="50%"
                                            height="32px"
                                            error={
                                              (errors = getFieldError(`comment_${index + 1}`)
                                                ? 'Rate comment is required'
                                                : null)
                                            }
                                            {...getFieldProps(`comment_${index + 1}`, {
                                              initialValue: '',
                                              rules: [{ required: true }],
                                            })}
                                          />
                                        </td>
                                        <input
                                          type="hidden"
                                          name="rating_order"
                                          {...getFieldProps(`rating_order_${index + 1}`, {
                                            initialValue: index + 1,
                                          })}
                                        />
                                      </tr>
                                    ) : (
                                      <tr key={index}>
                                        <td>
                                          <PrimaryInput
                                            width="20%"
                                            placeholder="A, B"
                                            error={
                                              (errors = getFieldError(`rating_${index + 1}`)
                                                ? 'rating is required'
                                                : null)
                                            }
                                            {...getFieldProps(`rating_${index + 1}`, {
                                              initialValue: '',
                                              rules: [{ required: true }],
                                            })}
                                          />
                                        </td>
                                        <td>
                                          <PrimaryInput
                                            width="100%"
                                            height="32px"
                                            error={
                                              (errors = getFieldError(`comment_${index + 1}`)
                                                ? 'Rate comment is required'
                                                : null)
                                            }
                                            {...getFieldProps(`comment_${index + 1}`, {
                                              initialValue: '',
                                              rules: [{ required: true }],
                                            })}
                                          />
                                        </td>
                                        <input
                                          type="hidden"
                                          name="rating_order"
                                          {...getFieldProps(`rating_order_${index + 1}`, {
                                            initialValue: index + 1,
                                          })}
                                        />
                                      </tr>
                                    )}
                                  </>
                                ))}
                              </>
                            )}
                          </tbody>
                        </table>
                      </Table>
                    )}
                  </Box>
                </>
              );
            }}
          </Media>
        </Box>
        <ModalFooter>
          <Box align="right" pad="30px">
            {width === '90%' ? (
              <Grid sm="1fr 1fr">
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  onClick={onClose}
                  spaceRight
                  style={{ width: '100%' }}
                >
                  Cancel
                </Button>
                <Button
                  width={100}
                  onClick={() => handleSaveRating()}
                  progress={buttonLoader}
                  style={{ width: '100%' }}
                >
                  Save{' '}
                </Button>
              </Grid>
            ) : (
              <>
                <Button
                  pale
                  color={Theme.PrimaryGrey}
                  fontColor={Theme.PrimaryGrey}
                  onClick={onClose}
                  spaceRight
                >
                  Cancel
                </Button>
                <Button width={100} onClick={() => handleSaveRating()} progress={buttonLoader}>
                  Save{' '}
                </Button>
              </>
            )}
          </Box>
        </ModalFooter>
      </ModalBody>
      <Box
        display={modal ? 'block' : 'none'}
        style={{
          zIndex: 10010,
        }}
      >
        <RatingTemplate
          open={modal}
          close={() => setModal(false)}
          submit={(value) => setRatingTemplateData(value)}
        />
      </Box>
    </Modal>
  );
};

export default createForm()(AddRating);
