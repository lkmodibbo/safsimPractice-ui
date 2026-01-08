/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class BarcodeGeneratorControllerService {
  /**
   * generateBarcode
   * @returns string OK
   * @throws ApiError
   */
  public static generateBarcodeUsingGet1({
    studentIds,
    height = 100,
    width = 300,
  }: {
    /**
     * studentIds
     */
    studentIds: Array<string>;
    /**
     * height
     */
    height?: number;
    /**
     * width
     */
    width?: number;
  }): CancelablePromise<Record<string, string>> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/barcode/bulk/generate',
      query: {
        height: height,
        studentIds: studentIds,
        width: width,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }

  /**
   * generateBarcode
   * @returns string OK
   * @throws ApiError
   */
  public static generateBarcodeUsingGet({
    content,
    height = 100,
    width = 300,
  }: {
    /**
     * content
     */
    content: string;
    /**
     * height
     */
    height?: number;
    /**
     * width
     */
    width?: number;
  }): CancelablePromise<string> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/barcode/generate',
      query: {
        content: content,
        height: height,
        width: width,
      },
      errors: {
        401: `Unauthorized`,
        403: `Forbidden`,
        404: `Not Found`,
      },
    });
  }
}
