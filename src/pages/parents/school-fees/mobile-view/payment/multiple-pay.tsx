import {
  Avatar,
  Box,
  Button,
  CardSelector,
  Grid,
  Loader,
  Notify,
  PageTitle,
  Spacer,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import Currency from 'components/Currency';
import BreadCrumbs from 'components/breadcrumb';
import { Invoice } from 'components/invoice';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { CreateStudentInvoiceItemRequest } from 'generated';
import useAddItemToInvoice from 'pages/fees-management/student-profile-page/hooks/useAddItemToInvoice';
import useDeleteItemFromInvoice from 'pages/fees-management/student-profile-page/hooks/useDeleteItemFromInvoice';
import useIsDirectPayCheck from 'pages/parents/hooks/useIsDirectPayCheck';
import { ComplianceInfo } from 'pages/safsims-configuration/tabs/complianceModal';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectCurrentTerm,
  selectSchoolFeesConfig,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import { setActiveChildPayment } from 'redux/users/actions';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import redirect_url from 'utils/paymentRedirectUrl';
import { calcStripeFee } from 'utils/stripeKey';
import { MonthType } from 'utils/types';
import { getUrlParam, nameOrder, paymentOptions } from 'utils/utils';
import useBulkPayment from '../../../hooks/useBulkPayment';
import OptionalItemMobile from '../../components/OptionalItemMobile';
import MakeBulkPaymentModal from '../../modals/bulkPaymentModal';

const ServiceWrapper = styled.div`
  width: 100%;
  height: 83vh;
  /* background-color: red; */
`;

const Remove = styled.div`
  background-color: ${(props) => (props.add ? Theme.PrimaryGreen : Theme.PrimaryRed)};
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 25px;
  width: 25px;
  border-radius: 100px;
  font-size: 16px;

  & span {
    margin-top: -2px;
  }
`;

const MultiplePayMobile = () => {
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentData, setPaymentData] = useState({});
  const term_id = getUrlParam('term');
  const urlMonth = getUrlParam('month');
  const urlYear = getUrlParam('year');
  const user = useSelector(selectCurrentUser);
  const currentTerm = useSelector(selectCurrentTerm);

  const [bulkPaymentModal, handleMakeBulkPaymentModal] = useState<boolean>(false);

  const schoolFeesConfig = useSelector(selectSchoolFeesConfig);

  const isTermly = useIsTermlySetup();

  const { linked_students } = user;

  const parentChildren = useMemo(
    () => linked_students?.map((child) => child.student),
    [linked_students],
  );

  const student_ids = useMemo(() => parentChildren.map((item) => item.id), [parentChildren]);

  const {
    bulkCheckout: bulkPaymentInfo,
    loading,
    refetch: refetchCheckout,
  } = useBulkPayment({
    studentIds: student_ids,
    termId: !isTermly ? undefined : term_id || currentTerm,
    month: isTermly ? undefined : (urlMonth as MonthType),
    year: isTermly ? undefined : urlYear ? parseInt(urlYear) : undefined,
  });

  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const currency = basic_school_information_dto?.currency ?? 'NGN';

  const dispatch = useDispatch();

  const studentInfo = useMemo(
    () =>
      bulkPaymentInfo?.map((child) => {
        return {
          name: nameOrder({ data: child?.student_info }),
          id: child?.student_info?.id,
          student_id: child?.student_info?.student_id,
          class: `${child?.student_info?.class_level_name} ${child?.student_info?.arm_name}`,
          photo: child?.student_info?.profile_picture,
          term: `${child?.term?.school_term_definition?.name} - ${child?.term?.session?.name}`,
          amount: child?.total_balance,
          invoice_items: child?.compulsory_items || [],
          optional_items: child?.optional_items || [],
        };
      }),
    [bulkPaymentInfo],
  );

  const payableChildren = useMemo(
    () => studentInfo?.filter((child) => (child.amount || 0) > 0),
    [studentInfo],
  );
  const [children, setChildren] = useState(payableChildren);

  useEffect(() => {
    setChildren(payableChildren);
  }, [payableChildren]);

  const [removedChildren, setRemovedChildren] = useState<any[]>([]);

  const studentBreakdown = bulkPaymentInfo
    ?.filter((paymentItem) => {
      const validateAmount = (paymentItem?.total_balance || 0) > 0;
      const isRemoved = removedChildren?.findIndex((item) => {
        return item?.id === paymentItem?.student_info?.id;
      });
      return validateAmount && 0 > isRemoved;
    })
    .map((child) => {
      return {
        student_id: child?.student_info?.id,
        term_id: child?.term?.school_term_definition?.id,
        amount: child?.total_balance,
      };
    })
    .filter((x) => (x.amount || 0) > 0);

  const outstandingAmount = children.map((item) => item.amount || 0);
  const total_amount = outstandingAmount.reduce((a, b) => a + b, 0);

  // Transaction Charges
  const providerCharges = bulkPaymentInfo[0]?.payment_provider_charges?.find(
    (item) => item?.payment_method?.toUpperCase() === paymentMethod?.toUpperCase(),
  );
  const childCharges = (children || [])?.length * (providerCharges?.other_charges ?? 0);
  // let serviceCharge = (providerCharges?.payment_provider_charge ?? 0) + (childCharges ?? 0);
  // serviceCharge =
  //   paymentMethod?.toLocaleUpperCase() === 'STRIPE'
  //     ? calcStripeFee(total_amount || 0, currency)?.fee + serviceCharge
  //     : serviceCharge;

  const serviceCharge = useMemo(() => {
    let totalServiceCharge = (providerCharges?.payment_provider_charge ?? 0) + (childCharges ?? 0);
    if (paymentMethod?.toLocaleUpperCase() === 'STRIPE') {
      totalServiceCharge = totalServiceCharge + calcStripeFee(total_amount || 0, currency)?.fee;
    }

    if (schoolFeesConfig?.payment_provider_charge_bearer === 'SCHOOL') {
      totalServiceCharge = 0;
    }

    return totalServiceCharge;
  }, [
    childCharges,
    currency,
    paymentMethod,
    providerCharges?.payment_provider_charge,
    schoolFeesConfig?.payment_provider_charge_bearer,
    total_amount,
  ]);

  const total = total_amount + serviceCharge;

  const { isDirectPay } = useIsDirectPayCheck();
  const { API_BASE_URL } = redirect_url;

  const callbackUrl = isDirectPay
    ? `${API_BASE_URL}/direct-payment-verification`
    : `${API_BASE_URL}/payment-verification`;

  const history = useNavigate();

  const addChild = (child) => {
    const newArr = children.filter(({ id }) => id !== child.id);
    setChildren([...newArr, child]);
    const newRemovedArr = removedChildren.filter(({ id }) => id !== child.id);
    setRemovedChildren(newRemovedArr);
  };

  const removeChild = (child) => {
    if (children.length > 1) {
      const newArr = children.filter(({ id }) => id !== child.id);
      setChildren(newArr);
      setRemovedChildren([...removedChildren, child]);
    }
  };

  const startPayment = () => {
    if (!paymentMethod) {
      Notify('Please select a valid payment method.', { status: 'error' });
    } else {
      const data = {
        term_id: term_id,
        email: user?.email,
        redirect_url: callbackUrl,
        payment_method: paymentMethod?.toLocaleUpperCase(),
        total: total_amount,
        breakdown: studentBreakdown,
        web: true,
        latest_version: true,
        month: urlMonth,
        year: urlYear,
        currency: currency,
        parent_id: user?.parent_id,
      };
      setPaymentData(data);
      dispatch(setActiveChildPayment({ isBulk: true, paymentAmount: data.total }));
      handleMakeBulkPaymentModal(true);
    }
  };

  const [selectedChild, setSelectedChild] = useState<any>();

  const { addItemToInvoice, loading: addingItem } = useAddItemToInvoice({
    callback: refetchCheckout,
  });

  const { deleteItemFromInvoice, loading: deletingItem } = useDeleteItemFromInvoice({
    callback: refetchCheckout,
    checkout: bulkPaymentInfo?.find((item) => selectedChild?.id === item?.student_info?.id),
  });

  return (
    <Box pad="0 0 180px 0">
      <Box pad="20px 20px 0px">
        <PageTitle>
          {' '}
          <Text size={Theme.H6}>School Fees</Text>{' '}
        </PageTitle>
        <BreadCrumbs
          links={[
            isDirectPay
              ? { text: 'School Fees', onClick: () => history(-1) }
              : { path: `/school-fees`, text: 'School Fees' },
          ]}
          last="Make payment for all your children"
        />
        <Box margin="3ß0px 0 0 0" pad="0">
          <Box
            display="inline-block"
            pad="6px 4px"
            margin="0 10px 0 0"
            style={{ border: '1px dashed #777', borderRadius: '100px' }}
          >
            <i className="saf-people" style={{ fontSize: '16px' }} />
          </Box>
          <Text size="16px">Make payment for all children</Text>
        </Box>
      </Box>

      {loading ? (
        <Box pad="150px 0">
          <Loader section color={Theme.PrimaryColor} />
        </Box>
      ) : (
        <Box pad="0 20px">
          <ServiceWrapper style={{ marginTop: '20px' }}>
            <Grid sm="1fr">
              <Box>
                {removedChildren?.length ? (
                  <Box>
                    <Box margin="0 0 20px 0">
                      <Text>Add to payment list</Text>
                    </Box>
                    <Grid>
                      {removedChildren?.map((child) => (
                        <Box
                          display="flex"
                          margin="0 20px 0 0"
                          style={{ alignItems: 'center' }}
                          key={child.id}
                        >
                          <Box margin="0 10px 0 0">
                            <Avatar src={child.photo} round name={child.name} />
                          </Box>
                          <Box style={{ width: '100px' }}>
                            <Text block>{child.name}</Text>
                            <Text block size="10px">
                              {child.id}
                            </Text>
                          </Box>
                          <Remove add onClick={() => addChild(child)}>
                            <span>&#43;</span>
                          </Remove>
                        </Box>
                      ))}
                    </Grid>
                    <Spacer space="40" />
                  </Box>
                ) : (
                  ''
                )}

                {children?.map((child) => (
                  <Box key={child.id}>
                    <TraitGroup
                      bodyBgColor="#fafafa"
                      title={
                        <Box display="flex" vAlign>
                          <Box margin="0 10px 0 0">
                            <Avatar src={child?.photo} round name={child?.name} />
                          </Box>
                          <Box margin="0 20px 0 0">
                            <Text bold block color="#0066F5" size="12px">
                              {' '}
                              {child.name}{' '}
                            </Text>
                            <Text uppercase size="10px" color={Theme.PrimaryGrey}>
                              {child.id}
                            </Text>
                          </Box>
                        </Box>
                      }
                      remove={
                        <Remove onClick={() => removeChild(child)}>
                          <span>&times;</span>
                        </Remove>
                      }
                      baseDetail={
                        <Box align="right" display="flex" style={{ alignItems: 'center' }}>
                          <Box display="flex">
                            <Tag solid spaceRight small color="#eee" fontColor="#7A8599">
                              {child.class}
                            </Tag>
                            <Tag solid spaceRight small color="#eee" fontColor="#7A8599">
                              {' '}
                              {child.term}
                            </Tag>
                          </Box>
                          <Box>
                            <Text uppercase block size="10px" color={Theme.PrimaryGrey}>
                              {' '}
                              amount to pay{' '}
                            </Text>{' '}
                            <Text bold size="16px">
                              <Currency amount={child.amount || 0} />
                            </Text>
                          </Box>
                        </Box>
                      }
                    >
                      <Invoice>
                        <div className="invoice_item_wrapper">
                          <table>
                            <tr>
                              <th>item</th>
                              <th>qty</th>
                              <th>unit price</th>
                              <th>amount</th>
                            </tr>
                            {child?.invoice_items?.map((item, ind) => (
                              <tr key={ind}>
                                <td>{item.item_name}</td>
                                <td>{item.quantity}</td>
                                <td>
                                  <Currency amount={item.unit_price || 0} />
                                </td>
                                <td>
                                  <div>
                                    <Text>
                                      <Currency amount={item.amount || 0} />
                                    </Text>
                                    {item?.optional_item && (
                                      <Button
                                        style={{ padding: '2px', height: '25px' }}
                                        color={Theme.PrimaryRed}
                                        spaceLeft
                                        icon={
                                          <i
                                            className="saf-close-square"
                                            style={{ fontSize: '15px' }}
                                          />
                                        }
                                        progress={deletingItem}
                                        onClick={() => {
                                          setSelectedChild(child);
                                          deleteItemFromInvoice(item.item_id);
                                        }}
                                      />
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </table>
                        </div>

                        {/* optional items */}
                        <div className="invoice_item_wrapper">
                          <p style={{ marginBottom: '20px', fontSize: '18px' }}>Optional Items</p>
                          <table>
                            {child?.optional_items?.map((item) => (
                              <OptionalItemMobile
                                item={item}
                                key={item?.id}
                                loading={addingItem}
                                addToInvoice={(request: CreateStudentInvoiceItemRequest) => {
                                  // @ts-ignore
                                  request.parent_id = user?.parent_id;
                                  addItemToInvoice(child?.id as string, request);
                                }}
                              />
                            ))}
                          </table>
                        </div>
                      </Invoice>
                    </TraitGroup>
                  </Box>
                ))}
              </Box>

              {(total_amount || 0) > 0 && (
                <Box pad="10px 0 110px">
                  <Invoice>
                    <div className="invoice_details">
                      <div
                        style={{
                          padding: '10px 20px',
                          borderBottom: '1px solid #d1d1d1',
                        }}
                      >
                        <p className="detail_info"> Payment Summary </p>
                      </div>
                    </div>

                    {/* invoice items */}
                    <div className="invoice_item_wrapper">
                      <table>
                        <tr>
                          <th>Child</th>
                          <th>Amount</th>
                        </tr>
                        {children?.map((child) => (
                          <tr>
                            <td>{child.name}</td>
                            <td>
                              <Currency amount={child.amount || 0} />
                            </td>
                          </tr>
                        ))}
                      </table>
                    </div>

                    {/* amount to pay section */}
                    <div className="invoice_amount" style={{ display: 'block' }}>
                      <div
                        style={{
                          padding: '20px',
                          borderBottom: '1px solid #d1d1d1',
                          display: 'flex',
                          textAlign: 'right',
                        }}
                      >
                        <Box
                          pad="0 15px 0 0"
                          align="right"
                          width="50%"
                          style={{ borderRight: `1px solid #d1d1d1` }}
                        >
                          <Text block uppercase size="10px" color={Theme.PrimaryGrey}>
                            {' '}
                            fees amount{' '}
                          </Text>
                          <Text size="20px" color={Theme.PrimaryFontColor}>
                            <Currency amount={total_amount} />
                          </Text>
                        </Box>
                        <Box align="right" width="50%">
                          <Text block uppercase size="10px" color={Theme.PrimaryGrey}>
                            Transaction charge
                          </Text>
                          <Text size="20px" color={Theme.PrimaryYellow}>
                            <Currency amount={serviceCharge} />
                          </Text>
                        </Box>
                      </div>
                      <div
                        style={{
                          padding: '20px',
                          borderBottom: '1px solid #d1d1d1',
                        }}
                      >
                        <Box align="right">
                          <Text block uppercase size="10px" color={Theme.PrimaryGrey}>
                            Total Amount
                          </Text>
                          <Text
                            size="20px"
                            color={Theme.PrimaryColor}
                            style={{ fontWeigth: '600' }}
                          >
                            <Currency amount={total} />
                          </Text>
                        </Box>
                      </div>
                      <div style={{ padding: '20px' }}>
                        <Text color={Theme.PrimaryGrey}> Select payment method </Text>
                        <Spacer space={30} />
                        <Grid default="1fr 1fr" sm="1fr">
                          {paymentOptions?.map((elem, index) => {
                            if (!elem.currency?.includes(currency)) {
                              return null;
                            }
                            return (
                              <CardSelector
                                key={index}
                                name="select"
                                value={elem?.name}
                                view="label"
                                label={<img src={elem.logo} />}
                                type="radio"
                                description="Online Payment"
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setPaymentMethod(elem?.name);
                                  }
                                }}
                              />
                            );
                          })}
                        </Grid>
                        <Spacer space={30} />
                        {!basic_school_information_dto?.kyc_completed && currency === 'NGN' ? (
                          <ComplianceInfo />
                        ) : (
                          <Button
                            onClick={() => {
                              startPayment();
                            }}
                            height={40}
                            style={{ width: '100%' }}
                          >
                            Make Payment
                          </Button>
                        )}
                      </div>
                    </div>
                  </Invoice>
                </Box>
              )}
            </Grid>
          </ServiceWrapper>
        </Box>
      )}

      <MakeBulkPaymentModal
        open={bulkPaymentModal}
        paymentData={paymentData}
        children={children}
        total={total}
        close={() => handleMakeBulkPaymentModal(false)}
      />
    </Box>
  );
};

export default MultiplePayMobile;
