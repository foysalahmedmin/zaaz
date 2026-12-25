import axios from 'axios';
import { SSLCommerzService } from '../sslcommerz/sslcommerz.service';

jest.mock('axios');

const get = axios.get as jest.Mock;
const service = new SSLCommerzService({
  value: 'sslcommerz',
  is_test: true,
  config: { storeId: 'store', storePassword: 'secret' },
} as any);

const PAID = {
  status: 'VALID',
  tran_id: 'TXN1',
  bank_tran_id: 'BANK1',
  amount: '2400.00', // Settled in BDT
  currency_type: 'USD',
  currency_amount: '20.00',
};

describe('SSLCommerz', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads the payment from the list of attempts', async () => {
    get.mockResolvedValue({
      data: { APIConnect: 'DONE', element: [{ status: 'FAILED' }, PAID] },
    });

    const result = await service.verifyPayment('TXN1');

    expect(get.mock.calls[0][1].params.tran_id).toBe('TXN1');
    expect(result).toEqual({
      success: true,
      failed: false,
      status: 'VALID',
      amount: 20,
      currency: 'USD',
    });
  });

  it.each([
    ['no attempt yet', [], false],
    ['an attempt in progress', [{ status: 'PENDING' }], false],
    ['only failed attempts', [{ status: 'FAILED' }], true],
  ])('is not paid with %s', async (_name, element, failed) => {
    get.mockResolvedValue({ data: { APIConnect: 'DONE', element } });

    const result = await service.verifyPayment('TXN1');

    expect(result.success).toBe(false);
    expect(result.failed).toBe(failed);
  });

  it('does not take a refused connection for an unpaid order', async () => {
    get.mockResolvedValue({ data: { APIConnect: 'FAILED' } });

    await expect(service.verifyPayment('TXN1')).rejects.toThrow('FAILED');
  });

  it('refunds with the bank transaction id', async () => {
    get
      .mockResolvedValueOnce({ data: { APIConnect: 'DONE', element: [PAID] } })
      .mockResolvedValueOnce({
        data: { APIConnect: 'DONE', status: 'success', refund_ref_id: 'REF1' },
      });

    const result = await service.refund('TXN1', 20, 'USD');

    expect(get.mock.calls[1][1].params).toMatchObject({
      bank_tran_id: 'BANK1',
      refund_amount: '2400.00',
    });
    expect(result.refund_id).toBe('REF1');
  });

  it('reports a rejected refund', async () => {
    get
      .mockResolvedValueOnce({ data: { APIConnect: 'DONE', element: [PAID] } })
      .mockResolvedValueOnce({
        data: { APIConnect: 'DONE', status: 'failed', errorReason: 'No funds' },
      });

    await expect(service.refund('TXN1', 20, 'USD')).rejects.toThrow('No funds');
  });
});
